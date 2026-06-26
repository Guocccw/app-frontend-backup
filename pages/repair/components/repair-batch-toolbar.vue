<template>
  <view class="rp-batch-bar">
    <view
      v-if="batchFlag"
      class="rp-batch-check-all"
      hover-class="rp-batch-action--hover"
      :hover-stay-time="100"
      @click="$emit('check-all')"
    >
      <view class="rp-check-box" :class="{ 'rp-check-box--on': checkAll }">
        <u-icon v-if="checkAll" name="checkmark" size="24rpx" :color="REPAIR_THEME.iconInverse" />
      </view>
      <text class="rp-batch-check-all-txt">{{
        $t('repair.repairBatchSelectAll')
      }}</text>
    </view>
    <view v-else class="rp-batch-spacer" />
    <view v-if="!batchFlag" class="rp-batch-actions">
      <text
        class="rp-batch-action"
        hover-class="rp-batch-action--hover"
        :hover-stay-time="100"
        @click.stop="$emit('enter', 'delay')"
        >{{ $t('repair.repairBatchDelay') }}</text
      >
      <text
        class="rp-batch-action"
        hover-class="rp-batch-action--hover"
        :hover-stay-time="100"
        @click.stop="$emit('enter', 'dispatch')"
        >{{ $t('repair.repairBatchDispatch') }}</text
      >
      <text
        class="rp-batch-action"
        hover-class="rp-batch-action--hover"
        :hover-stay-time="100"
        @click.stop="$emit('enter', 'finished')"
        >{{ $t('repair.repairBatchComplete') }}</text
      >
    </view>
    <view v-else class="rp-batch-actions">
      <text
        class="rp-batch-action"
        hover-class="rp-batch-action--hover"
        :hover-stay-time="100"
        @click.stop="$emit('confirm')"
        >{{ $t('repair.repairConfirm') }}</text
      >
      <text
        class="rp-batch-action"
        hover-class="rp-batch-action--hover"
        :hover-stay-time="100"
        @click.stop="$emit('cancel')"
        >{{ $t('common.cancel') }}</text
      >
    </view>
  </view>
</template>

<script setup>
import { REPAIR_THEME } from '../utils/repair-theme.js';
defineProps({
  batchFlag: { type: Boolean, default: false },
  checkAll: { type: Boolean, default: false },
});

defineEmits(['check-all', 'enter', 'confirm', 'cancel']);
</script>

<style lang="scss" scoped>
.rp-batch-bar {
  flex-shrink: 0;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  padding: 16rpx 24rpx;
  background-color: $appLightBgColor;
  box-sizing: border-box;
  margin-top: -140rpx;
  margin-bottom: 150rpx;
}

.rp-batch-spacer {
  flex: 1;
  min-width: 0;
}

.rp-batch-check-all {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12rpx;
}

.rp-batch-check-all-txt {
  font-size: 28rpx;
  color: $textColor;
  line-height: 40rpx;
}

.rp-batch-actions {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: flex-end;
  gap: 24rpx;
  flex-shrink: 0;
}

.rp-batch-action {
  font-size: 28rpx;
  color: $mainColor;
  line-height: 40rpx;
}

.rp-batch-action--hover {
  opacity: 0.75;
}

.rp-check-box {
  width: 36rpx;
  height: 36rpx;
  border-radius: 8rpx;
  border: 2rpx solid $disabledColor;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  background-color: $appLightBgColor;
}

.rp-check-box--on {
  border-color: $mainColor;
  background-color: $mainColor;
}
</style>
