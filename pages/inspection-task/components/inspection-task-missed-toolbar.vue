<template>
  <view class="it-missed-toolbar">
    <template v-if="batchMode">
      <view class="it-missed-left">
        <view
          class="it-missed-check"
          hover-class="it-missed-check--hover"
          :hover-stay-time="100"
          @click="$emit('toggle-check-all')"
        >
          <view
            class="it-missed-check-box"
            :class="{ 'it-missed-check-box--checked': checkAll }"
          >
            <text v-if="checkAll" class="it-missed-check-mark">✓</text>
          </view>
          <text class="it-missed-check-label">{{
            $t('inspectionTask.selectAll')
          }}</text>
        </view>
      </view>

      <view class="it-missed-actions">
        <text
          class="it-missed-link"
          hover-class="it-missed-link--hover"
          @click="$emit('confirm-batch')"
        >
          {{ $t('common.confirm') }}
        </text>
        <text
          class="it-missed-link"
          hover-class="it-missed-link--hover"
          @click="$emit('cancel-batch')"
        >
          {{ $t('common.cancel') }}
        </text>
      </view>
    </template>

    <template v-else>
      <view class="it-missed-toolbar-spacer" />
      <view
        class="it-missed-filter-btn"
        hover-class="it-missed-filter-btn--hover"
        :hover-stay-time="100"
        @click="$emit('open-filter')"
      >
        <u-icon name="list" size="36rpx" :color="INSPECTION_TASK_THEME.iconSecondary" />
      </view>
    </template>
  </view>
</template>

<script setup>
import { INSPECTION_TASK_THEME } from '../utils/inspection-task-theme.js';
defineProps({
  batchMode: { type: Boolean, default: false },
  checkAll: { type: Boolean, default: false },
});

defineEmits([
  'cancel-batch',
  'confirm-batch',
  'toggle-check-all',
  'open-filter',
]);
</script>

<style lang="scss" scoped>
.it-missed-toolbar {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  padding: 12rpx 32rpx 16rpx;
  background-color: transparent;
  box-sizing: border-box;
}

.it-missed-toolbar-spacer {
  flex: 1;
}

.it-missed-left {
  flex: 1;
  min-width: 0;
}

.it-missed-actions {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: flex-end;
  gap: 24rpx;
  flex-shrink: 0;
}

.it-missed-link {
  font-size: 28rpx;
  color: $mainColor;
  line-height: 40rpx;
}

.it-missed-check {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12rpx;
}

.it-missed-check-box {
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

.it-missed-check-box--checked {
  border-color: $mainColor;
  background-color: $mainColor;
}

.it-missed-check-mark {
  font-size: 20rpx;
  color: $appLightBgColor;
  line-height: 1;
}

.it-missed-check-label {
  font-size: 28rpx;
  color: $textColor;
  line-height: 40rpx;
}

.it-missed-filter-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48rpx;
  height: 48rpx;
}

.it-missed-check--hover,
.it-missed-filter-btn--hover,
.it-missed-link--hover {
  opacity: 0.88;
}
</style>
