import { computed, reactive, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import {
  PENDING_ACCEPT_MAX_IMAGE_COUNT,
  COMPLETION_AUDIO_BAR_HEIGHTS,
} from '../utils/repair-pending-accept-constants.js';
import {
  createEmptyAcceptForm,
  mapDetailToAcceptState,
  validateAcceptForm,
  buildAcceptSubmitPayload,
  formatWorkHour,
} from '../utils/repair-pending-accept-form.js';
import { openRiskControlShow } from '../utils/risk-control-nav.js';

/**
 * 待验收页：审核 Tab 表单状态与页内交互
 */
export function useRepairPendingAcceptForm(taskDetail) {
  const { t: $t } = useI18n();

  const audioBarHeights = COMPLETION_AUDIO_BAR_HEIGHTS;
  const isCompletionAudioPlaying = ref(false);

  const repairSectionExpanded = ref(true);
  const completionSectionExpanded = ref(true);
  const acceptSectionExpanded = ref(true);
  const maintItems = ref([]);
  const manHourList = ref([]);
  const riskList = ref([]);
  const completionImages = ref([]);
  const completionAudioUrl = ref('');
  const completionAudioDuration = ref('');

  const form = reactive(createEmptyAcceptForm());

  const maintItemCountText = computed(() =>
    $t('repair.repairTaskMaintItemAdded', { count: maintItems.value.length })
  );

  const applyDetailToForm = data => {
    const state = mapDetailToAcceptState(data);
    Object.assign(form, state.form);
    maintItems.value = state.maintItems;
    manHourList.value = state.manHourList;
    riskList.value = state.riskList;
    completionImages.value = state.completionImages;
    completionAudioUrl.value = state.completionAudioUrl;
    completionAudioDuration.value = state.completionAudioDuration;
  };

  watch(
    taskDetail,
    data => {
      applyDetailToForm(data);
    },
    { immediate: true }
  );

  const toggleRepairSection = () => {
    repairSectionExpanded.value = !repairSectionExpanded.value;
  };

  const toggleCompletionSection = () => {
    completionSectionExpanded.value = !completionSectionExpanded.value;
  };

  const toggleAcceptSection = () => {
    acceptSectionExpanded.value = !acceptSectionExpanded.value;
  };

  const getRepairerLabel = index => {
    const row = manHourList.value[index];
    if (row?.personName) {
      return row.personName;
    }
    return $t('repair.repairPendingExecRepairerLabel', { index: index + 1 });
  };

  const onRiskControl = () => {
    openRiskControlShow(riskList.value, {
      failToast: $t('repair.repairTaskRiskOpenFail'),
    });
  };

  const onCompletionAudioTap = () => {
    if (!completionAudioUrl.value) {
      uni.showToast({
        title: $t('repair.repairPendingExecVoicePending'),
        icon: 'none',
      });
      return;
    }
    isCompletionAudioPlaying.value = !isCompletionAudioPlaying.value;
    uni.showToast({
      title: $t('repair.repairPendingExecVoicePending'),
      icon: 'none',
    });
  };

  const onPreviewCompletionImage = index => {
    if (!completionImages.value.length) {
      return;
    }
    uni.previewImage({ urls: completionImages.value, current: index });
  };

  const onChooseAcceptImage = () => {
    const remain = PENDING_ACCEPT_MAX_IMAGE_COUNT - form.acceptImages.length;
    if (remain <= 0) {
      uni.showToast({
        title: $t('repair.repairUploadMaxCount', {
          count: PENDING_ACCEPT_MAX_IMAGE_COUNT,
        }),
        icon: 'none',
      });
      return;
    }
    uni.chooseImage({
      count: remain,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: res => {
        const paths = res.tempFilePaths || [];
        form.acceptImages = form.acceptImages
          .concat(paths)
          .slice(0, PENDING_ACCEPT_MAX_IMAGE_COUNT);
      },
      fail: () => {
        uni.showToast({
          title: $t('repair.repairPendingExecUploadPending'),
          icon: 'none',
        });
      },
    });
  };

  const onRecordAcceptVoice = () => {
    uni.showToast({
      title: $t('repair.repairPendingExecVoicePending'),
      icon: 'none',
    });
  };

  const onRemoveAcceptImage = index => {
    form.acceptImages.splice(index, 1);
  };

  const onPreviewAcceptImage = index => {
    if (!form.acceptImages.length) {
      return;
    }
    uni.previewImage({ urls: form.acceptImages, current: index });
  };

  const validateBeforeSubmit = () => validateAcceptForm(form);

  const buildSubmitPayload = () =>
    buildAcceptSubmitPayload(taskDetail.value, form);

  /** 校验并返回提交 payload；校验失败返回 false */
  const handleSubmitAudit = () => {
    if (!validateBeforeSubmit()) {
      return false;
    }
    return buildSubmitPayload();
  };

  return {
    form,
    audioBarHeights,
    isCompletionAudioPlaying,
    repairSectionExpanded,
    completionSectionExpanded,
    acceptSectionExpanded,
    maintItems,
    manHourList,
    maintItemCountText,
    completionImages,
    completionAudioDuration,
    formatWorkHour,
    toggleRepairSection,
    toggleCompletionSection,
    toggleAcceptSection,
    getRepairerLabel,
    onRiskControl,
    onCompletionAudioTap,
    onPreviewCompletionImage,
    onChooseAcceptImage,
    onRecordAcceptVoice,
    onRemoveAcceptImage,
    onPreviewAcceptImage,
    handleSubmitAudit,
  };
}
