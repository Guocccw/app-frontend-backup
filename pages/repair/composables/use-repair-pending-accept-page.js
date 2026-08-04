import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user';
import { useRepairPendingAcceptForm } from './use-repair-pending-accept-form.js';
import { REPAIR_LIST_REFRESH_KEY } from '../utils/repair-list-constants.js';
import {
  actRepairWorkflowButton,
  findApproveWorkflowButton,
  findRejectWorkflowButton,
  getWorkflowActionKind,
  getWorkflowButtons,
  loadRepairTaskWorkflowDef,
} from '../utils/repair-workflow.js';
import {
  canShowRepairAcceptAction,
  fetchRepairAcceptAuditAuth,
} from '../utils/repair-accept-auth.js';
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
  /** 审核配置「维修验收人」异步结果 */
  const hasAuditAcceptAuth = ref(false);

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

  /**
   * 是否可展示「验收」：对齐归档 showCheckBtn + 仅 needWf 入口可操作
   * Imom：needWf 仅「待我处理」为 true；非待办入口只读详情、不拉工作流、无底栏按钮
   */
  const canShowAcceptAction = computed(
    () =>
      needWfFromRoute.value &&
      canShowRepairAcceptAction(taskDetail.value, currentAccountId.value, {
        hasAuditAcceptAuth: hasAuditAcceptAuth.value,
      })
  );

  /** 原始工作流按钮 */
  const rawWorkflowButtons = computed(() =>
    getWorkflowButtons(workFlowDef.value)
  );

  /**
   * 底部工作流按钮：已验收全部隐藏；
   * 无验收权限 / 结论已合格时隐藏同意类（避免误触）
   * 有验收权限时同意类由独立「验收」按钮承接，底栏不再重复展示
   */
  const workflowButtons = computed(() => {
    if (isAcceptedReadonly.value || !needWfFromRoute.value) {
      return [];
    }
    const buttons = rawWorkflowButtons.value || [];
    return buttons.filter(btn => {
      if (getWorkflowActionKind(btn?.operateVal) !== 'approve') {
        return true;
      }
      // 同意类统一走「验收」弹窗入口，避免与独立验收按钮重复
      return false;
    });
  });

  /**
   * 独立「验收」底栏
   * 对齐归档：仅 needWf（待我处理入口）才展示操作；我发起等 needWf=0 只读
   */
  const showAcceptFooter = computed(
    () =>
      !isAcceptedReadonly.value &&
      needWfFromRoute.value &&
      canShowAcceptAction.value
  );

  const showWorkflowFooter = computed(
    () =>
      !isAcceptedReadonly.value &&
      needWfFromRoute.value &&
      (workflowButtons.value || []).length > 0
  );

  const showFooter = computed(
    () => showAcceptFooter.value || showWorkflowFooter.value
  );

  const resolveAuditAcceptAuth = async () => {
    hasAuditAcceptAuth.value = false;
    // 非待我处理入口不展示验收，无需拉审核配置
    if (!needWfFromRoute.value) {
      return;
    }
    if (!orgId.value || !currentAccountId.value) {
      return;
    }
    // 同步权限已满足时不必再打审核配置
    if (
      canShowRepairAcceptAction(taskDetail.value, currentAccountId.value, {
        hasAuditAcceptAuth: false,
      })
    ) {
      return;
    }
    if (taskDetail.value?.status !== 'YIZHIXING') {
      return;
    }
    hasAuditAcceptAuth.value = await fetchRepairAcceptAuditAuth(
      orgId.value,
      currentAccountId.value
    );
  };

  const fetchDetail = async ({ silent = false } = {}) => {
    if (!taskId.value) {
      uni.showToast({ title: t('repair.repairTaskIdMissing'), icon: 'none' });
      setTimeout(() => uni.navigateBack(), 1500);
      return;
    }
    if (!silent) {
      pageLoading.value = true;
    }
    try {
      const res = await API.repair.getRepairTaskDetail(taskId.value);
      const data = res?.data ?? res;
      if (!data?.id) {
        throw new Error('empty detail');
      }
      taskDetail.value = data;
      // 对齐归档：仅 urlParam.needWf 为真时拉工作流按钮（待我处理）
      if (orgId.value && needWfFromRoute.value) {
        workFlowDef.value = await loadRepairTaskWorkflowDef({
          task: data,
          orgId: orgId.value,
          listTabKey: listTabKey.value,
          needWfFromRoute: true,
        });
      } else {
        workFlowDef.value = null;
      }
      await resolveAuditAcceptAuth();
    } catch (error) {
      console.error('[维修任务待验收] 加载失败:', error);
      if (!silent) {
        uni.showToast({
          title: t('repair.repairTaskLoadDetailFail'),
          icon: 'none',
        });
        setTimeout(() => uni.navigateBack(), 1500);
      }
    } finally {
      if (!silent) {
        pageLoading.value = false;
      }
    }
  };

  function initRepairPendingAcceptancePage(options) {
    taskId.value = options?.id || '';
    listTabKey.value = options?.tab ? decodeURIComponent(options.tab) : '';
    needWfFromRoute.value = options?.needWf === '1';
    fetchDetail();
  }

  /** 列表需刷新；合格留在详情刷新隐藏按钮，不合格回列表 */
  const finishAcceptSuccess = async (message, { leavePage = false } = {}) => {
    uni.setStorageSync(REPAIR_LIST_REFRESH_KEY, true);
    uni.showToast({
      title: message || t('repair.repairPendingAcceptSuccess'),
      icon: 'success',
    });
    if (leavePage) {
      setTimeout(() => uni.navigateBack(), 800);
      return;
    }
    await fetchDetail({ silent: true });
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
      // POST 若未 reject 而直接返回 failure，需从 errors[].errmsg 取出业务文案
      throw new Error(
        resolveRepairApiErrorMessage(
          res,
          t('repair.repairPendingAcceptFail')
        )
      );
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
      throw new Error(
        resolveRepairApiErrorMessage(res, t('common.submitFail'))
      );
    }
    return res;
  };

  /** 打开验收结论弹窗（默认合格） */
  const openAcceptCheckPopup = button => {
    pendingAcceptButton.value = button;
    formApi.resetAcceptDraft();
    acceptCheckPopupShow.value = true;
  };

  /** 独立「验收」入口 / 工作流同意类：先弹验收结论 */
  const onAcceptClick = async () => {
    if (isSubmitting.value || !workFlowDef.value) {
      return;
    }
    if (!canShowAcceptAction.value) {
      uni.showToast({
        title: t('repair.repairAcceptCheckNotAllowed'),
        icon: 'none',
      });
      return;
    }
    const approveButton = findApproveWorkflowButton(workFlowDef.value);
    if (!approveButton) {
      uni.showToast({
        title: t('repair.repairAcceptApproveBtnMissing'),
        icon: 'none',
      });
      return;
    }
    openAcceptCheckPopup(approveButton);
  };

  /** 兼容工作流底栏同意类点击（当前已过滤，保留兜底） */
  const onWorkflowApprove = async button => {
    if (isSubmitting.value || !button || !workFlowDef.value) {
      return;
    }
    if (getWorkflowActionKind(button.operateVal) !== 'approve') {
      return;
    }
    if (!canShowAcceptAction.value) {
      uni.showToast({
        title: t('repair.repairAcceptCheckNotAllowed'),
        icon: 'none',
      });
      return;
    }
    openAcceptCheckPopup(button);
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

    // 不合格必须走退回按钮，才能回退到待执行；消息通知由后端工作流处理
    let workflowButton = approveButton;
    if (isUnqualified) {
      const rejectBtn = findRejectWorkflowButton(workFlowDef.value);
      if (!rejectBtn) {
        uni.showToast({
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
      // 不合格：状态回待执行，离开本页；合格：留在详情刷新，验收按钮隐藏
      await finishAcceptSuccess(
        isUnqualified
          ? t('repair.repairAcceptUnqualifiedSuccess')
          : approveButton.operateName || t('repair.repairPendingAcceptSuccess'),
        { leavePage: isUnqualified }
      );
    } catch (error) {
      console.error('[维修任务待验收] 提交失败:', error);
      // fetch reject 时 error 为 { status, errors }，需解析 errmsg（如「该维修单已被他人验收！」）
      uni.showToast({
        title: resolveRepairApiErrorMessage(
          error,
          t('repair.repairPendingAcceptFail')
        ),
        icon: 'none',
        duration: 3000,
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
      await finishAcceptSuccess(t('repair.repairAcceptUnqualifiedSuccess'), {
        leavePage: true,
      });
    } catch (error) {
      console.error('[维修任务待验收] 退回失败:', error);
      uni.showToast({
        title: resolveRepairApiErrorMessage(error, t('common.submitFail')),
        icon: 'none',
        duration: 3000,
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
      await finishAcceptSuccess(
        button.operateName || t('repair.repairTransferSuccess'),
        { leavePage: true }
      );
    } catch (error) {
      console.error('[维修任务待验收] 转交失败:', error);
      uni.showToast({
        title: resolveRepairApiErrorMessage(
          error,
          t('repair.repairTransferFail')
        ),
        icon: 'none',
        duration: 3000,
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
    needWfFromRoute,
    showFooter,
    showAcceptFooter,
    showWorkflowFooter,
    workflowButtons,
    acceptCheckPopupShow,
    initRepairPendingAcceptancePage,
    onAcceptClick,
    onWorkflowApprove,
    onCloseAcceptCheckPopup,
    onConfirmAcceptCheck,
    onWorkflowRejectConfirm,
    onWorkflowTransferConfirm,
  };
}
