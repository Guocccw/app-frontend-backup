<template>
  <view class="rp-list-pad">
    <view
      v-for="item in recordList"
      :key="item.id"
      class="rp-card"
      hover-class="rp-card--hover"
      :hover-stay-time="100"
      @click="$emit('card-click', item)"
    >
      <view
        v-if="batchFlag"
        class="rp-card-check"
        @click.stop="$emit('toggle-select', item.id)"
      >
        <view
          class="rp-check-box"
          :class="{ 'rp-check-box--on': isItemSelected(item.id) }"
        >
          <u-icon
            v-if="isItemSelected(item.id)"
            name="checkmark"
            size="24rpx"
            :color="REPAIR_THEME.iconInverse"
          />
        </view>
      </view>
      <view class="rp-card-head">
        <view class="rp-card-title-row">
          <text class="rp-card-title">{{ item.equipmentTitle }}</text>
          <text v-if="item.taskTypeLabel" class="rp-card-type">{{
            item.taskTypeLabel
          }}</text>
        </view>
        <view class="rp-card-tags">
          <view
            v-if="item.checkLabel"
            class="rp-check-tag"
            :class="item.checkTagClass"
          >
            <text class="rp-check-tag-txt">{{ item.checkLabel }}</text>
          </view>
          <view class="rp-tag" :class="item.tagClass">
            <text class="rp-tag-txt">{{ item.statusLabel }}</text>
          </view>
        </view>
      </view>
      <view class="rp-card-rows">
        <view class="rp-card-row">
          <text class="rp-row-label">{{
            $t('repair.repairListExecutor')
          }}</text>
          <text class="rp-row-value">{{ item.executorText }}</text>
        </view>
        <view class="rp-card-row">
          <text class="rp-row-label">{{
            $t('repair.repairListPlanTime')
          }}</text>
          <text class="rp-row-value">{{ item.planTimeText }}</text>
        </view>
        <view class="rp-card-row">
          <text class="rp-row-label">{{
            $t('repair.repairListCompleteTime')
          }}</text>
          <text class="rp-row-value">{{ item.completeTimeText }}</text>
        </view>
      </view>
    </view>

    <view v-if="recordList.length > 0" class="rp-list-footer-space" />
  </view>
</template>

<script setup>
import { REPAIR_THEME } from '../utils/repair-theme.js';
defineProps({
  recordList: { type: Array, default: () => [] },
  batchFlag: { type: Boolean, default: false },
  isItemSelected: { type: Function, required: true },
});

defineEmits(['card-click', 'toggle-select']);
</script>

<style lang="scss" scoped>
@import '../utils/repair-list-shared.scss';
</style>

