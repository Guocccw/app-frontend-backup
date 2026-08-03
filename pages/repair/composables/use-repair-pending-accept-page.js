
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user';
import { useRepairPendingAcceptForm } from './use-repair-pending-accept-form.js';
import { REPAIR_LIST_REFRESH_KEY } from '../utils/repair-list-constants.js';
import {
  actRepairWorkflowButton,
  findRejectWorkflowButton,
  getWorkflowActionKind,
  getWorkflowButtons,
  loadRepairTaskWorkflowDef,
} from '../utils/repair-workflow.js';
import { canShowRepairAcceptAction } from '../utils/repair-accept-auth.js';
import { getCurrentAccountId } from '../utils/repair-task-transfer.js';
import { resolveRepairApiErrorMessage } from '../utils/repair-api-error.js';

/** 待验收页：详情加载、工作流与验收提交 */
export function useRepairPendingAcceptPage() {
  const { t } = useI18n();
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
  const acceptCheckPopupShow = ref(false);
  const pendingAcceptButton = ref(null);

  const formApi = useRepairPendingAcceptForm(taskDetail, orgId);

  /** 已验收：只读详情，隐藏验收操作 */
  const isAcceptedReadonly = computed(
    () => taskDetail.value?.status === 'YIYANSHOU'
  );

  const pageTitle = computed(() => {
    if (isAcceptedReadonly.value) {
      return t('repair.repairInfoTitleAccepted');
    }
    return t('repair.repairPendingAcceptTitle');
  });

  const currentAccountId = computed(() =>
    getCurrentAccountId(userStore.userInfo || {})
  );

  /** 是否可展示「验收完成」（含验收权限校验，对齐归档 showCheckBtn） */
  const canShowAcceptAction = computed(() =>
    canShowRepairAcceptAction(taskDetail.value, currentAccountId.value)
  );

  /** 原始工作流按钮 */
  const rawWorkflowButtons = computed(() =>
    getWorkflowButtons(workFlowDef.value)
  );

  /**
   * 底部按钮：已验收全部隐藏；
   * 无验收权限 / 结论已合格时隐藏同意类（验收完成）
   */
  const workflowButtons = computed(() => {
    if (isAcceptedReadonly.value) {
      return [];
    }
    const buttons = rawWorkflowButtons.value || [];
    if (canShowAcceptAction.value) {
      return buttons;
    }
    return buttons.filter(
      btn => getWorkflowActionKind(btn?.operateVal) !== 'approve'
    );
  });

  const showWorkflowFooter = computed(
    () =>
      !isAcceptedReadonly.value && (workflowButtons.value || []).length > 0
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
      showNoticeModal({
        title: t('repair.repairTaskLoadDetailFail'),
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
    showNoticeModal({
      title: message || t('repair.repairPendingAcceptSuccess'),
      icon: 'success',
    });
    setTimeout(() => uni.navigateBack(), 800);
  };

  /** 提交验收记录（与旧版 submitCheck 一致），再驱动工作流 */
  const submitAcceptanceRecord = async payload => {
    const userInfo = userStore.userInfo || {};
    const accountId = getCurrentAccountId(userInfo);
    const checkData = {
      orgId: orgId.value || payload.orgId,
      orgUuid: userInfo.orgUuid || userInfo.orgUnit?.uuid || '',
      checkAccount: { id: accountId },
      checkSuggestion: payload.checkSuggestion || '',
      checkConclusion: payload.checkConclusion || 'QUALIFIED',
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

  /** 点击验收完成：先弹出验收结论弹框（对齐归档/用例） */
  const onWorkflowApprove = async button => {
    if (isSubmitting.value || !button || !workFlowDef.value) {
      return;
    }
    if (getWorkflowActionKind(button.operateVal) !== 'approve') {
      return;
    }
    if (!canShowAcceptAction.value) {
      showNoticeModal({
        title: t('repair.repairAcceptCheckNotAllowed'),
        icon: 'none',
      });
      return;
    }
    pendingAcceptButton.value = button;
    formApi.resetAcceptDraft();
    acceptCheckPopupShow.value = true;
  };

  const onCloseAcceptCheckPopup = () => {
    acceptCheckPopupShow.value = false;
    pendingAcceptButton.value = null;
  };

  /** 弹框确定：上传附件 → create taskCheck → 按结论驱动同意/退回 */
  const onConfirmAcceptCheck = async ({ checkConclusion, checkSuggestion }) => {
    const approveButton = pendingAcceptButton.value;
    if (!approveButton || isSubmitting.value) {
      return;
    }
    const conclusion = checkConclusion || 'QUALIFIED';
    const isUnqualified = conclusion === 'UNQUALIFIED';
    formApi.form.acceptDesc = checkSuggestion;
    formApi.form.checkConclusion = conclusion;
    if (!formApi.validateBeforeSubmit()) {
      return;
    }

    // 不合格必须走退回按钮，才能回退到待执行（节点2）
    let workflowButton = approveButton;
    if (isUnqualified) {
      const rejectBtn = findRejectWorkflowButton(workFlowDef.value);
      if (!rejectBtn) {
        showNoticeModal({
          title: t('repair.repairAcceptRejectBtnMissing'),
          icon: 'none',
        });
        return;
      }
      workflowButton = rejectBtn;
    }

    isSubmitting.value = true;
    uni.showLoading({ title: t('repair.repairTaskSaving'), mask: true });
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
            t('repair.repairPendingExecAttachmentUploadFail')
          )
        );
      }
      const submitPayload = formApi.buildSubmitPayload();
      await submitAcceptanceRecord(submitPayload);
      await submitRepairWorkflow({
        button: workflowButton,
        // 退回意见与验收说明一致，便于流程记录追溯
        comment: isUnqualified
          ? String(checkSuggestion || '').trim()
          : undefined,
        task: submitPayload,
      });
      onCloseAcceptCheckPopup();
      finishWorkflowSuccess(
        isUnqualified
          ? t('repair.repairAcceptUnqualifiedSuccess')
          : approveButton.operateName || t('repair.repairPendingAcceptSuccess')
      );
    } catch (error) {
      console.error('[维修任务待验收] 提交失败:', error);
      showNoticeModal({
        title:
          error?.message || error?.msg || t('repair.repairPendingAcceptFail'),
        icon: 'none',
      });
    } finally {
      uni.hideLoading();
      isSubmitting.value = false;
    }
  };

  /**
   * 底部「退回」：补写不合格验收记录后提交流程退回
   * 对齐用例「拒绝/不合格 → 回退待执行」
   */
  const onWorkflowRejectConfirm = async ({ button, comment }) => {
    if (isSubmitting.value || !button) {
      return;
    }
    isSubmitting.value = true;
    uni.showLoading({ title: t('repair.repairTaskSaving'), mask: true });
    try {
      const suggestion = String(comment || '').trim();
      const submitPayload = {
        ...(taskDetail.value || {}),
        checkSuggestion: suggestion,
        checkConclusion: 'UNQUALIFIED',
        acceptanceAttachmentPackage: {
          id: null,
          orgId: orgId.value || taskDetail.value?.orgId || null,
          attachments: [],
        },
      };
      // 有验收权限时写入不合格记录，便于详情与列表展示结论
      if (canShowAcceptAction.value) {
        await submitAcceptanceRecord(submitPayload);
      }
      await submitRepairWorkflow({
        button,
        comment: suggestion,
        task: submitPayload,
      });
      finishWorkflowSuccess(
        t('repair.repairAcceptUnqualifiedSuccess')
      );
    } catch (error) {
      console.error('[维修任务待验收] 退回失败:', error);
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
        task: taskDetail.value,
      });
      finishWorkflowSuccess(
        button.operateName || t('repair.repairTransferSuccess')
      );
    } catch (error) {
      console.error('[维修任务待验收] 转交失败:', error);
      showNoticeModal({
        title: error?.message || t('repair.repairTransferFail'),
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
    isAcceptedReadonly,
    canShowAcceptAction,
    showWorkflowFooter,
    workflowButtons,
    acceptCheckPopupShow,
    initRepairPendingAcceptancePage,
    onWorkflowApprove,
    onCloseAcceptCheckPopup,
    onConfirmAcceptCheck,
    onWorkflowRejectConfirm,
    onWorkflowTransferConfirm,
  };
}
