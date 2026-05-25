<template>
  <app-page-shell
    title="设备保养"
    page-class="maintenance-page"
    header-class="maintenance-page__header"
    nav-tint-color="#1f1f1f"
    nav-bg-color="transparent"
    @back="goBack"
  >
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

      <view class="search-row">
        <view class="search-box">
          <u-icon name="search" size="36rpx" color="#222222"></u-icon>
          <input
            v-model="keyword"
            class="search-input"
            confirm-type="search"
            placeholder="请输入设备编码或设备名称"
            placeholder-class="search-placeholder"
            @confirm="reload"
          />
          <u-icon v-if="keyword" name="close-circle" size="30rpx" color="#a6b0c0" @click="clearSearch"></u-icon>
        </view>
        <view class="search-scan" @tap="scanByKeyword">
          <u-icon name="scan" size="48rpx" color="#4f94ff"></u-icon>
        </view>
      </view>
    </template>

    <view class="maintenance-content">
      <maintenance-report-panel
        v-if="activeTab === 'report'"
        :stat="reportStat"
        :active-status="reportStatus"
        @status-change="onReportStatusChange"
      />

      <view class="status-filter-wrap">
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
      </view>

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

        <view v-else-if="filteredList.length === 0" class="empty-wrap">
          <u-empty
            mode="list"
            text="暂无保养任务"
            margin-top="0"
          ></u-empty>
        </view>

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
  </app-page-shell>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import { onLoad, onShow } from '@dcloudio/uni-app';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user.js';
import AppPageShell from '@/components/app-page-shell/app-page-shell.vue';
import MaintenanceReportPanel from './components/maintenance-report-panel.vue';
import MaintenanceStatusFilter from './components/maintenance-status-filter.vue';
import MaintenanceTaskCard from './components/maintenance-task-card.vue';

const TASK_TYPE = 'BAOYANG';
const PAGE_SIZE = 10;
const TASK_STATUS_MAP = {
  XINJIAN: { text: '待派工', group: 'new' },
  DAIPAIGONG: { text: '待派工', group: 'new' },
  DAIZHIXING: { text: '待完工', group: 'todo' },
  DAIWANCHENG: { text: '待完工', group: 'todo' },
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
  { key: 'DAIZHIXING', label: '待完工', count: Number(taskStat.value.daiZhiXingNum || 0) },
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

function scanByKeyword() {
  uni.scanCode({
    success: result => {
      keyword.value = result.result || '';
      reload();
    },
    fail: () => {
      uni.showToast({ title: '扫码失败', icon: 'none' });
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
  --app-page-bg: #f5f5f5;
  --app-page-header-gradient:
    radial-gradient(circle at 9% 0%, rgba(203, 235, 255, 0.6) 0, rgba(203, 235, 255, 0) 34%),
    radial-gradient(circle at 91% 0%, rgba(232, 224, 255, 0.66) 0, rgba(232, 224, 255, 0) 36%),
    linear-gradient(180deg, #ffffff 0%, #ffffff 78%, #f9f9fb 100%);
  height: 100vh;
  padding-bottom: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  font-family: "PingFang SC", sans-serif;
  box-sizing: border-box;
}

:deep(.maintenance-page__header) {
  padding-top: 0;
  padding-bottom: 0;
  border-bottom: 0;
  flex-shrink: 0;
}

.top-tabs {
  margin: 0;
  height: 72rpx;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0;
  border-bottom: 1rpx solid #e8e8e8;
  box-sizing: border-box;
}

.top-tab {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #6e6e6e;
  font-size: 30rpx;
  font-weight: 600;
}

.top-tab--active {
  color: #1677ff;
}

.top-tab--active::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1rpx;
  height: 3rpx;
  background: #1677ff;
}

.maintenance-content {
  flex: 1;
  min-height: 0;
  padding: 0 20rpx;
  background: #f5f5f5;
  display: flex;
  flex-direction: column;
  gap: 0;
  box-sizing: border-box;
}

.search-row {
  display: flex;
  align-items: center;
  gap: 24rpx;
  height: 88rpx;
  padding: 12rpx 24rpx 10rpx;
  background: #ffffff;
  border-bottom: 1rpx solid #eeeeee;
  box-sizing: border-box;
}

.search-box {
  flex: 1;
  min-width: 0;
  height: 64rpx;
  padding: 0 24rpx;
  border-radius: 12rpx;
  background: #f5f6fa;
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.search-scan {
  width: 64rpx;
  height: 64rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.search-input {
  flex: 1;
  min-width: 0;
  color: #1f2a3d;
  font-size: 28rpx;
}

.search-placeholder {
  color: #9a9a9a;
}

.task-scroll {
  flex: 1;
  min-height: 0;
}

.status-filter-wrap {
  margin: 0 -20rpx;
  background: #f5f5f5;
}

.task-list {
  display: flex;
  flex-direction: column;
  gap: 18rpx;
  padding: 20rpx 0 8rpx;
}

.loading-wrap {
  padding-top: 120rpx;
  display: flex;
  justify-content: center;
}

.empty-wrap {
  min-height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding-bottom: 220rpx;
  box-sizing: border-box;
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
  height: calc(132rpx + env(safe-area-inset-bottom));
}

.add-button {
  position: fixed;
  right: 36rpx;
  bottom: calc(44rpx + env(safe-area-inset-bottom));
  width: 112rpx;
  height: 112rpx;
  border-radius: 50%;
  background: linear-gradient(138deg, #64a7ff 14.82%, #1d7fff 70.31%);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8rpx 16rpx rgba(22, 61, 112, 0.3);
}
</style>
