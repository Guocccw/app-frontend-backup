
import { computed, reactive, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api';
import { userInfoStore } from '@/stores/user.js';
import { buildOssDownloadUrl } from '@/utils/attachment.js';

export const SCAN_RUNNING_STATUS_LABEL_KEYS = {
  RUN: 'mine.scanStatusRunning',
  STOP: 'mine.scanStatusStopped',
  UN_KNOW: 'mine.scanStatusUnknown',
};

export function normalizeRunningStatus(value) {
  const text = String(value || '').trim().toUpperCase();
  if (['RUN', 'RUNNING', '运行', '运行中'].includes(text)) return 'RUN';
  if (['STOP', 'STOPPED', '停止', '停机'].includes(text)) return 'STOP';
  return 'UN_KNOW';
}

export function useScanDevice() {
  const { t } = useI18n();
  const loading = ref(false);
  const device = reactive({
    id: '',
    code: '',
    name: '',
    model: '',
    imageUrl: '',
    status: '',
    raw: null,
  });

  const deviceTitle = computed(() => {
    if (!device.code && !device.name) return '--';
    return device.code ? `${device.code} ${device.name || ''}`.trim() : device.name;
  });

  const normalizedRunningStatus = computed(() => normalizeRunningStatus(device.status || device.raw?.status));
  const runningStatusText = computed(() => t(SCAN_RUNNING_STATUS_LABEL_KEYS[normalizedRunningStatus.value]));
  const runningStatusClass = computed(() => {
    if (normalizedRunningStatus.value === 'STOP') return 'stop';
    if (normalizedRunningStatus.value === 'UN_KNOW') return 'unknown';
    return 'run';
  });

  async function init(options = {}) {
    setFromOptions(options);
    if (!device.id && device.code) {
      await loadByCode(device.code);
      return;
    }
    if (device.id) {
      loadRunningStatus(device.id);
    }
  }

  function setFromOptions(options = {}) {
    device.id = decodeOption(options.id);
    device.code = decodeOption(options.code);
    device.name = decodeOption(options.name);
    device.model = decodeOption(options.model);
    device.imageUrl = decodeOption(options.imageUrl);
    device.status = decodeOption(options.status) || 'RUN';
  }

  async function loadByCode(code) {
    loading.value = true;
    try {
      const res = await API.repair.queryEquipmentByCodeOrRfid({ code });
      const data = unwrapData(res);
      const row = Array.isArray(data) ? data[0] : data;
      if (!row || typeof row !== 'object' || !pickFirst(row, ['id', 'equipmentId', 'eqtId'])) {
        toastAndBack('未查询到设备');
        return;
      }
      setFromRow(row);
      await loadRunningStatus(device.id);
    } catch (error) {
      toastAndBack(error?.message || error?.msg || '设备查询失败');
    } finally {
      loading.value = false;
    }
  }

  async function loadRunningStatus(id) {
    try {
      const res = await API.repair.findEqtRunningStatus(id);
      device.status = pickFirst(unwrapData(res), ['status', 'runningStatus']) || unwrapData(res) || device.status;
    } catch (error) {
      device.status = device.status || 'RUN';
    }
  }

  function setFromRow(row) {
    device.raw = row;
    device.id = String(pickFirst(row, ['id', 'equipmentId', 'eqtId']) || '');
    device.code = String(pickFirst(row, ['code', 'equipmentCode', 'eqtCode', 'uuid']) || '');
    device.name = String(pickFirst(row, ['name', 'equipmentName', 'eqtName']) || '');
    device.model = String(pickFirst(row, ['equipmentModel.code', 'eqt.equipmentModel.code']) || '');
    device.imageUrl = resolveImageUrl(row);
    device.status = pickFirst(row, ['runningStatusEnum', 'runningStatus', 'status']) || 'RUN';
  }

  return {
    loading,
    device,
    deviceTitle,
    runningStatusText,
    runningStatusClass,
    init,
  };
}

export function buildScanDeviceQuery(device, code = '', status = '') {
  const params = {
    id: device.id,
    code: device.code || code,
    name: device.name,
    model: device.model,
    imageUrl: device.imageUrl,
    status,
  };
  return Object.keys(params)
    .filter(key => params[key] !== undefined && params[key] !== null && params[key] !== '')
    .map(key => `${key}=${encodeURIComponent(params[key])}`)
    .join('&');
}

export function formatDateTime(value = Date.now()) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const pad = num => String(num).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

export function getUserContext() {
  const store = userInfoStore();
  const info = store.userInfo || readStorageObject('userInfo') || {};
  return {
    orgId: pickFirst(info, ['currentOrgId', 'orgId', 'orgUnit.id', 'orgUnit.orgId']),
    accountId: pickFirst(info, ['accountId', 'id', 'userId', 'accountMainId', 'mainAccountId']),
    accountName: pickFirst(info, ['personName', 'name', 'accountName', 'loginName']),
  };
}

export function buildUploadFiles(paths = []) {
  return paths.filter(Boolean).map((path, index) => ({
    name: `form-data${index}`,
    uri: path,
    filePath: path,
  }));
}

export async function uploadScanPhotos(uploadRequest, paths = []) {
  if (!paths.length || typeof uploadRequest !== 'function') return [];
  const res = await uploadRequest({
    files: buildUploadFiles(paths),
    formData: {
      name: '附件包',
      filename: '附件包',
    },
  });
  return normalizeUploadAttachments(res, paths);
}

export function useScanPhotos(limit = 9) {
  const photos = ref([]);

  function chooseImage() {
    uni.chooseImage({
      count: Math.max(1, limit - photos.value.length),
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: res => {
        const paths = Array.isArray(res.tempFilePaths) ? res.tempFilePaths : [];
        photos.value = photos.value.concat(paths.filter(Boolean)).slice(0, limit);
      },
    });
  }

  function previewPhoto(index) {
    uni.previewImage({
      current: photos.value[index],
      urls: photos.value,
    });
  }

  function removePhoto(index) {
    photos.value.splice(index, 1);
  }

  return {
    photos,
    chooseImage,
    previewPhoto,
    removePhoto,
  };
}

export function showVoiceUnavailable() {
  showNoticeModal({ title: '语音录入暂未开放', icon: 'none' });
}

export function normalizeUploadAttachments(res, paths = []) {
  const data = unwrapData(res);
  const rows = Array.isArray(data)
    ? data
    : Array.isArray(data?.attachments)
      ? data.attachments
      : Array.isArray(data?.data)
        ? data.data
        : data
          ? [data]
          : [];
  return rows.map((item, index) => ({
    id: null,
    name: item?.name || item?.fileName || String(paths[index] || '').split('/').pop() || `附件${index + 1}`,
    no: item?.no || item?.fileNo || item?.ossNo || item?.url || '',
    type: item?.type || 'picture',
    size: item?.size || 0,
    status: item?.status || 'success',
  })).filter(item => item.no || item.name);
}

function decodeOption(value) {
  if (value === undefined || value === null) return '';
  return decodeURIComponent(String(value));
}

function resolveImageUrl(row) {
  const direct = pickFirst(row, [
    'photo.attachments.0.url',
    'imageUrl',
    'picUrl',
    'photoUrl',
    'pictureUrl',
    'equipmentImageUrl',
    'attachmentPackage.attachments.0.url',
    'images.attachments.0.url',
    'imagePackage.attachments.0.url',
    'attachment.url',
    'image.url',
  ]);
  if (direct) return buildOssDownloadUrl(direct);
  const no = pickFirst(row, [
    'photo.attachments.0.no',
    'attachmentPackage.attachments.0.no',
    'images.attachments.0.no',
    'imagePackage.attachments.0.no',
    'attachment.no',
    'image.no',
    'attachmentNo',
    'fileNo',
    'cover',
  ]);
  return no ? buildOssDownloadUrl(no) : '';
}

export function unwrapData(res) {
  const payload = parseJson(res?.data ?? res);
  if (payload && typeof payload === 'object' && Object.prototype.hasOwnProperty.call(payload, 'data')) {
    return parseJson(payload.data);
  }
  return payload;
}

function parseJson(value) {
  if (typeof value !== 'string') return value;
  const text = value.trim();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch (error) {
    return value;
  }
}

export function pickFirst(source, keys = []) {
  if (!source || typeof source !== 'object') return '';
  for (let i = 0; i < keys.length; i += 1) {
    const value = readByPath(source, keys[i]);
    if (value !== undefined && value !== null && value !== '') return value;
  }
  return '';
}

export function readByPath(source, path) {
  const segments = String(path).split('.');
  let current = source;
  for (let i = 0; i < segments.length; i += 1) {
    if (current === null || current === undefined) return undefined;
    current = current[segments[i]];
  }
  return current;
}

function readStorageObject(key) {
  try {
    return parseJson(uni.getStorageSync(key)) || {};
  } catch (error) {
    return {};
  }
}

function toastAndBack(title) {
  showNoticeModal({ title, icon: 'none' });
  setTimeout(() => {
    if (getCurrentPages().length > 1) {
      uni.navigateBack();
    }
  }, 800);
}
