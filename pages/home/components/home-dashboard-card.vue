<template>
  <view class="top-hero">
    <view class="dashboard-card">
      <view class="dashboard-header">
        <view class="dashboard-title-group">
          <image class="dashboard-robot" src="/static/image/home/rabote.png" mode="aspectFit"></image>
          <view class="title-wrap" @click="onOpenDashboardDrawer">
            <text class="title-text">{{ dashboardTitle }}</text>
            <text class="title-arrow">▼</text>
          </view>
        </view>
        <view class="view-more">
          <text>{{ $t('system.homeDashboardViewMore') }}</text>
          <up-icon name="arrow-right" color="#ffffff" size="12"></up-icon>
        </view>
      </view>
      <view class="main-metrics">
        <view class="metric-item" v-for="item in mainMetrics" :key="item.key">
          <text class="metric-label">{{ resolveMetricLabel(item) }}</text>
          <text class="metric-value">{{ item.value }}</text>
        </view>
      </view>

      <view class="extra-metrics-wrap">
        <view class="extra-metrics">
          <view class="extra-item" v-for="item in extraMetrics" :key="item.key">
            <text class="extra-label">{{ resolveMetricLabel(item) }}</text>
            <text class="extra-value">{{ item.value }}</text>
          </view>
        </view>
      </view>
    </view>

  </view>
</template>

<script setup>
import { $t } from '@/locale';

const emit = defineEmits(['open-dashboard-drawer']);

defineProps({
  dashboardTitle: {
    type: String,
    default: '',
  },
  mainMetrics: {
    type: Array,
    default: () => [],
  },
  extraMetrics: {
    type: Array,
    default: () => [],
  },
});

const onOpenDashboardDrawer = () => {
  emit('open-dashboard-drawer');
};

const resolveMetricLabel = item => {
  return item?.labelKey ? $t(item.labelKey) : item?.label || '';
};
</script>

<style lang="scss" scoped>
.top-hero {
  position: relative;
  z-index: 1;
  flex: none;
  background: linear-gradient(180deg, #1779FF 0%, #35E7FC 50%, #ffffff 100%);
}

.dashboard-card {
  border-radius: 24rpx;
  width: 100%;
  height: auto;
  max-height: 560rpx;
  min-height: 0;
  padding: 22rpx 50rpx 130rpx;
  overflow: hidden;
  box-sizing: border-box;
  background-image: url('/static/image/home/dashboard-bg.png');
  background-size: 100% 100%;
  background-repeat: no-repeat;
  background-position: center;
}

.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.dashboard-title-group {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.dashboard-robot {
  width: 80rpx;
  height: 80rpx;
  flex-shrink: 0;
}

.title-wrap {
  display: flex;
  align-items: center;
  gap: 8rpx;
  cursor: pointer;
}

.title-text {
  color: $appLightBgColor;
  font-size: 30rpx;
  font-weight: 500;
  letter-spacing: -1rpx;
  font-family: 'DingTalk JinBuTi';
}

.title-arrow {
  color: $appLightBgColor;
  font-size: 24rpx;
}

.view-more {
  color: #ffffff;
  font-size: 24rpx;
  height: 40rpx;
  line-height: 24rpx;
  display: flex;
  flex-direction: row;
  align-items: baseline;
  justify-items: center;
  gap: 2rpx;
  opacity: 0.7;
}

.main-metrics {
  margin-top: 20rpx;
  display: flex;
  align-items: flex-start;
}

.metric-item {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.metric-item:nth-child(1) {
  text-align: left;
}

.metric-item:nth-child(2) {
  text-align: center;
}

.metric-item:nth-child(3) {
  text-align: right;
}

.metric-label {
  color: #ffffff;
  font-size: 24rpx;
  white-space: nowrap;
  line-height: 28rpx;
  opacity: 0.8;
  display: block;
}

.metric-value {
  margin-top: 10rpx;
  color: $appLightBgColor;
  font-size: 40rpx;
  font-weight: 600;
  font-family: 'DIN';
  white-space: nowrap;
  line-height: 44rpx;
  display: block;
}

.extra-metrics-wrap {
  overflow: visible;
  opacity: 1;
}

.extra-metrics {
  margin-top: 60rpx;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: 36rpx;
  row-gap: 42rpx;
}

.extra-item {
  width: 100%;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 130rpx;
  column-gap: 8rpx;
  align-items: center;
}

.extra-item:nth-child(odd) {
  justify-self: stretch;
  text-align: left;
}

.extra-item:nth-child(even) {
  justify-self: stretch;
  text-align: left;
}

.extra-label {
  color: rgba(255, 255, 255, 0.75);
  font-size: 24rpx;
  line-height: 30rpx;
  white-space: nowrap;
  display: block;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

.extra-value {
  color: $appLightBgColor;
  font-size: 28rpx;
  line-height: 32rpx;
  font-weight: 500;
  white-space: nowrap;
  display: block;
}
</style>
