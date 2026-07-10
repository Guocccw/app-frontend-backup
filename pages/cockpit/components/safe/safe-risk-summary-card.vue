<template>
  <view class="safe-risk-summary-card">
    <view class="safe-risk-summary-card__head">
      <view class="safe-risk-summary-card__icon-wrap">
        <u-icon name="chat-fill" color="#1677FF" size="22" />
      </view>
      <text class="safe-risk-summary-card__title">{{
        $t('cockpit.safetyRiskSummaryTitle')
      }}</text>
    </view>
    <text class="safe-risk-summary-card__text">{{ summary }}</text>
  </view>
</template>

<script setup>
defineProps({
  summary: {
    type: String,
    default: '',
  },
});
</script>

<style lang="scss" scoped>
.safe-risk-summary-card {
  margin-bottom: 24rpx;
  padding: 24rpx;
  border-radius: 16rpx;
  background: linear-gradient(180deg, #eef5ff 0%, #ffffff 100%);
  border: 1rpx solid #e3eeff;
  box-sizing: border-box;
}

.safe-risk-summary-card__head {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 16rpx;
}

.safe-risk-summary-card__icon-wrap {
  width: 48rpx;
  height: 48rpx;
  border-radius: 50%;
  background: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
}

.safe-risk-summary-card__title {
  font-size: 30rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 42rpx;
}

.safe-risk-summary-card__text {
  font-size: 26rpx;
  color: #666666;
  line-height: 40rpx;
}
</style>
