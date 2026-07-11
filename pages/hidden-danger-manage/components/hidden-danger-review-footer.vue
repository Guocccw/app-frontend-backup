<template>
  <view class="hdr-footer">
    <view
      v-if="showWithdrawBtn"
      class="hdr-footer-btn hdr-footer-btn--primary"
      hover-class="hdr-footer-btn--active"
      :hover-stay-time="100"
      @click="$emit('withdraw')"
    >
      <text class="hdr-footer-btn-txt">{{
        $t('ehs.hiddenDanger.infoRevoke')
      }}</text>
    </view>
    <view
      v-if="showGoBackBtn"
      class="hdr-footer-btn hdr-footer-btn--ghost"
      hover-class="hdr-footer-btn--active"
      :hover-stay-time="100"
      @click="$emit('go-back')"
    >
      <text class="hdr-footer-btn-txt hdr-footer-btn-txt--ghost">{{
        $t('ehs.hiddenDanger.infoGoBack')
      }}</text>
    </view>
    <view
      v-for="btn in workflowButtons"
      :key="btn.id || btn.operateVal"
      class="hdr-footer-btn"
      :class="
        isPrimaryWorkflowButton(btn)
          ? 'hdr-footer-btn--primary'
          : 'hdr-footer-btn--ghost'
      "
      hover-class="hdr-footer-btn--active"
      :hover-stay-time="100"
      @click="$emit('workflow-action', btn)"
    >
      <text
        class="hdr-footer-btn-txt"
        :class="{
          'hdr-footer-btn-txt--ghost': !isPrimaryWorkflowButton(btn),
        }"
      >
        {{ getWorkflowButtonLabel(btn) }}
      </text>
    </view>
  </view>
</template>

<script setup>
import { useI18n } from 'vue-i18n';
import {
  isPrimaryWorkflowButton,
  resolveWorkflowButtonLabel,
} from '../utils/bug-report-workflow.js';
defineProps({
  showWithdrawBtn: { type: Boolean, default: false },
  showGoBackBtn: { type: Boolean, default: false },
  workflowButtons: { type: Array, default: () => [] },
});

defineEmits(['withdraw', 'go-back', 'workflow-action']);

const { t } = useI18n();
const getWorkflowButtonLabel = btn => resolveWorkflowButtonLabel(btn, t);
</script>

<style lang="scss" scoped>
@import '../utils/hidden-danger-processing-shared.scss';
</style>
