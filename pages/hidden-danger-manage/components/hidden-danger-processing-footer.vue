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
  workflowButtons: { type: Array, default: () => [] },
});

defineEmits(['workflow-action']);

const { t } = useI18n();
const getWorkflowButtonLabel = btn => resolveWorkflowButtonLabel(btn, t);
</script>

<style lang="scss" scoped>
@import '../utils/hidden-danger-processing-shared.scss';
</style>
