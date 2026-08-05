<template>
  <hidden-danger-process-method-tip-popup
    :show="processMethodTipShow"
    :tips="processMethodTips"
    @close="onCloseProcessMethodTip"
  />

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
import HiddenDangerProcessMethodTipPopup from './hidden-danger-process-method-tip-popup.vue';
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
