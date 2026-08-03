
import { computed, onUnmounted, reactive, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import {
  MAJOR_CODES,
  PROCESS_MODE_CODES,
  getMajorLabelMap,
  getProcessModeCodeByLabel,
  getProcessModeLabelMap,
  isDealedProcessMode,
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
    relatedPlan: '',
    maintLeader: '',
    techAdvice: '',
  });

  const leadingAccount = ref(null);
  const faultList = ref([]);
  const inspectPlan = ref(null);
  /** 设备区域，供关联计划列表 areaFilter */
  const equipmentAreaId = ref('');
  const faultPickerShow = ref(false);
  const maintLeaderPickerShow = ref(false);
  const inspectPlanPickerShow = ref(false);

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

  /** 忽略 / 现场已处理：无需维修类型与负责人 */
  const currentProcessModeCode = computed(() =>
    getProcessModeCodeByLabel(auditForm.processMethod)
  );
  const isDealedMode = computed(() =>
    isDealedProcessMode(currentProcessModeCode.value)
  );
  /** 列入计划：展示关联计划字段（旧版 processMode==LIERUJIHUA） */
  const isPlanMode = computed(
    () => currentProcessModeCode.value === 'LIERUJIHUA'
  );

  /** 意见区文案：忽略填原因，现场已处理填情况，其余为技术建议 */
  const adviceFieldLabel = computed(() => {
    const code = currentProcessModeCode.value;
    if (code === 'HULVE') {
      return t('ehs.reviewIgnoreReason');
    }
    if (code === 'XIANCHANGYICHULI') {
      return t('ehs.reviewOnSiteSituation');
    }
    return t('ehs.infoTechAdvice');
  });

  const adviceFieldPlaceholder = computed(() => {
    const code = currentProcessModeCode.value;
    if (code === 'HULVE') {
      return t('ehs.reviewIgnoreReasonPh');
    }
    if (code === 'XIANCHANGYICHULI') {
      return t('ehs.reviewOnSiteSituationPh');
    }
    return t('ehs.processingInputPlaceholder');
  });

  const clearInspectPlan = () => {
    inspectPlan.value = null;
    auditForm.relatedPlan = '';
  };

  const applyPageData = raw => {
    const state = mapReviewPageState(raw);
    detailData.value = state.detailData;
    infoData.value = state.infoData;
    Object.assign(auditForm, state.auditForm);
    faultList.value = state.faultList;
    leadingAccount.value = state.leadingAccount;
    inspectPlan.value = state.inspectPlan;
    equipmentAreaId.value = state.equipmentAreaId || '';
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
    // 非列入计划：清空关联计划（对齐旧版 setDictionary）
    if (code !== 'LIERUJIHUA') {
      clearInspectPlan();
    }
    if (isDealedProcessMode(code)) {
      // 忽略/现场已处理：清空维修相关字段，提交时也不传
      leadingAccount.value = null;
      auditForm.maintLeader = '';
      auditForm.repairType = '';
    } else if (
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

  const onSelectRelatedPlan = () => {
    if (!isAuditEditable.value) {
      return;
    }
    inspectPlanPickerShow.value = true;
  };

  const onRelatedPlanConfirm = plan => {
    inspectPlanPickerShow.value = false;
    if (!plan?.id) {
      return;
    }
    inspectPlan.value = plan;
    // 展示计划编号，与旧版 disPlan 一致
    auditForm.relatedPlan = plan.code || '';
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
      showNoticeModal({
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
    isDealedMode,
    isPlanMode,
    adviceFieldLabel,
    adviceFieldPlaceholder,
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
    inspectPlan,
    equipmentAreaId,
    faultPickerShow,
    maintLeaderPickerShow,
    inspectPlanPickerShow,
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
    onSelectRelatedPlan,
    onRelatedPlanConfirm,
    onSelectMaintLeader,
    onMaintLeaderConfirm,
    onAudioTap,
    onPreviewImage,
  };
}
