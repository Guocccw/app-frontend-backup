<template>
  <view class="rpa-page" :class="{ 'rpa-page--footer': showWorkflowFooter }">
    <custom-nav-bar
      :title="pageTitle"
      :show-back="true"
      :bg-color="REPAIR_THEME.navBg"
      :blur="false"
    />

    <view v-if="pageLoading" class="rpa-loading">
      <u-loading-icon mode="circle" size="40" />
    </view>

    <repair-pending-accept-audit-panel v-else />

    <repair-workflow-footer
      v-if="!pageLoading && showWorkflowFooter"
      :workflow-buttons="workflowButtons || []"
      @workflow-click="onWorkflowApprove"
      @reject-confirm="onWorkflowRejectConfirm"
      @transfer-confirm="onWorkflowTransferConfirm"
    />
  </view>
</template>

<script setup>
import { REPAIR_THEME } from './utils/repair-theme.js';
import { provide } from 'vue';
import RepairPendingAcceptAuditPanel from './components/repair-pending-accept-audit-panel.vue';
import RepairWorkflowFooter from './components/repair-workflow-footer.vue';
import { useRepairPendingAcceptPage } from './composables/use-repair-pending-accept-page.js';

const pageApi = useRepairPendingAcceptPage();
// 弹框状态挂在 form 上下文上，供 audit-popups inject
Object.assign(pageApi.formApi, {
  acceptCheckPopupShow: pageApi.acceptCheckPopupShow,
  onCloseAcceptCheckPopup: pageApi.onCloseAcceptCheckPopup,
  onConfirmAcceptCheck: pageApi.onConfirmAcceptCheck,
  isAcceptedReadonly: pageApi.isAcceptedReadonly,
  canShowAcceptAction: pageApi.canShowAcceptAction,
});
provide('pendingAcceptForm', pageApi.formApi);

const {
  pageLoading,
  pageTitle,
  showWorkflowFooter,
  workflowButtons,
  initRepairPendingAcceptancePage,
  onWorkflowApprove,
  onWorkflowRejectConfirm,
  onWorkflowTransferConfirm,
} = pageApi;

repairPendingAcceptancePageApi.initRepairPendingAcceptancePage =
  initRepairPendingAcceptancePage;
</script>

<script>
/** script setup 与选项式生命周期作用域隔离，通过桥接对象注册页面回调 */
const repairPendingAcceptancePageApi = {};

export default {
  onLoad(options) {
    repairPendingAcceptancePageApi.initRepairPendingAcceptancePage?.(options);
  },
};
</script>

<style lang="scss" scoped>
.rpa-page {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background-color: $appBgColor;
  box-sizing: border-box;
}

.rpa-page--footer {
  padding-bottom: calc(120rpx + env(safe-area-inset-bottom));
}

.rpa-loading {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
}
</style>

