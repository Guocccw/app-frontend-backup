<template>
  <view class="alarm-batch-footer">
    <view class="alarm-batch-footer__info">
      <text class="alarm-batch-footer__count">{{ $t('device.alarm.selectedCount', { count: selectedCount }) }}</text>
      <text class="alarm-batch-footer__tip">{{ $t('device.alarm.deviceAlarmDeviceAlarm.392f3f') }}</text>
    </view>
    <view class="alarm-batch-footer__actions">
      <view class="alarm-batch-footer__btn alarm-batch-footer__btn--cancel" hover-class="alarm-batch-footer__btn--hover" :hover-stay-time="100" @click="$emit('cancel')">
        <text class="alarm-batch-footer__btn-text alarm-batch-footer__btn-text--cancel">{{ $t('device.cancel') }}</text>
      </view>
      <view
        class="alarm-batch-footer__btn alarm-batch-footer__btn--confirm"
        :class="{ 'alarm-batch-footer__btn--disabled': !selectedCount }"
        hover-class="alarm-batch-footer__btn--hover"
        :hover-stay-time="100"
        @click="$emit('confirm')"
      >
        <text class="alarm-batch-footer__btn-text alarm-batch-footer__btn-text--confirm">确认({{ selectedCount }})</text>
      </view>
    </view>
  </view>
</template>

<script setup>
defineProps({
  selectedCount: {
    type: Number,
    default: 0,
  },
});

defineEmits(['cancel', 'confirm']);
</script>

<style lang="scss" scoped>
.alarm-batch-footer {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  gap: 20rpx;
  min-height: 120rpx;
  padding: 16rpx 24rpx calc(16rpx + env(safe-area-inset-bottom));
  background: #ffffff;
  box-shadow: 0 -4rpx 24rpx #00000014;
  box-sizing: border-box;

  &__info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 4rpx;
  }

  &__count {
    font-size: 30rpx;
    font-weight: 600;
    color: #111111;
    line-height: 42rpx;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  &__tip {
    font-size: 24rpx;
    color: #8c8c8c;
    line-height: 34rpx;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  &__actions {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    gap: 16rpx;
  }

  &__btn {
    min-width: 132rpx;
    height: 72rpx;
    padding: 0 24rpx;
    border-radius: 16rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
  }

  &__btn--cancel {
    background: #f5f7fa;
  }

  &__btn--confirm {
    min-width: 164rpx;
    background: #1da2ff;
  }

  &__btn--disabled {
    opacity: 0.45;
  }

  &__btn--hover {
    opacity: 0.82;
  }

  &__btn-text {
    font-size: 28rpx;
    font-weight: 500;
    line-height: 40rpx;
    white-space: nowrap;
  }

  &__btn-text--cancel {
    color: #333333;
  }

  &__btn-text--confirm {
    color: #ffffff;
  }
}
</style>
