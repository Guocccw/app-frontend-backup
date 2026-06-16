<template>
  <view class="alarm-content__header">
    <view class="alarm-content__filters">
      <view
        class="alarm-content__filter-item"
        :class="{ 'alarm-content__filter-item--disabled': isEditMode }"
        hover-class="alarm-content__filter-item--hover"
        :hover-stay-time="100"
        @click="$emit('select-date')"
      >
        <text class="alarm-content__filter-text">{{ dateText }}</text>
        <u-icon name="arrow-down" size="24rpx" color="#8c8c8c" />
      </view>
      <view
        class="alarm-content__filter-item"
        :class="{ 'alarm-content__filter-item--disabled': isEditMode }"
        hover-class="alarm-content__filter-item--hover"
        :hover-stay-time="100"
        @click="$emit('select-level')"
      >
        <text class="alarm-content__filter-text">{{ levelText }}</text>
        <u-icon name="arrow-down" size="24rpx" color="#8c8c8c" />
      </view>
      <view
        class="alarm-content__filter-item"
        :class="{ 'alarm-content__filter-item--disabled': isEditMode }"
        hover-class="alarm-content__filter-item--hover"
        :hover-stay-time="100"
        @click="$emit('select-status')"
      >
        <text class="alarm-content__filter-text">{{ statusText }}</text>
        <u-icon name="arrow-down" size="24rpx" color="#8c8c8c" />
      </view>
      <view
        class="alarm-content__include"
        :class="{ 'alarm-content__include--disabled': isEditMode }"
        hover-class="alarm-content__include--hover"
        :hover-stay-time="100"
        @click="$emit('toggle-children')"
      >
        <view class="alarm-content__checkbox" :class="{ 'alarm-content__checkbox--on': includeChildren }">
          <u-icon v-if="includeChildren" name="checkmark" size="20rpx" color="#ffffff" />
        </view>
        <text class="alarm-content__include-text">{{ $t('device.alarmStatIncludeChildren') }}</text>
      </view>
    </view>
  </view>
</template>

<script setup>
defineProps({
  dateText: {
    type: String,
    required: true,
  },
  levelText: {
    type: String,
    required: true,
  },
  statusText: {
    type: String,
    required: true,
  },
  includeChildren: {
    type: Boolean,
    default: false,
  },
  isEditMode: {
    type: Boolean,
    default: false,
  },
});

defineEmits(['select-date', 'select-level', 'select-status', 'toggle-children']);
</script>

<style lang="scss" scoped>
.alarm-content {
  &__header {
    width: 100%;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
  }

  &__filters {
    display: flex;
    align-items: center;
    width: 100%;
    min-height: 60rpx;
  }

  &__filter-item {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 4rpx;
    min-width: 0;
    padding: 0;
    border-radius: 0;
    background: transparent;
    box-sizing: border-box;
  }

  &__filter-item--hover {
    opacity: 0.82;
  }

  &__filter-text {
    font-size: 30rpx;
    color: #333333;
    line-height: 42rpx;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  &__include {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10rpx;
    min-width: 0;
    flex-direction: row-reverse;
  }

  &__include--hover {
    opacity: 0.82;
  }

  &__checkbox {
    width: 34rpx;
    height: 34rpx;
    border-radius: 10rpx;
    border: 2rpx solid #c8c8c8;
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

  &__include-text {
    font-size: 30rpx;
    color: #333333;
    line-height: 42rpx;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
}
</style>
