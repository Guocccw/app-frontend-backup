import { computed, onUnmounted, reactive, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { createVoiceInputRecorder } from '@/utils/voice-input-recorder.js';
import { buildOssDownloadUrl } from '@/utils/attachment.js';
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
import { mapTaskCheckListForDisplay } from '../utils/repair-check-record.js';
import {
  buildAttachmentPackage,
  uploadBugReportMedia,
  normalizePendingExecImageItems,
  resolvePendingExecImageUrl,
} from '../utils/repair-pending-exec-attachment.js';
import { openRiskControlShow } from '../utils/risk-control-nav.js';

/**
 * 待验收页：审核 Tab 表单状态与页内交互
 * @param {import('vue').Ref<object|null>} taskDetail
 * @param {import('vue').ComputedRef<string>} orgId
 * @param {{ bugReportFallback?: import('vue').Ref<{ id: string, label: string }> }} [options]
 */
export function useRepairPendingAcceptForm(taskDetail, orgId, options = {}) {
  const { t } = useI18n();
  const audioRecorder = createVoiceInputRecorder();
  const bugReportFallback = options.bugReportFallback || null;

  const audioBarHeights = COMPLETION_AUDIO_BAR_HEIGHTS;
  const isCompletionAudioPlaying = ref(false);
  const isAcceptAudioPlaying = ref(false);
  const voicePopupShow = ref(false);
  const audioItem = ref(null);
  const acceptanceAttachmentPackageId = ref(null);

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

  /** 已有验收记录（对齐归档 taskCheckList → eqtrepaircheckdetail） */
  const checkRecordList = computed(() =>
    mapTaskCheckListForDisplay(taskDetail.value?.taskCheckList)
  );

  const maintItemCountText = computed(() =>
    t('repair.repairTaskMaintItemAdded', {
      count: (maintItems.value || []).length,
    })
  );

  const syncFormAudio = item => {
    audioItem.value = item;
    form.audioPath = item?.url || item?.filePath || '';
    form.audioDuration = item?.duration || '';
  };

  const clearFormAudio = () => {
    audioItem.value = null;
    form.audioPath = '';
    form.audioDuration = '';
  };

  /** 打开验收弹框前清空草稿，避免沿用上次内容 */
  const resetAcceptDraft = () => {
    form.acceptDesc = '';
    form.checkConclusion = 'QUALIFIED';
    form.acceptImages = [];
    clearFormAudio();
    isAcceptAudioPlaying.value = false;
  };

  const getFormAudioAttachment = () => audioItem.value?.attachment || null;

  /** 有关联隐患 id 但缺 code 时，拉取隐患详情补全单号 */
  const hydrateBugReportLabel = async () => {
    if (!form.bugReportId || form.bugReportLabel) {
      return;
    }
    try {
      const res = await API.hiddenDanger.getReportsInfo(form.bugReportId);
      const code = res?.data?.code || res?.data?.exceptionFaultCode || '';
      if (code) {
        form.bugReportLabel = code;
      }
    } catch (error) {
      console.error('[维修任务待验收] 补全隐患单号失败:', error);
    }
  };

  const applyDetailToForm = data => {
    try {
      const state = mapDetailToAcceptState(data, bugReportFallback?.value);
      Object.assign(form, state.form);
      // 显式写入，避免部分端上 Object.assign 对隐患字段未触发视图更新
      form.bugReportId = state.form.bugReportId || '';
      form.bugReportLabel = state.form.bugReportLabel || '';
      // 接口偶发 null，统一兜底数组，避免模板 .length 读错
      maintItems.value = state.maintItems || [];
      manHourList.value = state.manHourList || [];
      riskList.value = state.riskList || [];
      completionImages.value = state.completionImages || [];
      completionAudioUrl.value = state.completionAudioUrl || '';
      completionAudioDuration.value = state.completionAudioDuration || '';
      acceptanceAttachmentPackageId.value =
        data?.acceptanceAttachmentPackage?.id ?? null;
      if (!Array.isArray(form.acceptImages)) {
        form.acceptImages = [];
      }
      clearFormAudio();
      // 详情/列表 DTO 常只有隐患 id、没有 code，补拉单号
      hydrateBugReportLabel();
    } catch (error) {
      console.error('[维修任务待验收] 详情映射失败:', error);
      maintItems.value = [];
      manHourList.value = [];
      riskList.value = [];
      completionImages.value = [];
      completionAudioUrl.value = '';
      completionAudioDuration.value = '';
      form.acceptImages = [];
      clearFormAudio();
    }
  };

  watch(
    taskDetail,
    data => {
      applyDetailToForm(data);
    },
    { immediate: true }
  );

  onUnmounted(() => {
    audioRecorder.destroy();
  });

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
    const n = index + 1;
    // App 端 vue-i18n 命名插值常失效，H5 正常；replace 兜底避免露出 {index}
    return String(
      t('repair.repairPendingExecRepairerLabel', { index: n })
    ).replace(/\{index\}/g, String(n));
  };

  const onRiskControl = () => {
    openRiskControlShow(riskList.value, {
      failToast: t('repair.repairTaskRiskOpenFail'),
    });
  };

  const onCompletionAudioTap = () => {
    if (!completionAudioUrl.value) {
      showNoticeModal({
        title: t('repair.repairPendingExecVoicePending'),
        icon: 'none',
      });
      return;
    }
    isCompletionAudioPlaying.value = !isCompletionAudioPlaying.value;
    showNoticeModal({
      title: t('repair.repairPendingExecVoicePending'),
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
      showNoticeModal({
        title: t('repair.repairUploadMaxCount', {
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
        showNoticeModal({
          title: t('repair.repairPendingExecUploadPending'),
          icon: 'none',
        });
      },
    });
  };

  const openVoicePopup = () => {
    if (form.audioPath) {
      showNoticeModal({
        title: t('repair.repairPendingExecDeleteVoiceFirst'),
        icon: 'none',
      });
      return;
    }
    voicePopupShow.value = true;
  };

  const closeVoicePopup = () => {
    voicePopupShow.value = false;
  };

  const onVoicePopupConfirm = ({ text, audioItem: nextAudioItem }) => {
    if (typeof text === 'string') {
      form.acceptDesc = text;
    }
    if (nextAudioItem) {
      syncFormAudio(nextAudioItem);
    }
    voicePopupShow.value = false;
  };

  const onRecordAcceptVoice = () => {
    openVoicePopup();
  };

  const onAcceptAudioTap = () => {
    if (!form.audioPath) {
      return;
    }
    audioRecorder.play(form.audioPath);
  };

  const onDeleteAcceptAudio = () => {
    uni.showModal({
      title: t('common.tip'),
      content: t('repair.repairPendingExecConfirmDeleteVoice'),
      confirmColor: '#006fff',
      success: res => {
        if (!res.confirm) {
          return;
        }
        audioRecorder.stopPlayback();
        isAcceptAudioPlaying.value = false;
        clearFormAudio();
      },
    });
  };

  const onRemoveAcceptImage = index => {
    form.acceptImages.splice(index, 1);
  };

  const onPreviewAcceptImage = index => {
    const urls = form.acceptImages
      .map(item => resolvePendingExecImageUrl(item))
      .filter(Boolean);
    if (!urls.length) {
      return;
    }
    uni.previewImage({ urls, current: urls[index] || urls[0] });
  };

  const uploadFormAttachments = async uploadApi => {
    const images = normalizePendingExecImageItems(form.acceptImages);
    await uploadBugReportMedia(uploadApi, {
      images,
      audio: audioItem.value,
    });
    form.acceptImages = images;
    if (audioItem.value?.url) {
      syncFormAudio(audioItem.value);
    }
  };

  const buildFormAttachmentPackage = () => {
    const normalizedImages = normalizePendingExecImageItems(form.acceptImages);
    const built = buildAttachmentPackage({
      packageId:
        acceptanceAttachmentPackageId.value ??
        taskDetail.value?.acceptanceAttachmentPackage?.id ??
        null,
      orgId: orgId.value,
      images: normalizedImages,
      audioAttachment: getFormAudioAttachment(),
    });

    const currentImageNos = new Set(
      normalizedImages.map(item => item?.attachment?.no).filter(Boolean)
    );
    const mergedAttachments = [...built.attachments];

    for (const att of taskDetail.value?.acceptanceAttachmentPackage
      ?.attachments || []) {
      const type = String(att?.type || '').toLowerCase();
      if (type !== 'picture' && type !== 'image') {
        continue;
      }
      const no = att?.no || att?.url;
      if (!no || currentImageNos.has(no)) {
        continue;
      }
      const url = buildOssDownloadUrl(no);
      const stillVisible = normalizedImages.some(
        item =>
          item?.attachment?.no === no ||
          resolvePendingExecImageUrl(item) === url
      );
      if (!stillVisible) {
        continue;
      }
      mergedAttachments.push({
        id: att?.id ?? null,
        name: att?.name || att?.fileName || '',
        no,
        type: att?.type || 'picture',
        size: att?.size || att?.fileSize || 0,
        status: att?.status || 'success',
      });
      currentImageNos.add(no);
    }

    return {
      ...built,
      attachments: mergedAttachments,
    };
  };

  const validateBeforeSubmit = () => validateAcceptForm(form);

  const buildSubmitPayload = () =>
    buildAcceptSubmitPayload(
      taskDetail.value,
      form,
      buildFormAttachmentPackage()
    );

  /** 校验并返回提交 payload；校验失败返回 false */
  const handleSubmitAudit = () => {
    if (!validateBeforeSubmit()) {
      return false;
    }
    return buildSubmitPayload();
  };

  return {
    form,
    riskList,
    checkRecordList,
    audioBarHeights,
    isCompletionAudioPlaying,
    isAcceptAudioPlaying,
    voicePopupShow,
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
    openVoicePopup,
    closeVoicePopup,
    onVoicePopupConfirm,
    onRecordAcceptVoice,
    onAcceptAudioTap,
    onDeleteAcceptAudio,
    onRemoveAcceptImage,
    onPreviewAcceptImage,
    uploadFormAttachments,
    buildSubmitPayload,
    validateBeforeSubmit,
    handleSubmitAudit,
    resetAcceptDraft,
  };
}

