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
  const { t: $t } = useI18n();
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
      pendingAction.value?.operateName || $t('ehs.hiddenDanger.hiddenDangerManageHiddenDangerInformation.aceba4')
  );

  const markListNeedRefresh = () => {
    uni.setStorageSync(HIDDEN_DANGER_LIST_REFRESH_KEY, true);
  };

  const finishWorkflowSuccess = message => {
    uni.showToast({
      title: message || $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.bff13f'),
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
        res?.message || $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.7e19df')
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
        title: $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.61d2c2'),
        mask: true,
      });
      try {
        await submitWorkflow({ button });
        finishWorkflowSuccess(
          button.operateName || $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.bff13f')
        );
      } catch (err) {
        uni.showToast({
          title: err?.message || $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.154f8b'),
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
    uni.showLoading({ title: $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.61d2c2'), mask: true });
    try {
      await submitWorkflow({
        button: pendingAction.value,
        comment: rejectComment.value,
      });
      rejectPopupShow.value = false;
      finishWorkflowSuccess(pendingAction.value.operateName);
    } catch (err) {
      uni.showToast({
        title: err?.message || $t('ehs.hiddenDanger.hiddenDangerManageHiddenDangerInformation.736540'),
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
    uni.showLoading({ title: $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.61d2c2'), mask: true });
    try {
      await submitWorkflow({
        button: pendingAction.value,
        handlers: [{ userIds: [user.id] }],
      });
      finishWorkflowSuccess(
        pendingAction.value.operateName || $t('ehs.hiddenDanger.hiddenDangerManageHiddenDangerInformation.eb50fc')
      );
    } catch (err) {
      uni.showToast({
        title: err?.message || $t('ehs.hiddenDanger.hiddenDangerManageHiddenDangerInformation.a58928'),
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
      uni.showToast({
        title: $t('ehs.hiddenDanger.hiddenDangerManageHiddenDangerInformation.886749'),
        icon: 'none',
      });
      return;
    }

    uni.showLoading({ title: $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.469f76'), mask: true });
    try {
      const res = await API.hiddenDanger.getReportsInfo(recordId.value);
      if (res?.status !== 'success' || !res?.data) {
        uni.showToast({
          title: res?.message || $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.a2294a'),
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
      uni.showToast({
        title: $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.a2294a'),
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
