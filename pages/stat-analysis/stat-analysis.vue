<template>
  <view class="task-stat-page">
    <view class="task-stat-header task-stat-header--gap">
      <custom-nav-bar
        :title="pageTitle"
        :show-back="true"
        bg-color="transparent"
        :tint-color="STAT_ANALYSIS_THEME.navTint"
        :blur="false"
        @back="goBack"
      >
        <template #right>
          <view
            class="date-picker"
            hover-class="date-picker--hover"
            :hover-stay-time="100"
            @click="showDatePopup = true"
          >
            <text class="date-text">{{ dateText }}</text>
            <u-icon
              name="arrow-down-fill"
              size="18rpx"
              :color="STAT_ANALYSIS_THEME.iconSecondary"
            />
          </view>
        </template>
      </custom-nav-bar>

      <view class="search-row">
        <view class="search-box">
          <view
            class="search-main"
            hover-class="search-main--hover"
            :hover-stay-time="100"
            @click="onSelectObject"
          >
            <image
              class="search-icon"
              src="/static/image/stat-analysis/search.png"
              mode="aspectFit"
            />
            <text class="search-placeholder">{{
              objectName || searchPlaceholderText
            }}</text>
          </view>
          <!-- 独立点击区，避免 App 上 u-icon 点击穿透到选对象 -->
          <view
            v-if="objectName"
            class="search-clear"
            hover-class="search-clear--hover"
            :hover-stay-time="100"
            @click.stop="clearObject"
          >
            <u-icon
              name="close-circle"
              size="28rpx"
              :color="STAT_ANALYSIS_THEME.iconMuted"
            />
          </view>
        </view>
      </view>

      <scroll-view
        class="tab-scroll"
        :class="{ 'tab-scroll--accent-blue': activeTab !== 'task' }"
        scroll-x
        enable-flex
        :show-scrollbar="false"
      >
        <view class="tab-row">
          <view
            v-for="tab in tabs"
            :key="tab.key"
            class="tab-item"
            :class="{ 'tab-item--active': activeTab === tab.key }"
            hover-class="tab-item--hover"
            :hover-stay-time="100"
            @click="onTabChange(tab.key)"
          >
            <text class="tab-item__text">{{ tab.label }}</text>
          </view>
        </view>
      </scroll-view>
    </view>

    <stat-content-scroll v-if="activeTab === 'task'" @refresh="onTaskPullRefresh">
      <view v-if="loading" class="loading-wrap">
        <u-loading-icon mode="circle" size="42" />
      </view>

      <stat-load-error v-else-if="loadError" @retry="loadTaskStats" />

      <template v-else>
        <view class="card">
          <view class="card-head">
            <text class="card-title">{{
              $t('statAnalysis.taskStatInspectionTitle')
            }}</text>
            <text class="card-total"
              >{{ $t('statAnalysis.taskStatTotalTasks') }}
              {{ inspectionStat.total }}</text
            >
          </view>
          <view class="stat-row">
            <view
              v-for="item in inspectionStat.items"
              :key="item.key"
              class="stat-col"
              hover-class="stat-col--hover"
              :hover-stay-time="100"
              @click="onInspectionStatClick(item.key)"
            >
              <text class="stat-percent" :style="{ color: item.color }"
                >{{ item.percent }}%</text
              >
              <text class="stat-label">{{ item.label }} {{ item.count }}</text>
            </view>
          </view>
        </view>

        <view class="card">
          <view class="card-head">
            <text class="card-title">{{
              $t('statAnalysis.taskStatHazardTitle')
            }}</text>
            <text class="card-total"
              >{{ $t('statAnalysis.taskStatTotalTasks') }}
              {{ hazardStat.total }}</text
            >
          </view>
          <view class="stat-row">
            <view
              v-for="item in hazardStat.items"
              :key="item.key"
              class="stat-col"
              hover-class="stat-col--hover"
              :hover-stay-time="100"
              @click="onHazardStatClick(item.key)"
            >
              <text class="stat-percent" :style="{ color: item.color }"
                >{{ item.percent }}%</text
              >
              <text class="stat-label">{{ item.label }} {{ item.count }}</text>
            </view>
          </view>
        </view>

        <view class="card card--last card--maint">
          <view
            class="card-head card-head--clickable"
            hover-class="card-head--hover"
            :hover-stay-time="100"
            @click="onMaintRepairClick()"
          >
            <text class="card-title">{{
              $t('statAnalysis.taskStatMaintRepairTitle')
            }}</text>
            <text class="card-total"
              >{{ $t('statAnalysis.taskStatTotalTasks') }}
              {{ maintRepairStat.total }}</text
            >
          </view>

          <view class="summary-row">
            <view
              v-for="item in maintRepairStat.summary"
              :key="item.key"
              class="summary-box"
              :class="`summary-box--${item.key}`"
              hover-class="summary-box--hover"
              :hover-stay-time="100"
              @click="onMaintRepairClick(item.key)"
            >
              <view class="summary-box__main">
                <text class="summary-label"
                  >{{ item.label }} {{ item.count }}</text
                >
                <text class="summary-percent" :style="{ color: item.color }"
                  >{{ item.percent }}%</text
                >
              </view>
              <image
                class="summary-box__icon"
                :src="getSummaryIcon(item.key)"
                mode="aspectFit"
              />
            </view>
          </view>

          <view class="legend-row">
            <view
              v-for="item in maintRepairStat.legend"
              :key="item.key"
              class="legend-item"
              :class="{ 'legend-item--inactive': isLegendHidden(item.key) }"
              hover-class="legend-item--hover"
              :hover-stay-time="100"
              @click.stop="toggleLegend(item.key)"
            >
              <view
                class="legend-dot"
                :style="{ backgroundColor: item.color }"
              />
              <text class="legend-text">{{ item.label }}</text>
            </view>
          </view>

          <view class="chart-row">
            <view
              v-for="chart in maintRepairStat.charts"
              :key="chart.key"
              class="chart-box"
            >
              <stat-donut-chart
                v-if="readyMaintChartKeys.includes(chart.key)"
                :segments="filterVisibleSegments(chart.segments)"
                :center-title="chart.title"
                :center-value="sumVisibleSegments(chart.segments)"
                @segment-click="
                  payload => onMaintRepairSegmentClick(chart.key, payload)
                "
              />
            </view>
          </view>
        </view>
      </template>
    </stat-content-scroll>

    <maintenance-analysis v-if="activeTab === 'maintenance'" />
    <hazard-analysis v-if="activeTab === 'hazard'" />
    <fault-analysis v-if="activeTab === 'fault'" />
    <material-analysis v-if="activeTab === 'material'" />
    <alarm-analysis v-if="activeTab === 'alarm'" />

    <app-date-single-picker
      v-model:show="showDatePopup"
      :model-value="currentDate"
      :type="String(curSpan.id || 'MONTH').toLowerCase()"
      :allowed-types="spanOptions.map(item => item.id.toLowerCase())"
      :title="$t('statAnalysis.taskStatSelectTime')"
      :past-years="5"
      :future-years="5"
      @confirm="onDateConfirm"
    />
  </view>
</template>

<script setup>
import { computed, defineAsyncComponent, nextTick, provide, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { AppDateSinglePicker } from '@/components/common/date-picker';
import { calcPercent } from '@/utils/stat-date.js';
import StatContentScroll from './components/stat-content-scroll.vue';
import StatDonutChart from './components/stat-donut-chart.vue';
import StatLoadError from './components/stat-load-error.vue';
import {
  useStatQuery,
  STAT_QUERY_KEY,
  STAT_INSPECTION_LIST_CONTEXT_KEY,
  STAT_HAZARD_LIST_CONTEXT_KEY,
  STAT_WORK_ORDER_LIST_CONTEXT_KEY,
} from './composables/use-stat-query.js';
import { useStatLegendToggle } from './composables/use-stat-legend-toggle.js';
import { STAT_TASK_PIE_COLORS } from './utils/chart.js';
import { STAT_ANALYSIS_THEME } from './utils/stat-analysis-theme.js';

/** 非默认 Tab 异步加载，减轻统计分析首页首屏 JS 解析与图表依赖体积 */
const MaintenanceAnalysis = defineAsyncComponent(
  () => import('./components/maintenance-analysis.vue')
);
const HazardAnalysis = defineAsyncComponent(
  () => import('./components/hazard-analysis.vue')
);
const FaultAnalysis = defineAsyncComponent(
  () => import('./components/fault-analysis.vue')
);
const MaterialAnalysis = defineAsyncComponent(
  () => import('./components/material-analysis.vue')
);
const AlarmAnalysis = defineAsyncComponent(
  () => import('./components/alarm-analysis.vue')
);

const { t } = useI18n();

const statQuery = useStatQuery();
const {
  selectedObject,
  curSpan,
  currentDate,
  loading,
  refreshToken,
  dateText,
  objectName,
  spanOptions,
  buildNodeParams,
  readObjectSelection,
  clearObjectSelection,
  applyDateSelection,
  triggerRefresh,
} = statQuery;

provide(STAT_QUERY_KEY, statQuery);

const activeTab = ref('task');
const showDatePopup = ref(false);
/** 任务统计加载失败：展示错误态与重试，避免与「无数据」混淆 */
const loadError = ref(false);
/** 是否已完成首次 onShow 拉数；从列表/详情返回时跳过刷新以保留筛选与滚动 */
const hasPageShown = ref(false);
/** 维保双环图错峰挂载，降低首屏双 ECharts 同时 init 的卡顿 */
const readyMaintChartKeys = ref([]);

function scheduleMaintChartsReveal() {
  if (readyMaintChartKeys.value.includes('repair')) {
    if (!readyMaintChartKeys.value.includes('maintenance')) {
      readyMaintChartKeys.value = ['repair', 'maintenance'];
    }
    return;
  }
  readyMaintChartKeys.value = ['repair'];
  nextTick(() => {
    setTimeout(() => {
      readyMaintChartKeys.value = ['repair', 'maintenance'];
    }, 50);
  });
}

const inspectionStat = ref(createEmptyInspectionStat());
const hazardStat = ref(createEmptyHazardStat());
const maintRepairStat = ref(createEmptyMaintRepairStat());
const {
  isLegendHidden,
  toggleLegend,
  filterVisibleSegments,
  sumVisibleSegments,
  resetLegendToggle,
} = useStatLegendToggle();

const tabs = computed(() => [
  { key: 'task', label: t('statAnalysis.taskStatTabTask') },
  { key: 'maintenance', label: t('statAnalysis.taskStatTabMaintenance') },
  { key: 'hazard', label: t('statAnalysis.taskStatTabHazard') },
  { key: 'fault', label: t('statAnalysis.taskStatTabFault') },
  { key: 'material', label: t('statAnalysis.taskStatTabMaterial') },
  { key: 'alarm', label: t('statAnalysis.taskStatTabAlarm') },
]);

const pageTitle = computed(() =>
  activeTab.value === 'task'
    ? t('statAnalysis.taskStatPageTitle')
    : t('system.homeFeatureStatAnalysis')
);

const searchPlaceholderText = computed(() =>
  activeTab.value === 'task'
    ? t('statAnalysis.taskStatInputObject')
    : t('common.selectObject')
);

function createEmptyInspectionStat() {
  return {
    total: 0,
    items: [
      {
        key: 'pending',
        percent: 0,
        count: 0,
        color: '#f5a623',
        label: t('statAnalysis.taskStatPendingInspection'),
      },
      {
        key: 'missed',
        percent: 0,
        count: 0,
        color: '#ff4d4f',
        label: t('statAnalysis.taskStatMissedInspection'),
      },
      {
        key: 'done',
        percent: 0,
        count: 0,
        color: '#1677ff',
        label: t('statAnalysis.taskStatInspected'),
      },
    ],
  };
}

function createEmptyHazardStat() {
  return {
    total: 0,
    items: [
      {
        key: 'audited',
        percent: 0,
        count: 0,
        color: '#1677ff',
        label: t('statAnalysis.taskStatAudited'),
      },
      {
        key: 'processed',
        percent: 0,
        count: 0,
        color: '#1677ff',
        label: t('common.processed'),
      },
      {
        key: 'accepted',
        percent: 0,
        count: 0,
        color: '#1677ff',
        label: t('statAnalysis.taskStatAccepted'),
      },
    ],
  };
}

function createEmptyMaintRepairStat() {
  return {
    total: 0,
    summary: [
      {
        key: 'repair',
        label: t('statAnalysis.taskStatPendingExecute'),
        count: 0,
        percent: 0,
        color: '#ff8a00',
      },
      {
        key: 'maintenance',
        label: t('statAnalysis.taskStatPendingExecute'),
        count: 0,
        percent: 0,
        color: '#1677ff',
      },
    ],
    legend: [
      {
        key: 'pending',
        label: t('statAnalysis.taskStatPendingExecute'),
        color: STAT_TASK_PIE_COLORS.pending,
      },
      {
        key: 'executed',
        label: t('statAnalysis.taskStatExecuted'),
        color: STAT_TASK_PIE_COLORS.executed,
      },
      {
        key: 'acceptance',
        label: t('statAnalysis.taskStatPendingAcceptance'),
        color: STAT_TASK_PIE_COLORS.acceptance,
      },
    ],
    charts: [
      {
        key: 'repair',
        title: t('statAnalysis.taskStatRepair'),
        total: 0,
        segments: [],
      },
      {
        key: 'maintenance',
        title: t('statAnalysis.taskStatMaintenance'),
        total: 0,
        segments: [],
      },
    ],
  };
}

function mapInspectionStat(data) {
  const nums = data?.taskNums || {};
  const pending = Number(nums.toPatrolNum || 0);
  const missed = Number(nums.lossNum || 0);
  const done = Number(nums.patroledNum || 0);
  const total = pending + missed + done;
  inspectionStat.value = {
    total,
    items: [
      {
        key: 'pending',
        count: pending,
        percent: calcPercent(pending, total),
        color: '#f5a623',
        label: t('statAnalysis.taskStatPendingInspection'),
      },
      {
        key: 'missed',
        count: missed,
        percent: calcPercent(missed, total),
        color: '#ff4d4f',
        label: t('statAnalysis.taskStatMissedInspection'),
      },
      {
        key: 'done',
        count: done,
        percent: calcPercent(done, total),
        color: '#1677ff',
        label: t('statAnalysis.taskStatInspected'),
      },
    ],
  };
}

function mapHazardStat(data) {
  const nums = data?.bugReportNums || {};
  const processed = Number(nums.yiChuLi || 0);
  const audited = Number(nums.yiShenHe || 0);
  const accepted = Number(nums.yiYanShou || 0);
  const total = processed + audited + accepted;
  hazardStat.value = {
    total,
    items: [
      {
        key: 'audited',
        count: audited,
        percent: calcPercent(audited, total),
        color: '#1677ff',
        label: t('statAnalysis.taskStatAudited'),
      },
      {
        key: 'processed',
        count: processed,
        percent: calcPercent(processed, total),
        color: '#1677ff',
        label: t('common.processed'),
      },
      {
        key: 'accepted',
        count: accepted,
        percent: calcPercent(accepted, total),
        color: '#1677ff',
        label: t('statAnalysis.taskStatAccepted'),
      },
    ],
  };
}

function mapMaintRepairStat(data) {
  const nums = data?.taskNums || {};
  const pending = Number(nums.daiZhiXing || 0);
  const executed = Number(nums.yiZhiXing || 0);
  const accepted = Number(nums.yiYanShou || 0);
  const repairPending = Number(nums.weiXiuDaiZhiXing || pending);
  const repairExecuted = Number(nums.weiXiuYiZhiXing || executed);
  const repairAccepted = Number(nums.weiXiuYiYanShou || accepted);
  const maintPending = Number(nums.baoYangDaiZhiXing || pending);
  const maintExecuted = Number(nums.baoYangYiZhiXing || executed);
  const maintAccepted = Number(nums.baoYangYiYanShou || accepted);
  const total = pending + executed + accepted;
  const pendingTotal = repairPending + maintPending;

  const buildSegments = (p, e, a) => {
    const sum = p + e + a;
    if (!sum) return [];
    return [
      {
        key: 'pending',
        label: t('statAnalysis.taskStatPendingExecute'),
        color: STAT_TASK_PIE_COLORS.pending,
        value: p,
      },
      {
        key: 'executed',
        label: t('statAnalysis.taskStatExecuted'),
        color: STAT_TASK_PIE_COLORS.executed,
        value: e,
      },
      {
        key: 'acceptance',
        label: t('statAnalysis.taskStatPendingAcceptance'),
        color: STAT_TASK_PIE_COLORS.acceptance,
        value: a,
      },
    ].filter(item => item.value > 0);
  };

  maintRepairStat.value = {
    total,
    summary: [
      {
        key: 'repair',
        label: t('statAnalysis.taskStatPendingExecute'),
        count: repairPending,
        percent: calcPercent(repairPending, pendingTotal),
        color: '#ff8a00',
      },
      {
        key: 'maintenance',
        label: t('statAnalysis.taskStatPendingExecute'),
        count: maintPending,
        percent: calcPercent(maintPending, pendingTotal),
        color: '#1677ff',
      },
    ],
    legend: [
      {
        key: 'pending',
        label: t('statAnalysis.taskStatPendingExecute'),
        color: STAT_TASK_PIE_COLORS.pending,
      },
      {
        key: 'executed',
        label: t('statAnalysis.taskStatExecuted'),
        color: STAT_TASK_PIE_COLORS.executed,
      },
      {
        key: 'acceptance',
        label: t('statAnalysis.taskStatPendingAcceptance'),
        color: STAT_TASK_PIE_COLORS.acceptance,
      },
    ],
    charts: [
      {
        key: 'repair',
        title: t('statAnalysis.taskStatRepair'),
        total: repairPending + repairExecuted + repairAccepted,
        segments: buildSegments(repairPending, repairExecuted, repairAccepted),
      },
      {
        key: 'maintenance',
        title: t('statAnalysis.taskStatMaintenance'),
        total: maintPending + maintExecuted + maintAccepted,
        segments: buildSegments(maintPending, maintExecuted, maintAccepted),
      },
    ],
  };
  scheduleMaintChartsReveal();
}

async function loadTaskStats(options = {}) {
  const silent = Boolean(options.silent);
  if (!silent) {
    loading.value = true;
    // 非静默重拉时先清空，避免渐进出数瞬间混入上一次日期/对象的数据
    inspectionStat.value = createEmptyInspectionStat();
    hazardStat.value = createEmptyHazardStat();
    maintRepairStat.value = createEmptyMaintRepairStat();
  }
  loadError.value = false;
  resetLegendToggle();

  const params = buildNodeParams();
  let successCount = 0;

  /** 任一接口先返回即结束整页 loading，其余区块继续渐进填充（对齐旧版 Imom 分块出数） */
  const markSuccess = () => {
    successCount += 1;
    if (!silent && loading.value) {
      loading.value = false;
    }
  };

  const results = await Promise.allSettled([
    API.statAnalysis.getEqtPatrolState(params).then(res => {
      mapInspectionStat(res?.data);
      markSuccess();
    }),
    API.statAnalysis.getBugReportStatusStatis(params).then(res => {
      mapHazardStat(res?.data);
      markSuccess();
    }),
    API.statAnalysis.getTaskStatusStatis(params).then(res => {
      mapMaintRepairStat(res?.data);
      markSuccess();
    }),
  ]);

  results.forEach((result, index) => {
    if (result.status !== 'rejected') return;
    const labels = ['巡检', '隐患', '维保'];
    console.error(`[统计分析] 任务统计${labels[index]}加载失败:`, result.reason);
  });

  if (successCount === 0) {
    loadError.value = true;
    inspectionStat.value = createEmptyInspectionStat();
    hazardStat.value = createEmptyHazardStat();
    maintRepairStat.value = createEmptyMaintRepairStat();
  }

  if (!silent) {
    loading.value = false;
  }
}

/** 下拉刷新：静默重拉，仅用系统刷新动画 */
async function onTaskPullRefresh(done) {
  try {
    await loadTaskStats({ silent: true });
  } finally {
    done?.();
  }
}

function onSelectObject() {
  uni.navigateTo({
    url: '/pages/stat-analysis/stat-object-selector',
  });
}

const INSPECTION_LIST_TAB_MAP = {
  pending: 'pending',
  missed: 'missed',
  done: 'done',
};

function onInspectionStatClick(statusKey) {
  const tab = INSPECTION_LIST_TAB_MAP[statusKey];
  if (!tab) return;

  uni.setStorageSync(STAT_INSPECTION_LIST_CONTEXT_KEY, {
    selectedObject: selectedObject.value,
    curSpan: curSpan.value,
    currentDate: currentDate.value,
    time: Date.now(),
  });

  uni.navigateTo({
    url: `/pages/stat-analysis/inspection-list?tab=${tab}`,
  });
}

const HAZARD_LIST_TAB_MAP = {
  processed: 'processed',
  audited: 'audited',
  accepted: 'accepted',
};

function onHazardStatClick(statusKey) {
  const tab = HAZARD_LIST_TAB_MAP[statusKey];
  if (!tab) return;

  uni.setStorageSync(STAT_HAZARD_LIST_CONTEXT_KEY, {
    selectedObject: selectedObject.value,
    curSpan: curSpan.value,
    currentDate: currentDate.value,
    time: Date.now(),
  });

  uni.navigateTo({
    url: `/pages/stat-analysis/hidden-danger-list?tab=${tab}`,
  });
}

const WORK_ORDER_TYPE_TAB_MAP = {
  repair: 'repair',
  maintenance: 'maintenance',
};

function navigateToWorkOrderList({
  typeTab = 'all',
  taskStatsStatusKey = '',
} = {}) {
  uni.setStorageSync(STAT_WORK_ORDER_LIST_CONTEXT_KEY, {
    selectedObject: selectedObject.value,
    curSpan: curSpan.value,
    currentDate: currentDate.value,
    typeTab,
    statusFilter: 'all',
    taskStatsStatusKey,
    time: Date.now(),
  });

  const query = typeTab === 'all' ? '' : `?tab=${typeTab}`;
  uni.navigateTo({
    url: `/pages/stat-analysis/work-order-list/work-order-list${query}`,
  });
}

function onMaintRepairSegmentClick(chartKey, payload) {
  if (!payload?.key || !Number(payload.value)) return;
  const typeTab = WORK_ORDER_TYPE_TAB_MAP[chartKey] || 'all';
  navigateToWorkOrderList({
    typeTab,
    taskStatsStatusKey: payload.key,
  });
}

function onMaintRepairClick(chartKey) {
  const typeTab = chartKey ? WORK_ORDER_TYPE_TAB_MAP[chartKey] || 'all' : 'all';
  navigateToWorkOrderList({ typeTab });
}

function getSummaryIcon(key) {
  return key === 'repair'
    ? '/static/image/stat-analysis/summary-repair.png'
    : '/static/image/stat-analysis/summary-maintenance.png';
}

function clearObject() {
  clearObjectSelection();
}

function onDateConfirm(payload) {
  showDatePopup.value = false;
  applyDateSelection({
    curSpan: { id: payload.type.toUpperCase() },
    currentDate: payload.timestamp,
  });
}

function onTabChange(key) {
  if (key === activeTab.value) return;
  activeTab.value = key;
}

function goBack() {
  uni.navigateBack({
    fail: () => uni.switchTab({ url: '/pages/home/home' }),
  });
}

watch(refreshToken, () => {
  if (activeTab.value === 'task') {
    loadTaskStats();
  }
});

watch(activeTab, value => {
  if (value === 'task') {
    loadTaskStats();
  }
});

function refreshStatAnalysisPage() {
  // 从对象选择页返回：应用选中并刷新（readObjectSelection 内已 triggerRefresh）
  if (readObjectSelection()) {
    hasPageShown.value = true;
    return;
  }
  // 从工单/巡检/隐患列表等子页 navigateBack：页面实例仍在栈中，不重拉以免丢滚动与 Tab
  if (hasPageShown.value) return;
  hasPageShown.value = true;
  if (activeTab.value === 'task') {
    loadTaskStats();
  } else {
    triggerRefresh();
  }
}

statAnalysisPageApi.refreshStatAnalysisPage = refreshStatAnalysisPage;
</script>

<script>
/** script setup 与选项式生命周期作用域隔离，通过桥接对象注册页面回调 */
const statAnalysisPageApi = {};

export default {
  onShow() {
    statAnalysisPageApi.refreshStatAnalysisPage?.();
  },
};
</script>

<style lang="scss">
/* 配合 disableScroll + flex 子树：iOS 上 page 必须有明确高度，否则 height:100% 失效 */
page {
  height: 100%;
  overflow: hidden;
  background: #f5f5f5;
}
</style>

<style lang="scss" scoped>
.u-popup {
  flex: none !important;
  height: 0;
  overflow: visible;
}

.task-stat-page {
  display: flex;
  flex-direction: column;
  /* iOS：优先用页面高度，避免 100vh 与安全区叠加导致底部裁切/双滚动 */
  height: 100%;
  min-height: 100%;
  overflow: hidden;
  background: $uni-bg-color-grey;
  font-family: 'PingFang SC', sans-serif;
}

.task-stat-header {
  flex-shrink: 0;
  background:
    radial-gradient(
      circle at 8% 0%,
      rgba(203, 235, 255, 0.72) 0,
      rgba(203, 235, 255, 0) 38%
    ),
    radial-gradient(
      circle at 92% 0%,
      rgba(232, 224, 255, 0.72) 0,
      rgba(232, 224, 255, 0) 40%
    ),
    linear-gradient(
      180deg,
      #ecf6ff 0%,
      #f7fbff 58%,
      rgba(247, 251, 255, 0) 100%
    );

  &--gap {
    padding-bottom: 100rpx;
  }
}

.search-row {
  padding: 8rpx 24rpx 16rpx;
  box-sizing: border-box;
}

.search-box {
  height: 68rpx;
  display: flex;
  align-items: center;
  padding: 0 12rpx 0 24rpx;
  border-radius: 999rpx;
  background: $appLightBgColor;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.06);
  box-sizing: border-box;
}

.search-main {
  flex: 1;
  min-width: 0;
  height: 100%;
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.search-main--hover {
  opacity: 0.92;
}

.search-icon {
  flex-shrink: 0;
  width: 32rpx;
  height: 32rpx;
}

.search-placeholder {
  flex: 1;
  min-width: 0;
  font-size: 28rpx;
  color: $textLighterColor;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.search-clear {
  flex-shrink: 0;
  width: 56rpx;
  height: 56rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.search-clear--hover {
  opacity: 0.72;
}

.date-picker {
  display: flex;
  align-items: center;
  gap: 6rpx;
  padding: 8rpx 0;
  max-width: 260rpx;
}

.date-picker--hover {
  opacity: 0.88;
}

.date-text {
  font-size: 26rpx;
  color: $textColor;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.tab-scroll {
  width: 100%;
  height: 88rpx;
}

.tab-row {
  display: inline-flex;
  align-items: center;
  height: 88rpx;
  padding: 0 24rpx;
  white-space: nowrap;
  width: 100%;
  box-sizing: border-box;
}

.tab-item {
  position: relative;
  flex-shrink: 0;
  height: 88rpx;
  padding: 0 22rpx;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 1;
}

.tab-item__text {
  font-size: 28rpx;
  color: $textLighterColor;
  line-height: 40rpx;
  white-space: nowrap;
}

.tab-item--active .tab-item__text {
  color: $textColor;
  font-weight: 600;
}

.tab-item--active::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 10rpx;
  transform: translateX(-50%);
  // width: 56rpx;
  width: 70%;
  height: 6rpx;
  border-radius: 6rpx;
  // background: $textColor;
  background: #1677ff;
}

.tab-scroll--accent-blue {
  .tab-item--active .tab-item__text {
    // color: $mainColor;
  }

  .tab-item--active::after {
    // background: $mainColor;
  }
}

.tab-item--hover {
  opacity: 0.88;
}

.card {
  margin-bottom: 20rpx;
  padding: 28rpx 24rpx 32rpx;
  border-radius: 24rpx;
  background: $appLightBgColor;
  box-shadow: 0 4rpx 24rpx rgba(0, 0, 0, 0.06);
  box-sizing: border-box;
}

.card--maint {
  background-image: url(/static/image/todo/item_bg.png);
  background-repeat: no-repeat;
  background-size: 100% 100%;
  background-position: center 2px;
}

.card--last {
  margin-bottom: 0;
}

.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24rpx;

  &--clickable {
    cursor: pointer;
  }

  &--hover {
    opacity: 0.88;
  }
}

.card-title {
  font-size: 30rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 42rpx;
}

.card-total {
  font-size: 24rpx;
  color: $textLighterColor;
  line-height: 34rpx;
}

.stat-row {
  display: flex;
  align-items: stretch;
  padding: 8rpx 0 4rpx;
}

.stat-col {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 16rpx 8rpx;

  & + & {
    border-left: 1rpx solid $uni-bg-color-grey;
  }
}

.stat-col--hover {
  opacity: 0.88;
}

.stat-percent {
  font-size: 40rpx;
  font-weight: 500;
  line-height: 56rpx;
}

.stat-label {
  margin-top: 8rpx;
  font-size: 24rpx;
  color: $textColor;
  line-height: 34rpx;
  text-align: center;
}

.summary-row {
  display: flex;
  gap: 16rpx;
  margin-bottom: 24rpx;
}

.summary-box {
  flex: 1;
  min-width: 0;
  min-height: 128rpx;
  padding: 20rpx 20rpx 20rpx 24rpx;
  border-radius: 16rpx;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
  box-sizing: border-box;

  &--repair {
    background: linear-gradient(135deg, #fff8f1 0%, #ffeede 100%);
  }

  &--maintenance {
    background: linear-gradient(135deg, #f2f8ff 0%, #e3efff 100%);
  }
}

.summary-box__main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.summary-box__icon {
  flex-shrink: 0;
  width: 72rpx;
  height: 72rpx;
}

.summary-box--hover {
  opacity: 0.88;
}

.summary-label {
  font-size: 24rpx;
  color: $selectColor;
  line-height: 34rpx;
}

.summary-percent {
  font-size: 36rpx;
  font-weight: 600;
  line-height: 50rpx;
}

.legend-row {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 32rpx;
  margin-bottom: 24rpx;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.legend-item--hover {
  opacity: 0.88;
}

.legend-item--inactive {
  opacity: 0.45;

  .legend-dot {
    background-color: $disabledColor !important;
  }

  .legend-text {
    color: $disabledColor;
  }
}

.legend-dot {
  width: 12rpx;
  height: 12rpx;
  border-radius: 50%;
}

.legend-text {
  font-size: 24rpx;
  color: $textLighterColor;
  line-height: 34rpx;
}

.chart-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.chart-box {
  flex: 1;
  min-width: 0;
  height: 280rpx;
  display: flex;
  justify-content: center;
  align-items: center;
}

.chart-box--hover {
  opacity: 0.88;
}
</style>
