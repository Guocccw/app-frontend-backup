import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user';
import { HIDDEN_DANGER_LIST_REFRESH_KEY } from '../utils/add-hidden-danger-constants.js';
import {
  actWorkflowButton,
  buildGoBackParams,
  canCreatorWithdrawBugReport,
  canNonCreatorGoBackBugReport,
  fetchBugReportWorkflow,
  getWorkflowActionKind,
  getWorkflowButtons,
  isPrimaryWorkflowButton,
  isWithdrawWorkflowButton,
} from '../utils/bug-report-workflow.js';
import {
  buildDetailSections,
  buildWithdrawParams,
  mapApiStatusToPageStatus,
  mapBugReportToDetailView,
} from '../utils/hidden-danger-info-form.js';
import {
  createDefaultSectionExpanded,
  createHiddenDangerInfoTabs,
  createStatusMeta,
} from '../utils/hidden-danger-info-constants.js';

/** 隐患详情页：详情加载、工作流、撤回/退回/转交 */
export function useHiddenDangerInfoPage() {
  const { t: $t } = useI18n();
  const userStore = userInfoStore();
  const userInfo = computed(() => userStore.userInfo || {});

  const orgId = computed(
    () =>
      userInfo.value?.currentOrgId || userInfo.value?.orgUnit?.id || ''
  );

  const statusMeta = createStatusMeta();
  const pageTabs = createHiddenDangerInfoTabs();

  const pageStatus = ref('accepted');
  const activeTabKey = ref('detail');
  const recordId = ref('');
  const isAudioPlaying = ref(false);
  const audioBarHeights = ['16rpx', '28rpx', '20rpx', '32rpx', '18rpx'];
  const sectionExpanded = ref(createDefaultSectionExpanded());
  const detailData = ref({});
  const info = ref({});
  const workFlowDef = ref(null);
  const isSubmitting = ref(false);
  const pendingAction = ref(null);
  const isGoBackAction = ref(false);
  const rejectPopupShow = ref(false);
  const rejectComment = ref('');
  const transferPickerShow = ref(false);
  const transferDefaultUser = ref([]);

  const pageMeta = computed(
    () => statusMeta[pageStatus.value] || statusMeta.accepted
  );
  const statusStampText = computed(() => pageMeta.value.stampText);

  const showWithdrawBtn = computed(() =>
    canCreatorWithdrawBugReport(info.value, userInfo.value)
  );

  const showGoBackBtn = computed(() =>
    canNonCreatorGoBackBugReport(info.value, userInfo.value)
  );

  const rejectPopupTitle = computed(() => {
    if (isGoBackAction.value) {
      return $t('ehs.hiddenDanger.hiddenDangerManageHiddenDangerInformation.aceba4');
    }
    return (
      pendingAction.value?.operateName || $t('ehs.hiddenDanger.hiddenDangerManageHiddenDangerInformation.aceba4')
    );
  });

  const rejectPopupPlaceholder = computed(() =>
    isGoBackAction.value
      ? $t('ehs.hiddenDanger.goBackReasonPh')
      : $t('ehs.hiddenDanger.hiddenDangerManageHiddenDangerProcessing.7929ac')
  );

  const workflowButtons = computed(() => {
    const buttons = getWorkflowButtons(workFlowDef.value);
    if (!showWithdrawBtn.value) {
      return buttons;
    }
    return buttons.filter(btn => !isWithdrawWorkflowButton(btn));
  });

  const showFooter = computed(
    () =>
      showWithdrawBtn.value ||
      showGoBackBtn.value ||
      workflowButtons.value.length > 0
  );

  const detailSections = computed(() =>
    buildDetailSections({
      detailData: detailData.value,
      pageMeta: pageMeta.value,
      sectionExpanded: sectionExpanded.value,
    })
  );

  const toggleSection = key => {
    sectionExpanded.value[key] = !sectionExpanded.value[key];
  };

  const onFieldTip = field => {
    uni.showToast({
      title: $t('ehs.hiddenDanger.fieldTipPending', { label: field.label }),
      icon: 'none',
    });
  };

  const onAudioTap = () => {
    isAudioPlaying.value = !isAudioPlaying.value;
    uni.showToast({
      title: isAudioPlaying.value
        ? $t('ehs.hiddenDanger.voicePlayPending')
        : $t('ehs.hiddenDanger.paused'),
      icon: 'none',
    });
  };

  const onPreviewImage = (urls, index) => {
    uni.previewImage({ urls, current: index });
  };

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
      report: info.value,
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
    const kind = getWorkflowActionKind(button.operateVal);

    if (kind === 'approve' || kind === 'other') {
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

    if (kind === 'reject') {
      pendingAction.value = button;
      rejectComment.value = '';
      rejectPopupShow.value = true;
      return;
    }

    if (kind === 'transfer') {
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
    if (!info.value?.id) {
      uni.showToast({
        title: $t('ehs.hiddenDanger.hiddenDangerManageHiddenDangerInformation.d8bc95'),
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
        title: $t('ehs.hiddenDanger.hiddenDangerManageHiddenDangerInformation.c27d14'),
        icon: 'none',
      });
      return;
    }
    isSubmitting.value = true;
    uni.showLoading({ title: $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.61d2c2'), mask: true });
    try {
      const params = buildGoBackParams(info.value, comment);
      const res = await API.hiddenDanger.goBackReport(params);
      if (res?.status !== 'success') {
        throw new Error(res?.message || $t('ehs.hiddenDanger.hiddenDangerManageHiddenDangerInformation.736540'));
      }
      rejectPopupShow.value = false;
      isGoBackAction.value = false;
      finishWorkflowSuccess($t('ehs.hiddenDanger.goBackSuccess'));
    } catch (err) {
      uni.showToast({
        title: err?.message || $t('ehs.hiddenDanger.hiddenDangerManageHiddenDangerInformation.736540'),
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

  const loadWorkflow = async report => {
    if (!orgId.value || !report) {
      workFlowDef.value = null;
      return;
    }
    workFlowDef.value = await fetchBugReportWorkflow({
      report,
      orgId: orgId.value,
    });
  };

  const onWithdraw = () => {
    if (!info.value?.id) {
      uni.showToast({
        title: $t('ehs.hiddenDanger.hiddenDangerManageHiddenDangerInformation.d8bc95'),
        icon: 'none',
      });
      return;
    }
    uni.showModal({
      title: $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.456d65'),
      content: $t('ehs.hiddenDanger.hiddenDangerManageHiddenDangerInformation.5d4e20'),
      success: async res => {
        if (!res.confirm) {
          return;
        }
        uni.showLoading({
          title: $t('ehs.hiddenDanger.hiddenDangerManageHiddenDangerInformation.b68695'),
          mask: true,
        });
        try {
          const params = buildWithdrawParams(info.value);
          const withdrawRes = await API.hiddenDanger.goWithdraw(params);
          if (withdrawRes?.status !== 'success') {
            uni.showToast({
              title:
                withdrawRes?.message || $t('ehs.hiddenDanger.hiddenDangerManageHiddenDangerInformation.193a1e'),
              icon: 'none',
            });
            return;
          }
          uni.showToast({
            title: $t('ehs.hiddenDanger.hiddenDangerManageHiddenDangerInformation.edd7b6'),
            icon: 'success',
          });
          markListNeedRefresh();
          setTimeout(() => {
            uni.navigateBack();
          }, 1500);
        } catch (err) {
          console.error('[hidden-danger-information] withdraw failed', err);
          uni.showToast({
            title: $t('ehs.hiddenDanger.hiddenDangerManageHiddenDangerInformation.193a1e'),
            icon: 'none',
          });
        } finally {
          uni.hideLoading();
        }
      },
    });
  };

  const loadReportsInfo = async queryStatus => {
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
      if (!queryStatus || !statusMeta[queryStatus]) {
        const mapped = mapApiStatusToPageStatus(res.data.status, statusMeta);
        if (mapped) {
          pageStatus.value = mapped;
        }
      }
      info.value = res.data;
      detailData.value = mapBugReportToDetailView(res.data);
      await loadWorkflow(res.data);
    } catch (err) {
      console.error('[hidden-danger-information] load detail failed', err);
      uni.showToast({
        title: $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.a2294a'),
        icon: 'none',
      });
    } finally {
      uni.hideLoading();
    }
  };

  const initHiddenDangerInformationPage = options => {
    recordId.value = options?.id || '';
    if (options?.status && statusMeta[options.status]) {
      pageStatus.value = options.status;
    }
    loadReportsInfo(options?.status);
  };

  return {
    pageTabs,
    pageStatus,
    activeTabKey,
    recordId,
    detailSections,
    statusStampText,
    isAudioPlaying,
    audioBarHeights,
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
    toggleSection,
    onFieldTip,
    onAudioTap,
    onPreviewImage,
    onWorkflowAction,
    onCloseRejectPopup,
    onGoBack,
    onConfirmReject,
    onTransferConfirm,
    onWithdraw,
    initHiddenDangerInformationPage,
  };
}
