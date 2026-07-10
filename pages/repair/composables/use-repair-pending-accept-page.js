import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user';
import { useRepairPendingAcceptForm } from './use-repair-pending-accept-form.js';
import { REPAIR_LIST_REFRESH_KEY } from '../utils/repair-list-constants.js';
import {
  actRepairWorkflowButton,
  getWorkflowActionKind,
  getWorkflowButtons,
  loadRepairTaskWorkflowDef,
  shouldShowRepairWorkflowFooter,
} from '../utils/repair-workflow.js';

import { resolveRepairApiErrorMessage } from '../utils/repair-api-error.js';

/** 待验收页：详情加载、工作流与验收提交 */
export function useRepairPendingAcceptPage() {
  const { t: $t } = useI18n();
  const userStore = userInfoStore();

  const orgId = computed(
    () =>
      userStore.userInfo?.currentOrgId || userStore.userInfo?.orgUnit?.id || ''
  );

  const taskId = ref('');
  const listTabKey = ref('');
  const needWfFromRoute = ref(false);
  const taskDetail = ref(null);
  const workFlowDef = ref(null);
  const pageLoading = ref(true);
  const isSubmitting = ref(false);

  const formApi = useRepairPendingAcceptForm(taskDetail, orgId);

  const workflowButtons = computed(() => getWorkflowButtons(workFlowDef.value));

  const showWorkflowFooter = computed(() =>
    shouldShowRepairWorkflowFooter(workFlowDef.value)
  );

  const fetchDetail = async () => {
    if (!taskId.value) {
      uni.showToast({ title: $t('repair.repairTaskIdMissing'), icon: 'none' });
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
        title: $t('repair.repairTaskLoadDetailFail'),
        icon: 'none',
      });
      setTimeout(() => uni.navigateBack(), 1500);
    } finally {
      pageLoading.value = false;
    }
  };

  function initRepairPendingAcceptancePage(options) {
    taskId.value = options?.id || '';
    listTabKey.value = options?.tab ? decodeURIComponent(options.tab) : '';
    needWfFromRoute.value = options?.needWf === '1';
    fetchDetail();
  }

  const finishWorkflowSuccess = message => {
    uni.setStorageSync(REPAIR_LIST_REFRESH_KEY, true);
    uni.showToast({
      title: message || $t('repair.repairPendingAcceptSuccess'),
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
    const payload = formApi.handleSubmitAudit();
    if (payload === false || payload == null) {
      return;
    }
    isSubmitting.value = true;
    uni.showLoading({ title: $t('repair.repairTaskSaving'), mask: true });
    try {
      try {
        await formApi.uploadFormAttachments(
          API.repair.uploadRepairTaskAttachments
        );
      } catch (error) {
        console.error('[维修任务待验收] 附件上传失败:', error);
        throw new Error(
          resolveRepairApiErrorMessage(
            error,
            $t('repair.repairPendingExecAttachmentUploadFail')
          )
        );
      }
      const submitPayload = formApi.buildSubmitPayload();
      await submitAcceptanceRecord(submitPayload);
      await submitRepairWorkflow({ button, task: submitPayload });
      finishWorkflowSuccess(
        button.operateName || $t('repair.repairPendingAcceptSuccess')
      );
    } catch (error) {
      console.error('[维修任务待验收] 提交失败:', error);
      uni.showToast({
        title:
          error?.message || error?.msg || $t('repair.repairPendingAcceptFail'),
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
    uni.showLoading({ title: $t('repair.repairTaskSaving'), mask: true });
    try {
      await submitRepairWorkflow({ button, comment, task: taskDetail.value });
      finishWorkflowSuccess(
        button.operateName || $t('repair.repairTaskSaveSuccess')
      );
    } catch (error) {
      console.error('[维修任务待验收] 退回失败:', error);
      uni.showToast({
        title: error?.message || $t('repair.repairSubmitFail'),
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
    uni.showLoading({ title: $t('repair.repairTaskSaving'), mask: true });
    try {
      await submitRepairWorkflow({
        button,
        handlers: [{ userIds: [user.id] }],
        task: taskDetail.value,
      });
      finishWorkflowSuccess(
        button.operateName || $t('repair.repairTransferSuccess')
      );
    } catch (error) {
      console.error('[维修任务待验收] 转交失败:', error);
      uni.showToast({
        title: error?.message || $t('repair.repairTransferFail'),
        icon: 'none',
      });
    } finally {
      uni.hideLoading();
      isSubmitting.value = false;
    }
  };

  return {
    formApi,
    pageLoading,
    showWorkflowFooter,
    workflowButtons,
    initRepairPendingAcceptancePage,
    onWorkflowApprove,
    onWorkflowRejectConfirm,
    onWorkflowTransferConfirm,
  };
}
