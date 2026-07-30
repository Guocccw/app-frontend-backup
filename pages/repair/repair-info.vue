<template>
  <view class="ar-page" :class="{ 'ar-page--footer': showFooter }">
    <custom-nav-bar
      :title="pageTitle"
      :show-back="true"
      :bg-color="REPAIR_THEME.navBg"
      :blur="false"
    />

    <repair-pending-exec-tabs
      :tabs="pageTabs"
      :active-tab-key="activeTabKey"
      @change="onTabChange"
    />

    <view v-if="pageLoading" class="ri-loading">
      <u-loading-icon mode="circle" size="40" />
    </view>

    <repair-info-form-panel v-else-if="activeTabKey === 'task'" />

    <repair-pending-exec-flow-panel v-else :task-id="taskId" />

    <repair-workflow-footer
      v-if="!pageLoading && showWorkflowFooter"
      :workflow-buttons="workflowButtons"
      @workflow-click="onWorkflowApprove"
      @reject-confirm="onWorkflowRejectConfirm"
      @transfer-confirm="onWorkflowTransferConfirm"
    />
    <repair-info-legacy-save-bar
      v-else-if="!pageLoading && showLegacySave"
      @save="onSave"
    />

    <!-- 派工：选择维修人（作为下一节点处理人） -->
    <org-account-picker-popup
      :show="dispatchPickerShow"
      :title="$t('repair.repairDispatchSelectMaintainer')"
      :multiple="true"
      :default-user="maintainerDefaultUsers"
      :dep-uuid="maintainerFilterDepUuid"
      :dep-id="maintainerFilterDepId"
      @close="onDispatchPickerClose"
      @confirm="onDispatchMaintainerConfirm"
    />
  </view>
</template>

<script setup>
import { REPAIR_THEME } from './utils/repair-theme.js';
import { computed, provide } from 'vue';
import RepairWorkflowFooter from './components/repair-workflow-footer.vue';
import RepairInfoFormPanel from './components/repair-info-form-panel.vue';
import RepairInfoLegacySaveBar from './components/repair-info-legacy-save-bar.vue';
import RepairPendingExecTabs from './components/repair-pending-exec-tabs.vue';
import RepairPendingExecFlowPanel from './components/repair-pending-exec-flow-panel.vue';
import OrgAccountPickerPopup from './components/org-account-picker-popup.vue';
import { createRepairInfoPageTabs } from './utils/repair-info-constants.js';
import { useRepairInfoPage } from './composables/use-repair-info-page.js';

const pageTabs = computed(() => createRepairInfoPageTabs());

const pageApi = useRepairInfoPage();
provide('repairInfoForm', pageApi.formApi);

const {
  formApi,
  pageLoading,
  pageTitle,
  activeTabKey,
  taskId,
  showFooter,
  showWorkflowFooter,
  showLegacySave,
  workflowButtons,
  dispatchPickerShow,
  initRepairInfoPage,
  refreshRepairInfoPage,
  onTabChange,
  onWorkflowApprove,
  onDispatchPickerClose,
  onDispatchMaintainerConfirm,
  onWorkflowRejectConfirm,
  onWorkflowTransferConfirm,
  onSave,
} = pageApi;

const {
  maintainerDefaultUsers,
  maintainerFilterDepUuid,
  maintainerFilterDepId,
} = formApi;

repairInfoPageApi.initRepairInfoPage = initRepairInfoPage;
repairInfoPageApi.refreshRepairInfoPage = refreshRepairInfoPage;
</script>

<script>
/** script setup 与选项式生命周期作用域隔离，通过桥接对象注册页面回调 */
const repairInfoPageApi = {};

export default {
  onLoad(options) {
    repairInfoPageApi.initRepairInfoPage?.(options);
  },
  onShow() {
    repairInfoPageApi.refreshRepairInfoPage?.();
  },
};
</script>

<style lang="scss" scoped>
.ar-page {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background-color: $appLightBgColor;
  box-sizing: border-box;
}

.ar-page--footer {
  padding-bottom: calc(136rpx + env(safe-area-inset-bottom));
}

.ri-loading {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
}
</style>
