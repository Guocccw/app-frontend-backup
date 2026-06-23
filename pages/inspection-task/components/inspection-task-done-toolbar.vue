<template>
  <view class="it-done-toolbar">
    <view class="it-done-toolbar-spacer" />
    <view class="it-done-toolbar-actions">
      <!-- <view
        class="it-done-check"
        hover-class="it-done-check--hover"
        :hover-stay-time="100"
        @click="$emit('toggle-my-done')"
      >
        <view class="it-done-check-box" :class="{ 'it-done-check-box--checked': checked }">
          <text v-if="checked" class="it-done-check-mark">✓</text>
        </view>
        <text class="it-done-check-label">{{ $t('inspectionTask.myDone') }}</text>
      </view> -->
      <view
        class="it-done-filter-btn"
        hover-class="it-done-filter-btn--hover"
        :hover-stay-time="100"
        @click="$emit('open-filter')"
      >
        <u-icon name="list" size="36rpx" color="#666666" />
      </view>
    </view>
  </view>
</template>

<script setup>
defineProps({
  checked: { type: Boolean, default: false },
});

defineEmits(['toggle-my-done', 'open-filter']);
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
  border: 2rpx solid #d9d9d9;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  background-color: #ffffff;
}

.it-done-check-box--checked {
  border-color: #1677ff;
  background-color: #1677ff;
}

.it-done-check-mark {
  font-size: 20rpx;
  color: #ffffff;
  line-height: 1;
}

.it-done-check-label {
  font-size: 28rpx;
  color: #333333;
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

