import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user';
import { HIDDEN_DANGER_LIST_REFRESH_KEY } from '../utils/add-hidden-danger-constants.js';
import {
  actWorkflowButton,
  applyAuditFormToReport,
  buildGoBackParams,
  canCreatorWithdrawBugReport,
  canNonCreatorGoBackBugReport,
  fetchBugReportWorkflow,
  getWorkflowButtons,
  isBugReportCreator,
  isPrimaryWorkflowButton,
  isRejectWorkflowButton,
  isWithdrawWorkflowButton,
  shouldOfferImmediateDispatchAfterAudit,
  toastBugReportRequestError,
  validateAuditPayload,
  resolveWorkflowButtonLabel,
} from '../utils/bug-report-workflow.js';
import {
  PROCESSING_APPROVE_OPERATE_VALS,
  PROCESSING_REJECT_OPERATE_VALS,
  PROCESSING_TRANSFER_OPERATE_VAL,
} from '../utils/hidden-danger-processing-constants.js';
import { createHiddenDangerProcessingTabs } from '../utils/hidden-danger-processing-constants.js';
import { buildWithdrawParams } from '../utils/hidden-danger-review-form.js';
import { useHiddenDangerReviewForm } from './use-hidden-danger-review-form.js';

/** 隐患审核页：详情加载、撤回/退回、工作流与审核表单组合 */
export function useHiddenDangerReviewPage() {
  const { t } = useI18n();
  const userStore = userInfoStore();
  const userInfo = computed(() => userStore.userInfo || {});

  const orgId = computed(
    () => userInfo.value?.currentOrgId || userInfo.value?.orgUnit?.id || ''
  );

  const pageTabs = createHiddenDangerProcessingTabs();
  const activeTabKey = ref('detail');
  const recordId = ref('');
  const needWorkflow = ref(false);
  const rawReportData = ref(null);
  const workFlowDef = ref(null);
  const pendingAction = ref(null);
  const isGoBackAction = ref(false);
  const rejectPopupShow = ref(false);
  const rejectComment = ref('');
  const transferPickerShow = ref(false);
  const transferDefaultUser = ref([]);
  const isSubmitting = ref(false);

  const showWithdrawBtn = computed(() =>
    canCreatorWithdrawBugReport(rawReportData.value, userInfo.value)
  );

  /** 仅当前有办理工作流按钮时展示退回（避免非审核人误显退回） */
  const showGoBackBtn = computed(
    () =>
      canNonCreatorGoBackBugReport(rawReportData.value, userInfo.value) &&
      getWorkflowButtons(workFlowDef.value).length > 0
  );

  const workflowButtons = computed(() => {
    if (!needWorkflow.value) {
      return [];
    }
    let buttons = getWorkflowButtons(workFlowDef.value);
    if (showWithdrawBtn.value) {
      buttons = buttons.filter(btn => !isWithdrawWorkflowButton(btn));
    }
    if (showGoBackBtn.value) {
      buttons = buttons.filter(btn => !isRejectWorkflowButton(btn));
    }
    return buttons;
  });

  const isAuditEditable = computed(() => workflowButtons.value.length > 0);

  const formApi = useHiddenDangerReviewForm(isAuditEditable);

  const showFooter = computed(
    () =>
      showWithdrawBtn.value ||
      showGoBackBtn.value ||
      workflowButtons.value.length > 0
  );

  const rejectPopupTitle = computed(() => {
    if (isGoBackAction.value) {
      return t('ehs.infoGoBack');
    }
    return (
      resolveWorkflowButtonLabel(pendingAction.value, t) || t('ehs.infoGoBack')
    );
  });

  const rejectPopupPlaceholder = computed(() =>
    isGoBackAction.value
      ? t('ehs.goBackReasonPh')
      : t('ehs.processingOpinionPlaceholder')
  );

  const markListNeedRefresh = () => {
    uni.setStorageSync(HIDDEN_DANGER_LIST_REFRESH_KEY, true);
  };

  const finishWorkflowSuccess = message => {
    showNoticeModal({
      title: message || t('common.submitSuccess'),
      icon: 'success',
    });
    markListNeedRefresh();
    setTimeout(() => {
      uni.navigateBack();
    }, 400);
  };

  /** 立即处理生成的维修/保养任务：跳转派工页（对齐旧版 jumpTask） */
  const navigateToGeneratedTask = task => {
    const taskId = task?.id;
    if (!taskId) {
      finishWorkflowSuccess(t('common.submitSuccess'));
      return;
    }
    const taskType = String(task.taskType || '').toUpperCase();
    markListNeedRefresh();
    let url = '';
    if (taskType === 'WEIXIU') {
      url = `/pages/repair/repair-info?id=${taskId}&needWf=1`;
    } else if (taskType === 'BAOYANG') {
      url = `/pages/maintenance/maintenance-detail?id=${taskId}`;
    } else {
      finishWorkflowSuccess(t('common.submitSuccess'));
      return;
    }
    uni.redirectTo({
      url,
      fail: () => {
        uni.navigateTo({
          url,
          fail: () => {
            uni.navigateBack();
          },
        });
      },
    });
  };

  const offerImmediateDispatch = async () => {
    uni.showModal({
      title: t('common.tip'),
      content: t('ehs.reviewConfirmDispatchNow'),
      confirmText: t('common.confirm'),
      cancelText: t('ehs.reviewDispatchBack'),
      success: async modalRes => {
        if (!modalRes.confirm) {
          markListNeedRefresh();
          uni.navigateBack();
          return;
        }
        uni.showLoading({ title: t('common.loadingMore'), mask: true });
        try {
          const detailRes = await API.hiddenDanger.getReportsInfo(
            recordId.value
          );
          const task = detailRes?.data?.task;
          if (detailRes?.status === 'success' && task?.id) {
            navigateToGeneratedTask(task);
            return;
          }
          finishWorkflowSuccess(t('common.submitSuccess'));
        } catch (err) {
          console.error(
            '[hidden-danger-review] load task after audit failed',
            err
          );
          finishWorkflowSuccess(t('common.submitSuccess'));
        } finally {
          uni.hideLoading();
        }
      },
    });
  };

  const buildReportPayload = () =>
    applyAuditFormToReport(
      rawReportData.value,
      formApi.auditForm,
      formApi.leadingAccount.value,
      formApi.faultList.value,
      formApi.inspectPlan.value
    );

  const persistReportBeforeWorkflow = async () => {
    const payload = buildReportPayload();
    const res = await API.hiddenDanger.updateReport(payload);
    if (res?.status !== 'success' || !res?.data) {
      throw new Error(res?.message || t('ehs.reviewSaveFailed'));
    }
    rawReportData.value = res.data;
    return res.data;
  };

  const submitWorkflow = async ({ button, comment, handlers }) => {
    const res = await actWorkflowButton({
      button,
      workFlowDef: workFlowDef.value,
      report: rawReportData.value,
      comment,
      handlers,
    });
    if (res?.status !== 'success') {
      throw new Error(res?.message || t('ehs.addWorkflowSubmitFailed'));
    }
    return res;
  };

  const onWorkflowAction = async button => {
    if (isSubmitting.value || !button) {
      return;
    }
    const operateVal = String(button.operateVal || '');

    if (PROCESSING_APPROVE_OPERATE_VALS.includes(operateVal)) {
      const valid = validateAuditPayload(
        formApi.auditForm,
        formApi.leadingAccount.value
      );
      if (!valid.ok) {
        showNoticeModal({ title: valid.message, icon: 'none' });
        return;
      }
      isSubmitting.value = true;
      uni.showLoading({
        title: t('ehs.addSubmitting'),
        mask: true,
      });
      try {
        await persistReportBeforeWorkflow();
        await submitWorkflow({ button });
        // 立即处理且当前用户为维修负责人：询问是否进入派工
        if (
          shouldOfferImmediateDispatchAfterAudit({
            operateVal,
            report: rawReportData.value,
            userInfo: userInfo.value,
          })
        ) {
          await offerImmediateDispatch();
          return;
        }
        finishWorkflowSuccess(t('common.submitSuccess'));
      } catch (err) {
        // 优先接口 errmsg；无文案时提示状态已变更（并发审核常见）；再无才提交失败
        toastBugReportRequestError(
          err,
          t('common.statusChanged') || t('common.submitFail')
        );
      } finally {
        uni.hideLoading();
        isSubmitting.value = false;
      }
      return;
    }

    if (PROCESSING_REJECT_OPERATE_VALS.includes(operateVal)) {
      pendingAction.value = button;
      rejectComment.value = '';
      rejectPopupShow.value = true;
      return;
    }

    if (operateVal === PROCESSING_TRANSFER_OPERATE_VAL) {
      pendingAction.value = button;
      transferDefaultUser.value = [];
      transferPickerShow.value = true;
    }
  };

  const onCloseRejectPopup = () => {
    rejectPopupShow.value = false;
    pendingAction.value = null;
    isGoBackAction.value = false;
  };

  const onGoBack = () => {
    if (!rawReportData.value?.id) {
      showNoticeModal({
        title: t('ehs.infoMissingRecord'),
        icon: 'none',
      });
      return;
    }
    isGoBackAction.value = true;
    pendingAction.value = null;
    rejectComment.value = '';
    rejectPopupShow.value = true;
  };

  const submitGoBack = async () => {
    const comment = rejectComment.value.trim();
    if (!comment) {
      showNoticeModal({
        title: t('ehs.infoGoBackReasonRequired'),
        icon: 'none',
      });
      return;
    }
    isSubmitting.value = true;
    uni.showLoading({ title: t('ehs.addSubmitting'), mask: true });
    try {
      const params = buildGoBackParams(rawReportData.value, comment);
      const res = await API.hiddenDanger.goBackReport(params);
      if (res?.status !== 'success') {
        throw new Error(res?.message || t('ehs.infoGoBackFailed'));
      }
      rejectPopupShow.value = false;
      isGoBackAction.value = false;
      finishWorkflowSuccess(t('ehs.goBackSuccess'));
    } catch (err) {
      showNoticeModal({
        title: err?.message || t('ehs.infoGoBackFailed'),
        icon: 'none',
      });
    } finally {
      uni.hideLoading();
      isSubmitting.value = false;
    }
  };

  const onConfirmReject = async () => {
    if (isSubmitting.value) {
      return;
    }
    if (isGoBackAction.value) {
      await submitGoBack();
      return;
    }
    if (!pendingAction.value) {
      return;
    }
    isSubmitting.value = true;
    uni.showLoading({ title: t('ehs.addSubmitting'), mask: true });
    try {
      await submitWorkflow({
        button: pendingAction.value,
        comment: rejectComment.value,
      });
      rejectPopupShow.value = false;
      finishWorkflowSuccess(
        resolveWorkflowButtonLabel(pendingAction.value, t)
      );
    } catch (err) {
      showNoticeModal({
        title: err?.message || t('ehs.infoGoBackFailed'),
        icon: 'none',
      });
    } finally {
      uni.hideLoading();
      isSubmitting.value = false;
      pendingAction.value = null;
    }
  };

  const onTransferConfirm = async selected => {
    transferPickerShow.value = false;
    // org-account-picker 确认回调为人员数组，对齐维修转交取值
    const user = Array.isArray(selected) ? selected[0] : selected;
    if (!pendingAction.value || !user?.id) {
      pendingAction.value = null;
      return;
    }
    if (isSubmitting.value) {
      return;
    }
    isSubmitting.value = true;
    uni.showLoading({ title: t('ehs.addSubmitting'), mask: true });
    try {
      await submitWorkflow({
        button: pendingAction.value,
        handlers: [{ userIds: [user.id] }],
      });
      finishWorkflowSuccess(
        resolveWorkflowButtonLabel(pendingAction.value, t) ||
          t('ehs.infoTransferSuccess')
      );
    } catch (err) {
      showNoticeModal({
        title: err?.message || t('ehs.infoTransferFailed'),
        icon: 'none',
      });
    } finally {
      uni.hideLoading();
      isSubmitting.value = false;
      pendingAction.value = null;
    }
  };

  const onWithdraw = () => {
    if (!rawReportData.value?.id) {
      showNoticeModal({
        title: t('ehs.infoMissingRecord'),
        icon: 'none',
      });
      return;
    }
    uni.showModal({
      title: t('common.tip'),
      content: t('ehs.infoConfirmRevoke'),
      success: async res => {
        if (!res.confirm) {
          return;
        }
        uni.showLoading({
          title: t('ehs.infoRevoking'),
          mask: true,
        });
        try {
          const params = buildWithdrawParams(rawReportData.value);
          const withdrawRes = await API.hiddenDanger.goWithdraw(params);
          if (withdrawRes?.status !== 'success') {
            showNoticeModal({
              title: withdrawRes?.message || t('ehs.infoRevokeFailed'),
              icon: 'none',
            });
            return;
          }
          showNoticeModal({
            title: t('ehs.infoRevokeSuccess'),
            icon: 'success',
          });
          markListNeedRefresh();
          setTimeout(() => {
            uni.navigateBack();
          }, 1500);
        } catch (err) {
          console.error('[hidden-danger-review] withdraw failed', err);
          showNoticeModal({
            title: t('ehs.infoRevokeFailed'),
            icon: 'none',
          });
        } finally {
          uni.hideLoading();
        }
      },
    });
  };

  const loadReportsInfo = async () => {
    if (!recordId.value) {
      showNoticeModal({
        title: t('ehs.infoMissingRecordId'),
        icon: 'none',
      });
      return;
    }
    uni.showLoading({ title: t('common.loadingMore'), mask: true });
    try {
      const res = await API.hiddenDanger.getReportsInfo(recordId.value);
      if (res?.status !== 'success' || !res?.data) {
        showNoticeModal({
          title: res?.message || t('ehs.addLoadDetailFailed'),
          icon: 'none',
        });
        return;
      }
      rawReportData.value = res.data;
      formApi.applyPageData(res.data);

      if (needWorkflow.value) {
        workFlowDef.value = await fetchBugReportWorkflow({
          report: res.data,
          orgId: orgId.value,
        });
        const wfButtons = getWorkflowButtons(workFlowDef.value);
        if (!wfButtons.length) {
          needWorkflow.value = false;
          // 非办理人（且非可撤回的创建人）尝试进入审核办理：提示无权操作
          if (!isBugReportCreator(res.data, userInfo.value)) {
            showNoticeModal({
              title: t('ehs.noPermissionOperate'),
              icon: 'none',
            });
          }
        }
      }
    } catch (err) {
      console.error('[hidden-danger-review] load detail failed', err);
      showNoticeModal({ title: t('common.loadFailed'), icon: 'none' });
    } finally {
      uni.hideLoading();
    }
  };

  const onTabChange = key => {
    activeTabKey.value = key;
  };

  const initHiddenDangerReviewPage = options => {
    if (options?.id) {
      recordId.value = options.id;
    }
    needWorkflow.value = options?.needWf === '1';
    loadReportsInfo();
  };

  return {
    formApi,
    orgId,
    pageTabs,
    activeTabKey,
    recordId,
    showFooter,
    showWithdrawBtn,
    showGoBackBtn,
    workflowButtons,
    rejectPopupShow,
    rejectComment,
    rejectPopupTitle,
    rejectPopupPlaceholder,
    transferPickerShow,
    transferDefaultUser,
    isPrimaryWorkflowButton,
    onTabChange,
    onWithdraw,
    onGoBack,
    onWorkflowAction,
    onCloseRejectPopup,
    onConfirmReject,
    onTransferConfirm,
    initHiddenDangerReviewPage,
  };
}
