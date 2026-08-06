<template>
  <view class="scan-result-page">
    <view class="device-card-wrap">
      <custom-nav-bar :title="t('mine.scanResultTitle')" bg-color="transparent" tint-color="#111111" :blur="false" />
      <scan-device-card class="result-device-card" :title="deviceTitle" :model="equipment.model"
        :image-url="equipment.imageUrl" :status-text="runningStatusText" :status-class="runningStatusClass" />
      <view class="quick-card">
        <view v-for="item in quickActions" :key="item.key" class="quick-item" hover-class="quick-item--hover"
          :hover-stay-time="100" @tap="openQuickAction(item)">
          <view class="quick-icon">
            <image class="quick-icon-image" :src="item.icon" mode="aspectFit" />
          </view>
          <text class="quick-label">{{ item.label }}</text>
        </view>
      </view>
    </view>


    <view v-if="loading" class="loading-wrap">
      <u-loading-icon mode="circle" size="40" />
    </view>

    <scroll-view v-else class="page-scroll" scroll-y :show-scrollbar="false">
      <view class="content-wrap">
        <scan-section-head :title="t('mine.scanResultDeviceInfo')" />
        <view class="info-card">
          <view v-for="item in infoRows" :key="item.key" class="info-row">
            <text class="info-label">{{ item.label }}</text>
            <text class="info-person">{{ item.person || '--' }}</text>
            <text class="info-time">{{ item.time || '--' }}</text>
          </view>
        </view>

        <scan-section-head :title="t('mine.scanResultDeviceTasks')" />
        <view class="task-card">
          <view v-for="item in taskRows" :key="item.key" class="task-row" hover-class="task-row--hover"
            :hover-stay-time="100" @tap="openTask(item)">
            <text class="task-label">{{ item.label }}</text>
            <view class="task-right">
              <text v-if="item.count > 0" class="task-count">{{ item.count }}</text>
              <u-icon name="arrow-right" size="28rpx" color="#b5b5b5" />
            </view>
          </view>
        </view>
      </view>
    </scroll-view>

    <!-- <view class="scan-fab" hover-class="scan-fab--hover" :hover-stay-time="100" @tap="scanAgain">
      <u-icon name="scan" color="#ffffff" size="48rpx" />
    </view> -->
  </view>
  <custom-global-modal />
</template>

<script setup>

import { computed, reactive, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api';
import { userInfoStore } from '@/stores/user.js';
import { buildOssDownloadUrl } from '@/utils/attachment.js';
import ScanDeviceCard from './components/scan-device-card.vue';
import ScanSectionHead from './components/scan-section-head.vue';
import {
  buildScanDeviceQuery,
  normalizeRunningStatus,
  SCAN_RUNNING_STATUS_LABEL_KEYS,
} from './utils/scan-device.js';

const userStore = userInfoStore();
const { t } = useI18n();
const SCAN_RESULT_PATROL_REFRESH_KEY = 'scanResultPatrolNeedRefresh';
const SCAN_RESULT_MAINTENANCE_REFRESH_KEY = 'scanResultMaintenanceNeedRefresh';
const loading = ref(true);
const hasShownOnce = ref(false);
const currentCode = ref('');
const runningStatus = ref('');
const stas = ref({});
const pendingNums = ref({});
const equipment = reactive({
  id: '',
  code: '',
  name: '',
  model: '',
  levelCode: '',
  orgId: '',
  imageUrl: '',
  raw: null,
});

const QUICK_ACTIONS = [
  { key: 'inspection', labelKey: 'mine.quickInspection', icon: '/static/image/mine/scan/quick-inspection.png', url: '/pages/mine/scan/quick-inspection' },
  { key: 'maintenance', labelKey: 'mine.quickMaintenance', icon: '/static/image/mine/scan/quick-maintenance.png', url: '/pages/mine/scan/quick-maintenance' },
  { key: 'repair', labelKey: 'mine.quickRepair', icon: '/static/image/mine/scan/quick-repair.png', url: '/pages/mine/scan/quick-repair' },
];

const quickActions = computed(() => QUICK_ACTIONS
  .filter(canShowQuickAction)
  .map(item => ({ ...item, label: t(item.labelKey) })));

const deviceTitle = computed(() => {
  if (!equipment.code && !equipment.name) return '--';
  return equipment.code ? `${equipment.code} ${equipment.name || ''}`.trim() : equipment.name;
});

const normalizedRunningStatus = computed(() =>
  normalizeRunningStatus(runningStatus.value || equipment.raw?.runningStatusEnum || equipment.raw?.status)
);

const runningStatusText = computed(() => t(SCAN_RUNNING_STATUS_LABEL_KEYS[normalizedRunningStatus.value]));

const runningStatusClass = computed(() => {
  if (normalizedRunningStatus.value === 'STOP') return 'stop';
  if (normalizedRunningStatus.value === 'UN_KNOW') return 'unknown';
  return 'run';
});

const infoRows = computed(() => {
  const patrolData = stas.value.patrolData || {};
  const taskMap = stas.value.taskForStatusStatisMap || {};
  const bugMap = stas.value.bugReportForStatusStatisMap || {};

  return [
    {
      key: 'patrol',
      label: t('mine.scanRecentInspection'),
      person: patrolData.lastActualPatrolMan || '',
      time: formatDateTime(patrolData.lastPatrolTime),
    },
    {
      key: 'maint',
      label: t('mine.scanRecentMaintenance'),
      person: readByPath(taskMap, 'lastMaintTaskExecutorAccount.personName') || '',
      time: formatDateTime(taskMap.lastMaintTaskEndDate),
    },
    {
      key: 'bug',
      label: t('mine.scanRecentHazard'),
      person: readByPath(bugMap, 'finderAccount.personName') || '',
      time: formatDateTime(bugMap.lastFindDate),
    },
    {
      key: 'repair',
      label: t('mine.scanRecentRepair'),
      person: readByPath(taskMap, 'lastInspectTaskExecutorAccount.personName') || '',
      time: formatDateTime(taskMap.lastInspectTaskEndDate),
    },
  ];
});

const taskRows = computed(() => [
  { key: 'inspection', label: t('mine.scanInspectionTasks'), count: toNumber(pendingNums.value.daiZhiXingInspectionNum), url: '/pages/stat-analysis/inspection-list' },
  { key: 'maintenance', label: t('mine.scanMaintenanceTasks'), count: toNumber(pendingNums.value.daiZhiXingMaintTaskNum), url: '/pages/maintenance/maintenance' },
  { key: 'repair', label: t('mine.scanRepairTasks'), count: toNumber(pendingNums.value.daiZhiXingInspectWorkNum), url: '/pages/repair/repair' },
]);

onLoad(options => {
  const code = decodeURIComponent(options?.code || '').trim();
  const rfid = decodeURIComponent(options?.rfid || '').trim();
  const token = code || rfid;
  if (!token) {
    toastAndBack(t('mine.scanCodeEmpty'));
    return;
  }
  if (code) {
    loadByToken({ code }, code, false);
    return;
  }
  loadByToken({ rfid }, rfid, options?.source === 'nfc');
});

onShow(() => {
  if (!hasShownOnce.value) {
    hasShownOnce.value = true;
    return;
  }
  refreshAfterQuickAction();
});

async function loadByToken(query, token, autoOpenInspection) {
  currentCode.value = '';
  if (query.code) currentCode.value = token;
  loading.value = true;
  resetData();
  try {
    const res = await API.repair.queryEquipmentByCodeOrRfid(query);
    const data = unwrapData(res);
    const row = Array.isArray(data) ? data[0] : data;
    if (!row || typeof row !== 'object' || !pickFirst(row, ['id', 'equipmentId', 'eqtId'])) {
      toastAndBack(t('mine.scanDeviceNotFound'));
      return;
    }
    setEquipment(row);
    await loadExtraData();
    createScanRecord();
    if (autoOpenInspection) openInspectionIfNeeded();
  } catch (error) {
    console.error('[扫一扫] 查询设备失败:', error);
    toastAndBack(error?.message || error?.msg || t('mine.scanDeviceLoadFail'));
  } finally {
    loading.value = false;
  }
}

/** 旧 App：RFID/扫码查询后，有待执行巡检时直接进入巡检，否则停留设备信息。 */
function openInspectionIfNeeded() {
  if (!hasMenuNo('opPatrolTask')) return;
  if (toNumber(pendingNums.value.daiZhiXingInspectionNum) <= 0) return;
  if (!equipment.code) return;

  uni.navigateTo({
    url: `/pages/inspection-task/inspection-task-detail?code=${encodeURIComponent(equipment.code)}&status=TOPATROL&scanned=1`,
    fail: error => {
      showNoticeModal({
        title: error?.errMsg || t('mine.scanPageOpenFail'),
        icon: 'none',
      });
    },
  });
}

async function loadExtraData() {
  const requests = [
    API.repair.findEqtRunningStatus(equipment.id),
    API.repair.comprehensiveStas(buildStasParams()),
    API.repair.comprehensiveDaiZhiXingNum({ eqtId: equipment.id }),
  ];
  const [statusRes, stasRes, numRes] = await Promise.allSettled(requests);
  if (statusRes.status === 'fulfilled') {
    runningStatus.value = pickFirst(unwrapData(statusRes.value), ['status', 'runningStatus']) || unwrapData(statusRes.value);
  }
  if (stasRes.status === 'fulfilled') {
    stas.value = unwrapData(stasRes.value) || {};
  }
  if (numRes.status === 'fulfilled') {
    pendingNums.value = unwrapData(numRes.value) || {};
  }
}

async function refreshAfterQuickAction() {
  const refreshInfo = readQuickActionRefreshInfo();
  if (!refreshInfo || !equipment.id) return;
  if (refreshInfo.id && String(refreshInfo.id) !== String(equipment.id)) {
    removeQuickActionRefreshKeys();
    return;
  }
  removeQuickActionRefreshKeys();
  await loadExtraData();
}

function readQuickActionRefreshInfo() {
  return readRefreshInfo(SCAN_RESULT_PATROL_REFRESH_KEY) || readRefreshInfo(SCAN_RESULT_MAINTENANCE_REFRESH_KEY);
}

function readRefreshInfo(key) {
  const value = uni.getStorageSync(key);
  if (!value) return null;
  if (typeof value === 'string') {
    try {
      return JSON.parse(value);
    } catch (error) {
      return {};
    }
  }
  return value;
}

function removeQuickActionRefreshKeys() {
  uni.removeStorageSync(SCAN_RESULT_PATROL_REFRESH_KEY);
  uni.removeStorageSync(SCAN_RESULT_MAINTENANCE_REFRESH_KEY);
}

function buildStasParams() {
  const { startDate, endDate } = buildStasDateRange();
  // 与旧版 eqttask.js / comprehensiveStas 契约一致：用 levelCode 定位设备树节点，不传 id/eqtId
  return {
    equipmentCode: equipment.code,
    additionFlag: true,
    nodeType: 'EQT',
    hasChild: true,
    startDate,
    endDate,
    orgId: getOrgId() || equipment.orgId,
  };
}

// 统计周期取当年 1 月 1 日至今，避免旧版写死 2021 测试区间导致查不到数据
function buildStasDateRange() {
  const now = new Date();
  const year = now.getFullYear();
  return {
    startDate: new Date(year, 0, 1, 0, 0, 0, 0).getTime(),
    endDate: new Date(year, now.getMonth(), now.getDate(), 23, 59, 59, 999).getTime(),
  };
}

function createScanRecord() {
  uni.getLocation({
    type: 'gcj02',
    success: loc => {
      const gpsInfo = [loc.latitude, loc.longitude].filter(value => value !== undefined && value !== null).join(',');
      if (!gpsInfo) return;
      API.repair.createEqtScanCodeRecord({
        equipment: { id: equipment.id },
        gpsInfo,
      }).catch(error => {
        console.warn('[扫一扫] 扫码记录创建失败:', error);
      });
    },
  });
}

function setEquipment(row) {
  equipment.raw = row;
  equipment.id = String(pickFirst(row, ['id', 'equipmentId', 'eqtId']) || '');
  equipment.code = String(pickFirst(row, ['code', 'equipmentCode', 'eqtCode', 'uuid']) || '');
  equipment.name = String(pickFirst(row, ['name', 'equipmentName', 'eqtName']) || '');
  equipment.model = String(pickFirst(row, ['equipmentModel.code', 'eqt.equipmentModel.code']) || '');
  equipment.levelCode = String(pickFirst(row, ['levelCode', 'factoryObject.levelCode', 'area.levelCode']) || '');
  equipment.orgId = String(pickFirst(row, ['orgId', 'org.id', 'orgUnit.id']) || getOrgId() || '');
  equipment.imageUrl = resolveImageUrl(row);
  runningStatus.value = pickFirst(row, ['runningStatusEnum', 'runningStatus', 'status']);
}

function resetData() {
  runningStatus.value = '';
  stas.value = {};
  pendingNums.value = {};
  Object.assign(equipment, {
    id: '',
    code: '',
    name: '',
    model: '',
    levelCode: '',
    orgId: '',
    imageUrl: '',
    raw: null,
  });
}

// function scanAgain() {
//   uni.scanCode({
//     scanType: ['qrCode', 'barCode'],
//     success: res => {
//       const code = String(res.result || '').trim();
//       if (!code) return;
//       if (/signature/i.test(code)) {
//         showNoticeModal({ title: '签名流程暂未接入', icon: 'none' });
//         return;
//       }
//       loadByCode(code);
//     },
//     fail: error => {
//       if (error?.errMsg && !String(error.errMsg).includes('cancel')) {
//         showNoticeModal({ title: error.errMsg, icon: 'none' });
//       }
//     },
//   });
// }

function openQuickAction(item) {
  if (!canShowQuickAction(item)) {
    showNoticeModal({ title: t('mine.scanNoPermission'), icon: 'none' });
    return;
  }
  const query = buildScanDeviceQuery(equipment, currentCode.value, normalizedRunningStatus.value);
  uni.navigateTo({
    url: query ? `${item.url}?${query}` : item.url,
    fail: () => showNoticeModal({ title: t('mine.scanPageOpenFail'), icon: 'none' }),
  });
}

function openTask(item) {
  const keyword = encodeURIComponent(equipment.code || currentCode.value);
  const url = item.key === 'inspection'
    ? `${item.url}?keyword=${keyword}`
    : `${item.url}?keyword=${keyword}`;
  uni.navigateTo({
    url,
    fail: () => showNoticeModal({ title: t('mine.scanPageOpenFail'), icon: 'none' }),
  });
}

function canShowQuickAction(item) {
  if (item.key !== 'inspection') return true;
  return hasMenuNo('opPatrolTask');
}

function hasMenuNo(menuNo) {
  const rows = Array.isArray(userStore.menuPermissions) && userStore.menuPermissions.length
    ? userStore.menuPermissions
    : readStorageObject('menuPermissions');
  if (!Array.isArray(rows) || !rows.length) return true;
  return rows.some(row => menuNodeHasMenuNo(row, menuNo));
}

function menuNodeHasMenuNo(node, menuNo) {
  if (!node || typeof node !== 'object') return false;
  const data = node.data || {};
  if (String(node.menuNo || data.menuNo || node.id || data.id || '') === menuNo) return true;
  const children = node.children || data.children || [];
  return Array.isArray(children) && children.some(child => menuNodeHasMenuNo(child, menuNo));
}

function toastAndBack(title) {
  loading.value = false;
  showNoticeModal({ title, icon: 'none' });
  setTimeout(() => {
    const pages = getCurrentPages();
    if (pages.length > 1) {
      uni.navigateBack();
    }
  }, 800);
}

function unwrapData(res) {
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

function pickFirst(source, keys = []) {
  if (!source || typeof source !== 'object') return '';
  for (let i = 0; i < keys.length; i += 1) {
    const value = readByPath(source, keys[i]);
    if (value !== undefined && value !== null && value !== '') return value;
  }
  return '';
}

function readByPath(source, path) {
  const segments = String(path).split('.');
  let current = source;
  for (let i = 0; i < segments.length; i += 1) {
    if (current === null || current === undefined) return undefined;
    current = current[segments[i]];
  }
  return current;
}

function stringifyLabel(value) {
  if (!value) return '';
  if (typeof value === 'object') {
    return value.name || value.code || value.label || '';
  }
  return String(value);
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
  // 设备图片优先取 photo.attachments[0].no，经 OSS 下载前缀拼成可展示 URL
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

function formatDateTime(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const pad = num => String(num).padStart(2, '0');
  return `${date.getFullYear()}/${pad(date.getMonth() + 1)}/${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function toNumber(value) {
  const num = Number(value);
  return Number.isFinite(num) ? num : 0;
}

function getOrgId() {
  const info = userStore.userInfo || readStorageObject('userInfo') || {};
  return pickFirst(info, ['currentOrgId', 'orgId', 'orgUnit.id', 'orgUnit.orgId']);
}

function readStorageObject(key) {
  try {
    return parseJson(uni.getStorageSync(key)) || {};
  } catch (error) {
    return {};
  }
}
</script>

<style lang="scss" scoped>
.scan-result-page {
  min-height: 100vh;
  // background-color: $appBgColor;
  box-sizing: border-box;
  font-family: "PingFang SC", sans-serif;
  overflow: hidden;
  background: url('/static/image/mine/scan/background.png') no-repeat center center;
  background-size: 100% auto;
  background-position: top center;
}

.device-card-wrap {
  padding: 0 24rpx 24rpx;
  box-sizing: border-box;
}

.loading-wrap {
  height: 70vh;
  display: flex;
  align-items: center;
  justify-content: center;
}

.page-scroll {
  height: calc(100vh - 542rpx);
  box-sizing: border-box;
}

.content-wrap {
  min-height: 100%;
  padding: 24rpx 24rpx 160rpx;
  box-sizing: border-box;
  background-color: #EEF3F9;
  border-radius: 14rpx 14rpx 0 0;
}

.quick-card,
.info-card,
.task-card {
  background-color: #ffffff;
  border-radius: 14rpx;
  box-shadow: 0 6rpx 18rpx rgba(31, 67, 124, 0.08);
}

.quick-card {
  height: 144rpx;
  margin-top: 24rpx;
  display: flex;
  align-items: center;
}

.quick-item {
  flex: 1;
  min-width: 0;
  height: 144rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.quick-item--hover,
.task-row--hover {
  opacity: 0.86;
}

.quick-icon {
  height: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.quick-icon-image {
  width: 54rpx;
  height: 54rpx;
}

.quick-label {
  margin-top: 12rpx;
  color: #333333;
  font-size: 24rpx;
  line-height: 34rpx;
}

.info-card {
  padding: 34rpx 32rpx;
  box-sizing: border-box;
}

.info-row {
  min-height: 86rpx;
  display: flex;
  align-items: center;
}


.info-label {
  width: 180rpx;
  color: #333333;
  font-size: 28rpx;
  line-height: 40rpx;
  flex-shrink: 0;
}

.info-person {
  width: 120rpx;
  color: #333333;
  font-size: 28rpx;
  line-height: 40rpx;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  flex-shrink: 0;
}

.info-time {
  flex: 1;
  min-width: 0;
  color: #999999;
  font-size: 26rpx;
  line-height: 40rpx;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  font-family: "SFMono";
  font-variant-numeric: tabular-nums;
  font-feature-settings: "tnum";
  text-align: right;
}

.task-card {
  padding: 22rpx 32rpx;
  box-sizing: border-box;
}

.task-row {
  height: 72rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.task-label {
  color: #333333;
  font-size: 28rpx;
  line-height: 40rpx;
}

.task-right {
  display: flex;
  align-items: center;
}

.task-count {
  min-width: 34rpx;
  height: 34rpx;
  margin-right: 12rpx;
  padding: 0 10rpx;
  border-radius: 17rpx;
  color: #1677ff;
  background: rgba(22, 119, 255, 0.1);
  font-size: 24rpx;
  line-height: 34rpx;
  text-align: center;
  box-sizing: border-box;
}

// .scan-fab {
//   position: fixed;
//   right: 66rpx;
//   bottom: calc(66rpx + env(safe-area-inset-bottom));
//   width: 112rpx;
//   height: 112rpx;
//   border-radius: 56rpx;
//   background: #3d91ff;
//   display: flex;
//   align-items: center;
//   justify-content: center;
//   box-shadow: 0 10rpx 22rpx rgba(22, 119, 255, 0.32);
//   z-index: 50;
// }

// .scan-fab--hover {
//   opacity: 0.88;
// }
</style>
