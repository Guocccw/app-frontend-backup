import { computed, reactive, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import {
  AUDITOR_CANDIDATE_POOL,
  DEFAULT_FLOW_AUDITORS,
  createProcessMethodTips,
} from '../utils/hidden-danger-processing-constants.js';
import {
  buildInfoPlainRows,
  cloneAuditorList,
  createAuditSpecialtyColumns,
  createEmptyAuditForm,
  createEmptyProcessingInfoData,
  createProcessMethodColumns,
  createRepairTypeOptions,
  mapProcessingPageState,
  resolveAuditSpecialtyLabel,
  resolveProcessMethodLabel,
  validateAuditForm,
  validateFlowAuditDraft,
} from '../utils/hidden-danger-processing-form.js';

/** 隐患处理页：只读信息区 + 审核表单与页内弹层状态 */
export function useHiddenDangerProcessingForm(isSubmitting) {
  const { t: $t } = useI18n();

  const isAudioPlaying = ref(false);
  const audioBarHeights = ['16rpx', '28rpx', '20rpx', '32rpx', '18rpx'];

  const sectionExpanded = reactive({
    info: true,
    audit: true,
  });

  const infoData = ref(createEmptyProcessingInfoData());
  const auditForm = reactive(createEmptyAuditForm());

  const repairTypeOptions = createRepairTypeOptions();
  const processMethodColumns = createProcessMethodColumns();
  const specialtyColumns = createAuditSpecialtyColumns();
  const processMethodTips = createProcessMethodTips();

  const processMethodPickerShow = ref(false);
  const processMethodTipShow = ref(false);
  const auditSpecialtyPickerShow = ref(false);

  const flowAuditPopupShow = ref(false);
  const flowAuditCommitted = ref({
    auditors: cloneAuditorList(DEFAULT_FLOW_AUDITORS),
    comment: '',
  });
  const flowAuditDraft = reactive({
    auditors: [],
    comment: '',
  });

  const infoPlainRows = computed(() => buildInfoPlainRows(infoData.value));

  const applyPageData = raw => {
    const state = mapProcessingPageState(raw);
    infoData.value = state.infoData;
    Object.assign(auditForm, state.auditForm);
  };

  const onProcessMethodTip = () => {
    processMethodTipShow.value = true;
  };

  const onCloseProcessMethodTip = () => {
    processMethodTipShow.value = false;
  };

  const openProcessMethodPicker = () => {
    processMethodPickerShow.value = true;
  };

  const onProcessMethodConfirm = e => {
    const index = e?.indexs?.[0] ?? 0;
    auditForm.processMethod = resolveProcessMethodLabel(index);
    processMethodPickerShow.value = false;
  };

  const openAuditSpecialtyPicker = () => {
    auditSpecialtyPickerShow.value = true;
  };

  const onAuditSpecialtyConfirm = e => {
    const index = e?.indexs?.[0] ?? 0;
    auditForm.specialty = resolveAuditSpecialtyLabel(index);
    auditSpecialtyPickerShow.value = false;
  };

  const onSelectFaultInfo = () => {
    uni.showToast({
      title: $t('ehs.hiddenDanger.hiddenDangerManageHiddenDangerProcessing.f5b88c'),
      icon: 'none',
    });
  };

  const onSelectMaintLeader = () => {
    uni.showToast({
      title: $t('ehs.hiddenDanger.hiddenDangerManageHiddenDangerProcessing.dd41fe'),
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

  const openFlowAuditPopup = () => {
    flowAuditDraft.auditors = cloneAuditorList(flowAuditCommitted.value.auditors);
    flowAuditDraft.comment = flowAuditCommitted.value.comment;
    flowAuditPopupShow.value = true;
  };

  const onCloseFlowAuditPopup = () => {
    flowAuditPopupShow.value = false;
  };

  const toggleFlowAuditor = id => {
    const target = flowAuditDraft.auditors.find(item => item.id === id);
    if (target) {
      target.selected = !target.selected;
    }
  };

  const onAddFlowAuditor = () => {
    const existsIds = flowAuditDraft.auditors.map(item => item.id);
    const candidate = AUDITOR_CANDIDATE_POOL.find(
      item => !existsIds.includes(item.id)
    );
    if (!candidate) {
      uni.showToast({
        title: $t('ehs.hiddenDanger.hiddenDangerManageHiddenDangerProcessing.0b592b'),
        icon: 'none',
      });
      return;
    }
    flowAuditDraft.auditors.push({
      ...candidate,
      selected: true,
    });
  };

  const doSubmitAudit = () => {
    if (isSubmitting.value) {
      return;
    }
    isSubmitting.value = true;
    const selectedAuditors = flowAuditCommitted.value.auditors.filter(
      item => item.selected
    );
    uni.showToast({
      title: $t('ehs.hiddenDanger.submittedWithAuditorCount', {
        count: selectedAuditors.length,
      }),
      icon: 'none',
      complete: () => {
        isSubmitting.value = false;
      },
    });
  };

  const onConfirmFlowAudit = () => {
    if (!validateFlowAuditDraft(flowAuditDraft)) {
      return;
    }
    flowAuditCommitted.value = {
      auditors: cloneAuditorList(flowAuditDraft.auditors),
      comment: flowAuditDraft.comment,
    };
    flowAuditPopupShow.value = false;
    doSubmitAudit();
  };

  const onSubmitAudit = () => {
    if (isSubmitting.value) {
      return;
    }
    if (!validateAuditForm(auditForm)) {
      return;
    }
    openFlowAuditPopup();
  };

  return {
    infoData,
    auditForm,
    sectionExpanded,
    infoPlainRows,
    isAudioPlaying,
    audioBarHeights,
    repairTypeOptions,
    processMethodColumns,
    specialtyColumns,
    processMethodTips,
    processMethodPickerShow,
    processMethodTipShow,
    auditSpecialtyPickerShow,
    flowAuditPopupShow,
    flowAuditDraft,
    applyPageData,
    onProcessMethodTip,
    onCloseProcessMethodTip,
    openProcessMethodPicker,
    onProcessMethodConfirm,
    openAuditSpecialtyPicker,
    onAuditSpecialtyConfirm,
    onSelectFaultInfo,
    onSelectMaintLeader,
    onAudioTap,
    onPreviewImage,
    openFlowAuditPopup,
    onCloseFlowAuditPopup,
    toggleFlowAuditor,
    onAddFlowAuditor,
    onConfirmFlowAudit,
    onSubmitAudit,
  };
}
