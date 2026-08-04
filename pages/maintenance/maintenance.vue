<template>
  <app-page-shell :title="pageTitle" page-class="maintenance-page" header-class="maintenance-page__header"
    nav-tint-color="#1f1f1f" nav-bg-color="transparent" :nav-blur="false" @back="goBack">
    <template #header>
      <view class="top-tabs">
        <view v-for="tab in pageTabs" :key="tab.key" class="top-tab"
          :class="{ 'top-tab--active': activeTab === tab.key }" @click="switchTab(tab.key)">
          <text>{{ tab.label }}</text>
        </view>
      </view>

      <view v-if="activeTab === 'task'" class="search-row">
        <view class="search-box">
          <u-icon name="search" size="36rpx" color="#222222"></u-icon>
          <input v-model="keyword" class="search-input" confirm-type="search" :placeholder="$t('device.repairTaskBugNoSearchPh')"
            placeholder-class="search-placeholder" @confirm="reload" />
          <u-icon v-if="keyword" name="close-circle" size="30rpx" color="#a6b0c0" @click="clearSearch"></u-icon>
        </view>
        <view class="search-scan" @tap="scanByKeyword">
          <u-icon name="scan" size="48rpx" color="#4f94ff"></u-icon>
        </view>
      </view>
    </template>

    <view class="maintenance-content">
      <maintenance-report-panel v-if="activeTab === 'report'" :stat="displayReportStat" />

      <view class="status-filter-wrap" :class="{ 'status-filter-wrap--report': activeTab === 'report' }">
        <maintenance-status-filter v-if="activeTab === 'task'" v-model="taskStatus" :options="taskStatusOptions" />
        <maintenance-status-filter v-else v-model="reportStatus" :options="reportStatusOptions"
          :show-count="false" />
      </view>

      <z-paging
        ref="pagingRef"
        v-model="taskList"
        class="task-scroll"
        :fixed="false"
        :auto="false"
        :default-page-size="PAGE_SIZE"
        :empty-view-text="$t('device.maintTaskEmpty')"
        :empty-view-fixed="true"
        :empty-view-style="emptyViewStyle"
        :empty-view-img-style="emptyViewImgStyle"
        :empty-view-title-style="emptyViewTitleStyle"
        @query="queryList"
      >
        <view class="task-list">
          <maintenance-task-card v-for="task in filteredList" :key="task.id" :task="task" @click="openTask"
            @scan="scanTask" />
        </view>
        <view class="safe-bottom"></view>
      </z-paging>
    </view>

    <view v-if="activeTab === 'task'" class="add-button" @tap="createTask">
      <u-icon name="plus" color="#ffffff" size="44rpx"></u-icon>
    </view>
  </app-page-shell>
  <custom-global-modal />
</template>

<script setup>

import { useI18n } from 'vue-i18n';
import { computed, nextTick, ref, watch } from 'vue';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user.js';
import AppPageShell from '@/components/app-page-shell/app-page-shell.vue';
import MaintenanceReportPanel from './components/maintenance-report-panel.vue';
import MaintenanceStatusFilter from './components/maintenance-status-filter.vue';
import MaintenanceTaskCard from './components/maintenance-task-card.vue';
import zPaging from '@/uni_modules/z-paging/components/z-paging/z-paging.vue';
const { t } = useI18n();

const TASK_TYPE = 'BAOYANG';
const PAGE_SIZE = 10;
const TASK_STATUS_MAP = {
  XINJIAN: { text: t('device.repairStatusDispatch'), group: 'new' },
  DAIZHIXING: { text: t('device.maintDetailPendingComplete'), group: 'todo' },
  YIZHIXING: { text: t('device.maintReportCompleted'), group: 'done' },
  // 兼容历史或别名状态码
  DAIPAIGONG: { text: t('device.repairStatusDispatch'), group: 'new' },
  DAIWANCHENG: { text: t('device.maintDetailPendingComplete'), group: 'todo' },
  YIWANCHENG: { text: t('device.maintReportCompleted'), group: 'done' },
  FINISHED: { text: t('device.maintReportCompleted'), group: 'done' },
};

const userStore = userInfoStore();
const pagingRef = ref(null);
const activeTab = ref('task');
const keyword = ref('');
const taskStatus = ref('ALL');
const reportStatus = ref('ALL');
const taskList = ref([]);
const taskStat = ref({});
const reportStat = ref({});
const hasLoaded = ref(false);
const overdueConfig = ref(readOverdueConfig());
const emptyViewStyle = {
  width: '100%',
  height: '100%',
  padding: '0',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  boxSizing: 'border-box',
};
const emptyViewImgStyle = {
  width: '220rpx',
  height: '220rpx',
};
const emptyViewTitleStyle = {
  marginTop: '8rpx',
  color: '#9aa3b2',
  fontSize: '24rpx',
  textAlign: 'center',
};

const pageTitle = computed(() =>
  activeTab.value === 'report' ? t('device.maintReportTitle') : t('device.maintTaskPageTitle')
);

const pageTabs = [
  { key: 'task', label: t('device.maintTaskListTitle') },
  { key: 'report', label: t('device.maintReportTitle') },
];

const taskStatusOptions = computed(() => [
  {
    key: 'ALL',
    label: t('common.all'),
    count:
      Number(taskStat.value.xinJianNum || 0) +
      Number(taskStat.value.daiZhiXingNum || 0) +
      Number(taskStat.value.yiZhiXingNum || 0),
  },
  { key: 'XINJIAN', label: t('device.repairStatusDispatch'), count: Number(taskStat.value.xinJianNum || 0) },
  { key: 'DAIZHIXING', label: t('device.maintDetailPendingComplete'), count: Number(taskStat.value.daiZhiXingNum || 0) },
  { key: 'YIZHIXING', label: t('device.maintReportCompleted'), count: Number(taskStat.value.yiZhiXingNum || 0) },
]);

const reportStatusOptions = computed(() => [
  {
    key: 'ALL',
    label: t('common.all'),
    count: getReportTotal(displayReportStat.value),
  },
  { key: 'EXPIRED', label: t('device.maintReportExpired'), count: Number(displayReportStat.value.expiredNum || 0) },
  { key: 'SOON', label: t('device.maintStatSoonExpired'), count: Number(displayReportStat.value.soonExpiredNum || 0) },
  { key: 'FINISHED', label: t('device.maintReportCompleted'), count: Number(displayReportStat.value.finishedNum || 0) },
]);

const filteredList = computed(() => {
  const kw = keyword.value.trim().toLowerCase();
  return taskList.value.filter(item => {
    const matchKeyword =
      !kw ||
      (item.code || '').toLowerCase().includes(kw) ||
      item.equipmentCode.toLowerCase().includes(kw) ||
      item.equipmentName.toLowerCase().includes(kw);
    if (!matchKeyword) return false;
    if (activeTab.value === 'report') {
      return reportStatus.value === 'ALL' || item.reportStatus === reportStatus.value;
    }
    return true;
  });
});

/**
 * 搜索时一次性拉取全部匹配数据（避免分页导致统计缺失），无关键字时维持正常分页
 */
const effectivePageSize = computed(() => (keyword.value.trim() ? 1000 : PAGE_SIZE));

/**
 * 报表面板统计：统一从前端已过滤的列表(filteredList)汇总，
 * 不依赖后端统计/列表接口是否按 condition 过滤，保证面板数字、
 * 顶部筛选计数与下方列表三处一致，且随搜索关键字正确变化。
 */
const displayReportStat = computed(() => {
  const kw = keyword.value.trim();
  if (!kw) return reportStat.value;
  const counts = { expiredNum: 0, soonExpiredNum: 0, finishedNum: 0 };
  for (const item of filteredList.value) {
    const rs = item.reportStatus;
    if (rs === 'EXPIRED') counts.expiredNum += 1;
    else if (rs === 'SOON') counts.soonExpiredNum += 1;
    else if (rs === 'FINISHED') counts.finishedNum += 1;
  }
  return counts;
});

watch([taskStatus, reportStatus], () => {
  reload();
});

onLoad(async options => {
  if (options?.tab === 'report') {
    activeTab.value = 'report';
  }
  if (options?.keyword) {
    keyword.value = decodeURIComponent(options.keyword);
  }
  await nextTick();
  pagingRef.value?.reload();
});

onShow(() => {
  if (hasLoaded.value) {
    pagingRef.value?.reload();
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

function getReportTotal(stat = {}) {
  const explicitTotal = [
    stat.totalNum,
    stat.allNum,
    stat.totalCount,
    stat.count,
    stat.total,
  ].find(value => value !== undefined && value !== null && value !== '');
  if (explicitTotal !== undefined) return Number(explicitTotal || 0);
  return (
    Number(stat.soonExpiredNum || 0) +
    Number(stat.expiredNum || 0) +
    Number(stat.finishedNum || 0)
  );
}

function buildKeywordCondition(kw) {
  const keyword = (kw || '').trim();
  if (!keyword) return null;
  // 输入框关键字：设备编码 / 设备名称 / 任务单号 模糊匹配
  return {
    property: null,
    value: null,
    type: null,
    operator: null,
    connect: 'OR',
    children: [
      { property: 'equipment.code', value: [keyword], operator: 'LIKE', connect: 'SINGLE', children: null },
      { property: 'equipment.name', value: [keyword], operator: 'LIKE', connect: 'SINGLE', children: null },
      { property: 'code', value: [keyword], operator: 'LIKE', connect: 'SINGLE', children: null },
    ],
  };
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
  const keywordCondition = buildKeywordCondition(keyword.value);
  if (keywordCondition) {
    children.push(keywordCondition);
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

function buildTaskRequest(pageIndex = 0) {
  const status = taskStatus.value;
  const isDone = status === 'YIZHIXING';
  const orders = [
    {
      property: isDone ? 'maintTaskEndDate' : 'scheduleStartDate',
      direction: isDone ? 'DESC' : 'ASC',
    },
  ];
  const data = {
    page: {
      orders,
      page: pageIndex,
      size: effectivePageSize.value,
    },
    addition: {},
    condition: buildCondition(),
  };
  if (status && status !== 'ALL') {
    data.addition.status = status;
  }
  return data;
}

function buildReportRequest(pageIndex = 0) {
  const timeLimit = reportToTimeLimit(reportStatus.value);
  const condition = buildCondition();
  const orders = [
    {
      property: reportStatus.value === 'FINISHED' ? 'maintTaskEndDate' : 'scheduleStartDate',
      direction: 'DESC',
    },
  ];
  const data = {
    page: {
      orders,
      page: pageIndex,
      size: effectivePageSize.value,
    },
    addition: {},
    condition,
  };
  if (timeLimit) {
    data.addition.timeLimit = timeLimit;
  }
  return data;
}

function reportToTimeLimit(status) {
  const map = {
    SOON: 'soonExpired',
    EXPIRED: 'expired',
    FINISHED: 'finished',
  };
  return map[status] || '';
}

function timeLimitToReportStatus(timeLimit) {
  const map = {
    soonExpired: 'SOON',
    expired: 'EXPIRED',
    finished: 'FINISHED',
  };
  return map[timeLimit] || '';
}

function normalizeTask(item, forcedReportStatus = '') {
  const equipment = item.equipment || item.equipmentDTO || item.eqt || {};
  const statusInfo = getStatusInfo(item.status);
  const scheduleTime = getTime(item.scheduleStartDate || item.planStartDate || item.planTime);
  const scheduleEndTime = getTime(item.scheduleEndDate || item.planEndDate || item.planEndTime);
  const finishTime = getTime(item.actualFinishDate || item.maintTaskEndDate || item.finishDate || item.completedTime);
  const reportStatus = forcedReportStatus || getReportStatus(item, scheduleTime, scheduleEndTime, finishTime);
  const overdue = getOverdue(scheduleTime, finishTime);
  const serverOverdueLevel = item.maintenanceTaskAlarmSeverityCode === 2 ? 'red' : item.maintenanceTaskAlarmSeverityCode === 1 ? 'yellow' : '';
  const scanMode = String(item.identifyMode || item.recognitionMode || item.scanMode || '').toUpperCase();

  return {
    id: item.id || item.taskId || item.code,
    code: item.code,
    status: item.status,
    statusText: activeTab.value === 'report' ? getReportStatusText(reportStatus) : statusInfo.text,
    statusGroup: activeTab.value === 'report' ? getReportStatusGroup(reportStatus) : statusInfo.group,
    equipmentCode: equipment.code || item.equipmentCode || t('device.deviceCode'),
    equipmentName: equipment.name || item.equipmentName || t('device.deviceName'),
    scheduleTime,
    finishTime,
    scheduleTimeText: formatDateTime(scheduleTime),
    finishTimeText: finishTime ? formatDateTime(finishTime) : '',
    reportFinishTimeText: formatDateTime(finishTime || scheduleTime),
    showFinishLine: activeTab.value === 'report',
    overdueLevel: scheduleTime ? overdue.level : serverOverdueLevel,
    overdueText: item.maintenanceTaskAlarmSeverityMsg || overdue.text,
    normalTip: reportStatus === 'SOON' ? '即将到期' : '未超期',
    reportStatus,
    scanIcon: scanMode.includes('RFID') ? 'tags' : 'scan',
    scanText: scanMode.includes('RFID') ? 'RFID' : '二维码',
    raw: item,
  };
}

function getStatusInfo(status) {
  return TASK_STATUS_MAP[String(status || '').toUpperCase()] || { text: status || t('common.unknown'), group: 'todo' };
}

function getReportStatus(item, scheduleTime, scheduleEndTime, finishTime) {
  if (finishTime) return 'FINISHED';

  const explicitStatus = getExplicitReportStatus(item);
  if (explicitStatus) return explicitStatus;

  // “即将到期 / 已过期”按计划结束时间（到期口径）判定；
  // 若后端未返回结束时间，则降级使用计划开始时间兜底。
  const now = Date.now();
  const dueTime = scheduleEndTime || scheduleTime || 0;

  if (dueTime) {
    if (dueTime < now) return 'EXPIRED';
    const diffDays = Math.ceil((dueTime - now) / 86400000);
    // diffDays <= yellowDays 认为“即将到期”，否则归为“即将到期”（提醒列表通常只会返回临期数据）
    if (diffDays <= Number(overdueConfig.value.yellowDays || 0)) return 'SOON';
    return 'SOON';
  }

  return 'SOON';
}

function getExplicitReportStatus(item) {
  const rawStatus = String(
    item.timeLimitType ||
    item.timeLimitStatus ||
    item.reminderStatus ||
    item.maintReminderStatus ||
    item.reportStatus ||
    item.expireStatus ||
    ''
  ).toUpperCase();

  if (['FINISHED', 'YIZHIXING', 'YIWANCHENG', 'DONE', 'COMPLETED'].includes(rawStatus)) {
    return 'FINISHED';
  }
  if (['1', 'SOON', 'SOON_EXPIRED', 'SOONEXPIRED', 'WILL_EXPIRE', 'BECOME_DUE', '即将到期'].includes(rawStatus)) {
    return 'SOON';
  }
  if (['2', 'EXPIRED', 'OVERDUE', 'TIMEOUT', 'PAST_DUE', '已过期', '已到期'].includes(rawStatus)) {
    return 'EXPIRED';
  }

  if (item.soonExpiredFlag === true || item.becomeDueFlag === true) return 'SOON';
  if (item.expiredFlag === true || item.overdueFlag === true) return 'EXPIRED';

  const severityCode = Number(item.maintenanceTaskAlarmSeverityCode);
  if (severityCode === 2) return 'EXPIRED';
  if (severityCode === 1) return 'SOON';

  const alarmText = String(
    item.maintenanceTaskAlarmSeverityMsg ||
    item.timeLimitMsg ||
    item.reminderText ||
    item.alarmText ||
    ''
  );
  if (/即将|临近|将到期/.test(alarmText)) return 'SOON';
  if (/已过期|过期|逾期|超期|已到期/.test(alarmText)) return 'EXPIRED';

  return '';
}

function getReportStatusText(status) {
  const map = {
    FINISHED: '已完工',
    EXPIRED: '已过期',
    SOON: '即将到期',
  };
  return map[status] || t('common.unknown');
}

function getReportStatusGroup(status) {
  const map = {
    FINISHED: 'done',
    EXPIRED: 'expired',
    SOON: 'soon',
  };
  return map[status] || 'todo';
}

function getOverdue(scheduleTime, finishTime) {
  if (!scheduleTime || finishTime) return { level: '', text: '' };
  const elapsedDays = (Date.now() - scheduleTime) / 86400000;
  const overdueDays = Math.floor(elapsedDays);
  if (elapsedDays <= 0) return { level: '', text: '' };
  if (elapsedDays > overdueConfig.value.redDays) {
    return { level: 'red', text: `任务逾期${overdueDays}天` };
  }
  if (elapsedDays > overdueConfig.value.yellowDays) {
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

async function queryList(pageNo, pageSize) {
  try {
    await loadStats();
    const pageIndex = pageNo - 1;
    const isReport = activeTab.value === 'report';
    const isReportAll = isReport && reportStatus.value === 'ALL';
    const request = isReport ? buildReportRequest(pageIndex) : buildTaskRequest(pageIndex);
    const res = isReport
      ? isReportAll
        ? await API.maintenance.getMaintTasks(request)
        : await API.maintenance.getMaintTasksByTimeLimit(request)
      : await API.maintenance.getMaintTasks(request);
    const forcedReportStatus = isReport && !isReportAll ? timeLimitToReportStatus(request.addition.timeLimit) : '';
    const rows = (res.data || []).map(item => normalizeTask(item, forcedReportStatus));
    hasLoaded.value = true;
    pagingRef.value?.complete(rows);
  } catch (error) {
    console.error('[设备保养] 加载失败:', error);
    showNoticeModal({ title: t('device.maintLoadTaskFail'), icon: 'none' });
    pagingRef.value?.complete(false);
  }
}

function reload() {
  pagingRef.value?.reload();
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

function openTask(task) {
  const isDispatch = String(task.status || '').toUpperCase() === 'XINJIAN';
  const isFinished = task.reportStatus === 'FINISHED' || task.statusGroup === 'done';
  const statusGroup = encodeURIComponent(task.statusGroup || '');
  const url = isDispatch
    ? `/pages/maintenance/maintenance-dispatch?id=${task.id}`
    : isFinished
      ? `/pages/maintenance/maintenance-detail?id=${task.id}&statusGroup=${statusGroup}`
      : `/pages/maintenance/maintenance-handle?id=${task.id}&statusGroup=${statusGroup}`;
  uni.navigateTo({
    url,
    fail: () => showNoticeModal({ title: t('device.maintDetailNotReady'), icon: 'none' }),
  });
}

function scanTask(task) {
  uni.scanCode({
    scanType: task.scanText === t('device.maintQrCode') ? ['qrCode'] : undefined,
    success: () => {
      showNoticeModal({ title: t('device.maintScanSuccess'), icon: 'success' });
    },
    fail: () => {
      showNoticeModal({ title: `${task.scanText}识别失败`, icon: 'none' });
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
      showNoticeModal({ title: t('device.maintScanFail'), icon: 'none' });
    },
  });
}

function createTask() {
  uni.navigateTo({
    url: '/pages/maintenance/maintenance-dispatch',
    fail: () => showNoticeModal({ title: t('device.maintOpenDispatchFail'), icon: 'none' }),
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
  --app-page-bg: #f2f6fb;
  --app-page-header-gradient: transparent;
  height: 100vh;
  padding-bottom: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  font-family: "PingFang SC", sans-serif;
  background-color: #f5f5f5;
  background-image: url('/static/image/maintenance/page-bg@2x.png');
  background-repeat: no-repeat;
  background-position: top center;
  background-size: 100% 608rpx;
  box-sizing: border-box;
}

:deep(.maintenance-page__header) {
  padding-top: 0;
  padding-bottom: 0;
  border-bottom: 0;
  background-color: transparent;
  background-image: url('/static/image/maintenance/page-bg@2x.png');
  background-repeat: no-repeat;
  background-position: top center;
  background-size: 100% 608rpx;
  flex-shrink: 0;
}

:deep(.maintenance-page__header .nav-fixed) {
  background-image: url('/static/image/maintenance/page-bg@2x.png');
  background-repeat: no-repeat;
  background-position: top center;
  background-size: 100% 608rpx;
}

.top-tabs {
  margin: 0;
  height: 72rpx;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0;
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
  padding: 0 24rpx;
  background: transparent;
  display: flex;
  flex-direction: column;
  gap: 0;
  box-sizing: border-box;
}

.search-row {
  display: flex;
  align-items: center;
  gap: 24rpx;
  height: 106rpx;
  padding: 20rpx 24rpx 20rpx;
  background: transparent;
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
  margin: 0 -24rpx;
  background: #f5f5f5;
}

.status-filter-wrap--report {
  margin-top: 22rpx;
}

.task-list {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
  padding: 18rpx 0 8rpx;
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
  z-index: 200;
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
