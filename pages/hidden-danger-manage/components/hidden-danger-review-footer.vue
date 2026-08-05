<template>
  <view class="hdr-footer">
    <!-- 对齐 Imom verify：底部仅渲染 operateInfoList，文案用 operateName -->
    <view
      v-for="btn in ghostButtons"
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
      v-for="btn in primaryButtons"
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
  </view>
</template>

<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import {
  isPrimaryWorkflowButton,
  resolveWorkflowButtonLabel,
} from '../utils/bug-report-workflow.js';

const props = defineProps({
  workflowButtons: { type: Array, default: () => [] },
});

defineEmits(['workflow-action']);

const { t } = useI18n();
const getWorkflowButtonLabel = btn => resolveWorkflowButtonLabel(btn, t);

const ghostButtons = computed(() =>
  (props.workflowButtons || []).filter(btn => !isPrimaryWorkflowButton(btn))
);

const primaryButtons = computed(() =>
  (props.workflowButtons || []).filter(btn => isPrimaryWorkflowButton(btn))
);
</script>

<style lang="scss" scoped>
@import '../utils/hidden-danger-processing-shared.scss';
</style>
