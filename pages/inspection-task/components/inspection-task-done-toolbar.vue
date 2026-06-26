<template>
  <view class="it-done-toolbar">
    <view class="it-done-toolbar-spacer" />
    <view class="it-done-toolbar-actions">
      <view
        class="it-done-filter-btn"
        hover-class="it-done-filter-btn--hover"
        :hover-stay-time="100"
        @click="$emit('open-filter')"
      >
        <u-icon name="list" size="36rpx" :color="INSPECTION_TASK_THEME.iconSecondary" />
      </view>
    </view>
  </view>
</template>

<script setup>
import { INSPECTION_TASK_THEME } from '../utils/inspection-task-theme.js';
defineEmits(['open-filter']);
</script>

<style lang="scss" scoped>
.it-done-toolbar {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  padding: 12rpx 32rpx 16rpx;
  background-color: transparent;
  box-sizing: border-box;
}

.it-done-toolbar-spacer {
  flex: 1;
}

.it-done-toolbar-actions {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 20rpx;
}

.it-done-filter-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48rpx;
  height: 48rpx;
}

.it-done-filter-btn--hover {
  opacity: 0.88;
}
</style>

