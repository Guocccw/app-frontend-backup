
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user';
import { useRepairPendingExecForm } from './use-repair-pending-exec-form.js';
import { REPAIR_LIST_REFRESH_KEY } from '../utils/repair-pending-exec-constants.js';
import {
  actRepairWorkflowButton,
  getWorkflowActionKind,
  getWorkflowButtons,
  loadRepairTaskWorkflowDef,
  shouldShowRepairWorkflowFooter,
} from '../utils/repair-workflow.js';
import { resolveRepairApiErrorMessage } from '../utils/repair-api-error.js';

/** 待执行页：详情加载、工作流，并组合表单 composable */
export function useRepairPendingExecPage() {
  const { t } = useI18n();
  const userStore = userInfoStore();

  const orgId = computed(
    () =>
      userStore.userInfo?.currentOrgId || userStore.userInfo?.orgUnit?.id || ''
  );

  const activeTabKey = ref('audit');
  const taskId = ref('');
  const listTabKey = ref('');
  const needWfFromRoute = ref(false);
  const workFlowDef = ref(null);
  const taskDetail = ref(null);

  const formApi = useRepairPendingExecForm(taskDetail, taskId, orgId);
  const pageLoading = ref(true);
  const isSubmitting = ref(false);

  const workflowButtons = computed(() => getWorkflowButtons(workFlowDef.value));

  const showWorkflowFooter = computed(() =>
    shouldShowRepairWorkflowFooter(workFlowDef.value)
  );

  const fetchDetail = async () => {
    if (!taskId.value) {
      showNoticeModal({ title: t('repair.repairTaskIdMissing'), icon: 'none' });
      setTimeout(() => uni.navigateBack(), 1500);
      return;
    }
    pageLoading.value = true;
    try {
      const res = await API.repair.getRepairTaskDetail(taskId.value);
      const data = res?.data ?? res;
      if (!data || !data.id) {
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
      console.error('[维修任务待执行] 加载失败:', error);
      showNoticeModal({
        title: t('repair.repairTaskLoadDetailFail'),
        icon: 'none',
      });
      setTimeout(() => uni.navigateBack(), 1500);
    } finally {
      pageLoading.value = false;
    }
  };

  function initRepairPendingExecutionPage(options) {
    taskId.value = options?.id || '';
    listTabKey.value = options?.tab ? decodeURIComponent(options.tab) : '';
    needWfFromRoute.value = options?.needWf === '1';
    fetchDetail();
  }

  const onTabChange = key => {
    activeTabKey.value = key;
  };

  const finishWorkflowSuccess = message => {
    uni.setStorageSync(REPAIR_LIST_REFRESH_KEY, true);
    showNoticeModal({
      title: message || t('common.saveSuccess'),
      icon: 'success',
    });
    setTimeout(() => uni.navigateBack(), 800);
  };

  /**
   * 对齐归档 afterUpload：仅上传附件并合并进本地详情，不调用 update
   * 完工数据经 actButton variables.inspectWork 提交，由流程侧落库改状态
   */
  const prepareAttachmentsBeforeWorkflow = async () => {
    try {
      await formApi.uploadFormAttachments(
        API.repair.uploadRepairTaskAttachments
      );
    } catch (error) {
      console.error('[维修任务待执行] 附件上传失败:', error);
      throw new Error(
        resolveRepairApiErrorMessage(
          error,
          t('repair.repairPendingExecAttachmentUploadFail')
        )
      );
    }
    const payload = formApi.buildSubmitPayload();
    taskDetail.value = { ...taskDetail.value, ...payload };
    return payload;
  };

  const submitRepairWorkflow = async ({ button, comment, handlers }) => {
    // 深拷贝去掉 Vue 响应式代理，避免工作流反序列化异常（归档 this.data 为普通对象）
    const task = JSON.parse(JSON.stringify(formApi.buildSubmitPayload()));
    const res = await actRepairWorkflowButton({
      button,
      workFlowDef: workFlowDef.value,
      task,
      comment,
      handlers,
    });
    if (res?.status !== 'success') {
      throw new Error(
        resolveRepairApiErrorMessage(
          res,
          t('repair.repairPendingExecSubmitPending')
        )
      );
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
    if (!formApi.validateBeforeSubmit()) {
      return;
    }
    isSubmitting.value = true;
    uni.showLoading({ title: t('repair.repairTaskSaving'), mask: true });
    try {
      // 归档完工：uploadAtt → handleWorkFlowEqt，不先 PUT update
      await prepareAttachmentsBeforeWorkflow();
      await submitRepairWorkflow({ button });

      finishWorkflowSuccess(
        button.operateName || t('common.saveSuccess')
      );
    } catch (error) {
      console.error('[维修任务待执行] 工作流提交失败:', error);
      showNoticeModal({
        title: resolveRepairApiErrorMessage(
          error,
          t('repair.repairPendingExecSubmitPending')
        ),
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
    uni.showLoading({ title: t('repair.repairTaskSaving'), mask: true });
    try {
      await submitRepairWorkflow({ button, comment });
      finishWorkflowSuccess(
        button.operateName || t('common.saveSuccess')
      );
    } catch (error) {
      console.error('[维修任务待执行] 退回失败:', error);
      showNoticeModal({
        title: resolveRepairApiErrorMessage(
          error,
          t('common.submitFail')
        ),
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
    uni.showLoading({ title: t('repair.repairTaskSaving'), mask: true });
    try {
      await submitRepairWorkflow({
        button,
        handlers: [{ userIds: [user.id] }],
      });
      finishWorkflowSuccess(
        button.operateName || t('repair.repairTransferSuccess')
      );
    } catch (error) {
      console.error('[维修任务待执行] 转交失败:', error);
      showNoticeModal({
        title: resolveRepairApiErrorMessage(
          error,
          t('repair.repairTransferFail')
        ),
        icon: 'none',
      });
    } finally {
      uni.hideLoading();
      isSubmitting.value = false;
    }
  };

  function refreshRepairPendingExecutionPage() {
    formApi.refreshMaterialSelection();
  }

  return {
    formApi,
    orgId,
    activeTabKey,
    taskId,
    taskDetail,
    pageLoading,
    workflowButtons,
    showWorkflowFooter,
    initRepairPendingExecutionPage,
    refreshRepairPendingExecutionPage,
    onTabChange,
    onWorkflowApprove,
    onWorkflowRejectConfirm,
    onWorkflowTransferConfirm,
  };
}

