<template>
  <u-popup
    :show="processMethodTipShow"
    mode="center"
    round="16"
    :safe-area-inset-bottom="false"
    :close-on-click-overlay="true"
    @close="onCloseProcessMethodTip"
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
          @click="onCloseProcessMethodTip"
        >
          <u-icon name="close" size="32rpx" :color="HIDDEN_DANGER_THEME.iconMuted" />
        </view>
      </view>
      <view class="hdr-method-tip-body">
        <text
          v-for="(tip, tipIdx) in processMethodTips"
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
          @click="onCloseProcessMethodTip"
        >
          <text class="hdr-method-tip-confirm-txt">{{
            $t('common.confirm')
          }}</text>
        </view>
      </view>
    </view>
  </u-popup>

  <u-picker
    :show="processMethodPickerShow"
    :columns="processMethodColumns"
    @confirm="onProcessMethodConfirm"
    @cancel="processMethodPickerShow = false"
    @close="processMethodPickerShow = false"
  />

  <u-picker
    :show="auditSpecialtyPickerShow"
    :columns="specialtyColumns"
    @confirm="onAuditSpecialtyConfirm"
    @cancel="auditSpecialtyPickerShow = false"
    @close="auditSpecialtyPickerShow = false"
  />
</template>

<script setup>
import { HIDDEN_DANGER_THEME } from '../utils/hidden-danger-theme.js';
import { useHiddenDangerReviewInject } from '../composables/use-hidden-danger-review-inject.js';

const {
  processMethodTipShow,
  processMethodTips,
  processMethodPickerShow,
  processMethodColumns,
  auditSpecialtyPickerShow,
  specialtyColumns,
  onCloseProcessMethodTip,
  onProcessMethodConfirm,
  onAuditSpecialtyConfirm,
} = useHiddenDangerReviewInject();
</script>

<style lang="scss" scoped>
@import '../utils/hidden-danger-processing-shared.scss';
</style>
