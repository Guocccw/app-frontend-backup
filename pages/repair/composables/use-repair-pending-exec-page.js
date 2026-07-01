import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user';
import { useRepairPendingExecForm } from './use-repair-pending-exec-form.js';
import { REPAIR_LIST_REFRESH_KEY } from '../utils/repair-pending-exec-constants.js';
import {
  canTransferRepairTask,
  hasRepairAccountListChanged,
  mapAccountListToPickerUsers,
} from '../utils/repair-task-transfer.js';
import {
  actRepairWorkflowButton,
  getWorkflowActionKind,
  getWorkflowButtons,
  loadRepairTaskWorkflowDef,
  shouldShowRepairWorkflowFooter,
} from '../utils/repair-workflow.js';
import { resolveRepairApiErrorMessage } from '../utils/repair-api-error.js';

/** 待执行页：详情加载、工作流、转交，并组合表单 composable */
export function useRepairPendingExecPage() {
  const { t: $t } = useI18n();
  const userStore = userInfoStore();

  const orgId = computed(
    () =>
      userStore.userInfo?.currentOrgId || userStore.userInfo?.orgUnit?.id || ''
  );
  const userInfo = computed(() => userStore.userInfo || {});

  const activeTabKey = ref('audit');
  const taskId = ref('');
  const listTabKey = ref('');
  const needWfFromRoute = ref(false);
  const workFlowDef = ref(null);
  const taskDetail = ref(null);

  const formApi = useRepairPendingExecForm(taskDetail, taskId, orgId);
  const pageLoading = ref(true);
  const isSubmitting = ref(false);
  const transferPickerShow = ref(false);
  const isTransferring = ref(false);

  const canShowTransfer = computed(() =>
    canTransferRepairTask(taskDetail.value, userInfo.value)
  );

  const workflowButtons = computed(() => getWorkflowButtons(workFlowDef.value));

  const showWorkflowFooter = computed(
    () =>
      canShowTransfer.value || shouldShowRepairWorkflowFooter(workFlowDef.value)
  );

  const transferDefaultUsers = computed(() =>
    mapAccountListToPickerUsers(taskDetail.value?.accountList)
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
      uni.showToast({
        title: $t('repair.repairTaskLoadDetailFail'),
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
    uni.showToast({
      title: message || $t('repair.repairTaskSaveSuccess'),
      icon: 'success',
    });
    setTimeout(() => uni.navigateBack(), 800);
  };

  const persistTaskBeforeWorkflow = async () => {
    try {
      await formApi.uploadFormAttachments(API.repair.uploadRepairTaskAttachments);
    } catch (error) {
      console.error('[维修任务待执行] 附件上传失败:', error);
      throw new Error(
        resolveRepairApiErrorMessage(
          error,
          $t('repair.repairPendingExecAttachmentUploadFail')
        )
      );
    }
    const payload = formApi.buildSubmitPayload();
    const res = await API.repair.updateRepairTask(taskId.value, payload);
    if (res?.status !== 'success') {
      throw new Error(
        resolveRepairApiErrorMessage(res, $t('repair.repairPendingExecSubmitPending'))
      );
    }
    taskDetail.value = { ...taskDetail.value, ...payload };
    return payload;
  };

  const submitRepairWorkflow = async ({ button, comment, handlers }) => {
    const task = formApi.buildSubmitPayload();
    const res = await actRepairWorkflowButton({
      button,
      workFlowDef: workFlowDef.value,
      task,
      comment,
      handlers,
    });
    if (res?.status !== 'success') {
      throw new Error(
        resolveRepairApiErrorMessage(res, $t('repair.repairPendingExecSubmitPending'))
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
    uni.showLoading({ title: $t('repair.repairTaskSaving'), mask: true });
    try {
      await persistTaskBeforeWorkflow();
      await submitRepairWorkflow({ button });

      finishWorkflowSuccess(
        button.operateName || $t('repair.repairTaskSaveSuccess')
      );
    } catch (error) {
      console.error('[维修任务待执行] 工作流提交失败:', error);
      uni.showToast({
        title: resolveRepairApiErrorMessage(
          error,
          $t('repair.repairPendingExecSubmitPending')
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
    uni.showLoading({ title: $t('repair.repairTaskSaving'), mask: true });
    try {
      await submitRepairWorkflow({ button, comment });
      finishWorkflowSuccess(
        button.operateName || $t('repair.repairTaskSaveSuccess')
      );
    } catch (error) {
      console.error('[维修任务待执行] 退回失败:', error);
      uni.showToast({
        title: resolveRepairApiErrorMessage(error, $t('repair.repairSubmitFail')),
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
      });
      finishWorkflowSuccess(
        button.operateName || $t('repair.repairTransferSuccess')
      );
    } catch (error) {
      console.error('[维修任务待执行] 转交失败:', error);
      uni.showToast({
        title: resolveRepairApiErrorMessage(error, $t('repair.repairTransferFail')),
        icon: 'none',
      });
    } finally {
      uni.hideLoading();
      isSubmitting.value = false;
    }
  };

  const onTransfer = () => {
    if (!canShowTransfer.value) {
      return;
    }
    if (!orgId.value) {
      uni.showToast({ title: $t('repair.repairTaskOrgMissing'), icon: 'none' });
      return;
    }
    transferPickerShow.value = true;
  };

  const onTransferConfirm = async users => {
    transferPickerShow.value = false;
    if (!taskId.value || isTransferring.value) {
      return;
    }
    const selectedUsers = (users || []).filter(item => item?.id);
    if (!selectedUsers.length) {
      uni.showToast({
        title: $t('repair.repairTaskValidateMaintainer'),
        icon: 'none',
      });
      return;
    }
    const currentList = taskDetail.value?.accountList || [];
    if (!hasRepairAccountListChanged(currentList, selectedUsers)) {
      return;
    }
    isTransferring.value = true;
    uni.showLoading({ title: $t('repair.repairTaskSaving'), mask: true });
    try {
      const res = await API.repair.changeRepairTaskPersons({
        id: taskId.value,
        employeeIds: selectedUsers.map(item => item.id),
      });
      if (res?.status === 'success') {
        uni.setStorageSync(REPAIR_LIST_REFRESH_KEY, true);
        uni.showToast({
          title: $t('repair.repairTransferSuccess'),
          icon: 'success',
        });
        await fetchDetail();
        return;
      }
      throw new Error(
        resolveRepairApiErrorMessage(res, $t('repair.repairTransferFail'))
      );
    } catch (error) {
      console.error('[维修任务待执行] 转交失败:', error);
      uni.showToast({
        title: resolveRepairApiErrorMessage(error, $t('repair.repairTransferFail')),
        icon: 'none',
      });
    } finally {
      uni.hideLoading();
      isTransferring.value = false;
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
    canShowTransfer,
    workflowButtons,
    showWorkflowFooter,
    transferPickerShow,
    transferDefaultUsers,
    initRepairPendingExecutionPage,
    refreshRepairPendingExecutionPage,
    onTabChange,
    onTransfer,
    onTransferConfirm,
    onWorkflowApprove,
    onWorkflowRejectConfirm,
    onWorkflowTransferConfirm,
  };
}
