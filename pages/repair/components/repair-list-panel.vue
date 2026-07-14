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
        <text class="rp-card-title">{{ item.equipmentTitle }}</text>
        <view class="rp-tag" :class="item.tagClass">
          <text class="rp-tag-txt">{{ item.statusLabel }}</text>
        </view>
      </view>
      <view class="rp-card-meta">
        <text class="rp-meta-item"
          >{{ $t('repair.repairListExecutor') }}
          {{ item.executorText }}</text
        >
        <text class="rp-meta-item"
          >{{ $t('repair.repairListPlanTime') }}
          {{ item.planTimeText }}</text
        >
      </view>
      <view class="rp-card-divider" />
      <view class="rp-card-foot">
        <view class="rp-time-wrap">
          <u-icon name="clock" size="24rpx" :color="REPAIR_THEME.iconSub" />
          <text class="rp-time-txt">{{ item.completeTimeText }}</text>
        </view>
        <u-icon name="arrow-right" size="28rpx" :color="REPAIR_THEME.iconMuted" />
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
