<template>
  <view class="alarm-content__header">
    <view
      class="alarm-content__search"
      :class="{ 'alarm-content__search--disabled': isEditMode }"
      hover-class="alarm-content__search--hover"
      :hover-stay-time="100"
      @click="$emit('select-object')"
    >
      <view class="alarm-content__search-main">
        <image class="alarm-content__search-icon" src="/static/image/device-alarm/search.png" mode="aspectFit" />
        <text class="alarm-content__search-text" :class="{ 'alarm-content__search-text--placeholder': !searchValue }">
          {{ searchValue || $t('device.alarm.deviceAlarmDeviceAlarm.de0ada') }}
        </text>
      </view>
      <view class="alarm-content__search-btn" hover-class="alarm-content__search-btn--hover" :hover-stay-time="100">
        <text class="alarm-content__search-btn-text">{{ $t('device.taskStatSelectCurrent') }}</text>
      </view>
    </view>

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

    <view class="alarm-content__tabs-row">
      <view class="alarm-content__tabs">
        <view
          v-for="tab in statusTabs"
          :key="tab.key"
          class="alarm-content__tab"
          :class="{
            'alarm-content__tab--active': status === tab.key,
            'alarm-content__tab--disabled': isEditMode
          }"
          hover-class="alarm-content__tab--hover"
          :hover-stay-time="100"
          @click="$emit('status-change', tab.key)"
        >
          <text class="alarm-content__tab-text">{{ tab.label }}</text>
        </view>
      </view>
      <view v-if="!isEditMode" class="alarm-content__actions">
        <text class="alarm-content__batch" hover-class="alarm-content__batch--hover" :hover-stay-time="100" @click="$emit('toggle-edit')">
          {{ $t('device.alarm.deviceAlarmDeviceAlarm.f0239b') }}
        </text>
      </view>
    </view>
  </view>
</template>

<script setup>
defineProps({
  searchValue: {
    type: String,
    default: '',
  },
  dateText: {
    type: String,
    required: true,
  },
  levelText: {
    type: String,
    required: true,
  },
  includeChildren: {
    type: Boolean,
    default: false,
  },
  statusTabs: {
    type: Array,
    required: true,
  },
  status: {
    type: String,
    required: true,
  },
  isEditMode: {
    type: Boolean,
    default: false,
  },
});

defineEmits(['select-object', 'select-date', 'select-level', 'toggle-children', 'status-change', 'toggle-edit']);
</script>

<style lang="scss" scoped>
.alarm-content {
  &__header {
    width: 100%;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: 24rpx;
  }

  &__search {
    display: flex;
    align-items: center;
    width: 100%;
    height: 68rpx;
    padding: 6rpx 8rpx 6rpx 22rpx;
    border: 1rpx solid #e6eaf0;
    border-radius: 999rpx;
    background: #ffffff;
    box-sizing: border-box;
  }

  &__search--hover {
    opacity: 0.92;
  }

  &__search--disabled {
    opacity: 0.58;
  }

  &__search-main {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    height: 100%;
  }

  &__search-icon {
    width: 30rpx;
    height: 30rpx;
    flex-shrink: 0;
    margin-right: 12rpx;
  }

  &__search-text {
    flex: 1;
    min-width: 0;
    font-size: 26rpx;
    color: #111111;
    line-height: 36rpx;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__search-text--placeholder {
    color: #9b9b9b;
  }

  &__search-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    height: 56rpx;
    min-width: 96rpx;
    padding: 0 24rpx;
    border-radius: 999rpx;
    background: #1da2ff;
    box-sizing: border-box;
  }

  &__search-btn--hover {
    opacity: 0.88;
  }

  &__search-btn-text {
    font-size: 26rpx;
    font-weight: 500;
    color: #ffffff;
    line-height: 36rpx;
  }

  &__filters {
    display: flex;
    align-items: center;
    gap: 16rpx;
    width: 100%;
  }

  &__filter-item {
    display: flex;
    align-items: center;
    gap: 8rpx;
    min-width: 0;
    padding: 8rpx 16rpx;
    border-radius: 12rpx;
    background: #f5f7fa;
    box-sizing: border-box;
  }

  &__filter-item--hover {
    opacity: 0.82;
  }

  &__filter-text {
    font-size: 26rpx;
    color: #333333;
    line-height: 36rpx;
    white-space: nowrap;
  }

  &__include {
    display: flex;
    align-items: center;
    gap: 8rpx;
    margin-left: auto;
    flex-shrink: 0;
  }

  &__include--hover {
    opacity: 0.82;
  }

  &__checkbox {
    width: 32rpx;
    height: 32rpx;
    border-radius: 8rpx;
    border: 2rpx solid #c8c8c8;
    display: flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    background: #ffffff;
  }

  &__checkbox--on {
    border-color: #1da2ff;
    background: #1da2ff;
  }

  &__include-text {
    font-size: 26rpx;
    color: #333333;
    line-height: 36rpx;
    white-space: nowrap;
  }

  &__tabs-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    gap: 16rpx;
  }

  &__tabs {
    display: flex;
    align-items: center;
    gap: 12rpx;
    flex: 1;
    min-width: 0;
  }

  &__tab {
    flex-shrink: 0;
    padding: 10rpx 24rpx;
    border-radius: 999rpx;
    background: transparent;
  }

  &__tab--active {
    background: #e8f4ff;
  }

  &__tab--hover {
    opacity: 0.82;
  }

  &__tab-text {
    font-size: 28rpx;
    color: #666666;
    line-height: 40rpx;
    white-space: nowrap;
  }

  &__tab--active &__tab-text {
    color: #1da2ff;
    font-weight: 600;
  }

  &__batch {
    flex-shrink: 0;
    font-size: 28rpx;
    color: #1da2ff;
    line-height: 40rpx;
    white-space: nowrap;
  }

  &__batch--hover {
    opacity: 0.82;
  }
}
</style>
