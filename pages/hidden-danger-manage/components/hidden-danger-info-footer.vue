<template>
  <view class="hdi-footer">
    <view
      v-for="item in footerItems"
      :key="item.key"
      class="hdi-footer-btn"
      :class="
        item.primary ? 'hdi-footer-btn--primary' : 'hdi-footer-btn--ghost'
      "
      hover-class="hdi-footer-btn--active"
      :hover-stay-time="100"
      @click="onItemClick(item)"
    >
      <text
        class="hdi-footer-btn-txt"
        :class="{ 'hdi-footer-btn-txt--ghost': !item.primary }"
      >
        {{ item.label }}
      </text>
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
  showWithdrawBtn: { type: Boolean, default: false },
  showGoBackBtn: { type: Boolean, default: false },
  workflowButtons: { type: Array, default: () => [] },
});

const emit = defineEmits(['withdraw', 'go-back', 'workflow-action']);

const { t } = useI18n();

/**
 * 统一组装底栏：白底(ghost)在前居左，蓝色(primary)在后居右
 */
const footerItems = computed(() => {
  const ghost = [];
  const primary = [];

  if (props.showGoBackBtn) {
    ghost.push({
      key: 'go-back',
      label: t('ehs.infoGoBack'),
      primary: false,
      action: 'go-back',
    });
  }

  (props.workflowButtons || []).forEach((btn, index) => {
    const item = {
      key: `wf-${btn.id || btn.operateVal || index}`,
      label: resolveWorkflowButtonLabel(btn, t),
      primary: isPrimaryWorkflowButton(btn),
      action: 'workflow',
      button: btn,
    };
    if (item.primary) {
      primary.push(item);
    } else {
      ghost.push(item);
    }
  });

  if (props.showWithdrawBtn) {
    primary.push({
      key: 'withdraw',
      label: t('ehs.infoRevoke'),
      primary: true,
      action: 'withdraw',
    });
  }

  return [...ghost, ...primary];
});

function onItemClick(item) {
  if (item.action === 'withdraw') {
    emit('withdraw');
    return;
  }
  if (item.action === 'go-back') {
    emit('go-back');
    return;
  }
  emit('workflow-action', item.button);
}
</script>

<style lang="scss" scoped>
@import '../utils/hidden-danger-info-shared.scss';
</style>
