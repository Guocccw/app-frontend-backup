<template>
  <view class="scan-result-page">
    <custom-nav-bar title="扫一扫" bg-color="transparent" tint-color="#111111" :blur="false" />

    <view v-if="loading" class="loading-wrap">
      <u-loading-icon mode="circle" size="40" />
    </view>

    <scroll-view v-else class="page-scroll" scroll-y :show-scrollbar="false">
      <view class="content-wrap">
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
            :hover-stay-time="100" @tap="showPending(item.label)">
            <view class="quick-icon">
              <u-icon :name="item.icon" size="44rpx" color="#1677ff" />
            </view>
            <text class="quick-label">{{ item.label }}</text>
          </view>
        </view>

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

const userStore = userInfoStore();
const fallbackImage = '/static/image/image.png';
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

const quickActions = [
  { key: 'inspection', label: '快速巡检', icon: 'scan' },
  { key: 'maintenance', label: '快速保养', icon: 'setting' },
  { key: 'repair', label: '快速报修', icon: 'edit-pen' },
];

const deviceTitle = computed(() => {
  if (!equipment.code && !equipment.name) return '--';
  return equipment.code ? `${equipment.code} ${equipment.name || ''}`.trim() : equipment.name;
});

const runningStatusText = computed(() => {
  const status = normalizeRunningStatus(runningStatus.value || equipment.raw?.runningStatusEnum || equipment.raw?.status);
  return status === 'STOP' ? '停止' : '运行';
});

const runningStatusClass = computed(() => (runningStatusText.value === '停止' ? 'stop' : 'run'));

const infoRows = computed(() => [
  {
    key: 'patrol',
    label: '最近巡检',
    person: pickFirst(stas.value, ['latestPatrolPerson', 'latestPatrolAccountName', 'patrolPerson', 'patrolAccountName']),
    time: formatDateTime(pickFirst(stas.value, ['latestPatrolTime', 'latestPatrolDate', 'patrolTime'])),
  },
  {
    key: 'maint',
    label: '最近保养',
    person: pickFirst(stas.value, ['latestMaintPerson', 'latestMaintAccountName', 'maintPerson', 'maintAccountName']),
    time: formatDateTime(pickFirst(stas.value, ['latestMaintTime', 'latestMaintDate', 'maintTime'])),
  },
  {
    key: 'bug',
    label: '最近隐患',
    person: pickFirst(stas.value, ['latestBugPerson', 'latestBugAccountName', 'bugPerson', 'bugAccountName']),
    time: formatDateTime(pickFirst(stas.value, ['latestBugTime', 'latestBugDate', 'bugTime'])),
  },
  {
    key: 'repair',
    label: '最近维修',
    person: pickFirst(stas.value, ['latestRepairPerson', 'latestRepairAccountName', 'repairPerson', 'repairAccountName']),
    time: formatDateTime(pickFirst(stas.value, ['latestRepairTime', 'latestRepairDate', 'repairTime'])),
  },
]);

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
  return {
    id: equipment.id,
    eqtId: equipment.id,
    orgId: equipment.orgId || getOrgId(),
    nodeType: 'EQT',
    levelCode: equipment.levelCode || null,
    hasChild: false,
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
  equipment.model = stringifyLabel(pickFirst(row, ['model', 'spec', 'equipmentModel.name', 'equipmentModel', 'modelNo']));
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

function showPending(label) {
  uni.showToast({ title: `${label}暂未开放`, icon: 'none' });
}

function openTask(item) {
  const keyword = encodeURIComponent(equipment.code || currentCode.value);
  const url = item.key === 'inspection'
    ? `${item.url}?keyword=${keyword}`
    : `${item.url}?keyword=${keyword}`;
  uni.navigateTo({
    url,
    fail: () => uni.showToast({ title: '页面打开失败', icon: 'none' }),
  });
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
  background:
    linear-gradient(180deg, #dceeff 0%, rgba(238, 243, 247, 0) 300rpx),
    $appBgColor;
  box-sizing: border-box;
  font-family: "PingFang SC", sans-serif;
  overflow: hidden;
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
  min-width: 64rpx;
  height: 36rpx;
  margin-left: 16rpx;
  padding: 0 12rpx;
  border-radius: 4rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24rpx;
  line-height: 36rpx;
  box-sizing: border-box;
}

.status-tag--run {
  color: #1677ff;
  background: rgba(22, 119, 255, 0.12);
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
  font-size: 28rpx;
  line-height: 40rpx;
  text-align: right;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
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
