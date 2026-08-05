<template>
  <view class="hda-footer">
    <!-- 对齐 Imom bugAddRecord：无 wfInstanceId 时「保存」；有流程实例时按 operateInfoList 展示 -->
    <view
      v-if="showSaveBtn"
      class="hda-footer-btn hda-footer-btn--primary hda-footer-btn--full"
      :class="{
        'hda-footer-btn--disabled': isSubmitting,
      }"
      :hover-class="!isSubmitting ? 'hda-footer-btn--active' : ''"
      :hover-stay-time="100"
      @click="$emit('save')"
    >
      <text class="hda-footer-btn-txt">{{ $t('common.save') }}</text>
    </view>
    <template v-else>
      <view
        v-for="btn in workflowButtons"
        :key="btn.id || btn.operateVal"
        class="hda-footer-btn hda-footer-btn--primary"
        :class="{
          'hda-footer-btn--full': workflowButtons.length === 1,
          'hda-footer-btn--disabled': isSubmitting,
        }"
        :hover-class="!isSubmitting ? 'hda-footer-btn--active' : ''"
        :hover-stay-time="100"
        @click="$emit('workflow-action', btn)"
      >
        <text class="hda-footer-btn-txt">{{ getButtonLabel(btn) }}</text>
      </view>
    </template>
  </view>
</template>

<script setup>
import { useI18n } from 'vue-i18n';
import { resolveWorkflowButtonLabel } from '../utils/bug-report-workflow.js';

defineProps({
  showSaveBtn: { type: Boolean, default: false },
  workflowButtons: { type: Array, default: () => [] },
  isSubmitting: { type: Boolean, default: false },
});

defineEmits(['save', 'workflow-action']);

const { t } = useI18n();
const getButtonLabel = btn => resolveWorkflowButtonLabel(btn, t);
</script>

<style lang="scss" scoped>
@import '../utils/add-hidden-danger-shared.scss';
</style>
