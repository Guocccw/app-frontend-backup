import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user';
import { useRepairInfoForm } from './use-repair-info-form.js';
import { REPAIR_LIST_REFRESH_KEY } from '../utils/repair-info-constants.js';
import {
  actRepairWorkflowButton,
  getWorkflowActionKind,
  getWorkflowButtons,
  isDispatchWorkflowButton,
  loadRepairTaskWorkflowDef,
  shouldShowRepairWorkflowFooter,
  shouldUseLegacySaveMode,
} from '../utils/repair-workflow.js';

/** 维修任务详情页：详情加载、工作流、保存 */
export function useRepairInfoPage() {
  const { t: $t } = useI18n();
  const userStore = userInfoStore();

  const orgId = computed(
    () =>
      userStore.userInfo?.currentOrgId || userStore.userInfo?.orgUnit?.id || ''
  );

  const taskId = ref('');
  const listTabKey = ref('');
  const needWfFromRoute = ref(false);
  /** 归档 urlParam.nobtn：只读查看，不展示底部保存/工作流按钮 */
  const noBtnFromRoute = ref(false);
  const workFlowDef = ref(null);
  const taskDetail = ref(null);
  const pageLoading = ref(true);
  const isSubmitting = ref(false);

  const formApi = useRepairInfoForm(taskDetail, taskId, orgId);

  const workflowButtons = computed(() => getWorkflowButtons(workFlowDef.value));

  const showLegacySave = computed(() => {
    if (noBtnFromRoute.value) return false;
    return shouldUseLegacySaveMode({
      task: taskDetail.value,
      workFlowDef: workFlowDef.value,
    });
  });

  const showWorkflowFooter = computed(() => {
    if (noBtnFromRoute.value) return false;
    return shouldShowRepairWorkflowFooter(workFlowDef.value);
  });

  const showFooter = computed(
    () => showWorkflowFooter.value || showLegacySave.value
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
      if (orgId.value && !noBtnFromRoute.value) {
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
      console.error('[维修任务详情] 加载失败:', error);
      uni.showToast({
        title: $t('repair.repairTaskLoadDetailFail'),
        icon: 'none',
      });
      setTimeout(() => uni.navigateBack(), 1500);
    } finally {
      pageLoading.value = false;
    }
  };

  function initRepairInfoPage(options) {
    taskId.value = options?.id || '';
    listTabKey.value = options?.tab ? decodeURIComponent(options.tab) : '';
    needWfFromRoute.value = options?.needWf === '1';
    noBtnFromRoute.value = options?.nobtn === '1';
    fetchDetail();
  }

  function refreshRepairInfoPage() {
    formApi.refreshFormSelections();
  }

  const finishWorkflowSuccess = message => {
    uni.setStorageSync(REPAIR_LIST_REFRESH_KEY, true);
    uni.showToast({
      title: message || $t('repair.repairTaskSaveSuccess'),
      icon: 'success',
    });
    setTimeout(() => uni.navigateBack(), 800);
  };

  const persistTask = async () => {
    // debugger;
    const payload = formApi.buildSavePayload();
    const res = await API.repair.updateRepairTask(taskId.value, payload);
    if (res?.status !== 'success') {
      throw new Error(res?.message || 'save failed');
    }
    taskDetail.value = { ...taskDetail.value, ...payload };
    return payload;
  };

  const submitRepairWorkflow = async ({ button, comment, handlers }) => {
    const res = await actRepairWorkflowButton({
      button,
      workFlowDef: workFlowDef.value,
      task: formApi.buildSavePayload(),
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
    if (!formApi.validateForm()) {
      return;
    }
    isSubmitting.value = true;
    uni.showLoading({ title: $t('repair.repairTaskSaving'), mask: true });
    try {
      if (
        isDispatchWorkflowButton(button) ||
        taskDetail.value?.status !== 'XINJIAN'
      ) {
        await persistTask();
      }
      await submitRepairWorkflow({ button });
      finishWorkflowSuccess(
        button.operateName || $t('repair.repairTaskSaveSuccess')
      );
    } catch (error) {
      console.error('[维修任务详情] 工作流提交失败:', error);
      uni.showToast({
        title:
          error?.message || error?.msg || $t('repair.repairTaskSavePending'),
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
      });
      finishWorkflowSuccess(
        button.operateName || $t('repair.repairTransferSuccess')
      );
    } catch (error) {
      uni.showToast({
        title: error?.message || $t('repair.repairTransferFail'),
        icon: 'none',
      });
    } finally {
      uni.hideLoading();
      isSubmitting.value = false;
    }
  };

  const onSave = async () => {
    if (isSubmitting.value || !taskId.value) {
      return;
    }
    if (!formApi.validateForm()) {
      return;
    }
    isSubmitting.value = true;
    uni.showLoading({ title: $t('repair.repairTaskSaving'), mask: true });
    try {
      await persistTask();
      finishWorkflowSuccess($t('repair.repairTaskSaveSuccess'));
    } catch (error) {
      console.error('[维修任务详情] 保存失败:', error);
      uni.showToast({
        title:
          error?.message || error?.msg || $t('repair.repairTaskSavePending'),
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
    showFooter,
    showWorkflowFooter,
    showLegacySave,
    workflowButtons,
    initRepairInfoPage,
    refreshRepairInfoPage,
    onWorkflowApprove,
    onWorkflowRejectConfirm,
    onWorkflowTransferConfirm,
    onSave,
  };
}
