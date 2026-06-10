<template>
  <StatContentScroll>
    <view v-if="loading" class="loading-wrap">
      <u-loading-icon mode="circle" size="42" />
    </view>

    <template v-else>
      <view class="card">
        <text class="card-title">
          {{ $t('device.alarmStatFrequencyTitle') }}
          {{ $t('device.alarmStatTopN') }}
        </text>
        <view class="card-toolbar">
          <view class="include-row">
            <text class="include-row__text">{{
              $t('device.alarmStatIncludeChildren')
            }}</text>
            <u-switch
              v-model="includeChildren"
              size="20"
              active-color="#1677ff"
              inactive-color="#dcdfe6"
              @change="loadData"
            />
          </view>
          <view class="chart-legend">
            <view
              class="chart-legend__item"
              :class="{
                'chart-legend__item--inactive': isLegendHidden('count'),
              }"
              hover-class="chart-legend__item--hover"
              :hover-stay-time="100"
              @click="toggleLegend('count')"
            >
              <view class="chart-legend__rect chart-legend__rect--count" />
              <text class="chart-legend__text">{{
                $t('device.alarmStatCountLegend')
              }}</text>
            </view>
            <view
              class="chart-legend__item"
              :class="{
                'chart-legend__item--inactive': isLegendHidden('percent'),
              }"
              hover-class="chart-legend__item--hover"
              :hover-stay-time="100"
              @click="toggleLegend('percent')"
            >
              <view class="chart-legend__line" />
              <text class="chart-legend__text">{{
                $t('device.alarmStatPercentLegend')
              }}</text>
            </view>
          </view>
        </view>
        <view class="combo-chart">
          <l-echart ref="frequencyChartRef" />
        </view>
      </view>

      <view class="card card--last">
        <text class="card-title">{{
          $t('device.alarmStatDurationTitle')
        }}</text>
        <view v-if="!durationStat.items.length" class="empty-text">{{
          $t('device.taskStatNoData')
        }}</view>
        <template v-else>
          <view class="duration-list">
            <view
              v-for="(item, index) in durationStat.items"
              :key="index"
              class="duration-item"
            >
              <text class="duration-item__label">{{ item.name }}</text>
              <view class="duration-item__bar-row">
                <view
                  class="duration-item__bar"
                  :style="buildDurationBarStyle(item.value)"
                />
              </view>
            </view>
          </view>
          <view class="duration-axis">
            <text
              v-for="tick in durationStat.axisTicks"
              :key="tick"
              class="duration-axis__tick"
              >{{ tick }}</text
            >
          </view>
        </template>
      </view>
    </template>
  </StatContentScroll>
</template>

<script setup>
import { inject, nextTick, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import * as echarts from 'echarts';
import { API } from '@/api/index.js';
import StatContentScroll from './stat-content-scroll.vue';
import { STAT_QUERY_KEY } from '../composables/use-stat-query.js';
import { useStatLegendToggle } from '../composables/use-stat-legend-toggle.js';

const { t } = useI18n();
const statQuery = inject(STAT_QUERY_KEY);

const loading = ref(false);
const includeChildren = ref(true);
const frequencyChartRef = ref(null);
const frequencyStat = ref({ categories: [], counts: [], percents: [] });
const durationStat = ref({ maxValue: 1, axisTicks: [0], items: [] });
const { hiddenKeys, isLegendHidden, toggleLegend, resetLegendToggle } =
  useStatLegendToggle();

function formatDurationHours(seconds) {
  return Math.max(Math.round(Number(seconds || 0) / 3600), 0);
}

function buildAxisTicks(maxValue) {
  const maxHour = Math.max(formatDurationHours(maxValue), 1);
  const step = maxHour <= 7 ? 1 : Math.ceil(maxHour / 7);
  const ticks = [];
  for (let value = 0; value <= maxHour; value += step) {
    ticks.push(value);
  }
  if (ticks[ticks.length - 1] !== maxHour) {
    ticks.push(maxHour);
  }
  return ticks;
}

function mapFrequencyStat(rows) {
  const list = Array.isArray(rows) ? rows : [];
  frequencyStat.value = {
    categories: list.map(item => item.objName || ''),
    counts: list.map(item => Number(item.alarmNum || 0)),
    percents: list.map(item =>
      Number(((item.cumulativePercentage || 0) * 100).toFixed(2))
    ),
  };
}

function mapDurationStat(rows) {
  const list = Array.isArray(rows) ? rows : [];
  const items = list.map(item => ({
    name: item.objName || '',
    value: Number(item.duration || 0),
  }));
  const maxValue = Math.max(...items.map(item => item.value), 0);
  durationStat.value = {
    maxValue: maxValue || 1,
    axisTicks: buildAxisTicks(maxValue),
    items,
  };
}

function buildFrequencyOption() {
  const series = [];
  if (!isLegendHidden('count')) {
    series.push({
      name: t('device.alarmStatCountLegend'),
      type: 'bar',
      barWidth: 18,
      itemStyle: {
        color: '#1677ff',
        borderRadius: [2, 2, 0, 0],
      },
      data: frequencyStat.value.counts,
    });
  }
  if (!isLegendHidden('percent')) {
    series.push({
      name: t('device.alarmStatPercentLegend'),
      type: 'line',
      yAxisIndex: 1,
      smooth: true,
      symbol: 'circle',
      symbolSize: 5,
      lineStyle: {
        color: '#ff8a00',
        width: 2,
      },
      itemStyle: { color: '#ff8a00' },
      data: frequencyStat.value.percents,
    });
  }

  return {
    animation: false,
    grid: {
      left: 6,
      right: 6,
      top: 12,
      bottom: 2,
      containLabel: true,
    },
    tooltip: {
      show: true,
      trigger: 'axis',
      confine: true,
      axisPointer: { type: 'shadow' },
    },
    xAxis: {
      type: 'category',
      data: frequencyStat.value.categories,
      axisTick: { show: false },
      axisLine: { lineStyle: { color: '#e8edf3' } },
      axisLabel: {
        color: '#999999',
        fontSize: 10,
        interval: 0,
        formatter: value =>
          String(value).length > 6 ? `${String(value).slice(0, 6)}...` : value,
      },
    },
    yAxis: [
      {
        type: 'value',
        axisLabel: { show: false },
        splitLine: {
          lineStyle: {
            type: 'dashed',
            color: '#e6ebf1',
          },
        },
      },
      {
        type: 'value',
        min: 0,
        max: 100,
        axisLabel: { show: false },
        splitLine: { show: false },
      },
    ],
    series,
  };
}

function refreshFrequencyChart() {
  nextTick(() => {
    setTimeout(() => {
      if (!frequencyChartRef.value) return;
      frequencyChartRef.value.init(echarts, chart => {
        chart.setOption(buildFrequencyOption(), true);
      });
    }, 80);
  });
}

function buildDurationBarStyle(value) {
  const maxValue = durationStat.value.maxValue || 1;
  const width = Math.max((value / maxValue) * 100, 4);
  return { width: `${width}%` };
}

async function loadData() {
  if (!statQuery) return;
  loading.value = true;
  resetLegendToggle();
  try {
    const params = statQuery.buildAlarmParams({
      hasChild: includeChildren.value,
    });
    const [frequencyRes, durationRes] = await Promise.all([
      API.statAnalysis.getAlarmEventNumStatisTopN(params),
      API.statAnalysis.getAlarmEventDurationStatisTopN(params),
    ]);
    mapFrequencyStat(frequencyRes?.data);
    mapDurationStat(durationRes?.data);
    refreshFrequencyChart();
  } catch (error) {
    console.error('[报警统计] 加载失败:', error);
    frequencyStat.value = { categories: [], counts: [], percents: [] };
    durationStat.value = { maxValue: 1, axisTicks: [0], items: [] };
    uni.showToast({ title: t('device.taskStatLoadFailed'), icon: 'none' });
  } finally {
    loading.value = false;
  }
}

watch(
  () => statQuery?.refreshToken.value,
  () => {
    loadData();
  },
  { immediate: true }
);

watch(hiddenKeys, () => {
  refreshFrequencyChart();
});
</script>

<style lang="scss" scoped>
.empty-text {
  display: flex;
  justify-content: center;
  padding: 80rpx 0;
  font-size: 26rpx;
  color: #999999;
}

.card {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  margin-bottom: 24rpx;
  padding: 28rpx 24rpx 32rpx;
  border-radius: 16rpx;
  background: #ffffff;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.05);
}

.card--last {
  margin-bottom: 0;
}

.card-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #333333;
  line-height: 42rpx;
}

.card-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin-top: 24rpx;
}

.include-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
  flex-shrink: 0;
}

.include-row__text {
  font-size: 24rpx;
  color: #666666;
  line-height: 34rpx;
  white-space: nowrap;
}

.chart-legend {
  display: flex;
  align-items: center;
  gap: 20rpx;
  flex-shrink: 0;
}

.chart-legend__item {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.chart-legend__item--hover {
  opacity: 0.88;
}

.chart-legend__item--inactive {
  opacity: 0.45;

  .chart-legend__rect,
  .chart-legend__line {
    background: #cccccc !important;
  }

  .chart-legend__text {
    color: #cccccc;
  }
}

.chart-legend__rect {
  width: 16rpx;
  height: 16rpx;
  border-radius: 4rpx;
}

.chart-legend__rect--count {
  background: #1677ff;
}

.chart-legend__line {
  width: 24rpx;
  height: 4rpx;
  border-radius: 999rpx;
  background: #ff8a00;
}

.chart-legend__text {
  font-size: 22rpx;
  color: #999999;
  line-height: 30rpx;
  white-space: nowrap;
}

.combo-chart {
  flex: 1;
  width: 100%;
  min-height: 360rpx;
  margin-top: 16rpx;
}

.duration-list {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 28rpx;
  margin-top: 28rpx;
}

.duration-item__label {
  display: block;
  margin-bottom: 12rpx;
  font-size: 24rpx;
  color: #333333;
  line-height: 34rpx;
}

.duration-item__bar-row {
  width: 100%;
}

.duration-item__bar {
  height: 20rpx;
  border-radius: 999rpx;
  min-width: 12rpx;
  background: linear-gradient(90deg, #6db8ff 0%, #1677ff 100%);
  transition: width 0.3s ease;
}

.duration-axis {
  display: flex;
  justify-content: space-between;
  margin-top: 20rpx;
  padding-top: 8rpx;
  border-top: 1rpx solid #e8edf3;
}

.duration-axis__tick {
  font-size: 20rpx;
  color: #999999;
  line-height: 28rpx;
}
</style>
