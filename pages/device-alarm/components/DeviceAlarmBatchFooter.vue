<template>
  <view class="alarm-batch-footer">
    <view class="alarm-batch-footer__info">
      <view class="alarm-batch-footer__select" hover-class="alarm-batch-footer__select--hover" :hover-stay-time="100" @click="$emit('select-all')">
        <view class="alarm-batch-footer__checkbox" :class="{ 'alarm-batch-footer__checkbox--on': allSelected }">
          <u-icon v-if="allSelected" name="checkmark" size="20rpx" color="#ffffff" />
        </view>
        <text class="alarm-batch-footer__select-text">{{ $t('device.repairBatchSelectAll') }}</text>
      </view>
      <text class="alarm-batch-footer__count">{{ $t('device.alarm.selectedCount', { count: selectedCount }) }}</text>
    </view>
    <view
      class="alarm-batch-footer__btn"
      :class="{ 'alarm-batch-footer__btn--disabled': !selectedCount }"
      hover-class="alarm-batch-footer__btn--hover"
      :hover-stay-time="100"
      @click="$emit('confirm')"
    >
      <text class="alarm-batch-footer__btn-text">{{ $t('device.alarm.deviceAlarmDeviceAlarm.f0239b') }}</text>
    </view>
  </view>
</template>

<script setup>
defineProps({
  selectedCount: {
    type: Number,
    default: 0,
  },
  allSelected: {
    type: Boolean,
    default: false,
  },
});

defineEmits(['select-all', 'confirm']);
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
  justify-content: space-between;
  gap: 24rpx;
  min-height: 142rpx;
  padding: 22rpx 24rpx calc(22rpx + env(safe-area-inset-bottom));
  background: #ffffff;
  border-top: 1rpx solid #e8e8e8;
  box-sizing: border-box;

  &__info {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 34rpx;
  }

  &__select {
    display: flex;
    align-items: center;
    gap: 16rpx;
    flex-shrink: 0;
  }

  &__select--hover {
    opacity: 0.82;
  }

  &__checkbox {
    width: 36rpx;
    height: 36rpx;
    border: 2rpx solid #c8c8c8;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    background: #ffffff;
  }

  &__checkbox--on {
    border-color: #1677ff;
    background: #1677ff;
  }

  &__select-text,
  &__count {
    color: #333333;
    font-size: 30rpx;
    line-height: 42rpx;
    white-space: nowrap;
  }

  &__btn {
    width: 216rpx;
    height: 68rpx;
    border-radius: 8rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    box-sizing: border-box;
    background: #1677ff;
  }

  &__btn--disabled {
    background: #e7e7e7;
  }

  &__btn--hover {
    opacity: 0.82;
  }

  &__btn-text {
    font-size: 30rpx;
    font-weight: 500;
    line-height: 40rpx;
    white-space: nowrap;
    color: #ffffff;
  }

  &__btn--disabled &__btn-text {
    color: #999999;
  }
}
</style>
