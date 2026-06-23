import { $t } from '@/locale';
import { getMajorLabelMap, MAJOR_CODES } from './bug-report-enum.js';
import { parseBugReportAttachments } from './bug-report-attachment.js';

/** 与旧版 addrecord mounted 一致：展示 yyyy-MM-dd HH:mm:ss */
export function formatAddHiddenDangerDatetime(timestamp) {
  const d = new Date(timestamp);
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export function getNowDatetimeText() {
  return formatAddHiddenDangerDatetime(Date.now());
}

/** 与旧版 addrecord mounted 一致：在发现时间基础上日期 +1 天（时刻不变） */
export function getDefaultExpectDatetimeText() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return formatAddHiddenDangerDatetime(d.getTime());
}

/** 提交接口要求毫秒时间戳，与旧版 addrecord 的 findDate/expectDate 一致 */
export function parseDatetimeToTimestamp(value) {
  if (value == null || value === '') {
    return null;
  }
  if (typeof value === 'number') {
    return value;
  }
  const normalized = String(value).trim().replace(' ', 'T');
  const ts = new Date(normalized).getTime();
  return Number.isNaN(ts) ? null : ts;
}

export function normalizeStatusCode(status) {
  return status ? String(status).toUpperCase() : '';
}

export function formatEquipmentLabel(eq) {
  const code = eq?.code || '';
  const name = eq?.name || '';
  if (code && name) {
    return `【${code}】${name}`;
  }
  return code || name || '';
}

export function resolveMajorCode(major) {
  if (major == null || major === '') {
    return '';
  }
  if (typeof major === 'object') {
    return major.code || major.value || '';
  }
  return String(major);
}

export function createSpecialtyOptions() {
  const majorLabelMap = getMajorLabelMap();
  return [
    { value: '', label: $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.e76fa1') },
    ...MAJOR_CODES.map(code => ({ value: code, label: majorLabelMap[code] })),
    { value: 'OTHER', label: $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.b41ebf') },
  ];
}

export function resolveMajorDisplay(major, specialtyOptions) {
  const code = resolveMajorCode(major).toUpperCase();
  if (!code) {
    return { major: null, specialty: '' };
  }
  const opt = specialtyOptions.find(o => o.value === code);
  return { major: code, specialty: opt?.label || code };
}

export function createEmptyAddHiddenDangerForm() {
  return {
    equipmentLabel: '',
    equipment: { id: '', name: '' },
    faultPosition: '',
    findDate: getNowDatetimeText(),
    findAreaName: '',
    specialty: '',
    major: null,
    expectDate: getDefaultExpectDatetimeText(),
    description: '',
    audioPath: '',
    audioDuration: '',
    images: [],
  };
}

/** 将详情接口数据映射为登记表单状态（不含音频同步，由 composable 处理） */
export function mapDetailToAddHiddenDangerState(raw, specialtyOptions) {
  const eq = raw?.equipment || {};
  const { major, specialty } = resolveMajorDisplay(raw.major, specialtyOptions);
  const { images, audioUrl, audioDuration, audioAttachment } =
    parseBugReportAttachments(raw.attachmentPackage);

  return {
    recordId: raw?.id || '',
    recordStatus: normalizeStatusCode(raw?.status),
    attachmentPackageId: raw?.attachmentPackage?.id ?? null,
    selectedEquipment: eq?.id ? eq : null,
    form: {
      equipmentLabel: formatEquipmentLabel(eq),
      equipment: { id: eq.id || '', name: eq.name || '' },
      faultPosition: raw.faultPosition || '',
      findDate: raw.findDate
        ? formatAddHiddenDangerDatetime(raw.findDate)
        : getNowDatetimeText(),
      findAreaName: raw.findAreaName || '',
      specialty,
      major,
      expectDate: raw.expectDate
        ? formatAddHiddenDangerDatetime(raw.expectDate)
        : getDefaultExpectDatetimeText(),
      description: raw.description || '',
      audioPath: '',
      audioDuration: '',
      images,
    },
    audio: audioUrl
      ? {
          url: audioUrl,
          duration: audioDuration,
          attachment: audioAttachment,
        }
      : null,
  };
}

export function validateAddHiddenDangerForm(form, hasEquipmentSelected) {
  if (!hasEquipmentSelected) {
    uni.showToast({
      title: $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.584773'),
      icon: 'none',
    });
    return false;
  }
  if (form.expectDate && form.findDate) {
    const expectTs = parseDatetimeToTimestamp(form.expectDate);
    const findTs = parseDatetimeToTimestamp(form.findDate);
    if (expectTs != null && findTs != null && expectTs <= findTs) {
      uni.showToast({
        title: $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.f6117e'),
        icon: 'none',
      });
      return false;
    }
  }
  if (!String(form.description || '').trim()) {
    uni.showToast({
      title: $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.50124a'),
      icon: 'none',
    });
    return false;
  }
  return true;
}

export function buildAddHiddenDangerSaveParams({
  form,
  selectedEquipment,
  orgId,
  userInfo,
  status,
  attachmentPackage,
}) {
  return {
    orgId,
    equipment: selectedEquipment,
    description: form.description,
    expectDate: parseDatetimeToTimestamp(form.expectDate),
    findDate: parseDatetimeToTimestamp(form.findDate),
    findAreaName: form.findAreaName,
    faultPosition: form.faultPosition,
    major: form.major,
    status,
    isAuditorCheck: false,
    attachmentPackage,
    finderAccount: {
      id: userInfo.accountId,
      name: userInfo.personName,
    },
    bugRepairType: null,
    bugType: null,
    processMode: null,
    comment: '',
  };
}

/** 消费设备选择页回传的缓存 */
export function consumeHiddenDangerEquipmentSelection(storageKey) {
  const selection = uni.getStorageSync(storageKey);
  if (!selection) {
    return null;
  }
  uni.removeStorageSync(storageKey);
  const item = selection.item || selection;
  const label = selection.label || '';
  if (!item && !label) {
    return null;
  }
  return { item, label };
}

/** 扫码查设备：与维修详情页 buildEquipmentScanParams 一致 */
export function buildEquipmentScanParams(orgId, keyword) {
  const children = [
    {
      property: 'orgId',
      value: [orgId],
      operator: 'EQ',
      connect: 'SINGLE',
      children: null,
    },
    {
      property: 'isDelete',
      value: [false],
      operator: 'EQ',
      connect: 'SINGLE',
      children: null,
    },
  ];
  const kw = (keyword || '').trim();
  if (kw) {
    children.push({
      property: null,
      value: null,
      operator: 'LIKE',
      connect: 'SINGLE',
      children: [
        {
          property: 'name',
          value: kw,
          operator: 'LIKE',
          connect: 'SINGLE',
          children: null,
        },
        {
          property: 'code',
          value: kw,
          operator: 'LIKE',
          connect: 'SINGLE',
          children: null,
        },
      ],
    });
  }
  return {
    page: {
      orders: [{ property: 'id', direction: 'ASC' }],
      page: 0,
      size: 10,
    },
    condition: {
      property: null,
      value: null,
      type: null,
      operator: null,
      connect: 'AND',
      children,
    },
    addition: {
      id: orgId,
      type: 'ORG',
    },
  };
}
