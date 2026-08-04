
import { computed, reactive, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import {
  SPECIALTY_OPTIONS,
  EQUIPMENT_SELECTION_KEY,
  BUG_REPORT_SELECTION_KEY,
  isRepairExternalEntrust,
} from '../utils/repair-info-constants.js';
import {
  createEmptyRepairInfoForm,
  mapDetailToRepairInfoState,
  validateRepairInfoForm,
  buildRepairInfoSavePayload,
  buildEquipmentScanParams,
  consumeEquipmentSelection,
  consumeBugReportSelection,
  formatDisplayDatetime,
  parseDisplayDatetime,
} from '../utils/repair-info-form.js';
import {
  consumeRiskControlSelection,
  openRiskControlByStatus,
} from '../utils/risk-control-nav.js';

/**
 * 维修任务详情（待派工）表单状态与页内交互
 * @param {import('vue').Ref} taskDetail
 * @param {import('vue').Ref} taskId
 * @param {import('vue').ComputedRef|import('vue').Ref} orgId
 * @param {{ openFlowTab?: () => void }} [options]
 */
export function useRepairInfoForm(taskDetail, taskId, orgId, options = {}) {
  const { t } = useI18n();
  const openFlowTab = options.openFlowTab;

  const hazardSectionExpanded = ref(true);
  const repairSectionExpanded = ref(true);
  const maintItems = ref([]);
  const maintItemPopupShow = ref(false);
  const editingMaintItem = ref(null);
  const materialSelectTick = ref(0);
  const selectedEquipment = ref(null);
  const maintainerList = ref([]);
  const riskList = ref([]);

  const form = reactive(createEmptyRepairInfoForm());

  const datetimePickerShow = ref(false);
  const datetimePickerValue = ref(Date.now());
  const datetimePickerField = ref('');
  const inOutPickerShow = ref(false);
  const specialtyPickerShow = ref(false);
  const safetyLeaderPickerShow = ref(false);
  const maintainerPickerShow = ref(false);
  const serviceDeptPickerShow = ref(false);

  const maintItemCountText = computed(() =>
    t('repair.repairTaskMaintItemAdded', { count: maintItems.value.length })
  );

  const serviceDeptPickerMode = computed(() =>
    isRepairExternalEntrust(form.inOutValue) ? 'supplier' : 'dept'
  );

  /** 内部且已选部门时按部门过滤维修人；未选则全员 */
  const maintainerFilterDepUuid = computed(() =>
    form.inOutValue === 'NEIBU' ? form.serviceDeptUuid || '' : ''
  );
  const maintainerFilterDepId = computed(() =>
    form.inOutValue === 'NEIBU' ? form.serviceDeptId || '' : ''
  );

  const specialtyPickerColumns = [SPECIALTY_OPTIONS];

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

  const maintainerDefaultUsers = computed(() => maintainerList.value.slice());

  /**
   * 关联了检修计划或缺陷时，设备/隐患只读（对齐用例「关联数据不可修改」）
   */
  const isLinkedRelatedData = computed(
    () =>
      Boolean(
        form.bugReportId ||
          form.bugReportLabel ||
          form.relatedPlanId ||
          form.relatedPlanLabel
      )
  );

  /**
   * 已落库工单（待派工详情）设备不可改选/扫码；仅新建未保存时可改
   * taskId / 详情 id / 已关联隐患或计划 任一成立即只读
   */
  const isEquipmentReadonly = computed(
    () =>
      Boolean(String(taskId.value || '').trim()) ||
      Boolean(taskDetail.value?.id) ||
      isLinkedRelatedData.value
  );

  /** 已有隐患单号：不可改绑，仅可进详情查看 */
  const canOpenBugDetail = computed(() => Boolean(form.bugReportId));

  /** 隐患单号禁止重新选择：已落库工单或已有关联单号 */
  const isBugReportReadonly = computed(
    () =>
      Boolean(String(taskId.value || '').trim()) ||
      Boolean(taskDetail.value?.id) ||
      Boolean(form.bugReportLabel)
  );

  const syncMaintainerLabel = () => {
    form.maintainerLabel = maintainerList.value
      .map(row => row.personName || row.name || '')
      .filter(Boolean)
      .join(',');
  };

  const applyDetailToForm = data => {
    const state = mapDetailToRepairInfoState(data);
    Object.assign(form, state.form);
    maintItems.value = state.maintItems;
    maintainerList.value = state.maintainerList;
    riskList.value = state.riskList;
    selectedEquipment.value = state.selectedEquipment;
  };

  watch(
    taskDetail,
    data => {
      applyDetailToForm(data);
    },
    { immediate: true }
  );

  const toggleHazardSection = () => {
    hazardSectionExpanded.value = !hazardSectionExpanded.value;
  };

  const toggleRepairSection = () => {
    repairSectionExpanded.value = !repairSectionExpanded.value;
  };

  const onSelectBugReport = () => {
    // 已有隐患：仅查看详情，不可改绑（对齐归档 openBugDetail）
    if (form.bugReportId) {
      uni.navigateTo({
        url: `/pages/hidden-danger-manage/hidden-danger-information?id=${form.bugReportId}`,
        fail: () => {
          showNoticeModal({
            title: t('repair.repairTaskOpenBugDetailFail'),
            icon: 'none',
          });
        },
      });
      return;
    }
    // 已落库待派工单 / 已有单号展示：禁止重新选择隐患
    if (isBugReportReadonly.value || isLinkedRelatedData.value) {
      return;
    }
    if (!orgId.value) {
      showNoticeModal({ title: t('common.orgMissing'), icon: 'none' });
      return;
    }
    uni.navigateTo({
      url: `/pages/repair/select-bug-repair?orgId=${orgId.value}&selectedId=`,
      fail: () => {
        showNoticeModal({
          title: t('repair.repairTaskOpenBugNoFail'),
          icon: 'none',
        });
      },
    });
  };

  /** 关联计划：无独立详情页时切到流程记录查看 INSPECTPLAN */
  const onRelatedPlan = () => {
    if (!form.relatedPlanId && !form.relatedPlanLabel) {
      return;
    }
    if (typeof openFlowTab === 'function') {
      openFlowTab();
    }
  };

  const onSelectEquipment = () => {
    // 待派工详情 / 关联计划或缺陷时设备不可改
    if (isEquipmentReadonly.value) {
      return;
    }
    const selectedId = selectedEquipment.value?.id || form.equipmentId || '';
    uni.navigateTo({
      url: `/pages/hidden-danger-manage/select-equitment?orgId=${orgId.value}&selectedId=${selectedId}`,
      fail: () => {
        showNoticeModal({
          title: t('repair.repairTaskOpenEquipmentFail'),
          icon: 'none',
        });
      },
    });
  };

  const refreshFormSelections = () => {
    // 设备/隐患只读时忽略回传的改绑结果
    if (!isEquipmentReadonly.value) {
      const equipmentSel = consumeEquipmentSelection();
      if (equipmentSel) {
        selectedEquipment.value = equipmentSel.equipment;
        form.equipmentLabel = equipmentSel.equipmentLabel;
        form.equipmentId = equipmentSel.equipmentId;
      }
    } else {
      uni.removeStorageSync(EQUIPMENT_SELECTION_KEY);
    }

    if (!isBugReportReadonly.value) {
      const bugSel = consumeBugReportSelection();
      if (bugSel) {
        form.bugReportId = bugSel.bugReportId;
        form.bugReportLabel = bugSel.bugReportLabel;
        if (bugSel.equipment) {
          selectedEquipment.value = bugSel.equipment;
          form.equipmentId = bugSel.equipmentId;
          form.equipmentLabel = bugSel.equipmentLabel || form.equipmentLabel;
        }
        if (bugSel.maintDesc && !form.maintDesc.trim()) {
          form.maintDesc = bugSel.maintDesc;
        }
      }
    } else {
      uni.removeStorageSync(BUG_REPORT_SELECTION_KEY);
    }

    const riskSelection = consumeRiskControlSelection();
    if (riskSelection) {
      riskList.value = riskSelection;
    }
    if (uni.getStorageSync('repairTaskMaterialSelection')) {
      materialSelectTick.value += 1;
    }
  };

  const onScanEquipment = () => {
    if (isEquipmentReadonly.value) {
      return;
    }
    uni.scanCode({
      scanType: ['qrCode'],
      success: async res => {
        const data = await API.shiftHandover.getChildEquipmentsOfTreeNode(
          buildEquipmentScanParams(orgId.value, res.result)
        );
        const rows = Array.isArray(data?.data) ? data.data : [];
        if (rows.length > 0) {
          selectedEquipment.value = rows[0];
          form.equipmentLabel = rows[0].name;
          form.equipmentId = rows[0].id;
        }
      },
      fail: error => {
        showNoticeModal({ title: error.errMsg, icon: 'none' });
      },
    });
  };

  const onRiskControl = () => {
    const status = taskDetail.value?.status || 'XINJIAN';
    openRiskControlByStatus(status, riskList.value, {
      failToast: t('repair.repairTaskRiskOpenFail'),
    });
  };

  const openInOutPicker = () => {
    inOutPickerShow.value = true;
  };

  const onInOutConfirm = item => {
    if (!item || typeof item !== 'object') {
      inOutPickerShow.value = false;
      return;
    }
    const prevInOut = form.inOutValue;
    form.inOutLabel = item.label;
    form.inOutValue = item.value;
    if (prevInOut !== item.value) {
      form.serviceDeptLabel = '';
      form.serviceDeptId = '';
      form.serviceDeptUuid = '';
      // 对齐归档 setDictionary：切换内外部时清空维修人
      maintainerList.value = [];
      syncMaintainerLabel();
    }
    inOutPickerShow.value = false;
  };

  const onSelectDepartment = () => {
    if (!orgId.value) {
      showNoticeModal({ title: t('common.orgMissing'), icon: 'none' });
      return;
    }
    if (!form.inOutValue) {
      showNoticeModal({
        title: t('repair.repairTaskSelectInOutFirst'),
        icon: 'none',
      });
      return;
    }
    serviceDeptPickerShow.value = true;
  };

  const onServiceDeptConfirm = dept => {
    if (dept) {
      const nextId = dept.id || '';
      if (String(nextId) !== String(form.serviceDeptId)) {
        maintainerList.value = [];
        syncMaintainerLabel();
      }
      form.serviceDeptId = nextId;
      form.serviceDeptLabel = dept.name || '';
      form.serviceDeptUuid = dept.uuid || '';
    }
    serviceDeptPickerShow.value = false;
  };

  const openSpecialtyPicker = () => {
    specialtyPickerShow.value = true;
  };

  const onSpecialtyConfirm = e => {
    const item = e?.value?.[0];
    if (item && typeof item === 'object') {
      form.specialtyLabel = item.label;
      form.specialtyValue = item.value ? item.value : null;
    }
    specialtyPickerShow.value = false;
  };

  const onSelectMaintainer = () => {
    if (!orgId.value) {
      showNoticeModal({ title: t('common.orgMissing'), icon: 'none' });
      return;
    }
    maintainerPickerShow.value = true;
  };

  const onMaintainerConfirm = users => {
    maintainerList.value = (users || [])
      .filter(user => user && user.id)
      .map(user => ({
        id: user.id,
        personName: user.personName || user.name || '',
        name: user.personName || user.name || '',
      }));
    syncMaintainerLabel();
    maintainerPickerShow.value = false;
  };

  /** 派工弹窗确认后回写维修人（作为下一节点处理人） */
  const applyMaintainerList = users => {
    maintainerList.value = (users || [])
      .filter(user => user && user.id)
      .map(user => ({
        id: user.id,
        personName: user.personName || user.name || '',
        name: user.personName || user.name || '',
      }));
    syncMaintainerLabel();
  };

  const getMaintainerList = () => maintainerList.value.slice();

  const validateForm = (opts = {}) =>
    validateRepairInfoForm(form, maintainerList.value, opts);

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

  const openDatetimePicker = field => {
    datetimePickerField.value = field;
    const currentText =
      field === 'planStartTime' ? form.planStartTime : form.planEndTime;
    const parsed = parseDisplayDatetime(currentText);
    datetimePickerValue.value = parsed || Date.now();
    datetimePickerShow.value = true;
  };

  const onDatetimeConfirm = e => {
    const ts = e?.value ?? datetimePickerValue.value;
    const text = formatDisplayDatetime(ts);
    if (datetimePickerField.value === 'planStartTime') {
      form.planStartTime = text;
    } else if (datetimePickerField.value === 'planEndTime') {
      form.planEndTime = text;
    }
    datetimePickerShow.value = false;
  };

  const onAddMaintItems = () => {
    editingMaintItem.value = null;
    maintItemPopupShow.value = true;
  };

  const onEditMaintItem = item => {
    editingMaintItem.value = item;
    maintItemPopupShow.value = true;
  };

  const onCloseMaintItemPopup = () => {
    maintItemPopupShow.value = false;
    editingMaintItem.value = null;
  };

  const onSaveMaintItem = item => {
    const idx = maintItems.value.findIndex(row => row.localKey === item.localKey);
    if (idx >= 0) {
      maintItems.value.splice(idx, 1, item);
    } else {
      maintItems.value.push(item);
    }
    onCloseMaintItemPopup();
  };

  const onDeleteMaintItem = ({ localKey }) => {
    maintItems.value = maintItems.value.filter(row => row.localKey !== localKey);
    onCloseMaintItemPopup();
  };

  const buildSavePayload = () =>
    buildRepairInfoSavePayload({
      taskDetail: taskDetail.value,
      taskId: taskId.value,
      form,
      maintItems: maintItems.value,
      maintainerList: maintainerList.value,
      riskList: riskList.value,
      selectedEquipment: selectedEquipment.value,
    });

  return {
    form,
    riskList,
    hazardSectionExpanded,
    repairSectionExpanded,
    maintItems,
    maintItemPopupShow,
    editingMaintItem,
    materialSelectTick,
    maintItemCountText,
    datetimePickerShow,
    datetimePickerValue,
    inOutPickerShow,
    specialtyPickerShow,
    safetyLeaderPickerShow,
    maintainerPickerShow,
    serviceDeptPickerShow,
    serviceDeptPickerMode,
    maintainerFilterDepUuid,
    maintainerFilterDepId,
    specialtyPickerColumns,
    safetyLeaderDefaultUser,
    maintainerDefaultUsers,
    isLinkedRelatedData,
    isEquipmentReadonly,
    isBugReportReadonly,
    canOpenBugDetail,
    toggleHazardSection,
    toggleRepairSection,
    onSelectBugReport,
    onRelatedPlan,
    onSelectEquipment,
    onScanEquipment,
    onRiskControl,
    openInOutPicker,
    onInOutConfirm,
    onSelectDepartment,
    onServiceDeptConfirm,
    openSpecialtyPicker,
    onSpecialtyConfirm,
    onSelectMaintainer,
    onMaintainerConfirm,
    applyMaintainerList,
    getMaintainerList,
    onSelectSafetyLeader,
    onSafetyLeaderConfirm,
    openDatetimePicker,
    onDatetimeConfirm,
    onAddMaintItems,
    onEditMaintItem,
    onCloseMaintItemPopup,
    onSaveMaintItem,
    onDeleteMaintItem,
    refreshFormSelections,
    validateForm,
    buildSavePayload,
  };
}
