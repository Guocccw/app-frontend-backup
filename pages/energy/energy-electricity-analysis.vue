<template>
  <app-page-shell
    :title="$t('energy.electricityTitle')"
    page-class="app-energy-page electricity-page"
    header-class="app-energy-page__header electricity-header"
    nav-tint-color="#2F2F2F"
    nav-title-align="left"
    @back="goBack"
  >
    <template #nav-right>
      <custom-scope-trigger
        :text="scopeText"
        :placeholder="$t('common.selectProductionScope')"
        @click="openNodeSelector"
      />
    </template>

    <template #header>
      <view class="filter-panel">
        <view class="filter-row" @tap="openFilterPage">
          <text class="filter-label">{{ $t('energy.electricityRange') }}</text>
          <view class="filter-value">
            <text>{{ rangeLabel }}</text>
            <uni-icons type="right" size="16" color="#9aa6b2" />
          </view>
        </view>
        <view class="filter-row" @tap="openFilterPage">
          <text class="filter-label">{{ $t('energy.electricityGranularity') }}</text>
          <view class="filter-value">
            <text>{{ granLabel }}</text>
            <uni-icons type="right" size="16" color="#9aa6b2" />
          </view>
        </view>
        <view class="filter-row" @tap="openFilterPage">
          <text class="filter-label">{{ $t('energy.electricityPlanDate') }}</text>
          <view class="filter-value">
            <text>{{ dateRangeText }}</text>
            <uni-icons type="right" size="16" color="#9aa6b2" />
          </view>
        </view>
      </view>
    </template>

    <energy-card :title="$t('energy.electricityTrend')" card-class="trend-card">
      <view
        class="chart-box trend-chart"
        :class="{ 'trend-chart--dual': hasDualTrendAxes }"
      >
        <app-echart :option="trendChartOption"></app-echart>
      </view>

      <view class="stats-grid">
        <view v-for="item in statsCards" :key="item.label" class="stats-card">
          <text class="stats-label">{{ item.label }}</text>
          <view class="stats-value-row">
            <text class="stats-value">{{ item.value }}</text>
            <text v-if="item.unit" class="stats-unit">{{ item.unit }}</text>
          </view>
          <image class="stats-icon" :src="item.icon" mode="aspectFit" />
        </view>
      </view>
    </energy-card>

    <energy-card :title="$t('energy.electricityAvgPriceRank')" card-class="rank-card">
      <view v-if="rankList.length" class="donut-wrap">
        <view class="chart-box donut-chart">
          <app-echart :option="donutChartOption"></app-echart>
        </view>
      </view>
      <view v-else class="empty-state">{{ $t('energy.classNoRankData') }}</view>

      <view class="rank-list">
        <view v-for="(item, index) in rankList" :key="item.key" class="rank-item">
          <text class="rank-index">{{ index + 1 }}</text>
          <text class="rank-name">{{ item.name }}</text>
          <text class="rank-value">{{ formatCompactNumber(item.value) }}</text>
        </view>
      </view>
    </energy-card>

    <custom-scope-picker
      v-model:show="showNodeSelector"
      :title="$t('common.selectProductionScope')"
      :options="scopeOptions"
      :selected-id="currentNode?.id"
      :loading="treeLoading"
      :error-text="treeErrorText"
      search-mode="always"
      @retry="loadElecTree"
      @confirm="onNodeSelect"
    />
  </app-page-shell>
  <custom-global-modal />
</template>

<script setup>

import { useI18n } from 'vue-i18n';
import { computed, reactive, ref } from 'vue';
import { userInfoStore } from '@/stores/user';
import AppPageShell from '@/components/app-page-shell/app-page-shell.vue';
import AppEchart from '@/components/app-echart/app-echart.vue';
import { resolveDateRangeShortcut } from '@/components/common/date-picker';
import EnergyCard from './components/EnergyCard.vue';
import { buildTrendOption, buildDonutOption } from './composables/useEnergyElectricityCharts.js';
import { normalizeEnergyTreeOptions } from './utils/energy-scope-selector.js';
import {
  formatShortDate, formatNumber, formatCompactNumber, normalizeTreeNode
} from './utils/energy-electricity-analysis.js';

const { t } = useI18n();

const userStore = userInfoStore();
const orgId = computed(() => userStore.userInfo?.currentOrgId || userStore.userInfo?.orgUnit?.id || '');
const orgName = computed(() => userStore.userInfo?.orgUnit?.name || userStore.userInfo?.currentOrgName || t('energy.electricityWholePlant'));

const goBack = () => {
  uni.navigateBack();
};

const periodOptions = [
  { value: 'today', label: t('energy.electricityToday') },
  { value: 'yesterday', label: t('energy.electricityYesterday') },
  { value: 'last7', label: t('energy.rangeLast7') },
  { value: 'last30', label: t('energy.rangeLast30') },
  { value: 'month', label: t('energy.compareDetailThisMonth') },
  { value: 'lastMonth', label: t('energy.classLastMonth') },
  { value: 'custom', label: t('energy.electricityCustom') }
];

const granOptions = [
  { value: 'HOUR', label: t('energy.granHourShort') },
  { value: 'BAN', label: t('energy.granShiftShort') },
  { value: 'DAY', label: t('energy.granDayShort') },
  { value: 'WEEK', label: t('energy.granWeekShort') },
  { value: 'MONTH', label: t('energy.granMonthShort') },
  { value: 'QUARTER', label: t('energy.electricityQuarter') },
  { value: 'YEAR', label: t('energy.granYearShort') }
];

const trendChartOption = ref({});
const donutChartOption = ref({});
const showNodeSelector = ref(false);
const treeLoading = ref(false);
const treeErrorText = ref('');
const treeRoot = ref(null);
const currentNode = ref(null);
const periodKey = ref('month');
const gran = ref('DAY');
const startDate = ref(0);
const endDate = ref(0);
const pendingFilterStateKey = ref('');
const analysisData = reactive({
  electricitySum: 0,
  totalPowerRate: 0,
  avgPowerRate: 0,
  electricityChange: [],
  powerRateChange: [],
  electricityTrend: []
});
const drillingData = reactive({
  times: [],
  electricTrendDataList: []
});

const rangeLabel = computed(() => periodOptions.find(item => item.value === periodKey.value)?.label || t('energy.electricityCustom'));
const granLabel = computed(() => granOptions.find(item => item.value === gran.value)?.label || gran.value);
const hasDualTrendAxes = computed(() =>
  analysisData.electricityChange.length > 0 && analysisData.powerRateChange.length > 0
);

const scopeText = computed(() => {
  const node = currentNode.value;
  if (!node || node.type === 'ORG') return t('energy.electricityWholePlant');
  return node.name;
});

const scopeOptions = computed(() =>
  normalizeEnergyTreeOptions(treeRoot.value, {
    fallbackName: orgName.value,
    selectableMode: 'all',
    includeRoot: true,
  })
);

const dateRangeText = computed(() => {
  if (!startDate.value || !endDate.value) return '';
  return `${formatShortDate(startDate.value)} - ${formatShortDate(endDate.value)}`;
});

const toFiniteNumber = (value, fallback = 0) => {
  if (value === null || value === undefined || value === '') return fallback;
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
};

const statsCards = computed(() => {
  const trendRows = drillingData.electricTrendDataList || [];
  const trendSummary = analysisData.electricityTrend?.[0]?.data || {};
  const banValues = gran.value === 'BAN'
    ? analysisData.electricityChange
      .map(item => toFiniteNumber(item.deviation, Number.NaN))
      .filter(Number.isFinite)
    : [];
  const hasBanValues = banValues.length > 0;
  const drillingMaxKwh = trendRows.length ? Math.max(...trendRows.map(item => toFiniteNumber(item.maxKwh))) : 0;
  const drillingMinKwh = trendRows.length ? Math.min(...trendRows.map(item => toFiniteNumber(item.minKwh))) : 0;
  const drillingAvgKwh = (
    trendRows.length
      ? trendRows.reduce((sum, item) => sum + toFiniteNumber(item.avgKwh), 0) / trendRows.length
      : 0
  );
  // 钻取数据中每行都有 totalKwh，整体总计等于各行之和；
  // 当分析汇总接口未返回 electricitySum 时（后端未提供），用钻取合计兜底，避免总计电量显示 0。
  const drillingTotalKwh = trendRows.length
    ? trendRows.reduce((sum, item) => sum + toFiniteNumber(item.totalKwh), 0)
    : 0;
  const totalKwh = hasBanValues
    ? banValues.reduce((sum, value) => sum + value, 0)
    : toFiniteNumber(analysisData.electricitySum) || drillingTotalKwh;
  const avgKwh = hasBanValues
    ? totalKwh / banValues.length
    : toFiniteNumber(
      trendSummary.avgKwh,
      toFiniteNumber(analysisData.avgPowerRate) || drillingAvgKwh
    );
  const maxKwh = hasBanValues
    ? Math.max(...banValues)
    : toFiniteNumber(trendSummary.maxKwh, drillingMaxKwh);
  const minKwh = hasBanValues
    ? Math.min(...banValues)
    : toFiniteNumber(trendSummary.minKwh, drillingMinKwh);

  return [
    {
      label: t('energy.electricityTotalPower'),
      value: formatNumber(totalKwh),
      unit: 'kWh',
      icon: '/static/image/energy-electricity-analysis/summary-total.png'
    },
    {
      label: t('energy.electricityAvgPower'),
      value: formatNumber(avgKwh, 1),
      unit: 'kWh',
      icon: '/static/image/energy-electricity-analysis/summary-average.png'
    },
    {
      label: t('energy.electricityMaxPower'),
      value: formatNumber(maxKwh),
      unit: 'kWh',
      icon: '/static/image/energy-electricity-analysis/summary-maximum.png'
    },
    {
      label: t('energy.electricityMinPower'),
      value: formatNumber(minKwh),
      unit: 'kWh',
      icon: '/static/image/energy-electricity-analysis/summary-minimum.png'
    }
  ];
});

const rankList = computed(() => {
  return (drillingData.electricTrendDataList || [])
    .map((item, index) => ({
      key: item.tagId || `${item.nodeCode || item.name}-${index}`,
      name: item.name || item.nodeCode || t('energy.electricityUnnamed'),
      value: Number(item.totalKwh) || 0
    }))
    .filter(item => item.value > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);
});

const buildFallbackRoot = () => ({
  id: String(orgId.value || ''),
  name: orgName.value || t('energy.electricityWholePlant'),
  type: 'ORG',
  data: {},
  root: true,
  children: []
});

const loadElecTree = async () => {
  if (!orgId.value) {
    showNoticeModal({ title: t('common.orgMissing'), icon: 'none' });
    return;
  }
  treeLoading.value = true;
  treeErrorText.value = '';
  try {
    const res = await uni.$API.energy.getElecTree(orgId.value);
    const firstRoot = Array.isArray(res?.data) ? res.data[0] : res?.data;
    treeRoot.value = normalizeTreeNode(firstRoot, orgName.value) || buildFallbackRoot();
    currentNode.value = treeRoot.value;
  } catch (error) {
    console.error('[电量分析] 获取电力设备树失败:', error);
    treeRoot.value = buildFallbackRoot();
    currentNode.value = treeRoot.value;
    treeErrorText.value = t('energy.electricityRangeLoadFail');
    showNoticeModal({ title: t('energy.electricityRangeLoadFail'), icon: 'none' });
  } finally {
    treeLoading.value = false;
  }
};

const buildParams = () => ({
  nodeType: currentNode.value?.type || 'ORG',
  nodeDataId: String(currentNode.value?.id || orgId.value || ''),
  gran: gran.value,
  startDate: startDate.value,
  endDate: endDate.value
});

const loadData = async () => {
  if (!currentNode.value?.id || !startDate.value || !endDate.value) return;
  try {
    uni.showLoading({ title: t('common.loadingMore') });
    const params = buildParams();
    const [analysisRes, drillingRes] = await Promise.all([
      uni.$API.energy.getElectricityAnalysis(params),
      uni.$API.energy.getAnalysisDrilling(params)
    ]);

    const summary = analysisRes?.data || {};
    analysisData.electricitySum = Number(summary.electricitySum) || 0;
    analysisData.totalPowerRate = Number(summary.totalPowerRate) || 0;
    analysisData.avgPowerRate = Number(summary.avgPowerRate) || 0;
    analysisData.electricityChange = Array.isArray(summary.electricityChange) ? summary.electricityChange : [];
    analysisData.powerRateChange = Array.isArray(summary.powerRateChange) ? summary.powerRateChange : [];
    analysisData.electricityTrend = Array.isArray(summary.electricityTrend) ? summary.electricityTrend : [];

    const drilling = drillingRes?.data || {};
    drillingData.times = Array.isArray(drilling.times) ? drilling.times : [];
    drillingData.electricTrendDataList = Array.isArray(drilling.electricTrendDataList)
      ? drilling.electricTrendDataList
      : [];

    refreshCharts();
  } catch (error) {
    console.error('[电量分析] 加载分析数据失败:', error);
    showNoticeModal({ title: t('common.loadFailed'), icon: 'none' });
  } finally {
    uni.hideLoading();
  }
};

const refreshCharts = () => {
  trendChartOption.value = buildTrendOption(analysisData, drillingData, gran.value);
  donutChartOption.value = rankList.value.length ? buildDonutOption(rankList.value) : {};
};

const openNodeSelector = async () => {
  if (!treeRoot.value) {
    await loadElecTree();
  }
  showNodeSelector.value = true;
};

const onNodeSelect = ({ node }) => {
  currentNode.value = node;
  loadData();
};

const openFilterPage = () => {
  const stateKey = `electricityAnalysisFilter_${Date.now()}`;
  pendingFilterStateKey.value = stateKey;
  uni.setStorageSync(stateKey, {
    periodKey: periodKey.value,
    gran: gran.value,
    startDate: startDate.value,
    endDate: endDate.value
  });
  uni.navigateTo({
    url: `/pages/production/production-panel-query?stateKey=${encodeURIComponent(stateKey)}&title=${encodeURIComponent(t('energy.filterTitle'))}&periodLabel=${encodeURIComponent(t('energy.filterTimeLabel'))}&rangeLabel=${encodeURIComponent(t('energy.filterTimeRange'))}`,
    success: res => {
      res.eventChannel.on('confirm', payload => {
        applyFilterResult(payload);
        clearStoredFilterResult(stateKey);
      });
    }
  });
};

const readStoredFilterResult = key => {
  if (!key) return null;
  try { return uni.getStorageSync(`${key}:result`) || null; } catch (e) { return null; }
};

const clearStoredFilterResult = key => {
  if (!key) return;
  try { uni.removeStorageSync(`${key}:result`); } catch (e) {}
};

const applyFilterResult = payload => {
  if (!payload) return;
  periodKey.value = payload?.periodKey || 'custom';
  gran.value = payload?.gran || 'DAY';
  startDate.value = Number(payload?.startDate) || startDate.value;
  endDate.value = Number(payload?.endDate) || endDate.value;
  loadData();
};

const setPresetRange = key => {
  const presetMap = {
    today: { preset: 'today' },
    yesterday: { preset: 'yesterday' },
    last7: { preset: 'naturalDays', days: 7 },
    last30: { preset: 'naturalDays', days: 30 },
    lastMonth: { preset: 'lastMonth' },
    month: { preset: 'monthToDate' },
  };
  const range = resolveDateRangeShortcut(presetMap[key] || presetMap.month);
  startDate.value = range.start.getTime();
  endDate.value = range.end.getTime();
};

const initPage = async () => {
  setPresetRange(periodKey.value);
  await loadElecTree();
  await loadData();
};

onReady(() => {
  initPage();
});

onShow(() => {
  const key = pendingFilterStateKey.value;
  const payload = readStoredFilterResult(key);
  if (!payload) return;
  clearStoredFilterResult(key);
  applyFilterResult(payload);
});
</script>

<style scoped lang="scss">
:deep(.electricity-page) {
  padding-bottom: 40rpx;
  color: #202733;
}

:deep(.electricity-header) {
  padding-bottom: 178rpx;
}

:deep(.electricity-header .main-title) {
  font-size: 32rpx;
  font-weight: 500;
}

.filter-panel {
  position: relative;
  z-index: 2;
  margin: 28rpx 22rpx 0;
  padding: 6rpx 0;
  border-radius: 16rpx;
  background: #ffffff;
}

.filter-row {
  height: 92rpx;
  padding: 0 28rpx 0 50rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-sizing: border-box;
}

.filter-label {
  width: 190rpx;
  color: #6b7785;
  font-size: 26rpx;
}

.filter-value {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
  color: #2f3947;
  font-size: 26rpx;
}

.trend-card,
.rank-card {
  margin-top: -128rpx;
}

.rank-card {
  margin-top: 0;
}

.chart-box {
  width: 100%;
}

.trend-chart {
  height: 360rpx;
}

.trend-chart--dual {
  height: 500rpx;
}

.stats-grid {
  margin-top: 24rpx;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24rpx;
}

.stats-card {
  position: relative;
  min-width: 0;
  height: 150rpx;
  padding: 24rpx;
  border-radius: 16rpx;
  background: linear-gradient(180deg, #f6faff 0%, #f3f7fa 100%);
  overflow: hidden;
  box-sizing: border-box;
}

.stats-label {
  display: block;
  color: #526174;
  font-size: 24rpx;
  line-height: 34rpx;
}

.stats-value-row {
  position: relative;
  z-index: 1;
  max-width: calc(100% - 42rpx);
  margin-top: 12rpx;
  display: flex;
  align-items: baseline;
  gap: 6rpx;
}

.stats-value {
  color: #253041;
  font-size: 30rpx;
  line-height: 40rpx;
  font-weight: 600;
}

.stats-unit {
  color: #8a97a6;
  font-size: 20rpx;
}

.stats-icon {
  position: absolute;
  right: 24rpx;
  bottom: 24rpx;
  width: 52rpx;
  height: 52rpx;
}

.donut-wrap {
  height: 360rpx;
}

.donut-chart {
  height: 360rpx;
}

.rank-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.rank-item {
  height: 108rpx;
  padding: 0 30rpx;
  display: flex;
  align-items: center;
  gap: 32rpx;
  border-radius: 16rpx;
  background-color: #ffffff;
  background-image: url('/static/image/energy-class/list-bg-2.png');
  background-repeat: no-repeat;
  background-position: center;
  background-size: 100% 100%;
  box-sizing: border-box;
}

.rank-index {
  width: 28rpx;
  color: #253041;
  font-size: 26rpx;
}

.rank-name {
  flex: 1;
  min-width: 0;
  color: #253041;
  font-size: 26rpx;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.rank-value {
  color: #253041;
  font-size: 28rpx;
  font-weight: 600;
}

.empty-state {
  height: 180rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #98a2b3;
  font-size: 26rpx;
}
</style>
