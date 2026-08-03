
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
  const { t } = useI18n();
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
  const activeTabKey = ref('task');

  /** 派工：选维修人弹窗（选中人作为下一节点处理人） */
  const dispatchPickerShow = ref(false);
  const pendingDispatchButton = ref(null);

  const openFlowTab = () => {
    activeTabKey.value = 'flow';
  };

  const formApi = useRepairInfoForm(taskDetail, taskId, orgId, {
    openFlowTab,
  });

  const workflowButtons = computed(() => getWorkflowButtons(workFlowDef.value));

  const pageTitle = computed(() => {
    const status = taskDetail.value?.status;
    if (status === 'XINJIAN') {
      return t('repair.repairInfoTitleDispatch');
    }
    if (status === 'DAIZHIXING') {
      return t('repair.repairInfoTitlePendingExec');
    }
    if (status === 'YIZHIXING') {
      return t('repair.repairInfoTitlePendingAccept');
    }
    if (status === 'YIYANSHOU') {
      return t('repair.repairInfoTitleAccepted');
    }
    return t('repair.repairTaskAddTitle');
  });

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
      showNoticeModal({
        title: t('repair.repairTaskLoadDetailFail'),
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
    activeTabKey.value = 'task';
    fetchDetail();
  }

  function refreshRepairInfoPage() {
    formApi.refreshFormSelections();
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

  const persistTask = async () => {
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

  /** 派工确认：更新维修人 → update → 工作流（handlers=下一节点处理人） */
  const runDispatchSubmit = async (button, users) => {
    if (isSubmitting.value || !button || !workFlowDef.value) {
      return;
    }
    formApi.applyMaintainerList(users);
    isSubmitting.value = true;
    uni.showLoading({ title: t('repair.repairTaskSaving'), mask: true });
    try {
      await persistTask();
      const userIds = (users || []).map(u => u.id).filter(Boolean);
      await submitRepairWorkflow({
        button,
        handlers: userIds.length ? [{ userIds }] : undefined,
      });
      finishWorkflowSuccess(
        button.operateName || t('repair.repairDispatchSuccess')
      );
    } catch (error) {
      console.error('[维修任务详情] 派工失败:', error);
      showNoticeModal({
        title:
          error?.message || error?.msg || t('repair.repairTaskSavePending'),
        icon: 'none',
      });
    } finally {
      uni.hideLoading();
      isSubmitting.value = false;
    }
  };

  const onWorkflowApprove = async button => {
    if (isSubmitting.value || !button || !workFlowDef.value) {
      return;
    }
    if (getWorkflowActionKind(button.operateVal) !== 'approve') {
      return;
    }

    // 派工：先校验基础项，再弹出选择维修人（作为下一节点处理人）
    if (isDispatchWorkflowButton(button)) {
      if (!formApi.validateForm({ requireMaintainer: false })) {
        return;
      }
      pendingDispatchButton.value = button;
      dispatchPickerShow.value = true;
      return;
    }

    if (!formApi.validateForm()) {
      return;
    }
    isSubmitting.value = true;
    uni.showLoading({ title: t('repair.repairTaskSaving'), mask: true });
    try {
      if (taskDetail.value?.status !== 'XINJIAN') {
        await persistTask();
      }
      await submitRepairWorkflow({ button });
      finishWorkflowSuccess(
        button.operateName || t('common.saveSuccess')
      );
    } catch (error) {
      console.error('[维修任务详情] 工作流提交失败:', error);
      showNoticeModal({
        title:
          error?.message || error?.msg || t('repair.repairTaskSavePending'),
        icon: 'none',
      });
    } finally {
      uni.hideLoading();
      isSubmitting.value = false;
    }
  };

  const onDispatchPickerClose = () => {
    dispatchPickerShow.value = false;
    pendingDispatchButton.value = null;
  };

  const onDispatchMaintainerConfirm = async users => {
    const list = (users || []).filter(u => u && u.id);
    if (!list.length) {
      showNoticeModal({
        title: t('repair.repairTaskValidateMaintainer'),
        icon: 'none',
      });
      return;
    }
    const button = pendingDispatchButton.value;
    dispatchPickerShow.value = false;
    pendingDispatchButton.value = null;
    if (!button) {
      return;
    }
    await runDispatchSubmit(button, list);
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
      showNoticeModal({
        title: error?.message || t('common.submitFail'),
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
      showNoticeModal({
        title: error?.message || t('repair.repairTransferFail'),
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
    uni.showLoading({ title: t('repair.repairTaskSaving'), mask: true });
    try {
      await persistTask();
      finishWorkflowSuccess(t('common.saveSuccess'));
    } catch (error) {
      console.error('[维修任务详情] 保存失败:', error);
      showNoticeModal({
        title:
          error?.message || error?.msg || t('repair.repairTaskSavePending'),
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
  };
}
