<template>
  <view class="detail-page">
    <custom-nav-bar :title="pageTitle" bg-color="#f5f7fb" @back="goBack" />

    <scroll-view class="detail-scroll" scroll-y>
      <view class="query-trigger-card" @click="openQueryPage">
        <view class="query-trigger-main">
          <text class="query-trigger-title">{{ pageTitle }}</text>
          <text class="query-trigger-subtitle">
            {{ activePeriodLabel }} · {{ startDateText }} - {{ endDateText }} · {{ activeGranLabel }}
          </text>
        </view>
        <view class="query-trigger-btn">{{ t('system.productionPanelQueryButton') }}</view>
      </view>

      <view class="chart-head-strip">
        <text class="chart-head-strip__title">{{ t('system.productionPanelChartTitle') }}</text>
        <text class="chart-head-strip__hint">{{ menuCode || '--' }}</text>
      </view>

      <view v-if="pageLoading" class="state-wrap">
        <u-loading-icon mode="circle" size="40"></u-loading-icon>
      </view>

      <view v-else-if="errorMessage" class="state-wrap">
        <u-empty mode="list" :text="errorMessage" margin-top="80"></u-empty>
      </view>

      <view v-else-if="!chartCards.length" class="state-wrap">
        <u-empty mode="list" :text="t('system.productionPanelNoChartData')" margin-top="80"></u-empty>
      </view>

      <view v-else class="chart-list">
        <view v-for="card in chartCards" :key="card.key" class="chart-card">
          <view class="chart-head">
            <view class="chart-head__main">
              <text class="chart-title">{{ card.title }}</text>
              <text class="chart-subtitle">
                {{ card.seriesNames.join(' / ') || t('system.productionPanelSingleSeries') }}
              </text>
            </view>
            <text class="chart-head__badge">{{ card.chartTypeLabel }}</text>
          </view>

          <view class="chart-summary">
            <view class="summary-item">
              <text class="summary-label">{{ t('system.productionPanelLatest') }}</text>
              <text class="summary-value">{{ card.latestText }}</text>
            </view>
            <view class="summary-item">
              <text class="summary-label">{{ t('system.productionPanelMax') }}</text>
              <text class="summary-value">{{ card.maxText }}</text>
            </view>
            <view class="summary-item">
              <text class="summary-label">{{ t('system.productionPanelMin') }}</text>
              <text class="summary-value">{{ card.minText }}</text>
            </view>
          </view>

          <view v-if="card.hasData" class="chart-box">
            <l-echart class="chart" :ref="el => setChartRef(el, card.key)"></l-echart>
          </view>

          <view v-else class="empty-chart">{{ t('system.productionPanelNoItemData') }}</view>
        </view>
      </view>

      <view class="safe-area-bottom"></view>
    </scroll-view>
  </view>
</template>

<script setup>
import { computed, nextTick, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import * as echarts from 'echarts';
import { userInfoStore } from '@/stores/user.js';

// Mose 开发
// 存储与上下文常量
const userStore = userInfoStore();
const { t } = useI18n();
const chartRefs = new Map();

// 页面状态
const pageLoading = ref(false);
const errorMessage = ref('');
const menuInfo = ref({});
const chartCards = ref([]);
const hasReady = ref(false);
const activePeriodKey = ref('last7');
const activeGran = ref('DAY');

const startDate = ref(createDefaultStartDate());
const endDate = ref(createDefaultEndDate());

// 派生状态
const pageTitle = computed(() => {
  return (
    menuInfo.value.menuName ||
    menuInfo.value.shortName ||
    menuInfo.value.menuNo ||
    t('system.productionPanelDetailTitle')
  );
});

const menuCode = computed(() => {
  const info = menuInfo.value || {};
  return String(info.menuNo || info.menuCode || info.code || info.id || '').trim();
});

const orgId = computed(() => {
  const info = userStore.userInfo || {};
  return (
    info.currentOrgId ||
    info.orgId ||
    info.orgUnit?.id ||
    info.orgUnit?.orgId ||
    ''
  );
});

const startDateText = computed(() => formatDateInput(startDate.value));
const endDateText = computed(() => formatDateInput(endDate.value));
const activeGranLabel = computed(() => {
  return granOptions.find(item => item.value === activeGran.value)?.label || activeGran.value;
});
const activePeriodLabel = computed(() => {
  return periodOptions.find(item => item.value === activePeriodKey.value)?.label || t('system.productionPanelPeriodCustom');
});

// 时间周期配置
const periodOptions = [
  { value: 'today', label: t('system.productionPanelPeriodToday') },
  { value: 'yesterday', label: t('system.productionPanelPeriodYesterday') },
  { value: 'last7', label: t('system.productionPanelPeriodLast7') },
  { value: 'last30', label: t('system.productionPanelPeriodLast30') },
  { value: 'month', label: t('system.productionPanelPeriodMonth') },
  { value: 'lastMonth', label: t('system.productionPanelPeriodLastMonth') },
  { value: 'custom', label: t('system.productionPanelPeriodCustom') },
];

const granOptions = [
  { value: 'HOUR', label: t('system.productionPanelGranHour') },
  { value: 'SHIFT', label: t('system.productionPanelGranShift') },
  { value: 'DAY', label: t('system.productionPanelGranDay') },
  { value: 'WEEK', label: t('system.productionPanelGranWeek') },
  { value: 'MONTH', label: t('system.productionPanelGranMonth') },
  { value: 'QUARTER', label: t('system.productionPanelGranQuarter') },
  { value: 'YEAR', label: t('system.productionPanelGranYear') },
];

// 工具函数
function createDefaultStartDate() {
  return getRangeByPeriod('last7').start;
}

function createDefaultEndDate() {
  return getRangeByPeriod('last7').end;
}

function cloneDate(date) {
  return new Date(date.getTime());
}

function startOfDay(date) {
  const next = cloneDate(date);
  next.setHours(0, 0, 0, 0);
  return next;
}

function endOfDay(date) {
  const next = cloneDate(date);
  next.setHours(23, 59, 59, 999);
  return next;
}

function startOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth(), 1, 0, 0, 0, 0);
}

function endOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59, 999);
}

function getRangeByPeriod(periodKey) {
  const today = new Date();
  const end = endOfDay(today);
  const start = startOfDay(today);

  switch (periodKey) {
    case 'today':
      return { start, end };
    case 'yesterday': {
      const prev = new Date(today);
      prev.setDate(prev.getDate() - 1);
      return { start: startOfDay(prev), end: endOfDay(prev) };
    }
    case 'last7': {
      const prev = new Date(today);
      prev.setDate(prev.getDate() - 6);
      return { start: startOfDay(prev), end };
    }
    case 'last30': {
      const prev = new Date(today);
      prev.setDate(prev.getDate() - 29);
      return { start: startOfDay(prev), end };
    }
    case 'month':
      return { start: startOfMonth(today), end: endOfMonth(today) };
    case 'lastMonth': {
      const prev = new Date(today.getFullYear(), today.getMonth() - 1, 1);
      return { start: startOfMonth(prev), end: endOfMonth(prev) };
    }
    default:
      return { start, end };
  }
}

function formatDateInput(date) {
  const value = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(value.getTime())) {
    return '';
  }
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, '0');
  const day = String(value.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function openQueryPage() {
  const payload = {
    periodKey: activePeriodKey.value,
    gran: activeGran.value,
    startDate: startDate.value.getTime(),
    endDate: endDate.value.getTime(),
  };
  const stateKey = `production-panel-query-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  uni.setStorageSync(stateKey, payload);
  uni.navigateTo({
    url: `/pages/production/production-panel-query?stateKey=${stateKey}`,
    success: res => {
      res.eventChannel.on('confirm', next => {
        applyQueryResult(next);
      });
    },
  });
}

function decodeParam(value) {
  if (value === undefined || value === null) return '';
  return decodeURIComponent(String(value));
}

function readStoragePayload(key) {
  if (!key) return null;
  try {
    return uni.getStorageSync(key);
  } catch (e) {
    return null;
  }
}

function clearStoragePayload(key) {
  if (!key) return;
  try {
    uni.removeStorageSync(key);
  } catch (e) {
    // ignore
  }
}

function normalizeResponse(res) {
  if (typeof res === 'string') {
    try {
      return JSON.parse(res);
    } catch (e) {
      return null;
    }
  }
  return res;
}

function normalizeMenuPayload(payload) {
  if (!payload) return {};
  if (typeof payload === 'string') {
    try {
      return JSON.parse(payload);
    } catch (e) {
      return {};
    }
  }
  return payload;
}

function extractRows(res) {
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.data?.list)) return res.data.list;
  if (Array.isArray(res?.data?.records)) return res.data.records;
  if (Array.isArray(res?.list)) return res.list;
  if (Array.isArray(res?.records)) return res.records;
  return [];
}

function toFiniteNumber(value) {
  if (value === null || value === undefined || value === '') return null;
  const numberValue = Number(value);
  return Number.isFinite(numberValue) ? numberValue : null;
}

function formatNumberText(value) {
  const numberValue = toFiniteNumber(value);
  if (numberValue === null) return '--';
  return numberValue.toFixed(2).replace(/\.?0+$/, '');
}

function formatAxisLabel(timestamp) {
  const date = new Date(Number(timestamp));
  if (Number.isNaN(date.getTime())) return '';
  if (activeGran.value === 'HOUR') {
    return `${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:00`;
  }
  if (activeGran.value === 'MONTH') {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  }
  if (activeGran.value === 'YEAR') {
    return `${date.getFullYear()}`;
  }
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${month}-${day}`;
}

function resolveOrgId() {
  return String(orgId.value || '').trim();
}

function getPointTimestamp(point) {
  if (Array.isArray(point)) {
    return String(point[0] ?? '');
  }
  if (point && typeof point === 'object') {
    return String(
      point.timestamp ??
        point.time ??
        point.date ??
        point.x ??
        point.label ??
        point.key ??
        ''
    );
  }
  return '';
}

function getPointValue(point) {
  if (Array.isArray(point)) {
    return toFiniteNumber(point[1]);
  }
  if (point && typeof point === 'object') {
    return toFiniteNumber(
      point.value ?? point.y ?? point.amount ?? point.number ?? point.data
    );
  }
  return toFiniteNumber(point);
}

function getSeriesPoints(source) {
  const points = Array.isArray(source?.values) ? source.values : [];
  return points
    .map(point => ({
      timestamp: getPointTimestamp(point),
      value: getPointValue(point),
    }))
    .filter(item => item.timestamp);
}

function getCardSeriesRows(card) {
  if (Array.isArray(card?.displayList) && card.displayList.length) {
    return card.displayList;
  }
  return [card];
}

function normalizeCard(item) {
  const seriesRows = getCardSeriesRows(item).map(row => ({
    ...row,
    points: getSeriesPoints(row),
  }));
  const timestamps = Array.from(
    new Set(seriesRows.flatMap(row => row.points.map(point => point.timestamp)))
  ).sort((a, b) => Number(a) - Number(b));
  const seriesNames = seriesRows
    .map(row => row.name || row.title || item.name || '')
    .filter(Boolean);

  const latestValue = getLatestValue(seriesRows);
  const maxValue = getMaxValue(seriesRows);
  const minValue = getMinValue(seriesRows);
  const chartType = item.chartType || seriesRows[0]?.chartType || 'line';
  const key = String(item.id || item.menuCode || item.name || item.sortOrder || timestamps.join('-'));

  return {
    key,
    title: item.name || item.title || item.menuName || t('system.productionPanelUnnamedChart'),
    chartType,
    chartTypeLabel: chartType ? String(chartType).toUpperCase() : 'LINE',
    seriesNames,
    seriesRows,
    timestamps,
    latestText: formatNumberText(latestValue),
    maxText: formatNumberText(maxValue),
    minText: formatNumberText(minValue),
    hasData: timestamps.length > 0 && seriesRows.some(row => row.points.length > 0),
  };
}

function getLatestValue(seriesRows) {
  for (let i = seriesRows.length - 1; i >= 0; i -= 1) {
    const row = seriesRows[i];
    for (let j = row.points.length - 1; j >= 0; j -= 1) {
      const value = row.points[j]?.value;
      if (value !== null && value !== undefined) {
        return value;
      }
    }
  }
  return null;
}

function getMaxValue(seriesRows) {
  const values = seriesRows.flatMap(row =>
    row.points.map(point => point.value).filter(value => Number.isFinite(value))
  );
  if (!values.length) return null;
  return Math.max(...values);
}

function getMinValue(seriesRows) {
  const values = seriesRows.flatMap(row =>
    row.points.map(point => point.value).filter(value => Number.isFinite(value))
  );
  if (!values.length) return null;
  return Math.min(...values);
}

function setChartRef(el, key) {
  if (!el || !key) return;
  chartRefs.set(key, el);
}

function buildChartOption(card) {
  const xAxis = card.timestamps.map(formatAxisLabel);
  const series = card.seriesRows.map((row, index) => {
    const pointMap = new Map(row.points.map(point => [point.timestamp, point.value]));
    const seriesData = card.timestamps.map(timestamp => {
      const value = pointMap.get(timestamp);
      return value === undefined ? null : value;
    });
    const color = row.chartColor || row.lineColor || row.alarmColor || defaultSeriesColor(index);
    const seriesType = row.chartType || card.chartType || 'line';

    return {
      name: row.name || row.title || t('system.productionPanelSeriesName', { index: index + 1 }),
      type: seriesType === 'bar' ? 'bar' : 'line',
      data: seriesData,
      smooth: seriesType !== 'bar',
      symbol: 'circle',
      symbolSize: 6,
      barWidth: 12,
      itemStyle: {
        color,
      },
      lineStyle: {
        color,
        width: 2,
      },
      areaStyle:
        seriesType === 'line'
          ? {
              color: `${color}22`,
            }
          : undefined,
    };
  });

  return {
    animation: false,
    legend: {
      show: series.length > 1,
      top: 0,
      icon: 'circle',
      textStyle: {
        color: '#667085',
        fontSize: 12,
      },
    },
    grid: {
      left: 10,
      right: 12,
      top: series.length > 1 ? 36 : 14,
      bottom: 8,
      containLabel: true,
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'line' },
      formatter(params) {
        const title = params?.[0]?.axisValue || '';
        const rows = params.map(item => {
          const value = item.value === null || item.value === undefined ? '-' : item.value;
          return `${item.marker}${item.seriesName}: ${value}`;
        });
        return [title, ...rows].join('<br/>');
      },
    },
    xAxis: {
      type: 'category',
      data: xAxis,
      axisLine: { lineStyle: { color: '#d8dee8' } },
      axisTick: { show: false },
      axisLabel: {
        color: '#8b97a8',
        fontSize: 12,
      },
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        color: '#8b97a8',
        fontSize: 12,
      },
      splitLine: {
        lineStyle: {
          color: '#edf1f7',
          type: 'dashed',
        },
      },
    },
    series,
  };
}

function defaultSeriesColor(index) {
  const colors = ['#1778fd', '#35c99a', '#ff9f2f', '#7a5cff', '#d9001b'];
  return colors[index % colors.length];
}

// 业务函数
function renderCharts() {
  if (!hasReady.value || !chartCards.value.length) return;
  nextTick(() => {
    setTimeout(() => {
      chartCards.value.forEach(card => {
        const chartRef = chartRefs.get(card.key);
        if (!chartRef) return;
        chartRef.init(echarts, chart => {
          chart.setOption(buildChartOption(card), true);
        });
      });
    }, 80);
  });
}

async function loadChartData() {
  if (!menuCode.value) {
    errorMessage.value = t('system.productionPanelNoMenuCode');
    return;
  }
  const resolvedOrgId = resolveOrgId();
  if (!resolvedOrgId) {
    errorMessage.value = t('system.productionPanelNoOrg');
    return;
  }
  const start = startDate.value.getTime();
  const end = endDate.value.getTime();
  if (!Number.isFinite(start) || !Number.isFinite(end) || start > end) {
    errorMessage.value = t('system.productionPanelInvalidRange');
    return;
  }

  pageLoading.value = true;
  errorMessage.value = '';
  chartCards.value = [];
  try {
    const res = normalizeResponse(
      await uni.$API.production.getKanbanConfigsByMenu({
        menuCode: menuCode.value,
        startDate: start,
        endDate: end,
        gran: activeGran.value,
        orgId: resolvedOrgId,
      })
    );
    const rows = extractRows(res);
    chartCards.value = rows
      .slice()
      .sort((a, b) => Number(a?.sortOrder ?? 0) - Number(b?.sortOrder ?? 0))
      .map(normalizeCard)
      .filter(card => card.hasData || card.seriesRows.length > 0);
    renderCharts();
  } catch (error) {
    console.warn('加载生产看板详情失败:', error);
    errorMessage.value = error?.message || error?.msg || t('system.productionPanelLoadChartFail');
    uni.showToast({
      title: errorMessage.value,
      icon: 'none',
      duration: 3000,
    });
  } finally {
    pageLoading.value = false;
  }
}

function applyQueryResult(payload) {
  if (!payload) return;
  const nextPeriod = String(payload.periodKey || '').trim();
  const nextGran = String(payload.gran || '').trim();
  const nextStart = Number(payload.startDate);
  const nextEnd = Number(payload.endDate);

  if (nextPeriod) {
    activePeriodKey.value = nextPeriod;
  }
  if (nextGran) {
    activeGran.value = nextGran;
  }
  if (Number.isFinite(nextStart) && nextStart > 0) {
    startDate.value = new Date(nextStart);
  }
  if (Number.isFinite(nextEnd) && nextEnd > 0) {
    endDate.value = new Date(nextEnd);
  }
  loadChartData();
}

function goBack() {
  uni.navigateBack();
}

// 生命周期
onLoad(options => {
  const menuKey = decodeParam(options?.menuKey || '');
  const storedMenu = normalizeMenuPayload(readStoragePayload(menuKey));
  const fallbackMenuCode = decodeParam(options?.menuCode || '');
  menuInfo.value = {
    ...storedMenu,
    menuCode: storedMenu.menuCode || storedMenu.menuNo || fallbackMenuCode,
  };
  if (menuKey) {
    clearStoragePayload(menuKey);
  }
  const defaultRange = getRangeByPeriod(activePeriodKey.value);
  startDate.value = defaultRange.start;
  endDate.value = defaultRange.end;
});

onReady(() => {
  hasReady.value = true;
  loadChartData();
});
</script>

<style lang="scss" scoped>
.detail-page {
  min-height: 100vh;
  background: #f5f7fb;
  display: flex;
  flex-direction: column;
}

.detail-scroll {
  flex: 1;
  height: 0;
}

.query-trigger-card {
  margin: 12px 12px 16px;
  padding: 14px;
  border-radius: 8px;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.query-trigger-main {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.query-trigger-title {
  color: #121e34;
  font-size: 18px;
  line-height: 26px;
  font-weight: 600;
}

.query-trigger-subtitle {
  color: #7d8bbb;
  font-size: 13px;
  line-height: 20px;
}

.query-trigger-btn {
  padding: 0 14px;
  min-height: 34px;
  border-radius: 999px;
  background: #edf5ff;
  color: #1778fd;
  font-size: 13px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.chart-head-strip {
  margin: 0 12px 12px;
  padding: 0 2px;
  display: flex;
  align-items: baseline;
  justify-content: space-between;
}

.chart-head-strip__title {
  color: #121e34;
  font-size: 15px;
  line-height: 22px;
  font-weight: 600;
}

.chart-head-strip__hint {
  color: #7d8bbb;
  font-size: 12px;
  line-height: 18px;
}

.menu-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}

.menu-main {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.menu-title {
  color: #121e34;
  font-size: 18px;
  line-height: 26px;
  font-weight: 600;
}

.menu-subtitle {
  color: #7d8bbb;
  font-size: 13px;
  line-height: 20px;
}

.menu-badge {
  padding: 4px 10px;
  border-radius: 999px;
  background: #edf5ff;
  color: #1778fd;
  font-size: 12px;
  line-height: 18px;
  flex-shrink: 0;
}

.state-wrap {
  padding: 24px 12px 0;
}

.chart-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 0 12px;
}

.chart-card {
  padding: 14px;
  border-radius: 8px;
  background: #fff;
}

.chart-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.chart-head__main {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.chart-title {
  color: #121e34;
  font-size: 16px;
  line-height: 24px;
  font-weight: 600;
}

.chart-subtitle {
  color: #7d8bbb;
  font-size: 12px;
  line-height: 18px;
}

.chart-head__badge {
  padding: 4px 8px;
  border-radius: 999px;
  background: #f0f5ff;
  color: #1778fd;
  font-size: 12px;
  line-height: 18px;
  flex-shrink: 0;
}

.chart-summary {
  margin-top: 12px;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.summary-item {
  padding: 10px 8px;
  border-radius: 8px;
  background: #f8fafc;
}

.summary-label {
  color: #7d8bbb;
  font-size: 12px;
  line-height: 18px;
}

.summary-value {
  display: block;
  margin-top: 4px;
  color: #121e34;
  font-size: 14px;
  line-height: 20px;
  font-weight: 600;
}

.chart-box {
  margin-top: 12px;
  height: 320px;
}

.chart {
  width: 100%;
  height: 100%;
}

.empty-chart {
  margin-top: 12px;
  height: 240px;
  border-radius: 8px;
  background: #f8fafc;
  color: #7d8bbb;
  font-size: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.safe-area-bottom {
  height: calc(24px + env(safe-area-inset-bottom));
}

</style>
