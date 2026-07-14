<template>
  <view class="top-hero">
    <view class="dashboard-card">
      <view class="dashboard-header">
        <view class="dashboard-title-group">
          <image
            class="dashboard-robot"
            src="/static/image/home/rabote.png"
            mode="aspectFit"
          ></image>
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
          <view class="metric-label">
            <text class="metric-label-text">{{ resolveMetricLabel(item) }}</text>
          </view>
          <view class="metric-value">{{ item.value }}</view>
        </view>
      </view>

      <view class="extra-metrics-wrap">
        <view class="extra-metrics">
          <view
            class="extra-row"
            v-for="(row, rowIndex) in extraMetricRows"
            :key="rowIndex"
          >
            <view class="extra-item" v-for="item in row" :key="item.key">
              <view class="extra-label">
                <text class="extra-label-text">{{ resolveMetricLabel(item) }}</text>
              </view>
              <view class="extra-value">{{ item.value }}</view>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
const { t } = useI18n();
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
const emit = defineEmits(['open-dashboard-drawer']);

const props = defineProps({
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

const extraMetricRows = computed(() => {
  const rows = [];
  const list = Array.isArray(props.extraMetrics) ? props.extraMetrics : [];
  for (let i = 0; i < list.length; i += 2) {
    rows.push(list.slice(i, i + 2));
  }
  return rows;
});

const onOpenDashboardDrawer = () => {
  emit('open-dashboard-drawer');
};

const resolveMetricLabel = item => {
  return item?.labelKey ? t(item.labelKey) : item?.label || '';
};
</script>

<style lang="scss" scoped>
.top-hero {
  position: relative;
  z-index: 1;
  flex: none;
}

.dashboard-card {
  border-radius: 24rpx;
  width: 100%;
  height: auto;
  min-height: 0;
  padding: 22rpx $left-right-gap 130rpx;
  overflow: hidden;
  box-sizing: border-box;
  background-image: url('/static/image/home/dashboard-bg.png');
  background-size: 100% 100%;
  background-repeat: no-repeat;
  background-position: center;
}

.dashboard-header {
  gap: $uni-spacing-col-sm;
  overflow: hidden;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.dashboard-title-group {
  flex: 1;
  min-width: 0;
  overflow: hidden;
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
  flex: 1;
  min-width: 0;
  overflow: hidden;
  display: flex;
  align-items: center;
  gap: 8rpx;
  cursor: pointer;
}

.title-text {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  display: block;
  color: $appLightBgColor;
  font-size: 30rpx;
  font-weight: 500;
  font-family: 'DingTalk JinBuTi';
}

.title-arrow {
  flex-shrink: 0;
  color: $appLightBgColor;
  font-size: 24rpx;
}

.view-more {
  flex-shrink: 0;
  white-space: nowrap;
  color: #ffffff;
  font-size: 24rpx;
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
  gap: $uni-spacing-col-sm;
  display: flex;
  align-items: flex-start;
  min-height: 92rpx;
}

.metric-item {
  flex: 1;
  min-width: 0;
  overflow: hidden;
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
  // App 端由外层强制裁剪两行高度，避免内部文本的平台差异导致跨列。
  width: 100%;
  height: $uni-font-size-sm * 2 + $uni-spacing-col-sm;
  flex-shrink: 0;
  overflow: hidden;
  box-sizing: border-box;
}

.metric-label-text {
  width: 100%;
  color: #ffffff;
  font-size: 24rpx;
  line-height: 28rpx;
  opacity: 0.8;
  white-space: normal;
  word-break: break-word;
  overflow-wrap: anywhere;
  display: block;
}

.metric-value {
  margin-top: 8rpx;
  width: 100%;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  box-sizing: border-box;
  color: $appLightBgColor;
  font-size: 38rpx;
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
  // App 端展开指标使用显式行结构，避免 grid/flex-wrap 高度差异导致上下叠加。
  margin-top: 34rpx;
  display: flex;
  flex-direction: column;
}

.extra-row {
  min-height: 30rpx;
  margin-bottom: 18rpx;
  display: flex;
  align-items: center;
}

.extra-row:last-child {
  margin-bottom: 0;
}

.extra-item {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  display: flex;
  align-items: center;
  box-sizing: border-box;
  padding-right: 18rpx;
}

.extra-item + .extra-item {
  padding-right: 0;
  padding-left: 18rpx;
}

.extra-label {
  // App 端 flex 文本使用独立裁剪容器，避免长文本挤压右侧数值。
  flex: 1 1 0;
  width: 0;
  min-width: 0;
  overflow: hidden;
}

.extra-label-text {
  width: 100%;
  color: rgba(255, 255, 255, 0.75);
  font-size: 22rpx;
  line-height: 28rpx;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  display: block;
}

.extra-value {
  margin-left: $uni-spacing-col-sm;
  color: $appLightBgColor;
  font-size: 26rpx;
  line-height: 30rpx;
  font-weight: 500;
  white-space: nowrap;
  flex: 0 0 auto;
  text-align: right;
}
</style>
