<template>
  <view class="it-done-toolbar">
    <view class="it-done-toolbar-spacer" />
    <view class="it-done-toolbar-actions">
      <!-- 对齐 Imom：我的已检勾选后按当前登录人过滤 actualAccountIds -->
      <view
        class="it-done-check"
        hover-class="it-done-check--hover"
        :hover-stay-time="100"
        @click="$emit('toggle-my-done')"
      >
        <view
          class="it-done-check-box"
          :class="{ 'it-done-check-box--checked': myDone }"
        >
          <text v-if="myDone" class="it-done-check-mark">✓</text>
        </view>
        <text class="it-done-check-label">{{
          $t('inspectionTask.myDone')
        }}</text>
      </view>
      <view
        class="it-done-filter-btn"
        hover-class="it-done-filter-btn--hover"
        :hover-stay-time="100"
        @click="$emit('open-filter')"
      >
        <u-icon
          name="list"
          size="36rpx"
          :color="INSPECTION_TASK_THEME.iconSecondary"
        />
      </view>
    </view>
  </view>
</template>

<script setup>
import { INSPECTION_TASK_THEME } from '../utils/inspection-task-theme.js';

defineProps({
  myDone: { type: Boolean, default: false },
});

defineEmits(['open-filter', 'toggle-my-done']);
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

.it-done-check {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12rpx;
}

.it-done-check-box {
  width: 32rpx;
  height: 32rpx;
  border: 2rpx solid $disabledColor;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  background-color: $appLightBgColor;
}

.it-done-check-box--checked {
  border-color: $mainColor;
  background-color: $mainColor;
}

.it-done-check-mark {
  font-size: 20rpx;
  color: $appLightBgColor;
  line-height: 1;
}

.it-done-check-label {
  font-size: 28rpx;
  color: $textColor;
  line-height: 40rpx;
}

.it-done-filter-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48rpx;
  height: 48rpx;
}

.it-done-check--hover,
.it-done-filter-btn--hover {
  opacity: 0.88;
}
</style>
