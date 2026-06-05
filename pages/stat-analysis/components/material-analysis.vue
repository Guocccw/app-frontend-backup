<template>
  <scroll-view class="content-scroll" scroll-y :show-scrollbar="false">
    <view class="card">
      <text class="card-title">
        {{ $t('device.materialStatLubricantTitle') }} {{ $t('device.materialStatTopN') }}
      </text>
      <view class="bar-list">
        <view v-for="(item, index) in lubricantStat.items" :key="index" class="bar-item">
          <text class="bar-item__name">{{ item.name }}</text>
          <view class="bar-item__row">
            <view class="bar-track">
              <view class="bar-fill" :style="buildBarStyle(item.count, lubricantStat.maxValue)" />
            </view>
            <text class="bar-item__value">{{ item.count }}</text>
          </view>
        </view>
      </view>
    </view>

    <view class="card card--last">
      <text class="card-title">
        {{ $t('device.materialStatSpareTitle') }} {{ $t('device.materialStatTopN') }}
      </text>
      <view class="bar-list">
        <view v-for="(item, index) in spareStat.items" :key="index" class="bar-item">
          <text class="bar-item__name">{{ item.name }}</text>
          <view class="bar-item__row">
            <view class="bar-track">
              <view class="bar-fill" :style="buildBarStyle(item.count, spareStat.maxValue)" />
            </view>
            <text class="bar-item__value">{{ item.count }}</text>
          </view>
        </view>
      </view>
    </view>

    <view class="safe-bottom" />
  </scroll-view>
</template>

<script setup>
import { computed } from 'vue';

const lubricantStat = computed(() => {
  const items = [
    { name: '润滑油1', count: 18 },
    { name: '润滑油2', count: 24 },
    { name: '润滑油3', count: 13 },
    { name: '润滑油4', count: 18 },
    { name: '润滑油15', count: 22 },
  ];
  const maxValue = Math.max(...items.map(item => item.count), 1);
  return { items, maxValue };
});

const spareStat = computed(() => {
  const items = [
    { name: '备件1', count: 18 },
    { name: '备件2', count: 24 },
    { name: '备件3', count: 13 },
    { name: '备件4', count: 18 },
    { name: '备件5', count: 22 },
  ];
  const maxValue = Math.max(...items.map(item => item.count), 1);
  return { items, maxValue };
});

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

.bar-list {
  display: flex;
  flex-direction: column;
  gap: 32rpx;
  margin-top: 28rpx;
}

.bar-item__name {
  display: block;
  margin-bottom: 12rpx;
  font-size: 26rpx;
  color: #333333;
  line-height: 36rpx;
}

.bar-item__row {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.bar-track {
  flex: 1;
  min-width: 0;
}

.bar-fill {
  height: 20rpx;
  border-radius: 999rpx;
  min-width: 16rpx;
  background: linear-gradient(90deg, #6db8ff 0%, #1677ff 100%);
  transition: width 0.3s ease;
}

.bar-item__value {
  flex-shrink: 0;
  min-width: 40rpx;
  font-size: 26rpx;
  color: #999999;
  line-height: 36rpx;
  text-align: right;
}

.safe-bottom {
  height: calc(32rpx + env(safe-area-inset-bottom));
}
</style>
