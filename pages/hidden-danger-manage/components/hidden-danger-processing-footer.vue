<template>
  <view class="hdr-footer">
    <view
      v-for="btn in workflowButtons"
      :key="btn.id"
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
  workflowButtons: { type: Array, default: () => [] },
});

defineEmits(['workflow-action']);
</script>

<style lang="scss" scoped>
@import '../utils/hidden-danger-processing-shared.scss';
</style>
