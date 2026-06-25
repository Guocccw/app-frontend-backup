<template>
  <view class="alarm-statistics-card">
    <view class="alarm-statistics-card__header">
      <text class="alarm-statistics-card__title">{{ $t('device.alarm.deviceAlarmDeviceAlarm.352603') }}</text>
      <view class="alarm-statistics-card__monitor" hover-class="alarm-statistics-card__monitor--hover" :hover-stay-time="100">
        <text class="alarm-statistics-card__monitor-text">{{ $t('device.alarm.monitorObjectCount', { count: stats.monitorCount }) }}</text>
      </view>
    </view>
    <view class="alarm-statistics-card__body">
      <view
        v-for="item in stats.items"
        :key="item.key"
        class="alarm-statistics-card__item"
        hover-class="alarm-statistics-card__item--hover"
        :hover-stay-time="100"
        @click="$emit('status-click', item)"
      >
        <text class="alarm-statistics-card__value" :style="{ color: item.color }">{{ item.value }}</text>
        <text class="alarm-statistics-card__label">{{ item.label }}</text>
      </view>
    </view>
  </view>
</template>

<script setup>
defineProps({
  stats: {
    type: Object,
    required: true,
  },
});

defineEmits(['status-click']);
</script>

<style lang="scss" scoped>
.alarm-statistics-card {
  position: relative;
  z-index: 3;
  display: flex;
  padding: 28rpx 32rpx 22rpx;
  flex-direction: column;
  border-radius: 28rpx;
  border: 1px solid #FFF;
  background: linear-gradient(95deg, #ffffff99 31.53%, #ebf1ff99 88.27%);
  box-shadow: none;
  height: 248rpx;
  flex-shrink: 0;
  margin: 8rpx 24rpx 0;
  box-sizing: border-box;

  &__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 28rpx;
  }

  &__title {
    font-size: 32rpx;
    font-weight: 600;
    color: #111111;
    line-height: 44rpx;
  }

  &__monitor {
    padding: 4rpx 0;
  }

  &__monitor--hover {
    opacity: 0.72;
  }

  &__monitor-text {
    font-size: 28rpx;
    font-weight: 500;
    color: #1677ff;
    line-height: 36rpx;
  }

  &__body {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
  }

  &__item {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    min-width: 0;
  }

  &__item--hover {
    opacity: 0.78;
  }

  &__value {
    font-size: 52rpx;
    font-weight: 600;
    line-height: 60rpx;
  }

  &__label {
    margin-top: 8rpx;
    font-size: 26rpx;
    color: #666666;
    line-height: 34rpx;
  }
}
</style>
