<template>
  <u-popup
    :show="show"
    mode="center"
    round="16"
    :safe-area-inset-bottom="false"
    :close-on-click-overlay="true"
    @close="$emit('close')"
  >
    <view class="hdr-method-tip">
      <view class="hdr-method-tip-head">
        <text class="hdr-method-tip-title">{{
          $t('ehs.processingMethodHelpTitle')
        }}</text>
        <view
          class="hdr-method-tip-close"
          hover-class="hdr-method-tip-close--hover"
          :hover-stay-time="100"
          @click="$emit('close')"
        >
          <u-icon
            name="close"
            size="32rpx"
            :color="HIDDEN_DANGER_THEME.iconMuted"
          />
        </view>
      </view>
      <view class="hdr-method-tip-body">
        <text
          v-for="(tip, tipIdx) in tips"
          :key="tipIdx"
          class="hdr-method-tip-item"
        >
          {{ tipIdx + 1 }}.{{ tip }}
        </text>
      </view>
      <view class="hdr-method-tip-footer">
        <view
          class="hdr-method-tip-confirm"
          hover-class="hdr-method-tip-confirm--hover"
          :hover-stay-time="100"
          @click="$emit('close')"
        >
          <text class="hdr-method-tip-confirm-txt">{{
            $t('common.confirm')
          }}</text>
        </view>
      </view>
    </view>
  </u-popup>
</template>

<script setup>
import { HIDDEN_DANGER_THEME } from '../utils/hidden-danger-theme.js';

defineProps({
  show: { type: Boolean, default: false },
  tips: { type: Array, default: () => [] },
});

defineEmits(['close']);
</script>

<style lang="scss" scoped>
@import '../utils/hidden-danger-processing-shared.scss';
</style>
