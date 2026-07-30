<template>
  <view class="overview-card">
    <view class="card-title-row">
      <text class="card-title">{{ t('system.shiftHandoverOverview') }}</text>
    </view>

    <view v-if="hasSelectedLine" class="summary-grid">
      <view v-for="item in summaryCards" :key="item.label" class="summary-item">
        <text class="summary-label">{{ item.label }}</text>
        <text class="summary-value">{{ item.value }}</text>
      </view>
    </view>

    <view v-else class="empty-summary">
      <text class="empty-text">{{ t('system.shiftHandoverOverviewEmpty') }}</text>
    </view>

    <view class="indicator-link" :class="{ disabled: !hasSelectedLine }" @tap="$emit('go-indicator')">
      <view class="indicator-left">
        <image class="indicator-time-icon" src="/static/image/production/shift-handover/time.png"
          mode="aspectFit" />
        <text>{{ t('system.shiftHandoverIndicatorLink') }}</text>
      </view>
      <view class="indicator-action">
        <text>{{ hasSelectedLine ? t('system.homeDashboardViewMore') : t('system.shiftHandoverPendingSelect') }}</text>
        <uni-icons type="right" size="13" :color="hasSelectedLine ? '#1778FD' : '#b8c1d1'"></uni-icons>
      </view>
    </view>
  </view>
</template>

<script setup>
import { useI18n } from 'vue-i18n';
const { t } = useI18n();

defineProps({
  hasSelectedLine: { type: Boolean, default: false },
  summaryCards: { type: Array, default: () => [] },
});

defineEmits(['go-indicator']);
</script>

<style lang="scss" scoped>
.overview-card {
  width: 100%;
  box-sizing: border-box;
  border-radius: 12rpx;
  background: #ffffff;
  min-height: 354rpx;
  padding: 24rpx;
}

.card-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.card-title {
  color: #2f2f2f;
  font-size: 28rpx;
  font-weight: 500;
  line-height: 44rpx;
  opacity: 0.9;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12rpx;
  margin-top: 14rpx;
}

.summary-item {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-start;
  min-width: 0;
  flex: 1 0 0;
  min-height: 124rpx;
  padding: 16rpx;
  box-sizing: border-box;
  border-radius: 8rpx;
  border: 1rpx solid rgba(20, 86, 240, 0.08);
  background: linear-gradient(180deg, #1677ff12 0%, #ffffff24 100%);
}

.summary-label {
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  color: #666666;
  font-family: "PingFang SC", sans-serif;
  font-size: 24rpx;
  font-style: normal;
  font-weight: 400;
  line-height: 36rpx;
}

.summary-value {
  margin-top: 6rpx;
  color: #2f2f2f;
  font-family: "PingFang SC", sans-serif;
  font-size: 28rpx;
  font-style: normal;
  font-weight: 400;
  line-height: 38rpx;
}

.empty-summary {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 124rpx;
  margin-top: 14rpx;
  border-radius: 8rpx;
  background: linear-gradient(180deg, #1677ff12 0%, #ffffff24 100%);
}

.empty-text {
  color: #8b95a5;
  font-size: 26rpx;
}

.indicator-link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  height: 124rpx;
  margin-top: 20rpx;
  padding: 0 24rpx;
  box-sizing: border-box;
  border-radius: 12rpx;
  overflow: hidden;
  background-color: #f7f9fd;
  background-image: url('/static/image/todo/fill_bg.png');
  background-repeat: no-repeat;
  background-position: center;
  background-size: 100% 100%;
}

.indicator-link.disabled {
  opacity: 0.62;
}

.indicator-left,
.indicator-action {
  display: flex;
  align-items: center;
}

.indicator-left {
  gap: 8px;
  color: #3d4757;
  font-size: 24rpx;
  line-height: 36rpx;
}

.indicator-time-icon {
  flex: 0 0 auto;
  width: 32rpx;
  height: 32rpx;
}

.indicator-action {
  color: #1778fd;
  font-size: 24rpx;
  line-height: 36rpx;
}
</style>
