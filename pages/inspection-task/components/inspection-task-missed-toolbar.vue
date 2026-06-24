<template>
  <view class="it-missed-toolbar">
    <view v-if="batchMode" class="it-missed-left">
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
    <view v-else class="it-missed-left" />

    <view v-if="batchMode" class="it-missed-actions">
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

    <view v-else class="it-missed-actions">
      <!-- <text
        class="it-missed-link"
        hover-class="it-missed-link--hover"
        @click="$emit('start-batch')"
      >
        {{ $t('inspectionTask.batchLossExplain') }}
      </text> -->
      <!-- <view
        class="it-missed-check"
        hover-class="it-missed-check--hover"
        :hover-stay-time="100"
        @click="$emit('toggle-my-loss')"
      >
        <view class="it-missed-check-box" :class="{ 'it-missed-check-box--checked': checked }">
          <text v-if="checked" class="it-missed-check-mark">✓</text>
        </view>
        <text class="it-missed-check-label">{{ $t('inspectionTask.myMissed') }}</text>
      </view> -->
      <view
        class="it-missed-filter-btn"
        hover-class="it-missed-filter-btn--hover"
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
  batchMode: { type: Boolean, default: false },
  checkAll: { type: Boolean, default: false },
  checked: { type: Boolean, default: false },
});

defineEmits([
  'start-batch',
  'cancel-batch',
  'confirm-batch',
  'toggle-check-all',
  'toggle-my-loss',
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
  color: #1677ff;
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
  border: 2rpx solid #d9d9d9;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  background-color: #ffffff;
}

.it-missed-check-box--checked {
  border-color: #1677ff;
  background-color: #1677ff;
}

.it-missed-check-mark {
  font-size: 20rpx;
  color: #ffffff;
  line-height: 1;
}

.it-missed-check-label {
  font-size: 28rpx;
  color: #333333;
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

