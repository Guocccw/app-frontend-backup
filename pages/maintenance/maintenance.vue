<template>
  <energy-page-shell title="设备保养" page-class="maintenance-page" header-class="maintenance-page__header" @back="goBack">
    <template #header>
      <view class="top-tabs">
        <view
          v-for="tab in pageTabs"
          :key="tab.key"
          class="top-tab"
          :class="{ 'top-tab--active': activeTab === tab.key }"
          @click="switchTab(tab.key)"
        >
          <text>{{ tab.label }}</text>
        </view>
      </view>
    </template>

    <view class="maintenance-content">
      <view class="search-box">
        <u-icon name="search" size="30rpx" color="#8a95a8"></u-icon>
        <input
          v-model="keyword"
          class="search-input"
          confirm-type="search"
          placeholder="搜索设备编号或设备名称"
          placeholder-class="search-placeholder"
          @confirm="reload"
        />
        <u-icon v-if="keyword" name="close-circle" size="30rpx" color="#a6b0c0" @click="clearSearch"></u-icon>
      </view>

      <maintenance-report-panel
        v-if="activeTab === 'report'"
        :stat="reportStat"
        :active-status="reportStatus"
        @status-change="onReportStatusChange"
      />

      <maintenance-status-filter
        v-if="activeTab === 'task'"
        v-model="taskStatus"
        :options="taskStatusOptions"
      />
      <maintenance-status-filter
        v-else
        v-model="reportStatus"
        :options="reportStatusOptions"
        @update:model-value="showStatusTip"
      />

      <scroll-view
        class="task-scroll"
        scroll-y
        lower-threshold="120"
        refresher-enabled
        :refresher-triggered="refreshing"
        @scrolltolower="loadMore"
        @refresherrefresh="onRefresh"
        @refresherrestore="refreshing = false"
      >
        <view v-if="loading && taskList.length === 0" class="loading-wrap">
          <u-loading-icon mode="circle" size="42"></u-loading-icon>
        </view>

        <u-empty
          v-else-if="filteredList.length === 0"
          mode="list"
          text="暂无保养任务"
          margin-top="100"
        ></u-empty>

        <template v-else>
          <view class="task-list">
            <maintenance-task-card
              v-for="task in filteredList"
              :key="task.id"
              :task="task"
              @click="openTask"
              @scan="scanTask"
            />
          </view>
          <view class="load-more">
            <text v-if="loadingMore">加载中...</text>
            <text v-else-if="noMore">没有更多了</text>
          </view>
        </template>

        <view class="safe-bottom"></view>
      </scroll-view>
    </view>

    <view v-if="activeTab === 'task'" class="add-button" @tap="createTask">
      <u-icon name="plus" color="#ffffff" size="44rpx"></u-icon>
    </view>
  </energy-page-shell>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import { onLoad, onShow } from '@dcloudio/uni-app';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user.js';
import EnergyPageShell from '@/components/energy-page-shell/energy-page-shell.vue';
import MaintenanceReportPanel from './components/maintenance-report-panel.vue';
import MaintenanceStatusFilter from './components/maintenance-status-filter.vue';
import MaintenanceTaskCard from './components/maintenance-task-card.vue';

const TASK_TYPE = 'BAOYANG';
const PAGE_SIZE = 10;
const TASK_STATUS_MAP = {
  XINJIAN: { text: '待派工', group: 'new' },
  DAIPAIGONG: { text: '待派工', group: 'new' },
  DAIZHIXING: { text: '待完成', group: 'todo' },
  DAIWANCHENG: { text: '待完成', group: 'todo' },
  YIZHIXING: { text: '已完成', group: 'done' },
  YIWANCHENG: { text: '已完成', group: 'done' },
  FINISHED: { text: '已完成', group: 'done' },
};

const userStore = userInfoStore();
const activeTab = ref('task');
const keyword = ref('');
const taskStatus = ref('ALL');
const reportStatus = ref('ALL');
const taskList = ref([]);
const taskStat = ref({});
const reportStat = ref({});
const loading = ref(false);
const loadingMore = ref(false);
const refreshing = ref(false);
const noMore = ref(false);
const currentPage = ref(0);
const hasLoaded = ref(false);
const overdueConfig = ref(readOverdueConfig());

const pageTabs = [
  { key: 'task', label: '保养任务' },
  { key: 'report', label: '保养报告' },
];

const taskStatusOptions = computed(() => [
  {
    key: 'ALL',
    label: '全部',
    count:
      Number(taskStat.value.xinJianNum || 0) +
      Number(taskStat.value.daiZhiXingNum || 0) +
      Number(taskStat.value.yiZhiXingNum || 0),
  },
  { key: 'DAIPAIGONG', label: '待派工', count: Number(taskStat.value.xinJianNum || 0) },
  { key: 'DAIZHIXING', label: '待完成', count: Number(taskStat.value.daiZhiXingNum || 0) },
  { key: 'YIZHIXING', label: '已完成', count: Number(taskStat.value.yiZhiXingNum || 0) },
]);

const reportStatusOptions = computed(() => [
  {
    key: 'ALL',
    label: '全部',
    count:
      Number(reportStat.value.soonExpiredNum || 0) +
      Number(reportStat.value.expiredNum || 0) +
      Number(reportStat.value.finishedNum || 0),
  },
  { key: 'EXPIRED', label: '已过期', count: Number(reportStat.value.expiredNum || 0) },
  { key: 'SOON', label: '即将到期', count: Number(reportStat.value.soonExpiredNum || 0) },
  { key: 'FINISHED', label: '已完成', count: Number(reportStat.value.finishedNum || 0) },
]);

const filteredList = computed(() => {
  const kw = keyword.value.trim().toLowerCase();
  return taskList.value.filter(item => {
    const matchKeyword =
      !kw ||
      item.equipmentCode.toLowerCase().includes(kw) ||
      item.equipmentName.toLowerCase().includes(kw);
    if (!matchKeyword) return false;
    if (activeTab.value === 'report') {
      return reportStatus.value === 'ALL' || item.reportStatus === reportStatus.value;
    }
    return true;
  });
});

watch([taskStatus, reportStatus], () => {
  reload();
});

onLoad(options => {
  if (options?.tab === 'report') {
    activeTab.value = 'report';
  }
  reload();
});

onShow(() => {
  if (hasLoaded.value) {
    reload();
  }
});

function readOverdueConfig() {
  const defaults = { yellowDays: 5, redDays: 10 };
  try {
    const merged = { ...defaults };
    const nacosConfig = uni.getStorageSync('nacosConfig') || uni.getStorageSync('appConfig') || {};
    const maintConfig =
      nacosConfig.maintenanceOverdueConfig ||
      nacosConfig.maintTaskOverdueConfig ||
      uni.getStorageSync('maintenanceOverdueConfig') ||
      {};
    const yellow =
      maintConfig.yellowDays ||
      maintConfig.warnDays ||
      uni.getStorageSync('MAINTENANCE_OVERDUE_YELLOW_DAYS');
    const red =
      maintConfig.redDays ||
      maintConfig.dangerDays ||
      uni.getStorageSync('MAINTENANCE_OVERDUE_RED_DAYS');
    if (Number(yellow) > 0) merged.yellowDays = Number(yellow);
    if (Number(red) > 0) merged.redDays = Number(red);
    return merged;
  } catch (error) {
    return defaults;
  }
}

function getCurrentOrgId() {
  return (
    userStore.userInfo?.orgUnit?.id ||
    userStore.userInfo?.currentOrgId ||
    userStore.userInfo?.orgId ||
    uni.getStorageSync('currentOrgId') ||
    uni.getStorageSync('orgId') ||
    ''
  );
}

function buildCondition() {
  const children = [
    { property: 'isDelete', value: [false], operator: 'EQ', connect: 'SINGLE', children: null },
    { property: 'taskType', value: [TASK_TYPE], operator: 'EQ', connect: 'SINGLE', children: null },
  ];
  const orgId = getCurrentOrgId();
  if (orgId) {
    children.unshift({
      property: 'orgId',
      value: [String(orgId)],
      operator: 'EQ',
      connect: 'SINGLE',
      children: null,
    });
  }
  return {
    property: null,
    value: null,
    type: null,
    operator: null,
    connect: 'AND',
    children,
  };
}

function buildTaskRequest() {
  const status = activeTab.value === 'report' ? reportToTaskStatus(reportStatus.value) : taskStatus.value;
  const isDone = status === 'YIZHIXING';
  const orders = [
    {
      property: activeTab.value === 'task' && isDone ? 'actualFinishDate' : 'scheduleStartDate',
      direction: activeTab.value === 'task' && isDone ? 'DESC' : 'ASC',
    },
  ];
  const data = {
    page: {
      orders,
      page: currentPage.value,
      size: PAGE_SIZE,
    },
    addition: {},
    condition: buildCondition(),
  };
  if (status && status !== 'ALL') {
    data.addition.status = status;
  }
  return data;
}

function reportToTaskStatus(status) {
  if (status === 'FINISHED') return 'YIZHIXING';
  return 'ALL';
}

function normalizeTask(item) {
  const equipment = item.equipment || item.equipmentDTO || item.eqt || {};
  const statusInfo = getStatusInfo(item.status);
  const scheduleTime = getTime(item.scheduleStartDate || item.planStartDate || item.planTime);
  const finishTime = getTime(item.actualFinishDate || item.finishDate || item.completedTime);
  const reportStatus = getReportStatus(scheduleTime, finishTime);
  const overdue = getOverdue(scheduleTime, finishTime);
  const scanMode = String(item.identifyMode || item.recognitionMode || item.scanMode || '').toUpperCase();

  return {
    id: item.id || item.taskId || item.code,
    code: item.code,
    status: item.status,
    statusText: activeTab.value === 'report' ? getReportStatusText(reportStatus) : statusInfo.text,
    statusGroup: activeTab.value === 'report' && reportStatus === 'FINISHED' ? 'done' : statusInfo.group,
    equipmentCode: equipment.code || item.equipmentCode || '设备编号',
    equipmentName: equipment.name || item.equipmentName || '设备名称',
    scheduleTime,
    finishTime,
    scheduleTimeText: formatDateTime(scheduleTime),
    finishTimeText: finishTime ? formatDateTime(finishTime) : '',
    overdueLevel: item.maintenanceTaskAlarmSeverityCode === 2 ? 'red' : item.maintenanceTaskAlarmSeverityCode === 1 ? 'yellow' : overdue.level,
    overdueText: item.maintenanceTaskAlarmSeverityMsg || overdue.text,
    normalTip: reportStatus === 'SOON' ? '即将到期' : '未超期',
    reportStatus,
    scanIcon: scanMode.includes('RFID') ? 'tags' : 'scan',
    scanText: scanMode.includes('RFID') ? 'RFID' : '二维码',
    raw: item,
  };
}

function getStatusInfo(status) {
  return TASK_STATUS_MAP[String(status || '').toUpperCase()] || { text: status || '未知', group: 'todo' };
}

function getReportStatus(scheduleTime, finishTime) {
  if (finishTime) return 'FINISHED';
  if (scheduleTime && scheduleTime < Date.now()) return 'EXPIRED';
  return 'SOON';
}

function getReportStatusText(status) {
  const map = {
    FINISHED: '已完成',
    EXPIRED: '已过期',
    SOON: '即将到期',
  };
  return map[status] || '未知';
}

function getOverdue(scheduleTime, finishTime) {
  if (!scheduleTime || finishTime) return { level: '', text: '' };
  const overdueDays = Math.floor((Date.now() - scheduleTime) / 86400000);
  if (overdueDays <= 0) return { level: '', text: '' };
  if (overdueDays > overdueConfig.value.redDays) {
    return { level: 'red', text: `任务逾期${overdueDays}天` };
  }
  if (overdueDays > overdueConfig.value.yellowDays) {
    return { level: 'yellow', text: `任务逾期${overdueDays}天` };
  }
  return { level: '', text: '' };
}

function getTime(value) {
  if (!value) return 0;
  if (typeof value === 'number') return value;
  const parsed = new Date(value).getTime();
  return Number.isFinite(parsed) ? parsed : 0;
}

function formatDateTime(value) {
  if (!value) return '--';
  const date = new Date(value);
  const pad = num => String(num).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

async function loadStats() {
  const condition = { condition: buildCondition() };
  const taskStatRes = await API.maintenance.getMaintTaskStatNumByCurrentUser({});
  taskStat.value = taskStatRes.data || {};
  const reportStatRes = await API.maintenance.getMaintReminder(condition);
  reportStat.value = reportStatRes.data || {};
}

async function fetchTasks(isRefresh = false) {
  if (isRefresh) {
    currentPage.value = 0;
    taskList.value = [];
    noMore.value = false;
  }
  if (loading.value || loadingMore.value) return;
  if (currentPage.value === 0) loading.value = true;
  else loadingMore.value = true;

  try {
    await loadStats();
    const res = await API.maintenance.getMaintTasks(buildTaskRequest());
    const rows = (res.data || []).map(normalizeTask);
    taskList.value = currentPage.value === 0 ? rows : [...taskList.value, ...rows];
    const pageable = res.pageable || {};
    noMore.value =
      rows.length < PAGE_SIZE ||
      (pageable.totalPages ? currentPage.value >= pageable.totalPages - 1 : false);
    hasLoaded.value = true;
  } catch (error) {
    console.error('[设备保养] 加载失败:', error);
    uni.showToast({ title: '加载保养任务失败，请检查网络', icon: 'none' });
    if (currentPage.value === 0) taskList.value = [];
    noMore.value = true;
  } finally {
    loading.value = false;
    loadingMore.value = false;
    refreshing.value = false;
  }
}

function reload() {
  fetchTasks(true);
}

function loadMore() {
  if (noMore.value || loading.value || loadingMore.value) return;
  currentPage.value += 1;
  fetchTasks(false);
}

function onRefresh() {
  refreshing.value = true;
  reload();
}

function clearSearch() {
  keyword.value = '';
  reload();
}

function switchTab(tab) {
  if (activeTab.value === tab) return;
  activeTab.value = tab;
  reload();
}

function onReportStatusChange(status) {
  reportStatus.value = status;
  showStatusTip(status);
}

function showStatusTip(status) {
  const tips = {
    ALL: '显示全部保养任务',
    EXPIRED: '计划时间已早于当前时间且未完成',
    SOON: '计划时间晚于当前时间且未完成',
    FINISHED: '已记录完成时间的任务',
  };
  if (tips[status]) {
    uni.showToast({ title: tips[status], icon: 'none' });
  }
}

function openTask(task) {
  const isDispatch = ['XINJIAN', 'DAIPAIGONG'].includes(String(task.status || '').toUpperCase());
  const isFinished = task.reportStatus === 'FINISHED' || task.statusGroup === 'done';
  const url = isDispatch
    ? `/pages/maintenance/maintenance-dispatch?id=${task.id}`
    : isFinished
      ? `/pages/maintenance/maintenance-detail?id=${task.id}`
      : `/pages/maintenance/maintenance-handle?id=${task.id}`;
  uni.navigateTo({
    url,
    fail: () => uni.showToast({ title: '详情页暂未接入', icon: 'none' }),
  });
}

function scanTask(task) {
  uni.scanCode({
    scanType: task.scanText === '二维码' ? ['qrCode'] : undefined,
    success: () => {
      uni.showToast({ title: '识别成功', icon: 'success' });
    },
    fail: () => {
      uni.showToast({ title: `${task.scanText}识别失败`, icon: 'none' });
    },
  });
}

function createTask() {
  uni.navigateTo({
    url: '/pages/maintenance/maintenance-dispatch',
    fail: () => uni.showToast({ title: '打开派工页面失败', icon: 'none' }),
  });
}

function goBack() {
  uni.navigateBack({
    fail: () => uni.switchTab({ url: '/pages/home/home' }),
  });
}
</script>

<style lang="scss" scoped>
.maintenance-page {
  --app-page-bg: #f4f7fb;
}

:deep(.maintenance-page__header) {
  padding-bottom: 26rpx;
}

.top-tabs {
  margin: 20rpx 32rpx 0;
  height: 72rpx;
  padding: 6rpx;
  border-radius: 8rpx;
  background: rgba(255, 255, 255, 0.2);
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8rpx;
}

.top-tab {
  border-radius: 6rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(255, 255, 255, 0.82);
  font-size: 28rpx;
}

.top-tab--active {
  color: #1677ff;
  background: #ffffff;
  font-weight: 600;
}

.maintenance-content {
  height: calc(100vh - 236rpx);
  padding: 20rpx 24rpx 0;
  display: flex;
  flex-direction: column;
  gap: 18rpx;
}

.search-box {
  height: 72rpx;
  padding: 0 22rpx;
  border-radius: 8rpx;
  background: #ffffff;
  display: flex;
  align-items: center;
  gap: 14rpx;
  border: 1rpx solid #e6edf6;
}

.search-input {
  flex: 1;
  min-width: 0;
  color: #1f2a3d;
  font-size: 27rpx;
}

.search-placeholder {
  color: #a6b0c0;
}

.task-scroll {
  flex: 1;
  min-height: 0;
}

.task-list {
  display: flex;
  flex-direction: column;
  gap: 18rpx;
  padding-bottom: 8rpx;
}

.loading-wrap {
  padding-top: 120rpx;
  display: flex;
  justify-content: center;
}

.load-more {
  height: 70rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #8a95a8;
  font-size: 24rpx;
}

.safe-bottom {
  height: 140rpx;
}

.add-button {
  position: fixed;
  right: 36rpx;
  bottom: calc(44rpx + env(safe-area-inset-bottom));
  width: 96rpx;
  height: 96rpx;
  border-radius: 50%;
  background: #1677ff;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 12rpx 28rpx rgba(22, 119, 255, 0.32);
}
</style>
