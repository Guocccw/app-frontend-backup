<template>
  <view class="rpa-page" :class="{ 'rpa-page--footer': showWorkflowFooter }">
    <custom-nav-bar
      :title="$t('device.repairPendingAcceptTitle')"
      :show-back="true"
      bg-color="#ffffff"
      :blur="false"
    />

    <view v-if="pageLoading" class="rpa-loading">
      <u-loading-icon mode="circle" size="40" />
    </view>

    <repair-pending-accept-audit-panel
      v-else
      ref="panelRef"
      :task-detail="taskDetail"
    />

    <repair-workflow-footer
      v-if="!pageLoading"
      :workflow-buttons="workflowButtons"
      @workflow-click="onWorkflowApprove"
      @reject-confirm="onWorkflowRejectConfirm"
      @transfer-confirm="onWorkflowTransferConfirm"
    />
  </view>
</template>

<script setup>
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user';
import RepairPendingAcceptAuditPanel from './components/repair-pending-accept-audit-panel.vue';
import RepairWorkflowFooter from './components/repair-workflow-footer.vue';
import {
  actRepairWorkflowButton,
  getWorkflowActionKind,
  getWorkflowButtons,
  loadRepairTaskWorkflowDef,
  shouldShowRepairWorkflowFooter,
} from './utils/repair-workflow.js';

const { t: $t } = useI18n();
const userStore = userInfoStore();
const orgId = computed(
  () =>
    userStore.userInfo?.currentOrgId || userStore.userInfo?.orgUnit?.id || ''
);

const REPAIR_LIST_REFRESH_KEY = 'repairListNeedRefresh';

const taskId = ref('');
const listTabKey = ref('');
const needWfFromRoute = ref(false);
const taskDetail = ref(null);
const workFlowDef = ref(null);
const pageLoading = ref(true);
const isSubmitting = ref(false);
const panelRef = ref(null);

const workflowButtons = computed(() => getWorkflowButtons(workFlowDef.value));

const showWorkflowFooter = computed(() =>
  shouldShowRepairWorkflowFooter(workFlowDef.value)
);

const fetchDetail = async () => {
  if (!taskId.value) {
    uni.showToast({ title: $t('device.repairTaskIdMissing'), icon: 'none' });
    setTimeout(() => uni.navigateBack(), 1500);
    return;
  }
  pageLoading.value = true;
  try {
    const res = await API.repair.getRepairTaskDetail(taskId.value);
    const data = res?.data ?? res;
    if (!data?.id) {
      throw new Error('empty detail');
    }
    taskDetail.value = data;
    if (orgId.value) {
      workFlowDef.value = await loadRepairTaskWorkflowDef({
        task: data,
        orgId: orgId.value,
        listTabKey: listTabKey.value,
        needWfFromRoute: needWfFromRoute.value,
      });
    } else {
      workFlowDef.value = null;
    }
  } catch (error) {
    console.error('[维修任务待验收] 加载失败:', error);
    uni.showToast({
      title: $t('device.repairTaskLoadDetailFail'),
      icon: 'none',
    });
    setTimeout(() => uni.navigateBack(), 1500);
  } finally {
    pageLoading.value = false;
  }
};

const finishWorkflowSuccess = message => {
  uni.setStorageSync(REPAIR_LIST_REFRESH_KEY, true);
  uni.showToast({
    title: message || $t('device.repairPendingAcceptSuccess'),
    icon: 'success',
  });
  setTimeout(() => uni.navigateBack(), 800);
};

/** 提交验收记录（与旧版 submitCheck 一致），再驱动工作流 */
const submitAcceptanceRecord = async payload => {
  const userInfo = userStore.userInfo || {};
  const checkData = {
    orgId: orgId.value || payload.orgId,
    orgUuid: userInfo.orgUuid || userInfo.orgUnit?.uuid || '',
    checkAccount: { id: userInfo.userId || userInfo.id },
    checkSuggestion: payload.checkSuggestion || '',
    checkConclusion: 'QUALIFIED',
    attachmentPackage: payload.acceptanceAttachmentPackage || {
      id: null,
      orgId: orgId.value,
      attachments: [],
    },
    task: payload,
  };
  const res = await API.repair.submitRepairTaskCheck(checkData);
  if (res?.status !== 'success') {
    throw new Error(res?.message || 'check failed');
  }
  return res;
};

const submitRepairWorkflow = async ({ button, comment, handlers, task }) => {
  const res = await actRepairWorkflowButton({
    button,
    workFlowDef: workFlowDef.value,
    task: task || taskDetail.value,
    comment,
    handlers,
  });
  if (res?.status !== 'success') {
    throw new Error(res?.message || 'workflow failed');
  }
  return res;
};

const onWorkflowApprove = async button => {
  if (isSubmitting.value || !button || !workFlowDef.value) {
    return;
  }
  if (getWorkflowActionKind(button.operateVal) !== 'approve') {
    return;
  }
  const payload = panelRef.value?.handleSubmitAudit?.();
  if (payload === false || payload == null) {
    return;
  }
  isSubmitting.value = true;
  uni.showLoading({ title: $t('device.repairTaskSaving'), mask: true });
  try {
    await submitAcceptanceRecord(payload);
    await submitRepairWorkflow({ button, task: payload });
    finishWorkflowSuccess(
      button.operateName || $t('device.repairPendingAcceptSuccess')
    );
  } catch (error) {
    console.error('[维修任务待验收] 提交失败:', error);
    uni.showToast({
      title:
        error?.message || error?.msg || $t('device.repairPendingAcceptFail'),
      icon: 'none',
    });
  } finally {
    uni.hideLoading();
    isSubmitting.value = false;
  }
};

const onWorkflowRejectConfirm = async ({ button, comment }) => {
  if (isSubmitting.value || !button) {
    return;
  }
  isSubmitting.value = true;
  uni.showLoading({ title: $t('device.repairTaskSaving'), mask: true });
  try {
    await submitRepairWorkflow({ button, comment, task: taskDetail.value });
    finishWorkflowSuccess(
      button.operateName || $t('device.repairTaskSaveSuccess')
    );
  } catch (error) {
    console.error('[维修任务待验收] 退回失败:', error);
    uni.showToast({
      title: error?.message || $t('device.repairSubmitFail'),
      icon: 'none',
    });
  } finally {
    uni.hideLoading();
    isSubmitting.value = false;
  }
};

const onWorkflowTransferConfirm = async ({ button, user }) => {
  if (isSubmitting.value || !button || !user?.id) {
    return;
  }
  isSubmitting.value = true;
  uni.showLoading({ title: $t('device.repairTaskSaving'), mask: true });
  try {
    await submitRepairWorkflow({
      button,
      handlers: [{ userIds: [user.id] }],
      task: taskDetail.value,
    });
    finishWorkflowSuccess(
      button.operateName || $t('device.repairTransferSuccess')
    );
  } catch (error) {
    console.error('[维修任务待验收] 转交失败:', error);
    uni.showToast({
      title: error?.message || $t('device.repairTransferFail'),
      icon: 'none',
    });
  } finally {
    uni.hideLoading();
    isSubmitting.value = false;
  }
};

function initRepairPendingAcceptancePage(options) {
  taskId.value = options?.id || '';
  listTabKey.value = options?.tab ? decodeURIComponent(options.tab) : '';
  needWfFromRoute.value = options?.needWf === '1';
  fetchDetail();
}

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
