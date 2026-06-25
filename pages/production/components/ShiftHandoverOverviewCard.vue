<template>
  <view class="overview-card">
    <view class="card-title-row">
      <text class="card-title">{{ t('system.shiftHandoverOverview') }}</text>
      <text v-if="hasSelectedLine" class="card-subtitle">{{ currentLineLabel }}</text>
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
        <text>{{ hasSelectedLine ? t('common.viewMore') : t('system.shiftHandoverPendingSelect') }}</text>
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
  currentLineLabel: { type: String, default: '' },
  summaryCards: { type: Array, default: () => [] },
});

defineEmits(['go-indicator']);
</script>

<style lang="scss" scoped>
.overview-card {
  width: 100%;
  box-sizing: border-box;
  border-radius: 16rpx;
  background: #ffffff;
  min-height: 320rpx;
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

.card-subtitle {
  color: #8b95a5;
  font-size: 22rpx;
  line-height: 32rpx;
  text-align: right;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12rpx;
  margin-top: 18rpx;
}

.summary-item {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-start;
  min-width: 0;
  flex: 1 0 0;
  min-height: 96rpx;
  padding: 8px;
  box-sizing: border-box;
  border-radius: 6px;
  border: 0.5px solid #1456f014;
  background: linear-gradient(180deg, #1677ff12 0%, #ffffff24 100%);
}

.summary-label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #666666;
  font-family: "PingFang SC", sans-serif;
  font-size: 13px;
  font-style: normal;
  font-weight: 400;
  line-height: 22px;
}

.summary-value {
  margin-top: 4px;
  color: #2f2f2f;
  font-family: "PingFang SC", sans-serif;
  font-size: 14px;
  font-style: normal;
  font-weight: 400;
  line-height: 22px;
}

.empty-summary {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 96rpx;
  margin-top: 18rpx;
  border-radius: 6px;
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
  height: 62px;
  margin-top: 24rpx;
  padding: 0 24rpx;
  box-sizing: border-box;
  border-radius: 8px;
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
  font-size: 12px;
  line-height: 18px;
}

.indicator-time-icon {
  flex: 0 0 auto;
  width: 16px;
  height: 16px;
}

.indicator-action {
  color: #1778fd;
  font-size: 12px;
  line-height: 18px;
}
</style>
