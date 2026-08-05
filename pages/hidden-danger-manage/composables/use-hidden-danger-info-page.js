
import { computed, onUnmounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user';
import { createBugReportAudioRecorder } from '../utils/bug-report-audio.js';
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
  resolveWorkflowButtonLabel,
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
import { createProcessMethodTips } from '../utils/hidden-danger-processing-constants.js';

/** 隐患详情页：详情加载、工作流、撤回/退回/转交 */
export function useHiddenDangerInfoPage() {
  const { t } = useI18n();
  const userStore = userInfoStore();
  const userInfo = computed(() => userStore.userInfo || {});
  const processMethodTips = createProcessMethodTips();
  const processMethodTipShow = ref(false);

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
  const audioRecorder = createBugReportAudioRecorder({
    onPlayStateChange: playing => {
      isAudioPlaying.value = playing;
    },
  });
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

  const showGoBackBtn = computed(
    () =>
      canNonCreatorGoBackBugReport(info.value, userInfo.value) &&
      getWorkflowButtons(workFlowDef.value).length > 0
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

  /** 处理方式旁「?」：弹出帮助说明（对齐归档 verify.handleOpenTip） */
  const onFieldTip = field => {
    if (field?.tip) {
      processMethodTipShow.value = true;
      return;
    }
    showNoticeModal({
      title: t('ehs.fieldTipPending', { label: field?.label || '' }),
      icon: 'none',
    });
  };

  const onCloseProcessMethodTip = () => {
    processMethodTipShow.value = false;
  };

  const onAudioTap = url => {
    const src = String(url || '').trim();
    if (!src) {
      showNoticeModal({
        title: t('common.voiceInputPlayFailed'),
        icon: 'none',
      });
      return;
    }
    audioRecorder.play(src);
  };

  onUnmounted(() => {
    audioRecorder.destroy();
  });

  const onPreviewImage = (urls, index) => {
    uni.previewImage({ urls, current: index });
  };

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
      report: info.value,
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
    const kind = getWorkflowActionKind(button.operateVal);

    if (kind === 'approve' || kind === 'other') {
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
      const params = buildGoBackParams(info.value, comment);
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
          const params = buildWithdrawParams(info.value);
          const withdrawRes = await API.hiddenDanger.goWithdraw(params);
          if (withdrawRes?.status !== 'success') {
            showNoticeModal({
              title:
                withdrawRes?.message || t('ehs.infoRevokeFailed'),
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
          console.error('[hidden-danger-information] withdraw failed', err);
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

  const loadReportsInfo = async queryStatus => {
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
      if (!queryStatus || !statusMeta[queryStatus]) {
        const mapped = mapApiStatusToPageStatus(res.data.status, statusMeta);
        if (mapped) {
          pageStatus.value = mapped;
        }
      }
      info.value = res.data;
      detailData.value = mapBugReportToDetailView(res.data);
      // 预下载症状语音，避免首次点击时边下边播导致真机播失败
      const audioSrc = String(detailData.value?.audioUrl || '').trim();
      if (audioSrc) {
        audioRecorder.prefetch(audioSrc);
      }
      await loadWorkflow(res.data);
    } catch (err) {
      console.error('[hidden-danger-information] load detail failed', err);
      showNoticeModal({
        title: t('ehs.addLoadDetailFailed'),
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
    processMethodTips,
    processMethodTipShow,
    toggleSection,
    onFieldTip,
    onCloseProcessMethodTip,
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
