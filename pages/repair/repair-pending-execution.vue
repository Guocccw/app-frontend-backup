<template>
  <view class="rpe-page" :class="{ 'rpe-page--footer': showWorkflowFooter }">
    <custom-nav-bar
      :title="$t('repair.repairTaskAddTitle')"
      :show-back="true"
      :bg-color="REPAIR_THEME.navBg"
      :blur="false"
    />

    <repair-pending-exec-tabs
      :tabs="pageTabs"
      :active-tab-key="activeTabKey"
      @change="onTabChange"
    />

    <view v-if="pageLoading" class="rpe-loading">
      <u-loading-icon mode="circle" size="40" />
    </view>

    <repair-pending-exec-audit-panel v-else-if="activeTabKey === 'audit'" />

    <repair-pending-exec-flow-panel v-else :task-id="taskId" />

    <repair-workflow-footer
      v-if="!pageLoading"
      :workflow-buttons="workflowButtons"
      @workflow-click="onWorkflowApprove"
      @reject-confirm="onWorkflowRejectConfirm"
      @transfer-confirm="onWorkflowTransferConfirm"
    />
  </view>
  <custom-global-modal />
</template>

<script setup>
import { REPAIR_THEME } from './utils/repair-theme.js';
import { computed, provide } from 'vue';
import RepairWorkflowFooter from './components/repair-workflow-footer.vue';
import RepairPendingExecFlowPanel from './components/repair-pending-exec-flow-panel.vue';
import RepairPendingExecAuditPanel from './components/repair-pending-exec-audit-panel.vue';
import RepairPendingExecTabs from './components/repair-pending-exec-tabs.vue';
import { createPendingExecPageTabs } from './utils/repair-pending-exec-constants.js';
import { useRepairPendingExecPage } from './composables/use-repair-pending-exec-page.js';

const pageTabs = computed(() => createPendingExecPageTabs());

const pageApi = useRepairPendingExecPage();
provide('pendingExecForm', pageApi.formApi);

const {
  activeTabKey,
  taskId,
  pageLoading,
  workflowButtons,
  showWorkflowFooter,
  initRepairPendingExecutionPage,
  refreshRepairPendingExecutionPage,
  onTabChange,
  onWorkflowApprove,
  onWorkflowRejectConfirm,
  onWorkflowTransferConfirm,
} = pageApi;

repairPendingExecutionPageApi.initRepairPendingExecutionPage =
  initRepairPendingExecutionPage;
repairPendingExecutionPageApi.refreshRepairPendingExecutionPage =
  refreshRepairPendingExecutionPage;
</script>

<script>
/** script setup 与选项式生命周期作用域隔离，通过桥接对象注册页面回调 */
const repairPendingExecutionPageApi = {};

export default {
  onLoad(options) {
    repairPendingExecutionPageApi.initRepairPendingExecutionPage?.(options);
  },
  onShow() {
    repairPendingExecutionPageApi.refreshRepairPendingExecutionPage?.();
  },
};
</script>

<style lang="scss" scoped>
.rpe-page {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background-color: $appBgColor;
  box-sizing: border-box;
}

.rpe-page--footer {
  padding-bottom: calc(144rpx + env(safe-area-inset-bottom));
}

.rpe-loading {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
}
</style>
