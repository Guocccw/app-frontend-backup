
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user';
import { HIDDEN_DANGER_LIST_REFRESH_KEY } from '../utils/add-hidden-danger-constants.js';
import {
  actWorkflowButton,
  fetchBugReportWorkflow,
  getWorkflowButtons,
  isPrimaryWorkflowButton,
  resolveWorkflowButtonLabel,
} from '../utils/bug-report-workflow.js';
import {
  createHiddenDangerProcessingTabs,
  PROCESSING_APPROVE_OPERATE_VALS,
  PROCESSING_REJECT_OPERATE_VALS,
  PROCESSING_TRANSFER_OPERATE_VAL,
} from '../utils/hidden-danger-processing-constants.js';
import { useHiddenDangerProcessingForm } from './use-hidden-danger-processing-form.js';

/** 隐患处理页：详情加载、工作流与审核表单组合 */
export function useHiddenDangerProcessingPage() {
  const { t } = useI18n();
  const userStore = userInfoStore();

  const orgId = computed(
    () =>
      userStore.userInfo?.currentOrgId || userStore.userInfo?.orgUnit?.id || ''
  );

  const pageTabs = createHiddenDangerProcessingTabs();
  const activeTabKey = ref('detail');
  const recordId = ref('');
  const needWorkflow = ref(false);
  const rawReportData = ref(null);
  const workFlowDef = ref(null);
  const pendingAction = ref(null);
  const rejectPopupShow = ref(false);
  const rejectComment = ref('');
  const transferPickerShow = ref(false);
  const transferDefaultUser = ref([]);
  const isSubmitting = ref(false);

  const formApi = useHiddenDangerProcessingForm(isSubmitting);

  const workflowButtons = computed(() => {
    if (!needWorkflow.value) {
      return [];
    }
    return getWorkflowButtons(workFlowDef.value);
  });

  const showFooter = computed(() => workflowButtons.value.length > 0);

  const rejectPopupTitle = computed(
    () =>
      resolveWorkflowButtonLabel(pendingAction.value, t) || t('ehs.infoGoBack')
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
        res?.message || t('ehs.addWorkflowSubmitFailed')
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
      isSubmitting.value = true;
      uni.showLoading({
        title: t('ehs.addSubmitting'),
        mask: true,
      });
      try {
        await submitWorkflow({ button });
        finishWorkflowSuccess(
          resolveWorkflowButtonLabel(button, t) || t('common.submitSuccess')
        );
      } catch (err) {
        showNoticeModal({
          title: err?.message || t('common.submitFail'),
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
  };

  const onConfirmReject = async () => {
    if (isSubmitting.value || !pendingAction.value) {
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

  const onTabChange = key => {
    activeTabKey.value = key;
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
      formApi.applyPageData(res.data);
      rawReportData.value = res.data;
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
      console.error('[hidden-danger-processing] load detail failed', err);
      showNoticeModal({
        title: t('ehs.addLoadDetailFailed'),
        icon: 'none',
      });
    } finally {
      uni.hideLoading();
    }
  };

  const initHiddenDangerProcessingPage = options => {
    if (options?.id) {
      recordId.value = options.id;
    }
    needWorkflow.value = options?.needWf === '1';
    loadReportsInfo();
  };

  return {
    formApi,
    pageTabs,
    activeTabKey,
    recordId,
    workflowButtons,
    showFooter,
    rejectPopupShow,
    rejectComment,
    rejectPopupTitle,
    transferPickerShow,
    transferDefaultUser,
    isPrimaryWorkflowButton,
    onTabChange,
    onWorkflowAction,
    onCloseRejectPopup,
    onConfirmReject,
    onTransferConfirm,
    initHiddenDangerProcessingPage,
  };
}
