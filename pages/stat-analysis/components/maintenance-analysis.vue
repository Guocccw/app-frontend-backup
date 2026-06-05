<template>
  <scroll-view class="content-scroll" scroll-y :show-scrollbar="false">
    <view class="card">
      <text class="card-title">{{ $t('device.maintStatReminderTitle') }}</text>
      <view class="reminder-body">
        <view class="donut-wrap">
          <view class="donut" :style="buildRingStyle(reminderStat.items)">
            <view class="donut-hole" />
            <view v-for="item in reminderStat.items" :key="item.key" class="donut-label"
              :style="buildDonutLabelStyle(item)">
              <text class="donut-label__text">{{ item.percent }}%</text>
            </view>
          </view>
        </view>
        <view class="reminder-legend">
          <view v-for="item in reminderStat.items" :key="item.key" class="reminder-legend__item">
            <view class="reminder-legend__dot" :style="{ backgroundColor: item.color }" />
            <text class="reminder-legend__text">{{ item.label }} {{ item.count }}</text>
          </view>
        </view>
      </view>
    </view>

    <view class="card card--last">
      <view class="card-head">
        <text class="card-title">{{ $t('device.maintStatOilTitle') }} {{ $t('device.maintStatOilTopN') }}</text>
        <view class="oil-legend">
          <view v-for="item in oilStat.legend" :key="item.key" class="oil-legend__item">
            <view class="oil-legend__rect" :style="{ backgroundColor: item.color }" />
            <text class="oil-legend__text">{{ item.label }}</text>
          </view>
        </view>
      </view>

      <view class="oil-list">
        <view v-for="(item, index) in oilStat.items" :key="index" class="oil-item">
          <text class="oil-item__name">{{ item.name }}</text>
          <view class="oil-bars">
            <view class="oil-bar-row">
              <view class="oil-bar oil-bar--standard" :style="buildBarStyle(item.standard, oilStat.maxValue)" />
            </view>
            <view class="oil-bar-row">
              <view class="oil-bar oil-bar--actual" :style="buildBarStyle(item.actual, oilStat.maxValue)" />
            </view>
          </view>
        </view>
      </view>
    </view>

    <view class="safe-bottom" />
  </scroll-view>
</template>

<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

const { t } = useI18n();

const reminderStat = computed(() => ({
  items: [
    {
      key: 'soon',
      label: t('device.maintStatSoonExpired'),
      count: 6,
      percent: 24,
      value: 24,
      color: '#1ec7c3',
    },
    {
      key: 'finished',
      label: t('device.maintStatFinished'),
      count: 6,
      percent: 43,
      value: 43,
      color: '#1677ff',
    },
    {
      key: 'expired',
      label: t('device.maintStatExpired'),
      count: 6,
      percent: 24,
      value: 24,
      color: '#7d6df2',
    },
  ],
}));

const oilStat = computed(() => {
  const items = [
    { name: '工业齿轮油', standard: 62, actual: 88 },
    { name: '开式齿轮润滑', standard: 70, actual: 92 },
    { name: '开式齿轮润滑', standard: 78, actual: 48 },
    { name: '开式齿轮润滑', standard: 42, actual: 76 },
    { name: '开式齿轮润滑', standard: 86, actual: 58 },
  ];
  const maxValue = Math.max(...items.flatMap(item => [item.standard, item.actual]));
  return {
    maxValue,
    legend: [
      { key: 'standard', label: t('device.maintStatStandardUsage'), color: '#1ec7c3' },
      { key: 'actual', label: t('device.maintStatActualUsage'), color: '#1677ff' },
    ],
    items,
  };
});

function buildRingStyle(segments) {
  const total = segments.reduce((sum, item) => sum + Number(item.value || 0), 0);
  if (!total) {
    return { background: '#eef1f6' };
  }
  let start = 0;
  const stops = segments.map(item => {
    const end = start + (Number(item.value) / total) * 100;
    const stop = `${item.color} ${start}% ${end}%`;
    start = end;
    return stop;
  });
  return { background: `conic-gradient(${stops.join(', ')})` };
}

function buildDonutLabelStyle(item) {
  const segments = reminderStat.value.items;
  let startPercent = 0;
  for (const seg of segments) {
    if (seg.key === item.key) break;
    startPercent += seg.value;
  }
  const total = segments.reduce((sum, seg) => sum + seg.value, 0);
  const midPercent = startPercent + item.value / 2;
  const angle = (midPercent / total) * 360 - 90;
  const rad = (angle * Math.PI) / 180;
  const radius = 92;
  const x = Math.cos(rad) * radius;
  const y = Math.sin(rad) * radius;
  return {
    transform: `translate(calc(-50% + ${x}rpx), calc(-50% + ${y}rpx))`,
  };
}

function buildBarStyle(value, maxValue) {
  const width = maxValue ? Math.max((value / maxValue) * 100, 8) : 0;
  return { width: `${width}%` };
}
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

.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin-bottom: 28rpx;
}

.card-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #333333;
  line-height: 42rpx;
}

.reminder-body {
  display: flex;
  align-items: center;
  gap: 24rpx;
  margin-top: 24rpx;
}

.donut-wrap {
  flex-shrink: 0;
  width: 280rpx;
  height: 280rpx;
}

.donut {
  position: relative;
  width: 280rpx;
  height: 280rpx;
  border-radius: 50%;
}

.donut-hole {
  position: absolute;
  inset: 28%;
  border-radius: 50%;
  background: #ffffff;
}

.donut-label {
  position: absolute;
  left: 50%;
  top: 50%;
  z-index: 1;
}

.donut-label__text {
  font-size: 24rpx;
  font-weight: 600;
  color: #ffffff;
  line-height: 34rpx;
  white-space: nowrap;
}

.reminder-legend {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 28rpx;
  padding-left: 8rpx;
}

.reminder-legend__item {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.reminder-legend__dot {
  flex-shrink: 0;
  width: 12rpx;
  height: 12rpx;
  border-radius: 50%;
}

.reminder-legend__text {
  font-size: 26rpx;
  color: #666666;
  line-height: 36rpx;
}

.oil-legend {
  display: flex;
  align-items: center;
  gap: 20rpx;
  flex-shrink: 0;
}

.oil-legend__item {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.oil-legend__rect {
  width: 16rpx;
  height: 16rpx;
  border-radius: 4rpx;
}

.oil-legend__text {
  font-size: 22rpx;
  color: #999999;
  line-height: 30rpx;
  white-space: nowrap;
}

.oil-list {
  display: flex;
  flex-direction: column;
  gap: 32rpx;
}

.oil-item__name {
  display: block;
  margin-bottom: 12rpx;
  font-size: 26rpx;
  color: #333333;
  line-height: 36rpx;
}

.oil-bars {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}

.oil-bar-row {
  width: 100%;
}

.oil-bar {
  height: 20rpx;
  border-radius: 999rpx;
  min-width: 16rpx;
  transition: width 0.3s ease;
}

.oil-bar--standard {
  background: linear-gradient(90deg, #5ed9d5 0%, #1ec7c3 100%);
}

.oil-bar--actual {
  background: linear-gradient(90deg, #4d9bff 0%, #1677ff 100%);
}

.safe-bottom {
  height: calc(32rpx + env(safe-area-inset-bottom));
}
</style>
