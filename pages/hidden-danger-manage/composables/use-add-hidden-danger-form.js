
import { computed, reactive, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import {
  buildAttachmentPackage,
  collectChooseImagePaths,
  createLocalImageItem,
  resolveBugReportImageUrl,
  uploadBugReportMedia,
} from '../utils/bug-report-attachment.js';
import { createBugReportAudioRecorder } from '../utils/bug-report-audio.js';
import {
  ADD_HIDDEN_DANGER_MAX_IMAGE_COUNT,
  HIDDEN_DANGER_EQUIPMENT_SELECTION_KEY,
} from '../utils/add-hidden-danger-constants.js';
import {
  consumeHiddenDangerEquipmentSelection,
  createEmptyAddHiddenDangerForm,
  createSpecialtyOptions,
  formatAddHiddenDangerDatetime,
  formatEquipmentLabel,
  mapDetailToAddHiddenDangerState,
  parseDatetimeToTimestamp,
} from '../utils/add-hidden-danger-form.js';

/**
 * 隐患登记页：表单状态与页内交互（设备、时间、专业、症状与附件）
 * @param {import('vue').ComputedRef<string>} orgId
 */
export function useAddHiddenDangerForm(orgId) {
  const { t } = useI18n();

  const specialtyOptions = createSpecialtyOptions();
  const specialtyPickerColumns = [specialtyOptions];

  const isSectionExpanded = ref(true);
  const selectedEquipment = ref(null);
  const audioItem = ref(null);
  const isAudioPlaying = ref(false);
  const audioBarHeights = ['16rpx', '28rpx', '20rpx', '32rpx', '18rpx'];

  const form = reactive(createEmptyAddHiddenDangerForm());

  const datetimePickerShow = ref(false);
  const datetimePickerValue = ref(Date.now());
  const datetimePickerField = ref('');
  const specialtyPickerShow = ref(false);
  const voicePopupShow = ref(false);

  const hasEquipmentSelected = computed(
    () => !!(selectedEquipment.value?.id || form.equipment.id)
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

  const getFormAudioAttachment = () => audioItem.value?.attachment || null;

  const ensureEquipmentSelected = () => {
    if (!hasEquipmentSelected.value) {
      showNoticeModal({
        title: t('ehs.addSelectEquipmentFirst'),
        icon: 'none',
      });
      return false;
    }
    return true;
  };

  const applyEquipmentSelection = (item, label) => {
    selectedEquipment.value = item;
    form.equipmentLabel = label;
    form.equipment.id = item.id;
    form.equipment.name = item.name;
    fetchProcessSectionById(item.id);
  };

  const fetchProcessSectionById = async id => {
    const res = await API.hiddenDanger.getProcessSectionById({ id });
    if (res.status === 'success') {
      form.findAreaName = res.data.name;
    }
  };

  const applyDetailState = raw => {
    const state = mapDetailToAddHiddenDangerState(raw, specialtyOptions);
    selectedEquipment.value = state.selectedEquipment;
    Object.assign(form, state.form);
    if (state.audio) {
      syncFormAudio(state.audio);
    } else {
      clearFormAudio();
    }
    return {
      recordId: state.recordId,
      recordStatus: state.recordStatus,
      attachmentPackageId: state.attachmentPackageId,
    };
  };

  const resetFormFields = () => {
    selectedEquipment.value = null;
    Object.assign(form, createEmptyAddHiddenDangerForm());
    clearFormAudio();
  };

  const onSelectEquipment = () => {
    const selectedId = selectedEquipment.value?.id || '';
    uni.navigateTo({
      url: `/pages/hidden-danger-manage/select-equitment?orgId=${orgId.value}&selectedId=${selectedId}`,
      fail: () => {
        showNoticeModal({
          title: t('ehs.addOpenSelectEquipmentFailed'),
          icon: 'none',
        });
      },
    });
  };

  const consumeEquipmentSelection = () => {
    const picked = consumeHiddenDangerEquipmentSelection(
      HIDDEN_DANGER_EQUIPMENT_SELECTION_KEY
    );
    if (!picked) {
      return;
    }
    applyEquipmentSelection(picked.item, picked.label);
  };

  const onScanEquipment = () => {
    uni.scanCode({
      scanType: ['qrCode'],
      success: async res => {
        // 二维码原文即查询关键字：优先按设备编号 code，接口同时支持 RFID（与「扫一扫」一致）
        const code = String(res?.result || '').trim();
        if (!code) {
          showNoticeModal({
            title: t('ehs.addScanEquipmentNotFound'),
            icon: 'none',
          });
          return;
        }
        try {
          const apiRes = await API.repair.queryEquipmentByCodeOrRfid({ code });
          const payload = apiRes?.data ?? apiRes;
          const eq = Array.isArray(payload) ? payload[0] : payload;
          if (eq?.id) {
            // 扫码与手动选择统一为「[编号] 名称」
            applyEquipmentSelection(eq, formatEquipmentLabel(eq));
            return;
          }
          showNoticeModal({
            title: t('ehs.addScanEquipmentNotFound'),
            icon: 'none',
          });
        } catch (err) {
          console.error('[add-hidden-danger] scan equipment failed', err);
          showNoticeModal({
            title: t('ehs.addScanEquipmentNotFound'),
            icon: 'none',
          });
        }
      },
      fail: error => {
        showNoticeModal({ title: error.errMsg, icon: 'none' });
      },
    });
  };

  const openDatetimePicker = field => {
    if (!ensureEquipmentSelected()) {
      return;
    }
    datetimePickerField.value = field;
    const raw = field === 'findDate' ? form.findDate : form.expectDate;
    const parsed = parseDatetimeToTimestamp(raw);
    datetimePickerValue.value = parsed != null ? parsed : Date.now();
    datetimePickerShow.value = true;
  };

  const onDatetimeConfirm = e => {
    const ts = e?.value ?? datetimePickerValue.value;
    const timestamp = parseDatetimeToTimestamp(ts);
    const findTimestamp = parseDatetimeToTimestamp(form.findDate);
    const expectTimestamp = parseDatetimeToTimestamp(form.expectDate);

    // 期望处理时间不能早于当前时间
    if (
      datetimePickerField.value === 'expectDate' &&
      timestamp != null &&
      timestamp < Date.now()
    ) {
      showNoticeModal({
        title: t('ehs.addExpectedTimeNotBeforeNow'),
        icon: 'none',
      });
      return;
    }

    if (
      (datetimePickerField.value === 'expectDate' &&
        timestamp != null &&
        findTimestamp != null &&
        timestamp <= findTimestamp) ||
      (datetimePickerField.value === 'findDate' &&
        timestamp != null &&
        expectTimestamp != null &&
        timestamp >= expectTimestamp)
    ) {
      showNoticeModal({
        title: t('ehs.addExpectedTimeAfterFindTime'),
        icon: 'none',
      });
      return;
    }

    const text = formatAddHiddenDangerDatetime(ts);
    if (datetimePickerField.value === 'findDate') {
      form.findDate = text;
    } else if (datetimePickerField.value === 'expectDate') {
      form.expectDate = text;
    }
    datetimePickerShow.value = false;
  };

  const openSpecialtyPicker = () => {
    if (!ensureEquipmentSelected()) {
      return;
    }
    specialtyPickerShow.value = true;
  };

  const onSpecialtyConfirm = e => {
    const item = e?.value?.[0];
    if (item && typeof item === 'object') {
      form.specialty = item.label;
      form.major = item.value ? item.value : null;
    }
    specialtyPickerShow.value = false;
  };

  const audioRecorder = createBugReportAudioRecorder({
    onPlayStateChange: playing => {
      isAudioPlaying.value = playing;
    },
  });

  const openVoicePopup = () => {
    if (!ensureEquipmentSelected()) {
      return;
    }
    if (form.audioPath) {
      showNoticeModal({
        title: t('ehs.addDeleteExistingVoiceFirst'),
        icon: 'none',
      });
      return;
    }
    voicePopupShow.value = true;
  };

  const closeVoicePopup = () => {
    voicePopupShow.value = false;
  };

  const onVoicePopupConfirm = ({ text, audioItem }) => {
    if (typeof text === 'string') {
      form.description = text;
    }
    if (audioItem) {
      syncFormAudio(audioItem);
    }
    voicePopupShow.value = false;
  };

  const onAudioTap = () => {
    if (!form.audioPath) {
      return;
    }
    audioRecorder.play(
      form.audioPath,
      audioItem.value?.rawFilePath || ''
    );
  };

  const onDeleteAudio = () => {
    uni.showModal({
      title: t('common.tip'),
      content: t('ehs.addConfirmDelete'),
      confirmColor: '#006fff',
      success: res => {
        if (!res.confirm) {
          return;
        }
        audioRecorder.stopPlayback();
        isAudioPlaying.value = false;
        clearFormAudio();
      },
    });
  };

  const destroyFormResources = () => {
    audioRecorder.destroy();
  };

  const onChooseImage = () => {
    if (!ensureEquipmentSelected()) {
      return;
    }
    const remain = ADD_HIDDEN_DANGER_MAX_IMAGE_COUNT - form.images.length;
    if (remain <= 0) {
      showNoticeModal({
        title: t('ehs.maxImages', {
          count: ADD_HIDDEN_DANGER_MAX_IMAGE_COUNT,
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
        const tempFiles = Array.isArray(res.tempFiles) ? res.tempFiles : [];
        let paths = collectChooseImagePaths(res, remain);
        if (!paths.length && Array.isArray(res.tempFilePaths)) {
          paths = res.tempFilePaths.filter(Boolean).slice(0, remain);
        }
        const newItems = paths.map((path, index) => {
          const file = tempFiles[index];
          return createLocalImageItem(path, file?.name);
        });
        form.images = form.images
          .concat(newItems)
          .slice(0, ADD_HIDDEN_DANGER_MAX_IMAGE_COUNT);
      },
    });
  };

  const onRemoveImage = index => {
    form.images.splice(index, 1);
  };

  const onPreviewImage = index => {
    const urls = form.images
      .map(item => resolveBugReportImageUrl(item))
      .filter(Boolean);
    uni.previewImage({ urls, current: urls[index] || urls[0] });
  };

  const uploadFormAttachments = async uploadApi => {
    await uploadBugReportMedia(uploadApi, {
      images: form.images,
      audio: audioItem.value,
    });
    if (audioItem.value?.url) {
      syncFormAudio(audioItem.value);
    }
  };

  const buildFormAttachmentPackage = ({ packageId, orgId: oid }) =>
    buildAttachmentPackage({
      packageId,
      orgId: oid,
      images: form.images,
      audioAttachment: getFormAudioAttachment(),
    });

  return {
    form,
    selectedEquipment,
    isSectionExpanded,
    hasEquipmentSelected,
    specialtyPickerColumns,
    datetimePickerShow,
    datetimePickerValue,
    datetimePickerField,
    specialtyPickerShow,
    voicePopupShow,
    isAudioPlaying,
    audioBarHeights,
    resolveBugReportImageUrl,
    ensureEquipmentSelected,
    applyDetailState,
    resetFormFields,
    syncFormAudio,
    clearFormAudio,
    audioItem,
    onSelectEquipment,
    consumeEquipmentSelection,
    onScanEquipment,
    openDatetimePicker,
    onDatetimeConfirm,
    openSpecialtyPicker,
    onSpecialtyConfirm,
    openVoicePopup,
    closeVoicePopup,
    onVoicePopupConfirm,
    onAudioTap,
    onDeleteAudio,
    onChooseImage,
    onRemoveImage,
    onPreviewImage,
    uploadFormAttachments,
    buildFormAttachmentPackage,
    destroyFormResources,
  };
}
