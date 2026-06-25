import { computed, reactive, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { PENDING_EXEC_MAX_IMAGE_COUNT } from '../utils/repair-pending-exec-constants.js';
import {
  createMaterialRow,
  createEmptyPendingExecForm,
  mapDetailToPendingExecState,
  validatePendingExecForm,
  buildPendingExecSubmitPayload,
} from '../utils/repair-pending-exec-form.js';
import {
  formatDisplayDatetime,
  parseDisplayDatetime,
} from '../utils/repair-list-format.js';
import { openRiskControlShow } from '../utils/risk-control-nav.js';

/**
 * 待执行页：审核 Tab 表单状态与页内交互
 * @param {import('vue').Ref<object|null>} taskDetail
 * @param {import('vue').Ref<string>} taskId
 * @param {import('vue').ComputedRef<string>} orgId
 */
export function useRepairPendingExecForm(taskDetail, taskId, orgId) {
  const { t: $t } = useI18n();

  const repairSectionExpanded = ref(true);
  const completionSectionExpanded = ref(true);
  const maintItems = ref([]);
  const manHourList = ref([]);
  const riskList = ref([]);

  const form = reactive(createEmptyPendingExecForm());

  const datetimePickerShow = ref(false);
  const datetimePickerValue = ref(Date.now());
  const datetimePickerField = ref('');
  const safetyLeaderPickerShow = ref(false);

  const maintItemCountText = computed(() =>
    $t('repair.repairTaskMaintItemAdded', { count: maintItems.value.length })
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

  const applyDetailToForm = data => {
    const state = mapDetailToPendingExecState(data);
    Object.assign(form, state.form);
    maintItems.value = state.maintItems;
    manHourList.value = state.manHourList;
    riskList.value = state.riskList;
  };

  watch(
    taskDetail,
    data => {
      applyDetailToForm(data);
    },
    { immediate: true }
  );

  const onRiskControl = () => {
    openRiskControlShow(riskList.value, {
      failToast: $t('repair.repairTaskRiskOpenFail'),
    });
  };

  const onSelectSafetyLeader = () => {
    if (!orgId.value) {
      uni.showToast({ title: $t('repair.repairTaskOrgMissing'), icon: 'none' });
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

  const openDatetimePicker = field => {
    datetimePickerField.value = field;
    const fieldMap = {
      planStartTime: form.planStartTime,
      planEndTime: form.planEndTime,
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
      ['planStartTime', 'planEndTime', 'actualStartTime', 'actualEndTime'].includes(
        datetimePickerField.value
      )
    ) {
      form[datetimePickerField.value] = text;
    }
    datetimePickerShow.value = false;
  };

  const onAddMaintItem = () => {
    uni.showToast({
      title: $t('repair.repairPendingExecSelectItemsPending'),
      icon: 'none',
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
    return $t('repair.repairPendingExecRepairerLabel', { index: index + 1 });
  };

  const onChooseImage = () => {
    const remain = PENDING_EXEC_MAX_IMAGE_COUNT - form.images.length;
    if (remain <= 0) {
      uni.showToast({
        title: $t('repair.repairUploadMaxCount', {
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
        form.images = form.images.concat(paths).slice(0, PENDING_EXEC_MAX_IMAGE_COUNT);
      },
      fail: () => {
        uni.showToast({
          title: $t('repair.repairPendingExecUploadPending'),
          icon: 'none',
        });
      },
    });
  };

  const onRecordVoice = () => {
    uni.showToast({
      title: $t('repair.repairPendingExecVoicePending'),
      icon: 'none',
    });
  };

  const onRemoveImage = index => {
    form.images.splice(index, 1);
  };

  const onPreviewImage = index => {
    if (!form.images.length) {
      return;
    }
    uni.previewImage({ urls: form.images, current: index });
  };

  const toggleRepairSection = () => {
    repairSectionExpanded.value = !repairSectionExpanded.value;
  };

  const toggleCompletionSection = () => {
    completionSectionExpanded.value = !completionSectionExpanded.value;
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
    });

  return {
    form,
    repairSectionExpanded,
    completionSectionExpanded,
    maintItems,
    manHourList,
    maintItemCountText,
    datetimePickerShow,
    datetimePickerValue,
    safetyLeaderPickerShow,
    safetyLeaderDefaultUser,
    onRiskControl,
    onSelectSafetyLeader,
    onSafetyLeaderConfirm,
    openDatetimePicker,
    onDatetimeConfirm,
    onAddMaintItem,
    onRemoveMaintItem,
    onAddMaterial,
    onRemoveMaterial,
    getRepairerLabel,
    onChooseImage,
    onRecordVoice,
    onRemoveImage,
    onPreviewImage,
    toggleRepairSection,
    toggleCompletionSection,
    validateBeforeSubmit,
    buildSubmitPayload,
  };
}
