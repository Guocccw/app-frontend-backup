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
  resolveRepairDispatchNextStep,
} from '../utils/repair-workflow.js';
import {
  canShowRepairAcceptAction,
} from '../utils/repair-accept-auth.js';
import { getCurrentAccountId } from '../utils/repair-task-transfer.js';
import { resolveRepairApiErrorMessage } from '../utils/repair-api-error.js';

/** 去掉 Vue 代理，避免工作流反序列化异常 */
function cloneWorkflowTask(task) {
  try {
    return JSON.parse(JSON.stringify(task || {}));
  } catch (error) {
    return { ...(task || {}) };
  }
}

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
  // 列表跳转透传：详情偶发不带 bugReport 时用于摘要区兜底
  const bugReportFallback = ref({ id: '', label: '' });
  const workFlowDef = ref(null);
  const pageLoading = ref(true);
  const isSubmitting = ref(false);
  const acceptCheckPopupShow = ref(false);
  const pendingAcceptButton = ref(null);
  /** 合格验收：待二次选人/填意见时暂存已组装的任务 */
  const pendingAcceptPayload = ref(null);
  const nextHandlerPopupShow = ref(false);
  const nextHandlerNodes = ref([]);
  const nextHandlerNeedComment = ref(false);
  const nextHandlerCommentOnly = ref(false);
  const nextHandlerTitle = ref('');
  /** 审核配置「维修验收人」异步结果 */
  const hasAuditAcceptAuth = ref(false);

  const formApi = useRepairPendingAcceptForm(taskDetail, orgId, {
    bugReportFallback,
  });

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
   * 底部工作流按钮：对齐归档 eqtrepaircheck.html
   * 直接渲染 workFlowDef.operateInfoList（如 Approve / Return），
   * 不再用独立「验收」替换同意类按钮
   */
  const workflowButtons = computed(() => {
    if (isAcceptedReadonly.value || !needWfFromRoute.value) {
      return [];
    }
    return rawWorkflowButtons.value || [];
  });

  /**
   * 独立「验收」底栏：归档已注释，仅在无工作流按钮时兜底
   */
  const showAcceptFooter = computed(
    () =>
      !isAcceptedReadonly.value &&
      needWfFromRoute.value &&
      canShowAcceptAction.value &&
      !(workflowButtons.value || []).length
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

  const fetchDetail = async ({ silent = false } = {}) => {
    if (!taskId.value) {
      showNoticeModal({ title: t('repair.repairTaskIdMissing'), icon: 'none' });
      setTimeout(() => uni.navigateBack(), 1500);
      return;
    }
    if (!silent) {
      pageLoading.value = true;
    }
    // 避免 keep-alive 残留上一单的工作流按钮，造成“已成功却弹失败”的错觉
    workFlowDef.value = null;
    hasAuditAcceptAuth.value = false;

    let data = null;
    try {
      const res = await API.repair.getRepairTaskDetail(taskId.value);
      data = res?.data ?? res;
      if (!data?.id) {
        throw new Error('empty detail');
      }
      // 详情偶发不带 bugReport：用列表透传 id/code 补齐，摘要区与权限判断都能读到
      const fallback = bugReportFallback.value;
      if (fallback?.id && !data.bugReport?.id && !data.bug?.id) {
        data = {
          ...data,
          bugReport: {
            id: fallback.id,
            ...(fallback.label ? { code: fallback.label } : {}),
          },
        };
      }
      taskDetail.value = data;
    } catch (error) {
      console.error('[维修任务待验收] 详情加载失败:', error);
      if (!silent) {
        showNoticeModal({
          title: t('repair.repairTaskLoadDetailFail'),
          icon: 'none',
        });
        setTimeout(() => uni.navigateBack(), 1500);
      }
      if (!silent) {
        pageLoading.value = false;
      }
      return;
    }

    // 工作流与审核配置失败不应冒充「加载维修任务失败」
    try {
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
    } catch (error) {
      console.error('[维修任务待验收] 工作流加载失败:', error);
      workFlowDef.value = null;
    }
    // 对齐 Imom：不调 /w/auditConfigs（eqtrepaircheck.mounted 中 getAuditConfig 已注释）

    if (!silent) {
      pageLoading.value = false;
    }
  };

  function initRepairPendingAcceptancePage(options) {
    taskId.value = options?.id || '';
    listTabKey.value = options?.tab ? decodeURIComponent(options.tab) : '';
    needWfFromRoute.value = options?.needWf === '1';
    // 列表卡片上的 AppBugReportForRepair 常有 id、无 code，详情缺失时靠此兜底并 hydrate
    const bugId = options?.bugReportId || '';
    let bugCode = '';
    if (options?.bugReportCode) {
      try {
        bugCode = decodeURIComponent(options.bugReportCode);
      } catch (error) {
        bugCode = String(options.bugReportCode);
      }
    }
    bugReportFallback.value = { id: bugId, label: bugCode };
    fetchDetail();
  }

  /** 列表需刷新；合格留在详情刷新隐藏按钮，不合格回列表 */
  const finishAcceptSuccess = async (message, { leavePage = false } = {}) => {
    uni.setStorageSync(REPAIR_LIST_REFRESH_KEY, true);
    showNoticeModal({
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
        resolveRepairApiErrorMessage(res, t('repair.repairPendingAcceptFail'))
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

  /** 打开验收结论弹窗（仅兜底独立「验收」入口保留，工作流 Approve 不走此弹窗） */
  const openAcceptCheckPopup = button => {
    pendingAcceptButton.value = button;
    formApi.resetAcceptDraft();
    acceptCheckPopupShow.value = true;
  };

  /**
   * 对齐 Imom eqtRepairDetail.clickSubmit(tongyi)：
   * 页内已填验收说明/附件，校验上传后直接 judgeRequestNextHandler / postWorkFlow
   */
  const submitApproveDirect = async button => {
    if (isSubmitting.value || !button || !workFlowDef.value) {
      return;
    }
    formApi.form.checkConclusion = 'QUALIFIED';
    if (!formApi.validateBeforeSubmit()) {
      return;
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
      const submitPayload = cloneWorkflowTask(formApi.buildSubmitPayload());
      const step = await resolveRepairDispatchNextStep({
        button,
        workFlowDef: workFlowDef.value,
        task: submitPayload,
        orgId: orgId.value,
      });

      if (step.type === 'submit') {
        await submitRepairWorkflow({
          button,
          handlers: step.handlers,
          comment: String(formApi.form.acceptDesc || '').trim() || null,
          task: submitPayload,
        });
        await finishAcceptSuccess(
          button?.operateName || t('repair.repairPendingAcceptSuccess'),
          { leavePage: true }
        );
        return;
      }

      pendingAcceptPayload.value = submitPayload;
      openNextHandlerPopup({
        button,
        nodes: step.nodes || [],
        needComment: step.needComment,
        commentOnly: step.type === 'comment',
      });
    } catch (error) {
      console.error('[维修任务待验收] Approve 提交失败:', error);
      showNoticeModal({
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

  /** 无工作流按钮时的独立「验收」兜底：同样不弹结论框，直接提交流程 */
  const onAcceptClick = async () => {
    if (isSubmitting.value || !workFlowDef.value) {
      return;
    }
    const approveButton = findApproveWorkflowButton(workFlowDef.value);
    if (!approveButton) {
      showNoticeModal({
        title: t('repair.repairAcceptApproveBtnMissing'),
        icon: 'none',
      });
      return;
    }
    await submitApproveDirect(approveButton);
  };

  /** 工作流底栏同意类（Approve）：对齐 Imom，不弹验收结论框 */
  const onWorkflowApprove = async button => {
    if (isSubmitting.value || !button || !workFlowDef.value) {
      return;
    }
    if (getWorkflowActionKind(button.operateVal) !== 'approve') {
      return;
    }
    await submitApproveDirect(button);
  };

  const onCloseAcceptCheckPopup = () => {
    acceptCheckPopupShow.value = false;
    pendingAcceptButton.value = null;
  };

  const openNextHandlerPopup = ({
    button,
    nodes,
    needComment,
    commentOnly = false,
  }) => {
    pendingAcceptButton.value = button;
    nextHandlerNodes.value = nodes || [];
    nextHandlerNeedComment.value = Boolean(needComment);
    nextHandlerCommentOnly.value = Boolean(commentOnly);
    nextHandlerTitle.value =
      button?.operateName || t('repair.repairDispatchSelectMaintainer');
    nextHandlerPopupShow.value = true;
  };

  const closeNextHandlerPopup = () => {
    nextHandlerPopupShow.value = false;
    pendingAcceptButton.value = null;
    pendingAcceptPayload.value = null;
    nextHandlerNodes.value = [];
    nextHandlerNeedComment.value = false;
    nextHandlerCommentOnly.value = false;
  };

  /** 合格/同意：对齐 Imom 仅驱动工作流（详情页不先 create 验收记录） */
  const runQualifiedWorkflow = async ({
    button,
    submitPayload,
    handlers,
    comment,
  }) => {
    await submitRepairWorkflow({
      button,
      handlers,
      comment: comment ?? null,
      task: submitPayload,
    });
    onCloseAcceptCheckPopup();
    closeNextHandlerPopup();
    await finishAcceptSuccess(
      button?.operateName || t('repair.repairPendingAcceptSuccess'),
      { leavePage: true }
    );
  };

  /** 弹框确定：上传附件 → 按结论驱动同意/退回（合格对齐 judgeRequestNextHandler） */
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

    // 不合格必须走退回按钮，才能回退到待执行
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
      const submitPayload = cloneWorkflowTask(formApi.buildSubmitPayload());

      if (isUnqualified) {
        await submitAcceptanceRecord(submitPayload);
        await submitRepairWorkflow({
          button: workflowButton,
          comment: String(checkSuggestion || '').trim(),
          task: submitPayload,
        });
        onCloseAcceptCheckPopup();
        await finishAcceptSuccess(t('repair.repairAcceptUnqualifiedSuccess'), {
          leavePage: true,
        });
        return;
      }

      // 合格：对齐归档 tongyi → judgeRequestNextHandler（getProcessUser / 意见）
      const step = await resolveRepairDispatchNextStep({
        button: workflowButton,
        workFlowDef: workFlowDef.value,
        task: submitPayload,
        orgId: orgId.value,
      });

      if (step.type === 'submit') {
        await runQualifiedWorkflow({
          button: workflowButton,
          submitPayload,
          handlers: step.handlers,
          comment: null,
        });
        return;
      }

      // 需选下一处理人或填意见：关闭验收弹窗，打开选人弹窗
      pendingAcceptPayload.value = submitPayload;
      acceptCheckPopupShow.value = false;
      openNextHandlerPopup({
        button: workflowButton,
        nodes: step.nodes || [],
        needComment: step.needComment,
        commentOnly: step.type === 'comment',
      });
    } catch (error) {
      console.error('[维修任务待验收] 提交失败:', error);
      showNoticeModal({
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

  const onNextHandlerConfirm = async ({ handlers, comment }) => {
    const button = pendingAcceptButton.value;
    const submitPayload = pendingAcceptPayload.value;
    if (!button || !submitPayload || isSubmitting.value) {
      return;
    }
    isSubmitting.value = true;
    uni.showLoading({ title: t('repair.repairTaskSaving'), mask: true });
    try {
      await runQualifiedWorkflow({
        button,
        submitPayload,
        handlers,
        comment,
      });
    } catch (error) {
      console.error('[维修任务待验收] 选人后提交失败:', error);
      showNoticeModal({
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
   * 底部「退回」：对齐 Imom handleWorkFlowEqt(tuihui)
   * 仅填意见后 postWorkFlow，不先 taskChecks/create，variables 用原始任务快照
   */
  const onWorkflowRejectConfirm = async ({ button, comment }) => {
    if (isSubmitting.value || !button) {
      return;
    }
    isSubmitting.value = true;
    uni.showLoading({ title: t('repair.repairTaskSaving'), mask: true });
    try {
      const suggestion = String(comment || '').trim();
      // 与归档一致：退回不改写 checkConclusion 进 variables，避免工作流反序列化/状态异常
      const submitPayload = cloneWorkflowTask(taskDetail.value || {});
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
      showNoticeModal({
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
      showNoticeModal({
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
    nextHandlerPopupShow,
    nextHandlerNodes,
    nextHandlerNeedComment,
    nextHandlerCommentOnly,
    nextHandlerTitle,
    initRepairPendingAcceptancePage,
    onAcceptClick,
    onWorkflowApprove,
    onCloseAcceptCheckPopup,
    onConfirmAcceptCheck,
    onNextHandlerConfirm,
    closeNextHandlerPopup,
    onWorkflowRejectConfirm,
    onWorkflowTransferConfirm,
  };
}
