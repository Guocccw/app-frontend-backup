<template>
  <view
    class="alarm-card"
    :class="{
      'alarm-card--editable': isEditMode,
      'alarm-card--selected': selected
    }"
    @click="$emit('card-click', item)"
  >
    <view v-if="isEditMode" class="alarm-card__selector">
      <view class="alarm-card__selector-checkbox" :class="{ 'alarm-card__selector-checkbox--on': selected }">
        <u-icon v-if="selected" name="checkmark" size="20rpx" color="#ffffff" />
      </view>
    </view>

    <view class="alarm-card__content">
      <view class="alarm-card__head">
        <view class="alarm-card__level">
          <image class="alarm-card__level-icon" :src="item.levelIcon" mode="aspectFit" />
          <text class="alarm-card__level-text" :class="item.levelClass">{{ item.level }}</text>
        </view>
        <text class="alarm-card__time">{{ item.time }}</text>
        <view class="alarm-card__status">
          <text class="alarm-card__status-text">{{ item.statusLabel }}</text>
        </view>
      </view>

      <view class="alarm-card__divider" />

      <view class="alarm-card__body">
        <view class="alarm-card__row">
          <text class="alarm-card__label">{{ $t('device.alarm.deviceAlarmDeviceAlarm.1e4bc0') }}</text>
          <text class="alarm-card__value">{{ item.duration }}</text>
        </view>
        <view class="alarm-card__row">
          <text class="alarm-card__label">{{ $t('device.alarm.deviceAlarmDeviceAlarm.d30d83') }}</text>
          <text class="alarm-card__value">{{ item.alarmSource || '--' }}</text>
        </view>
        <view class="alarm-card__row alarm-card__row--desc">
          <text class="alarm-card__label">{{ $t('device.alarm.deviceAlarmDeviceAlarmDetail.8a81ed') }}</text>
          <text class="alarm-card__value alarm-card__value--desc">{{ item.description }}</text>
        </view>
      </view>

      <view v-if="!isEditMode && processable" class="alarm-card__foot">
        <text class="alarm-card__action" hover-class="alarm-card__action--hover" :hover-stay-time="100" @click.stop="$emit('process', item)">
          {{ $t('device.alarm.deviceAlarmDeviceAlarm.9890ec') }}
        </text>
      </view>
    </view>
  </view>
</template>

<script setup>
defineProps({
  item: {
    type: Object,
    required: true,
  },
  isEditMode: {
    type: Boolean,
    default: false,
  },
  selected: {
    type: Boolean,
    default: false,
  },
  processable: {
    type: Boolean,
    default: false,
  },
});

defineEmits(['card-click', 'process']);
</script>

<style lang="scss" scoped>
.alarm-card {
  padding: 24rpx;
  border: 1rpx solid transparent;
  border-radius: 16rpx;
  background: #f7f8fa;
  box-sizing: border-box;

  &--editable {
    display: flex;
    align-items: flex-start;
    gap: 20rpx;
  }

  &--selected {
    border-color: #b8ddff;
    background: #eef7ff;
  }

  &__selector {
    flex-shrink: 0;
    width: 40rpx;
    padding-top: 2rpx;
    display: flex;
    justify-content: center;
    box-sizing: border-box;
  }

  &__selector-checkbox {
    width: 36rpx;
    height: 36rpx;
    border: 2rpx solid #c8d0da;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #ffffff;
    box-sizing: border-box;
  }

  &__selector-checkbox--on {
    border-color: #1da2ff;
    background: #1da2ff;
  }

  &__content {
    flex: 1;
    min-width: 0;
  }

  &__head {
    display: flex;
    align-items: center;
    gap: 12rpx;
  }

  &__level {
    display: flex;
    align-items: center;
    gap: 8rpx;
    flex-shrink: 0;
  }

  &__level-icon {
    width: 36rpx;
    height: 36rpx;
    flex-shrink: 0;
    display: block;
    transform: translateY(-3rpx);
  }

  &__level-text {
    font-size: 28rpx;
    font-weight: 600;
    height: 36rpx;
    white-space: nowrap;
  }

  .level-tip {
    font-weight: 600;
  }

  .one-level {
    color: #ff6b6b;
  }

  .two-level {
    color: #ff8a30;
  }

  .three-level {
    color: #21d3bd;
  }

  .four-level {
    color: #4f8bff;
  }

  &__time {
    flex: 1;
    min-width: 0;
    font-size: 24rpx;
    color: #8c8c8c;
    line-height: 34rpx;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  &__status {
    flex-shrink: 0;
    padding: 4rpx 12rpx;
    border-radius: 8rpx;
    background: #e8f4ff;
  }

  &__status-text {
    font-size: 24rpx;
    color: #1da2ff;
    line-height: 34rpx;
    white-space: nowrap;
  }

  &__divider {
    height: 1rpx;
    margin: 20rpx 0;
    background: #e8e8e8;
  }

  &__body {
    display: flex;
    flex-direction: column;
    gap: 16rpx;
  }

  &__row {
    display: flex;
    align-items: flex-start;
    gap: 16rpx;
    font-size: 26rpx;
    line-height: 36rpx;
  }

  &__row--desc {
    align-items: flex-start;
  }

  &__label {
    flex-shrink: 0;
    color: #8c8c8c;
    white-space: nowrap;
  }

  &__value {
    flex: 1;
    min-width: 0;
    color: #333333;
    word-break: break-all;
  }

  &__value--desc {
    line-height: 38rpx;
  }

  &__foot {
    display: flex;
    justify-content: flex-end;
    margin-top: 20rpx;
  }

  &__action {
    font-size: 28rpx;
    color: #1da2ff;
    line-height: 40rpx;
  }

  &__action--hover {
    opacity: 0.82;
  }
}
</style>
