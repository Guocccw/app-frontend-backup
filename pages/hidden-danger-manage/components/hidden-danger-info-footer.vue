<template>
  <view class="hdi-footer">
    <view
      v-if="showWithdrawBtn"
      class="hdi-footer-btn hdi-footer-btn--primary"
      hover-class="hdi-footer-btn--active"
      :hover-stay-time="100"
      @click="$emit('withdraw')"
    >
      <text class="hdi-footer-btn-txt">{{
        $t('ehs.hiddenDanger.infoRevoke')
      }}</text>
    </view>
    <view
      v-if="showGoBackBtn"
      class="hdi-footer-btn hdi-footer-btn--ghost"
      hover-class="hdi-footer-btn--active"
      :hover-stay-time="100"
      @click="$emit('go-back')"
    >
      <text class="hdi-footer-btn-txt hdi-footer-btn-txt--ghost">{{
        $t('ehs.hiddenDanger.infoGoBack')
      }}</text>
    </view>
    <view
      v-for="btn in workflowButtons"
      :key="btn.id || btn.operateVal"
      class="hdi-footer-btn"
      :class="
        isPrimaryWorkflowButton(btn)
          ? 'hdi-footer-btn--primary'
          : 'hdi-footer-btn--ghost'
      "
      hover-class="hdi-footer-btn--active"
      :hover-stay-time="100"
      @click="$emit('workflow-action', btn)"
    >
      <text
        class="hdi-footer-btn-txt"
        :class="{
          'hdi-footer-btn-txt--ghost': !isPrimaryWorkflowButton(btn),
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
@import '../utils/hidden-danger-info-shared.scss';
</style>
