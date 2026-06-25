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
  isPrimaryWorkflowButton,
  isRejectWorkflowButton,
  isWithdrawWorkflowButton,
  validateAuditPayload,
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
  const { t: $t } = useI18n();
  const userStore = userInfoStore();
  const userInfo = computed(() => userStore.userInfo || {});

  const orgId = computed(
    () =>
      userInfo.value?.currentOrgId || userInfo.value?.orgUnit?.id || ''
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

  const showGoBackBtn = computed(() =>
    canNonCreatorGoBackBugReport(rawReportData.value, userInfo.value)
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
      return $t('ehs.hiddenDanger.info.goBack');
    }
    return (
      pendingAction.value?.operateName || $t('ehs.hiddenDanger.info.goBack')
    );
  });

  const rejectPopupPlaceholder = computed(() =>
    isGoBackAction.value
      ? $t('ehs.hiddenDanger.goBackReasonPh')
      : $t('ehs.hiddenDanger.processing.opinionPlaceholder')
  );

  const markListNeedRefresh = () => {
    uni.setStorageSync(HIDDEN_DANGER_LIST_REFRESH_KEY, true);
  };

  const finishWorkflowSuccess = message => {
    uni.showToast({
      title: message || $t('ehs.hiddenDanger.add.submitSuccess'),
      icon: 'success',
    });
    markListNeedRefresh();
    setTimeout(() => {
      uni.navigateBack();
    }, 400);
  };

  const buildReportPayload = () =>
    applyAuditFormToReport(
      rawReportData.value,
      formApi.auditForm,
      formApi.leadingAccount.value,
      formApi.faultList.value
    );

  const persistReportBeforeWorkflow = async () => {
    const payload = buildReportPayload();
    const res = await API.hiddenDanger.updateReport(payload);
    if (res?.status !== 'success' || !res?.data) {
      throw new Error(res?.message || $t('ehs.hiddenDanger.review.saveFailed'));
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
      throw new Error(
        res?.message || $t('ehs.hiddenDanger.add.workflowSubmitFailed')
      );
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
        uni.showToast({ title: valid.message, icon: 'none' });
        return;
      }
      isSubmitting.value = true;
      uni.showLoading({
        title: $t('ehs.hiddenDanger.add.submitting'),
        mask: true,
      });
      try {
        await persistReportBeforeWorkflow();
        await submitWorkflow({ button });
        finishWorkflowSuccess(
          button.operateName || $t('ehs.hiddenDanger.add.submitSuccess')
        );
      } catch (err) {
        uni.showToast({
          title: err?.message || $t('ehs.hiddenDanger.add.submitFailed'),
          icon: 'none',
        });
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
      uni.showToast({
        title: $t('ehs.hiddenDanger.info.missingRecord'),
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
      uni.showToast({
        title: $t('ehs.hiddenDanger.info.goBackReasonRequired'),
        icon: 'none',
      });
      return;
    }
    isSubmitting.value = true;
    uni.showLoading({ title: $t('ehs.hiddenDanger.add.submitting'), mask: true });
    try {
      const params = buildGoBackParams(rawReportData.value, comment);
      const res = await API.hiddenDanger.goBackReport(params);
      if (res?.status !== 'success') {
        throw new Error(res?.message || $t('ehs.hiddenDanger.info.goBackFailed'));
      }
      rejectPopupShow.value = false;
      isGoBackAction.value = false;
      finishWorkflowSuccess($t('ehs.hiddenDanger.goBackSuccess'));
    } catch (err) {
      uni.showToast({
        title: err?.message || $t('ehs.hiddenDanger.info.goBackFailed'),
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
    uni.showLoading({ title: $t('ehs.hiddenDanger.add.submitting'), mask: true });
    try {
      await submitWorkflow({
        button: pendingAction.value,
        comment: rejectComment.value,
      });
      rejectPopupShow.value = false;
      finishWorkflowSuccess(pendingAction.value.operateName);
    } catch (err) {
      uni.showToast({
        title: err?.message || $t('ehs.hiddenDanger.info.goBackFailed'),
        icon: 'none',
      });
    } finally {
      uni.hideLoading();
      isSubmitting.value = false;
      pendingAction.value = null;
    }
  };

  const onTransferConfirm = async user => {
    transferPickerShow.value = false;
    if (!pendingAction.value || !user?.id) {
      pendingAction.value = null;
      return;
    }
    if (isSubmitting.value) {
      return;
    }
    isSubmitting.value = true;
    uni.showLoading({ title: $t('ehs.hiddenDanger.add.submitting'), mask: true });
    try {
      await submitWorkflow({
        button: pendingAction.value,
        handlers: [{ userIds: [user.id] }],
      });
      finishWorkflowSuccess(
        pendingAction.value.operateName || $t('ehs.hiddenDanger.info.transferSuccess')
      );
    } catch (err) {
      uni.showToast({
        title: err?.message || $t('ehs.hiddenDanger.info.transferFailed'),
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
      uni.showToast({
        title: $t('ehs.hiddenDanger.info.missingRecord'),
        icon: 'none',
      });
      return;
    }
    uni.showModal({
      title: $t('ehs.hiddenDanger.add.tipTitle'),
      content: $t('ehs.hiddenDanger.info.confirmRevoke'),
      success: async res => {
        if (!res.confirm) {
          return;
        }
        uni.showLoading({
          title: $t('ehs.hiddenDanger.info.revoking'),
          mask: true,
        });
        try {
          const params = buildWithdrawParams(rawReportData.value);
          const withdrawRes = await API.hiddenDanger.goWithdraw(params);
          if (withdrawRes?.status !== 'success') {
            uni.showToast({
              title:
                withdrawRes?.message || $t('ehs.hiddenDanger.info.revokeFailed'),
              icon: 'none',
            });
            return;
          }
          uni.showToast({
            title: $t('ehs.hiddenDanger.info.revokeSuccess'),
            icon: 'success',
          });
          markListNeedRefresh();
          setTimeout(() => {
            uni.navigateBack();
          }, 1500);
        } catch (err) {
          console.error('[hidden-danger-review] withdraw failed', err);
          uni.showToast({
            title: $t('ehs.hiddenDanger.info.revokeFailed'),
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
      uni.showToast({
        title: $t('ehs.hiddenDanger.info.missingRecordId'),
        icon: 'none',
      });
      return;
    }
    uni.showLoading({ title: $t('ehs.hiddenDanger.add.loading'), mask: true });
    try {
      const res = await API.hiddenDanger.getReportsInfo(recordId.value);
      if (res?.status !== 'success' || !res?.data) {
        uni.showToast({
          title: res?.message || $t('ehs.hiddenDanger.add.loadDetailFailed'),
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
        if (!getWorkflowButtons(workFlowDef.value).length) {
          needWorkflow.value = false;
        }
      }
    } catch (err) {
      console.error('[hidden-danger-review] load detail failed', err);
      uni.showToast({ title: $t('ehs.hiddenDanger.add.loadFailed'), icon: 'none' });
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
