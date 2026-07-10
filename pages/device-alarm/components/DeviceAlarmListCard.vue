<template>
  <view
    class="alarm-card"
    :class="{ 'alarm-card--selected': selected }"
    @click="$emit('card-click', item)"
  >
    <view class="alarm-card__content">
      <view class="alarm-card__head">
        <view class="alarm-card__level">
          <image class="alarm-card__level-icon" :src="item.levelIcon" mode="aspectFit" />
          <text class="alarm-card__level-text" :class="item.levelClass">{{ item.level }}</text>
        </view>
        <view class="alarm-card__status">
          <text class="alarm-card__status-text">{{ item.statusLabel }}</text>
        </view>
      </view>

      <view class="alarm-card__body">
        <view class="alarm-card__row">
          <text class="alarm-card__label">{{ $t('device.alarm.deviceAlarmDeviceAlarm.d30d83') }}</text>
          <text class="alarm-card__value">{{ alarmSourceText }}</text>
        </view>
        <view class="alarm-card__row">
          <text class="alarm-card__label">{{ $t('device.alarm.deviceAlarmDeviceAlarm.1e4bc0') }}</text>
          <text class="alarm-card__value">{{ item.duration }}</text>
        </view>
        <view class="alarm-card__row alarm-card__row--desc">
          <text class="alarm-card__label">{{ $t('device.alarm.deviceAlarmDeviceAlarmDetail.8a81ed') }}</text>
          <text class="alarm-card__value alarm-card__value--desc">{{ item.description }}</text>
        </view>
      </view>

      <view class="alarm-card__foot">
        <text class="alarm-card__time">{{ item.time }}</text>
        <text v-if="!isEditMode && processable" class="alarm-card__action" hover-class="alarm-card__action--hover" :hover-stay-time="100" @click.stop="$emit('process', item)">
          {{ $t('device.alarm.deviceAlarmDeviceAlarm.9890ec') }}
        </text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { pickAlarmSourceCode, resolveAlarmSourceLabel } from '../utils/alarmSource.js';

const props = defineProps({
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

const { t, locale } = useI18n();

const alarmSourceText = computed(() => {
  void locale.value;
  const sourceCode = pickAlarmSourceCode(props.item) || pickAlarmSourceCode(props.item?.raw || {});
  return resolveAlarmSourceLabel(sourceCode, t);
});
</script>

<style lang="scss" scoped>
.alarm-card {
  padding: 16rpx 26rpx 20rpx;
  border: 1rpx solid transparent;
  border-radius: 14rpx;
  background: #f6f7fb;
  box-sizing: border-box;

  &--selected {
    border-color: #b8ddff;
  }

  &__content {
    flex: 1;
    min-width: 0;
  }

  &__head {
    display: flex;
    align-items: center;
    gap: 12rpx;
    min-height: 48rpx;
  }

  &__level {
    display: flex;
    align-items: center;
    gap: 8rpx;
    flex-shrink: 0;
  }

  &__level-icon {
    width: 44rpx;
    height: 44rpx;
    flex-shrink: 0;
    display: block;
    transform: translateY(-3rpx);
  }

  &__level-text {
    font-size: 26rpx;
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
    font-size: 26rpx;
    color: #666666;
    line-height: 36rpx;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  &__status {
    flex-shrink: 0;
    margin-left: auto;
    padding: 8rpx 16rpx;
    border-radius: 4rpx;
    background: #d4f2ff;
  }

  &__status-text {
    font-size: 28rpx;
    color: #00aeef;
    line-height: 40rpx;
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
    margin-top: 20rpx;
  }

  &__row {
    display: flex;
    align-items: flex-start;
    gap: 18rpx;
    font-size: 30rpx;
    line-height: 42rpx;
  }

  &__row--desc {
    align-items: flex-start;
  }

  &__label {
    flex-shrink: 0;
    color: #666666;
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
    align-items: center;
    justify-content: space-between;
    gap: 20rpx;
    margin-top: 18rpx;
  }

  &__action {
    font-size: 28rpx;
    color: #1677ff;
    line-height: 40rpx;
    min-width: 96rpx;
    text-align: right;
  }

  &__action--hover {
    opacity: 0.82;
  }
}
</style>
