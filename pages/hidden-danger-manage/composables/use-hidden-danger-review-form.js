import { computed, onUnmounted, reactive, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import {
  MAJOR_CODES,
  PROCESS_MODE_CODES,
  getMajorLabelMap,
  getProcessModeLabelMap,
} from '../utils/bug-report-enum.js';
import { createBugReportAudioRecorder } from '../utils/bug-report-audio.js';
import { createProcessMethodTips } from '../utils/hidden-danger-processing-constants.js';
import {
  buildReviewInfoPlainRows,
  createReviewRepairTypeOptions,
  getReviewMajorLabelMap,
  mapReviewPageState,
} from '../utils/hidden-danger-review-form.js';

const processModeLabelMap = getProcessModeLabelMap();
const majorLabelMap = getMajorLabelMap();

/** 隐患审核页：只读信息区 + 可编辑审核表单与页内弹层 */
export function useHiddenDangerReviewForm(isAuditEditable) {
  const { t } = useI18n();

  const isAudioPlaying = ref(false);
  const audioBarHeights = ['16rpx', '28rpx', '20rpx', '32rpx', '18rpx'];
  const audioRecorder = createBugReportAudioRecorder({
    onPlayStateChange: playing => {
      isAudioPlaying.value = playing;
    },
  });

  const sectionExpanded = reactive({
    info: true,
    audit: true,
  });

  const detailData = ref({});
  const infoData = ref({
    faultPart: '',
    symptom: '',
    audioDuration: '',
    audioUrl: '',
    images: [],
  });

  const auditForm = reactive({
    processMethod: '',
    repairType: 'WEIXIU',
    specialty: 'JIXIE',
    faultInfo: '',
    maintLeader: '',
    techAdvice: '',
  });

  const leadingAccount = ref(null);
  const faultList = ref([]);
  const faultPickerShow = ref(false);
  const maintLeaderPickerShow = ref(false);

  const repairTypeOptions = createReviewRepairTypeOptions();
  const processMethodColumns = [
    PROCESS_MODE_CODES.map(code => processModeLabelMap[code]),
  ];
  const specialtyColumns = [MAJOR_CODES.map(code => majorLabelMap[code])];
  const processMethodTips = createProcessMethodTips();

  const processMethodPickerShow = ref(false);
  const processMethodTipShow = ref(false);
  const auditSpecialtyPickerShow = ref(false);

  const infoPlainRows = computed(() => buildReviewInfoPlainRows(detailData.value));
  const majorLabelMapRef = getReviewMajorLabelMap();

  const applyPageData = raw => {
    const state = mapReviewPageState(raw);
    detailData.value = state.detailData;
    infoData.value = state.infoData;
    Object.assign(auditForm, state.auditForm);
    faultList.value = state.faultList;
    leadingAccount.value = state.leadingAccount;
  };

  const onProcessMethodTip = () => {
    processMethodTipShow.value = true;
  };

  const onCloseProcessMethodTip = () => {
    processMethodTipShow.value = false;
  };

  const openProcessMethodPicker = () => {
    if (!isAuditEditable.value) {
      return;
    }
    processMethodPickerShow.value = true;
  };

  const onProcessMethodConfirm = e => {
    const index = e?.indexs?.[0] ?? 0;
    const code = PROCESS_MODE_CODES[index];
    auditForm.processMethod = processModeLabelMap[code] || '';
    // 立即处理/列入计划：保证维修类型有默认「维修」
    if (
      (code === 'LIJICHULI' || code === 'LIERUJIHUA') &&
      !auditForm.repairType
    ) {
      auditForm.repairType = 'WEIXIU';
    }
    processMethodPickerShow.value = false;
  };

  const openAuditSpecialtyPicker = () => {
    if (!isAuditEditable.value) {
      return;
    }
    auditSpecialtyPickerShow.value = true;
  };

  const onAuditSpecialtyConfirm = e => {
    const index = e?.indexs?.[0] ?? 0;
    auditForm.specialty = MAJOR_CODES[index] || auditForm.specialty;
    auditSpecialtyPickerShow.value = false;
  };

  const onRepairTypeSelect = value => {
    if (!isAuditEditable.value) {
      return;
    }
    auditForm.repairType = value;
  };

  const onSelectFaultInfo = () => {
    if (!isAuditEditable.value) {
      return;
    }
    faultPickerShow.value = true;
  };

  const onFaultInfoConfirm = selected => {
    faultPickerShow.value = false;
    faultList.value = Array.isArray(selected) ? selected : [];
    auditForm.faultInfo = faultList.value
      .map(item => item.name)
      .filter(Boolean)
      .join(',');
  };

  const onSelectMaintLeader = () => {
    if (!isAuditEditable.value) {
      return;
    }
    maintLeaderPickerShow.value = true;
  };

  const onMaintLeaderConfirm = user => {
    maintLeaderPickerShow.value = false;
    if (!user?.id) {
      return;
    }
    leadingAccount.value = user;
    auditForm.maintLeader =
      user.personName || user.name || user.accountName || '';
  };

  const onAudioTap = () => {
    const src = String(infoData.value?.audioUrl || '').trim();
    if (!src) {
      uni.showToast({
        title: t('common.voiceInputPlayFailed'),
        icon: 'none',
      });
      return;
    }
    audioRecorder.play(src);
  };

  const onPreviewImage = (urls, index) => {
    uni.previewImage({ urls, current: index });
  };

  onUnmounted(() => {
    audioRecorder.destroy();
  });

  return {
    detailData,
    infoData,
    auditForm,
    sectionExpanded,
    infoPlainRows,
    isAudioPlaying,
    audioBarHeights,
    isAuditEditable,
    majorLabelMap: majorLabelMapRef,
    repairTypeOptions,
    processMethodColumns,
    specialtyColumns,
    processMethodTips,
    processMethodPickerShow,
    processMethodTipShow,
    auditSpecialtyPickerShow,
    leadingAccount,
    faultList,
    faultPickerShow,
    maintLeaderPickerShow,
    applyPageData,
    onProcessMethodTip,
    onCloseProcessMethodTip,
    openProcessMethodPicker,
    onProcessMethodConfirm,
    openAuditSpecialtyPicker,
    onAuditSpecialtyConfirm,
    onRepairTypeSelect,
    onSelectFaultInfo,
    onFaultInfoConfirm,
    onSelectMaintLeader,
    onMaintLeaderConfirm,
    onAudioTap,
    onPreviewImage,
  };
}
