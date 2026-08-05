<template>
  <view class="hdr-footer">
    <!-- 白底按钮居左：转交 → 退回 → 其它非同意 -->
    <view
      v-for="btn in transferButtons"
      :key="btn.id || btn.operateVal"
      class="hdr-footer-btn hdr-footer-btn--ghost"
      hover-class="hdr-footer-btn--active"
      :hover-stay-time="100"
      @click="$emit('workflow-action', btn)"
    >
      <text class="hdr-footer-btn-txt hdr-footer-btn-txt--ghost">{{
        getWorkflowButtonLabel(btn)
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
        $t('ehs.infoGoBack')
      }}</text>
    </view>
    <view
      v-for="btn in rejectButtons"
      :key="btn.id || btn.operateVal"
      class="hdr-footer-btn hdr-footer-btn--ghost"
      hover-class="hdr-footer-btn--active"
      :hover-stay-time="100"
      @click="$emit('workflow-action', btn)"
    >
      <text class="hdr-footer-btn-txt hdr-footer-btn-txt--ghost">{{
        getWorkflowButtonLabel(btn)
      }}</text>
    </view>

    <view
      v-for="btn in otherButtons"
      :key="btn.id || btn.operateVal"
      class="hdr-footer-btn hdr-footer-btn--ghost"
      hover-class="hdr-footer-btn--active"
      :hover-stay-time="100"
      @click="$emit('workflow-action', btn)"
    >
      <text class="hdr-footer-btn-txt hdr-footer-btn-txt--ghost">{{
        getWorkflowButtonLabel(btn)
      }}</text>
    </view>

    <!-- 蓝色主按钮居右：同意类 → 撤回 -->
    <view
      v-for="btn in approveButtons"
      :key="btn.id || btn.operateVal"
      class="hdr-footer-btn hdr-footer-btn--primary"
      hover-class="hdr-footer-btn--active"
      :hover-stay-time="100"
      @click="$emit('workflow-action', btn)"
    >
      <text class="hdr-footer-btn-txt">{{
        getWorkflowButtonLabel(btn)
      }}</text>
    </view>

    <view
      v-if="showWithdrawBtn"
      class="hdr-footer-btn hdr-footer-btn--primary"
      hover-class="hdr-footer-btn--active"
      :hover-stay-time="100"
      @click="$emit('withdraw')"
    >
      <text class="hdr-footer-btn-txt">{{ $t('ehs.infoRevoke') }}</text>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import {
  getWorkflowActionKind,
  resolveWorkflowButtonLabel,
} from '../utils/bug-report-workflow.js';

const props = defineProps({
  showWithdrawBtn: { type: Boolean, default: false },
  showGoBackBtn: { type: Boolean, default: false },
  workflowButtons: { type: Array, default: () => [] },
});

defineEmits(['withdraw', 'go-back', 'workflow-action']);

const { t } = useI18n();
const getWorkflowButtonLabel = btn => resolveWorkflowButtonLabel(btn, t);

const transferButtons = computed(() =>
  props.workflowButtons.filter(
    btn => getWorkflowActionKind(btn?.operateVal) === 'transfer'
  )
);

/** 独立退回按钮已展示时，不再重复渲染工作流退回 */
const rejectButtons = computed(() => {
  if (props.showGoBackBtn) {
    return [];
  }
  return props.workflowButtons.filter(
    btn => getWorkflowActionKind(btn?.operateVal) === 'reject'
  );
});

const approveButtons = computed(() =>
  props.workflowButtons.filter(
    btn => getWorkflowActionKind(btn?.operateVal) === 'approve'
  )
);

const otherButtons = computed(() =>
  props.workflowButtons.filter(btn => {
    const kind = getWorkflowActionKind(btn?.operateVal);
    return kind !== 'transfer' && kind !== 'reject' && kind !== 'approve';
  })
);
</script>

<style lang="scss" scoped>
@import '../utils/hidden-danger-processing-shared.scss';
</style>
