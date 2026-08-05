import { computed, onUnmounted, reactive, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user';
import { PENDING_EXEC_MAX_IMAGE_COUNT } from '../utils/repair-pending-exec-constants.js';
import { COMPLETION_AUDIO_BAR_HEIGHTS } from '../utils/repair-pending-accept-constants.js';
import {
  createMaterialRow,
  createEmptyPendingExecForm,
  mapDetailToPendingExecState,
  validatePendingExecForm,
  buildPendingExecSubmitPayload,
} from '../utils/repair-pending-exec-form.js';
import {
  buildAttachmentPackage,
  normalizePendingExecImageItems,
  resolvePendingExecImageUrl,
  uploadBugReportMedia,
} from '../utils/repair-pending-exec-attachment.js';
import {
  formatDisplayDatetime,
  parseDisplayDatetime,
} from '../utils/repair-list-format.js';
import { openRiskControlShow } from '../utils/risk-control-nav.js';
import {
  canChangeRepairPersons,
  hasRepairAccountListChanged,
  mapAccountListToPickerUsers,
} from '../utils/repair-task-transfer.js';
import { createVoiceInputRecorder } from '@/utils/voice-input-recorder.js';
import { buildOssDownloadUrl } from '@/utils/attachment.js';

/**
 * 待执行页：审核 Tab 表单状态与页内交互
 * @param {import('vue').Ref<object|null>} taskDetail
 * @param {import('vue').Ref<string>} taskId
 * @param {import('vue').ComputedRef<string>} orgId
 */
export function useRepairPendingExecForm(taskDetail, taskId, orgId) {
  const { t } = useI18n();
  const userStore = userInfoStore();
  const audioRecorder = createVoiceInputRecorder();

  const repairSectionExpanded = ref(true);
  const completionSectionExpanded = ref(true);
  const maintItems = ref([]);
  const manHourList = ref([]);
  const riskList = ref([]);
  const attachmentPackageId = ref(null);
  const audioItem = ref(null);
  const isAudioPlaying = ref(false);
  const voicePopupShow = ref(false);
  const audioBarHeights = COMPLETION_AUDIO_BAR_HEIGHTS;
  const maintItemPopupShow = ref(false);
  const editingMaintItem = ref(null);
  const materialSelectTick = ref(0);

  const form = reactive(createEmptyPendingExecForm());

  const datetimePickerShow = ref(false);
  const datetimePickerValue = ref(Date.now());
  const datetimePickerField = ref('');
  const safetyLeaderPickerShow = ref(false);
  /** 变更维修人弹窗（对齐归档 clickChange） */
  const maintainerPickerShow = ref(false);
  const isChangingMaintainer = ref(false);

  const maintItemCountText = computed(() =>
    t('repair.repairTaskMaintItemAdded', { count: maintItems.value.length })
  );

  const safetyLeaderDefaultUser = computed(() => {
    if (!form.safetyLeaderId) {
      return null;
    }
    return {
      id: form.safetyLeaderId,
      personName: form.safetyLeaderLabel,
      name: form.safetyLeaderLabel,
    };
  });

  /** 内部 + 待执行 + 负责人和/或维修人可改 */
  const canChangeMaintainer = computed(() =>
    canChangeRepairPersons(taskDetail.value, userStore.userInfo)
  );

  const maintainerDefaultUsers = computed(() =>
    mapAccountListToPickerUsers(taskDetail.value?.accountList)
  );

  const maintainerFilterDepUuid = computed(
    () => taskDetail.value?.department?.uuid || ''
  );

  const maintainerFilterDepId = computed(
    () => taskDetail.value?.department?.id || ''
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
      console.error('[维修任务待执行] 补全隐患单号失败:', error);
    }
  };

  const applyDetailToForm = data => {
    const state = mapDetailToPendingExecState(data);
    Object.assign(form, state.form);
    maintItems.value = state.maintItems;
    manHourList.value = state.manHourList;
    riskList.value = state.riskList;
    attachmentPackageId.value = state.attachmentPackageId;
    if (state.completionAudio) {
      syncFormAudio(state.completionAudio);
    } else {
      clearFormAudio();
    }
    hydrateBugReportLabel();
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

  const onRiskControl = () => {
    openRiskControlShow(riskList.value, {
      failToast: t('repair.repairTaskRiskOpenFail'),
    });
  };

  const onSelectSafetyLeader = () => {
    if (!orgId.value) {
      showNoticeModal({ title: t('common.orgMissing'), icon: 'none' });
      return;
    }
    safetyLeaderPickerShow.value = true;
  };

  const onSafetyLeaderConfirm = users => {
    const user = users && users[0];
    if (user) {
      form.safetyLeaderId = user.id || '';
      form.safetyLeaderLabel = user.personName || user.name || '';
    }
    safetyLeaderPickerShow.value = false;
  };

  /** 点击维修人：弹出多选，确认后调 changeTaskRepairList（对齐归档 clickChange） */
  const onSelectMaintainer = () => {
    if (!canChangeMaintainer.value) {
      return;
    }
    if (!orgId.value) {
      showNoticeModal({ title: t('common.orgMissing'), icon: 'none' });
      return;
    }
    maintainerPickerShow.value = true;
  };

  const reloadTaskDetail = async () => {
    const res = await API.repair.getRepairTaskDetail(taskId.value);
    const data = res?.data ?? res;
    if (!data?.id) {
      throw new Error('empty detail');
    }
    taskDetail.value = data;
  };

  const onMaintainerConfirm = async users => {
    const nextList = (users || []).filter(user => user && user.id);
    if (!nextList.length) {
      showNoticeModal({
        title: t('repair.repairTaskValidateMaintainer'),
        icon: 'none',
      });
      return;
    }
    const prevList = taskDetail.value?.accountList || [];
    if (!hasRepairAccountListChanged(prevList, nextList)) {
      maintainerPickerShow.value = false;
      return;
    }
    if (isChangingMaintainer.value || !taskId.value) {
      return;
    }
    isChangingMaintainer.value = true;
    uni.showLoading({ title: t('repair.repairTaskSaving'), mask: true });
    try {
      const res = await API.repair.changeRepairTaskPersons({
        id: taskId.value,
        employeeIds: nextList.map(user => user.id),
      });
      if (res?.status !== 'success') {
        throw new Error(res?.message || res?.msg || 'change failed');
      }
      maintainerPickerShow.value = false;
      await reloadTaskDetail();
      showNoticeModal({
        title: t('repair.repairChangeMaintainerSuccess'),
        icon: 'success',
      });
    } catch (error) {
      console.error('[维修任务待执行] 变更维修人失败:', error);
      showNoticeModal({
        title:
          error?.message ||
          error?.msg ||
          t('repair.repairChangeMaintainerFail'),
        icon: 'none',
      });
    } finally {
      uni.hideLoading();
      isChangingMaintainer.value = false;
    }
  };

  const openDatetimePicker = field => {
    // 待执行仅允许改实际开始/结束；计划时间只读（字段权限）
    if (field !== 'actualStartTime' && field !== 'actualEndTime') {
      return;
    }
    datetimePickerField.value = field;
    const fieldMap = {
      actualStartTime: form.actualStartTime,
      actualEndTime: form.actualEndTime,
    };
    const parsed = parseDisplayDatetime(fieldMap[field] || '');
    datetimePickerValue.value = parsed || Date.now();
    datetimePickerShow.value = true;
  };

  const onDatetimeConfirm = e => {
    const ts = e?.value ?? datetimePickerValue.value;
    const text = formatDisplayDatetime(ts);
    if (
      datetimePickerField.value === 'actualStartTime' ||
      datetimePickerField.value === 'actualEndTime'
    ) {
      form[datetimePickerField.value] = text;
    }
    datetimePickerShow.value = false;
  };

  const onAddMaintItem = () => {
    editingMaintItem.value = null;
    maintItemPopupShow.value = true;
  };

  const onCloseMaintItemPopup = () => {
    maintItemPopupShow.value = false;
    editingMaintItem.value = null;
  };

  const onSaveMaintItem = item => {
    const idx = maintItems.value.findIndex(
      row => row.localKey === item.localKey
    );
    if (idx >= 0) {
      maintItems.value.splice(idx, 1, item);
    } else {
      maintItems.value.push(item);
    }
    onCloseMaintItemPopup();
  };

  const onDeleteMaintItem = ({ localKey }) => {
    maintItems.value = maintItems.value.filter(
      row => row.localKey !== localKey
    );
    onCloseMaintItemPopup();
  };

  const consumeInlineMaterialSelection = () => {
    const selection = uni.getStorageSync('repairTaskMaterialSelection');
    if (!selection?.item) {
      return;
    }
    if (
      selection.itemIndex === '' ||
      selection.itemIndex == null ||
      selection.matIndex === '' ||
      selection.matIndex == null
    ) {
      return;
    }
    uni.removeStorageSync('repairTaskMaterialSelection');
    const itemIdx = Number(selection.itemIndex);
    const matIdx = Number(selection.matIndex);
    if (!Number.isFinite(itemIdx) || !Number.isFinite(matIdx)) {
      return;
    }
    const maintItem = maintItems.value[itemIdx];
    const row = maintItem?.taskMaterialList?.[matIdx];
    if (!row) {
      return;
    }
    const picked = selection.item;
    row.materialId = picked.id || '';
    row.materialCode = picked.code || '';
    row.materialName = selection.label || picked.name || picked.code || '';
    // 与归档 collapse 一致：物料以嵌套 material 对象提交
    row.material = {
      ...(picked || {}),
      id: row.materialId,
      code: row.materialCode,
      name: row.materialName,
    };
  };

  /** 从选择物料页回传：弹窗打开时交给 popup，否则更新列表内联行 */
  const refreshMaterialSelection = () => {
    const selection = uni.getStorageSync('repairTaskMaterialSelection');
    if (!selection?.item) {
      return;
    }
    if (maintItemPopupShow.value) {
      materialSelectTick.value += 1;
      return;
    }
    if (selection.itemIndex === '' || selection.itemIndex == null) {
      return;
    }
    consumeInlineMaterialSelection();
  };

  const onSelectMaterial = (itemIdx, matIdx) => {
    if (!orgId.value) {
      showNoticeModal({ title: t('common.orgMissing'), icon: 'none' });
      return;
    }
    const row = maintItems.value[itemIdx]?.taskMaterialList?.[matIdx];
    const selectedId = row?.materialId || '';
    uni.navigateTo({
      url: `/pages/repair/select-material?orgId=${orgId.value}&matIndex=${matIdx}&itemIndex=${itemIdx}&selectedId=${selectedId}`,
      fail: () => {
        showNoticeModal({
          title: t('repair.repairTaskSelectMaterialOpenFail'),
          icon: 'none',
        });
      },
    });
  };

  const onRemoveMaintItem = index => {
    maintItems.value.splice(index, 1);
  };

  const onAddMaterial = itemIndex => {
    const item = maintItems.value[itemIndex];
    if (!item) {
      return;
    }
    if (!item.taskMaterialList) {
      item.taskMaterialList = [];
    }
    item.taskMaterialList.push(createMaterialRow());
  };

  const onRemoveMaterial = (itemIndex, matIndex) => {
    const item = maintItems.value[itemIndex];
    if (!item?.taskMaterialList) {
      return;
    }
    item.taskMaterialList.splice(matIndex, 1);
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

  const onChooseImage = () => {
    const remain = PENDING_EXEC_MAX_IMAGE_COUNT - form.images.length;
    if (remain <= 0) {
      showNoticeModal({
        title: t('repair.repairUploadMaxCount', {
          count: PENDING_EXEC_MAX_IMAGE_COUNT,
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
        form.images = form.images
          .concat(paths)
          .slice(0, PENDING_EXEC_MAX_IMAGE_COUNT);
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
      form.completeDesc = text;
    }
    if (nextAudioItem) {
      syncFormAudio(nextAudioItem);
    }
    voicePopupShow.value = false;
  };

  const onRecordVoice = () => {
    openVoicePopup();
  };

  const onAudioTap = () => {
    if (!form.audioPath) {
      return;
    }
    audioRecorder.play(form.audioPath);
  };

  const onDeleteAudio = () => {
    uni.showModal({
      title: t('common.tip'),
      content: t('repair.repairPendingExecConfirmDeleteVoice'),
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

  const onRemoveImage = index => {
    form.images.splice(index, 1);
  };

  const onPreviewImage = index => {
    const urls = form.images
      .map(item => resolvePendingExecImageUrl(item))
      .filter(Boolean);
    if (!urls.length) {
      return;
    }
    uni.previewImage({ urls, current: urls[index] || urls[0] });
  };

  const toggleRepairSection = () => {
    repairSectionExpanded.value = !repairSectionExpanded.value;
  };

  const toggleCompletionSection = () => {
    completionSectionExpanded.value = !completionSectionExpanded.value;
  };

  const uploadFormAttachments = async uploadApi => {
    const images = normalizePendingExecImageItems(form.images);
    await uploadBugReportMedia(uploadApi, {
      images,
      audio: audioItem.value,
    });
    form.images = images;
    if (audioItem.value?.url) {
      syncFormAudio(audioItem.value);
    }
  };

  const buildFormAttachmentPackage = () => {
    const normalizedImages = normalizePendingExecImageItems(form.images);
    const built = buildAttachmentPackage({
      packageId:
        attachmentPackageId.value ??
        taskDetail.value?.attachmentPackage?.id ??
        null,
      orgId: orgId.value,
      images: normalizedImages,
      audioAttachment: getFormAudioAttachment(),
    });

    const currentImageNos = new Set(
      normalizedImages.map(item => item?.attachment?.no).filter(Boolean)
    );
    const mergedAttachments = [...built.attachments];

    for (const att of taskDetail.value?.attachmentPackage?.attachments || []) {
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

  const validateBeforeSubmit = () =>
    validatePendingExecForm(form, maintItems.value);

  const buildSubmitPayload = () =>
    buildPendingExecSubmitPayload({
      taskDetail: taskDetail.value,
      taskId: taskId.value,
      form,
      maintItems: maintItems.value,
      manHourList: manHourList.value,
      riskList: riskList.value,
      attachmentPackage: buildFormAttachmentPackage(),
    });

  return {
    form,
    riskList,
    repairSectionExpanded,
    completionSectionExpanded,
    maintItems,
    manHourList,
    maintItemCountText,
    datetimePickerShow,
    datetimePickerValue,
    datetimePickerField,
    safetyLeaderPickerShow,
    safetyLeaderDefaultUser,
    maintainerPickerShow,
    canChangeMaintainer,
    maintainerDefaultUsers,
    maintainerFilterDepUuid,
    maintainerFilterDepId,
    voicePopupShow,
    isAudioPlaying,
    audioBarHeights,
    maintItemPopupShow,
    editingMaintItem,
    materialSelectTick,
    onRiskControl,
    onSelectSafetyLeader,
    onSafetyLeaderConfirm,
    onSelectMaintainer,
    onMaintainerConfirm,
    openDatetimePicker,
    onDatetimeConfirm,
    onAddMaintItem,
    onCloseMaintItemPopup,
    onSaveMaintItem,
    onDeleteMaintItem,
    onSelectMaterial,
    refreshMaterialSelection,
    onRemoveMaintItem,
    onAddMaterial,
    onRemoveMaterial,
    getRepairerLabel,
    onChooseImage,
    openVoicePopup,
    closeVoicePopup,
    onVoicePopupConfirm,
    onRecordVoice,
    onAudioTap,
    onDeleteAudio,
    onRemoveImage,
    onPreviewImage,
    toggleRepairSection,
    toggleCompletionSection,
    uploadFormAttachments,
    validateBeforeSubmit,
    buildSubmitPayload,
  };
}

