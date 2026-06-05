<template>
  <scroll-view class="content-scroll" scroll-y :show-scrollbar="false">
    <view class="card">
      <text class="card-title">{{ $t('device.hazardStatDistributionTitle') }}</text>
      <view class="distribution-body">
        <view class="donut-wrap">
          <view class="donut" :style="buildRingStyle(distributionStat.items)">
            <view class="donut-hole" />
            <view
              v-for="item in distributionStat.items"
              :key="item.key"
              class="donut-label"
              :style="buildDonutLabelStyle(item)"
            >
              <text class="donut-label__text">{{ item.percent }}%</text>
            </view>
          </view>
        </view>
        <view class="distribution-legend">
          <view
            v-for="item in distributionStat.items"
            :key="item.key"
            class="distribution-legend__item"
          >
            <view class="distribution-legend__dot" :style="{ backgroundColor: item.color }" />
            <text class="distribution-legend__text">{{ $t(item.labelKey) }} {{ item.count }}</text>
          </view>
        </view>
      </view>
    </view>

    <view class="card card--last">
      <text class="card-title">
        {{ $t('device.hazardStatDeviceTitle') }} {{ $t('device.hazardStatDeviceTopN') }}
      </text>
      <view class="device-list">
        <view v-for="(item, index) in deviceStat.items" :key="index" class="device-item">
          <text class="device-item__name">{{ item.name }}</text>
          <view class="device-item__row">
            <view class="device-bar-track">
              <view class="device-bar" :style="buildBarStyle(item.count, deviceStat.maxValue)" />
            </view>
            <text class="device-item__value">{{ item.count }}</text>
          </view>
        </view>
      </view>
    </view>

    <view class="safe-bottom" />
  </scroll-view>
</template>

<script setup>
import { computed } from 'vue';

const distributionStat = computed(() => ({
  items: [
    {
      key: 'mechanical',
      labelKey: 'device.hazardStatMechanical',
      count: 6,
      percent: 24,
      value: 24,
      color: '#1ec7c3',
    },
    {
      key: 'process',
      labelKey: 'device.hazardStatProcess',
      count: 6,
      percent: 24,
      value: 24,
      color: '#7d6df2',
    },
    {
      key: 'electrical',
      labelKey: 'device.hazardStatElectrical',
      count: 6,
      percent: 43,
      value: 43,
      color: '#1677ff',
    },
    {
      key: 'other',
      labelKey: 'device.hazardStatOther',
      count: 6,
      percent: 24,
      value: 24,
      color: '#ff8a00',
    },
  ],
}));

const deviceStat = computed(() => {
  const items = [
    { name: '[2111-AF01]板式喂料机', count: 18 },
    { name: '[2111-AF01]板式喂料机', count: 24 },
    { name: '[2111-AF01]板式喂料机', count: 13 },
    { name: '[2111-AF01]板式喂料机', count: 18 },
    { name: '[2111-AF01]板式喂料机', count: 22 },
  ];
  const maxValue = Math.max(...items.map(item => item.count), 1);
  return { items, maxValue };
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
  const segments = distributionStat.value.items;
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

.card-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #333333;
  line-height: 42rpx;
}

.distribution-body {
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

.distribution-legend {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 28rpx;
  padding-left: 8rpx;
}

.distribution-legend__item {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.distribution-legend__dot {
  flex-shrink: 0;
  width: 12rpx;
  height: 12rpx;
  border-radius: 50%;
}

.distribution-legend__text {
  font-size: 26rpx;
  color: #666666;
  line-height: 36rpx;
}

.device-list {
  display: flex;
  flex-direction: column;
  gap: 32rpx;
  margin-top: 28rpx;
}

.device-item__name {
  display: block;
  margin-bottom: 12rpx;
  font-size: 26rpx;
  color: #333333;
  line-height: 36rpx;
}

.device-item__row {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.device-bar-track {
  flex: 1;
  min-width: 0;
}

.device-bar {
  height: 20rpx;
  border-radius: 999rpx;
  min-width: 16rpx;
  background: linear-gradient(90deg, #6db8ff 0%, #1677ff 100%);
  transition: width 0.3s ease;
}

.device-item__value {
  flex-shrink: 0;
  min-width: 40rpx;
  font-size: 26rpx;
  font-weight: 600;
  color: #333333;
  line-height: 36rpx;
  text-align: right;
}

.safe-bottom {
  height: calc(32rpx + env(safe-area-inset-bottom));
}
</style>
