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
        $t('ehs.hiddenDanger.hiddenDangerManageHiddenDangerInformation.7d0556')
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
        $t('ehs.hiddenDanger.hiddenDangerManageHiddenDangerInformation.aceba4')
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
        {{ btn.operateName }}
      </text>
    </view>
  </view>
</template>

<script setup>
import { isPrimaryWorkflowButton } from '../utils/bug-report-workflow.js';

defineProps({
  showWithdrawBtn: { type: Boolean, default: false },
  showGoBackBtn: { type: Boolean, default: false },
  workflowButtons: { type: Array, default: () => [] },
});

defineEmits(['withdraw', 'go-back', 'workflow-action']);
</script>

<style lang="scss" scoped>
@import '../utils/hidden-danger-processing-shared.scss';
</style>
