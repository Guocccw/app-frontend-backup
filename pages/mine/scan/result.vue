<template>
  <view class="scan-result-page">
    <view class="device-card-wrap">
      <custom-nav-bar title="扫一扫" bg-color="transparent" tint-color="#111111" :blur="false" />
      <view class="device-card">
        <view class="device-main">
          <view class="device-title-row">
            <text class="device-title">{{ deviceTitle }}</text>
            <text class="status-tag" :class="`status-tag--${runningStatusClass}`">{{ runningStatusText }}</text>
          </view>
          <text class="device-model">设备型号：{{ equipment.model || '--' }}</text>
        </view>
        <image class="device-image" :src="equipment.imageUrl || fallbackImage" mode="aspectFill" />
      </view>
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



        <view class="section-head">
          <view class="section-bar" />
          <text class="section-title">设备信息</text>
        </view>
        <view class="info-card">
          <view v-for="item in infoRows" :key="item.key" class="info-row">
            <text class="info-label">{{ item.label }}</text>
            <text class="info-person">{{ item.person || '--' }}</text>
            <text class="info-time">{{ item.time || '--' }}</text>
          </view>
        </view>

        <view class="section-head">
          <view class="section-bar" />
          <text class="section-title">设备任务</text>
        </view>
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

    <view class="scan-fab" hover-class="scan-fab--hover" :hover-stay-time="100" @tap="scanAgain">
      <u-icon name="scan" color="#ffffff" size="48rpx" />
    </view>
  </view>
</template>

<script setup>
import { computed, reactive, ref } from 'vue';
import { API } from '@/api';
import { userInfoStore } from '@/stores/user.js';
import { buildOssDownloadUrl } from '@/utils/attachment.js';
import { buildScanDeviceQuery } from './utils/scan-device.js';

const userStore = userInfoStore();
const fallbackImage = '/static/image/mine/scan/default-device.png';
const loading = ref(true);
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
  { key: 'inspection', label: '快速巡检', icon: '/static/image/mine/scan/quick-inspection.png', url: '/pages/mine/scan/quick-inspection' },
  { key: 'maintenance', label: '快速保养', icon: '/static/image/mine/scan/quick-maintenance.png', url: '/pages/mine/scan/quick-maintenance' },
  { key: 'repair', label: '快速报修', icon: '/static/image/mine/scan/quick-repair.png', url: '/pages/mine/scan/quick-repair' },
];

const quickActions = computed(() => QUICK_ACTIONS.filter(canShowQuickAction));

const deviceTitle = computed(() => {
  if (!equipment.code && !equipment.name) return '--';
  return equipment.code ? `${equipment.code} ${equipment.name || ''}`.trim() : equipment.name;
});

const runningStatusText = computed(() => {
  const status = normalizeRunningStatus(runningStatus.value || equipment.raw?.runningStatusEnum || equipment.raw?.status);
  return status === 'STOP' ? '停止' : '运行';
});

const runningStatusClass = computed(() => (runningStatusText.value === '停止' ? 'stop' : 'run'));

const infoRows = computed(() => {
  const patrolData = stas.value.patrolData || {};
  const taskMap = stas.value.taskForStatusStatisMap || {};
  const bugMap = stas.value.bugReportForStatusStatisMap || {};

  return [
    {
      key: 'patrol',
      label: '最近巡检',
      person: patrolData.lastActualPatrolMan || '',
      time: formatDateTime(patrolData.lastPatrolTime),
    },
    {
      key: 'maint',
      label: '最近保养',
      person: readByPath(taskMap, 'lastMaintTaskExecutorAccount.personName') || '',
      time: formatDateTime(taskMap.lastMaintTaskEndDate),
    },
    {
      key: 'bug',
      label: '最近隐患',
      person: readByPath(bugMap, 'finderAccount.personName') || '',
      time: formatDateTime(bugMap.lastFindDate),
    },
    {
      key: 'repair',
      label: '最近维修',
      person: readByPath(taskMap, 'lastInspectTaskExecutorAccount.personName') || '',
      time: formatDateTime(taskMap.lastInspectTaskEndDate),
    },
  ];
});

const taskRows = computed(() => [
  { key: 'inspection', label: '巡检任务', count: toNumber(pickFirst(pendingNums.value, ['inspectTaskNum', 'patrolTaskNum', 'inspectionTaskNum'])), url: '/pages/stat-analysis/inspection-list' },
  { key: 'maintenance', label: '保养任务', count: toNumber(pickFirst(pendingNums.value, ['maintTaskNum', 'maintenanceTaskNum'])), url: '/pages/maintenance/maintenance' },
  { key: 'repair', label: '维修任务', count: toNumber(pickFirst(pendingNums.value, ['repairTaskNum'])), url: '/pages/repair/repair' },
]);

onLoad(options => {
  const code = decodeURIComponent(options?.code || '').trim();
  if (!code) {
    toastAndBack('扫码内容为空');
    return;
  }
  loadByCode(code);
});

async function loadByCode(code) {
  currentCode.value = code;
  loading.value = true;
  resetData();
  try {
    const res = await API.repair.queryEquipmentByCodeOrRfid({ code });
    const data = unwrapData(res);
    const row = Array.isArray(data) ? data[0] : data;
    if (!row || typeof row !== 'object' || !pickFirst(row, ['id', 'equipmentId', 'eqtId'])) {
      toastAndBack('未查询到设备');
      return;
    }
    setEquipment(row);
    await loadExtraData();
    createScanRecord();
  } catch (error) {
    console.error('[扫一扫] 查询设备失败:', error);
    toastAndBack(error?.message || error?.msg || '设备查询失败');
  } finally {
    loading.value = false;
  }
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

function buildStasParams() {
  const { startDate, endDate } = buildStasDateRange();
  // 与旧版 eqttask.js / comprehensiveStas 契约一致：用 levelCode 定位设备树节点，不传 id/eqtId
  return {
    levelCode: equipment.levelCode,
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

function scanAgain() {
  uni.scanCode({
    scanType: ['qrCode', 'barCode'],
    success: res => {
      const code = String(res.result || '').trim();
      if (!code) return;
      if (/signature/i.test(code)) {
        uni.showToast({ title: '签名流程暂未接入', icon: 'none' });
        return;
      }
      loadByCode(code);
    },
    fail: error => {
      if (error?.errMsg && !String(error.errMsg).includes('cancel')) {
        uni.showToast({ title: error.errMsg, icon: 'none' });
      }
    },
  });
}

function openQuickAction(item) {
  if (!canShowQuickAction(item)) {
    uni.showToast({ title: '暂无操作权限', icon: 'none' });
    return;
  }
  const query = buildScanDeviceQuery(equipment, currentCode.value, runningStatusText.value);
  uni.navigateTo({
    url: query ? `${item.url}?${query}` : item.url,
    fail: () => uni.showToast({ title: '页面打开失败', icon: 'none' }),
  });
}

function openTask(item) {
  if (item.key === 'inspection' && item.count <= 0) {
    uni.showToast({ title: '没有可执行的巡检任务！', icon: 'none' });
    return;
  }
  const keyword = encodeURIComponent(equipment.code || currentCode.value);
  const url = item.key === 'inspection'
    ? `${item.url}?keyword=${keyword}`
    : `${item.url}?keyword=${keyword}`;
  uni.navigateTo({
    url,
    fail: () => uni.showToast({ title: '页面打开失败', icon: 'none' }),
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
  uni.showToast({ title, icon: 'none' });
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

function normalizeRunningStatus(value) {
  const text = String(value || '').toUpperCase();
  if (text.includes('STOP') || text.includes('停')) return 'STOP';
  return 'RUN';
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
  height: calc(100vh - 88rpx);
  box-sizing: border-box;
}

.content-wrap {
  padding: 24rpx 24rpx 150rpx;
  box-sizing: border-box;
  background-color: #EEF3F9;
  border-radius: 14rpx 14rpx 0 0;
  height: calc(100vh - 176rpx);
}

.device-card,
.quick-card,
.info-card,
.task-card {
  background-color: #ffffff;
  border-radius: 14rpx;
  box-shadow: 0 6rpx 18rpx rgba(31, 67, 124, 0.08);
}

.device-card {
  min-height: 172rpx;
  padding: 34rpx 24rpx 28rpx 40rpx;
  display: flex;
  align-items: center;
  box-sizing: border-box;
  background:
    linear-gradient(154deg, rgba(255, 255, 255, 0.98) 0%, rgba(246, 250, 255, 0.98) 58%, rgba(232, 243, 255, 0.94) 100%),
    #ffffff;
}

.device-main {
  flex: 1;
  min-width: 0;
  padding-right: 24rpx;
  box-sizing: border-box;
}

.device-title-row {
  display: flex;
  align-items: center;
  min-width: 0;
}

.device-title {
  min-width: 0;
  max-width: 360rpx;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  color: #111111;
  font-size: 32rpx;
  font-weight: 600;
  line-height: 44rpx;
}

.status-tag {
  display: flex;
  padding: 0 8px;
  align-items: center;
  gap: 4rpx;
  border-radius: 4rpx;
  background: #1778fd1a;
  margin-left: 24rpx;

  span {
    line-height: 34rpx;
  }
}

.status-tag--run {
  color: #1677ff;
  background: #1778fd1a;
}

.status-tag--stop {
  color: #ff4d4f;
  background: rgba(255, 77, 79, 0.12);
}

.device-model {
  display: block;
  margin-top: 10rpx;
  color: #333333;
  font-size: 24rpx;
  line-height: 34rpx;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.device-image {
  width: 104rpx;
  height: 104rpx;
  border-radius: 4rpx;
  background: #eef3f7;
  flex-shrink: 0;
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

.section-head {
  height: 96rpx;
  display: flex;
  align-items: center;
}

.section-bar {
  width: 6rpx;
  height: 30rpx;
  border-radius: 3rpx;
  background: #1677ff;
  flex-shrink: 0;
}

.section-title {
  margin-left: 12rpx;
  color: #111111;
  font-size: 32rpx;
  font-weight: 600;
  line-height: 44rpx;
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

.scan-fab {
  position: fixed;
  right: 66rpx;
  bottom: calc(66rpx + env(safe-area-inset-bottom));
  width: 112rpx;
  height: 112rpx;
  border-radius: 56rpx;
  background: #3d91ff;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 10rpx 22rpx rgba(22, 119, 255, 0.32);
  z-index: 50;
}

.scan-fab--hover {
  opacity: 0.88;
}
</style>
