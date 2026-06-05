<template>
  <scroll-view class="content-scroll" scroll-y :show-scrollbar="false">
    <view class="card">
      <text class="card-title">
        {{ $t('device.alarmStatFrequencyTitle') }} {{ $t('device.alarmStatTopN') }}
      </text>
      <view class="card-toolbar">
        <view class="include-row">
          <text class="include-row__text">{{ $t('device.alarmStatIncludeChildren') }}</text>
          <u-switch
            v-model="includeChildren"
            size="20"
            active-color="#1677ff"
            inactive-color="#dcdfe6"
            @change="refreshFrequencyChart"
          />
        </view>
        <view class="chart-legend">
          <view class="chart-legend__item">
            <view class="chart-legend__rect chart-legend__rect--count" />
            <text class="chart-legend__text">{{ $t('device.alarmStatCountLegend') }}</text>
          </view>
          <view class="chart-legend__item">
            <view class="chart-legend__line" />
            <text class="chart-legend__text">{{ $t('device.alarmStatPercentLegend') }}</text>
          </view>
        </view>
      </view>
      <view class="combo-chart">
        <l-echart ref="frequencyChartRef" />
      </view>
    </view>

    <view class="card card--last">
      <text class="card-title">{{ $t('device.alarmStatDurationTitle') }}</text>
      <view class="duration-list">
        <view v-for="(item, index) in durationStat.items" :key="index" class="duration-item">
          <text class="duration-item__label">[{{ item.code }}]{{ item.name }}</text>
          <view class="duration-item__bar-row">
            <view class="duration-item__bar" :style="buildDurationBarStyle(item.value)" />
          </view>
        </view>
      </view>
      <view class="duration-axis">
        <text v-for="tick in durationStat.axisTicks" :key="tick" class="duration-axis__tick">{{ tick }}</text>
      </view>
    </view>

    <view class="safe-bottom" />
  </scroll-view>
</template>

<script setup>
import { computed, nextTick, onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import * as echarts from 'echarts';

const { t } = useI18n();

const includeChildren = ref(true);
const frequencyChartRef = ref(null);

const frequencyCategories = ['烧成...', '取料...', '斗式...', '...', '其他...', '其他...', '其他...'];

const frequencyStat = computed(() => {
  const factor = includeChildren.value ? 1 : 0.72;
  return {
    counts: [58, 48, 42, 35, 28, 22, 18].map(value => Math.round(value * factor)),
    percents: [42, 68, 82, 88, 92, 96, 100],
  };
});

const durationStat = computed(() => ({
  maxValue: 70,
  axisTicks: [0, 10, 20, 30, 40, 50, 60, 70],
  items: [
    { code: '2111-AF01', name: '板式喂料机', value: 55 },
    { code: '2111-AF02', name: '斗式提升机', value: 42 },
    { code: '2111-AF03', name: '回转窑', value: 65 },
    { code: '2111-AF04', name: '篦冷机', value: 14 },
    { code: '2111-AF05', name: '水泥磨', value: 32 },
    { code: '2111-AF06', name: '包装机', value: 28 },
  ],
}));

function buildFrequencyOption() {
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
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
    },
    xAxis: {
      type: 'category',
      data: frequencyCategories,
      axisTick: { show: false },
      axisLine: { lineStyle: { color: '#e8edf3' } },
      axisLabel: {
        color: '#999999',
        fontSize: 10,
        interval: 0,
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
    series: [
      {
        name: t('device.alarmStatCountLegend'),
        type: 'bar',
        barWidth: 18,
        itemStyle: {
          color: '#1677ff',
          borderRadius: [2, 2, 0, 0],
        },
        data: frequencyStat.value.counts,
      },
      {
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
      },
    ],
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

onMounted(() => {
  refreshFrequencyChart();
});
</script>

<style lang="scss" scoped>
.content-scroll {
  flex: 1;
  min-height: 0;
  height: 0;
  padding: 24rpx 24rpx 0;
  box-sizing: border-box;
  margin-top: -120rpx;
}

.card {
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
  width: 100%;
  height: 360rpx;
  margin-top: 16rpx;
}

.duration-list {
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

.safe-bottom {
  height: calc(32rpx + env(safe-area-inset-bottom));
}
</style>
