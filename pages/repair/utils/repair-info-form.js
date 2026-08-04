
import { $t } from '@/locale';
import { mapRiskListFromDetail } from './risk-control-nav.js';
import {
  formatEquipmentLabel,
  getInOutLabel,
  getMajorLabel,
} from './repair-pending-exec-form.js';
import {
  formatDisplayDatetime,
  parseDisplayDatetime,
} from './repair-list-format.js';
import {
  EQUIPMENT_SELECTION_KEY,
  BUG_REPORT_SELECTION_KEY,
  isRepairExternalEntrust,
} from './repair-info-constants.js';

export {
  formatEquipmentLabel,
  getInOutLabel,
  getMajorLabel,
  formatDisplayDatetime,
  parseDisplayDatetime,
};

export function createEmptyRepairInfoForm() {
  return {
    bugReportLabel: '',
    bugReportId: '',
    relatedPlanLabel: '',
    relatedPlanId: '',
    equipmentLabel: '',
    equipmentId: '',
    maintDesc: '',
    inOutLabel: '',
    inOutValue: '',
    serviceDeptLabel: '',
    serviceDeptId: '',
    serviceDeptUuid: '',
    specialtyLabel: '',
    specialtyValue: null,
    maintainerLabel: '',
    safetyLeaderLabel: '',
    safetyLeaderId: '',
    cooperateStaff: '',
    planStartTime: '',
    planEndTime: '',
  };
}

const formatEquipmentLabelFromBug = equipment => {
  const code = equipment?.code || '';
  const name = equipment?.name || '';
  if (code && name) {
    return `【${code}】${name}`;
  }
  return code || name || '';
};

/** 将详情接口数据映射为待派工表单状态 */
export function mapDetailToRepairInfoState(data) {
  if (!data) {
    return {
      form: createEmptyRepairInfoForm(),
      maintItems: [],
      maintainerList: [],
      riskList: [],
      selectedEquipment: null,
    };
  }

  const form = createEmptyRepairInfoForm();
  form.bugReportId = data.bugReport?.id || '';
  form.bugReportLabel =
    data.bugReport?.code || data.bugReport?.exceptionFaultCode || '';
  // 关联检修计划：有则展示编号，点击切到流程记录（无独立计划详情页）
  form.relatedPlanId = data.inspectPlan?.id || '';
  form.relatedPlanLabel = data.inspectPlan?.code || data.inspectPlan?.name || '';

  const equipment = data.equipment || null;
  form.equipmentId = equipment?.id || '';
  form.equipmentLabel = formatEquipmentLabel(equipment);
  form.maintDesc = data.maintDesc || '';

  const riskList = mapRiskListFromDetail(data);

  form.inOutValue = data.entrustType || '';
  form.inOutLabel = getInOutLabel(data.entrustType);

  if (data.department?.name) {
    form.serviceDeptLabel = data.department.name;
    form.serviceDeptId = data.department.id || '';
    form.serviceDeptUuid = data.department.uuid || '';
  } else if (data.supplier?.name) {
    form.serviceDeptLabel = data.supplier.name;
    form.serviceDeptId = data.supplier.id || '';
    form.serviceDeptUuid = '';
  }

  form.specialtyValue = data.major || null;
  form.specialtyLabel = getMajorLabel(data.major);

  const maintainerList = (data.accountList || [])
    .filter(row => row && row.id)
    .map(row => ({
      id: row.id,
      personName: row.personName || row.name || '',
      name: row.personName || row.name || '',
    }));

  form.maintainerLabel = maintainerList
    .map(row => row.personName || row.name || '')
    .filter(Boolean)
    .join(',');

  form.safetyLeaderLabel = data.headOfSecurityAccount?.personName || '';
  form.safetyLeaderId = data.headOfSecurityAccount?.id || '';
  // 配合人员字段为 cooperateWithStaff；accountNames 属于维修人展示串
  form.cooperateStaff = data.cooperateWithStaff || '';

  // 对齐归档 getDetail：待派工默认计划开始=今天、结束=明天
  let scheduleStart = data.scheduleStartDate;
  let scheduleEnd = data.scheduleEndDate;
  if (data.status === 'XINJIAN') {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    scheduleStart = today.getTime();
    scheduleEnd = tomorrow.getTime();
  }
  form.planStartTime = formatDisplayDatetime(scheduleStart);
  form.planEndTime = formatDisplayDatetime(scheduleEnd);

  const maintItems = (data.taskItemList || []).map((row, index) => ({
    ...row,
    localKey: row.id || `detail-${index}`,
    itemName: row.itemName || row.name || '',
    qaStandard: row.qaStandard || '',
    workerCount: row.workerCount ?? null,
    workHour: row.workHour ?? null,
    taskMaterialList: (row.taskMaterialList || []).map((mat, matIndex) => ({
      ...mat,
      localKey: mat.id || mat.localKey || `detail-mat-${index}-${matIndex}`,
      materialId: mat.materialId || mat.material?.id || '',
      materialCode: mat.materialCode || mat.material?.code || mat.code || '',
      materialName: mat.materialName || mat.material?.name || mat.name || '',
      realUsage:
        mat.realUsage != null && mat.realUsage !== ''
          ? String(mat.realUsage)
          : mat.quantity != null && mat.quantity !== ''
            ? String(mat.quantity)
            : '0',
    })),
  }));

  return {
    form,
    maintItems,
    maintainerList,
    riskList,
    selectedEquipment: equipment,
  };
}

export function validateRepairInfoForm(
  form,
  maintainerList,
  { requireMaintainer = true } = {}
) {
  if (!form.equipmentId && !form.equipmentLabel) {
    showNoticeModal({
      title: $t('repair.repairTaskValidateEquipment'),
      icon: 'none',
    });
    return false;
  }
  if (!String(form.maintDesc || '').trim()) {
    showNoticeModal({
      title: $t('repair.repairTaskValidateMaintDesc'),
      icon: 'none',
    });
    return false;
  }
  if (!form.inOutValue) {
    showNoticeModal({
      title: $t('repair.repairTaskValidateInOut'),
      icon: 'none',
    });
    return false;
  }
  // 对齐归档：内部校验维修人，外部（委外）不强制；外部须选服务单位
  if (isRepairExternalEntrust(form.inOutValue) && !form.serviceDeptId) {
    showNoticeModal({
      title: $t('repair.repairTaskValidateSupplier'),
      icon: 'none',
    });
    return false;
  }
  if (
    requireMaintainer &&
    form.inOutValue === 'NEIBU' &&
    !maintainerList.length
  ) {
    showNoticeModal({
      title: $t('repair.repairTaskValidateMaintainer'),
      icon: 'none',
    });
    return false;
  }
  const scheduleStart = parseDisplayDatetime(form.planStartTime);
  const scheduleEnd = parseDisplayDatetime(form.planEndTime);
  if (scheduleStart != null && scheduleEnd != null && scheduleStart >= scheduleEnd) {
    showNoticeModal({
      title: $t('common.endTimeAfterStartTime'),
      icon: 'none',
    });
    return false;
  }
  return true;
}

/** 合并表单修改到详情实体后提交 update */
export function buildRepairInfoSavePayload({
  taskDetail,
  taskId,
  form,
  maintItems,
  maintainerList,
  riskList,
  selectedEquipment,
}) {
  const base = taskDetail ? { ...taskDetail } : { id: taskId };
  base.maintDesc = String(form.maintDesc || '').trim();
  base.entrustType = form.inOutValue;
  base.major = form.specialtyValue || null;
  base.cooperateWithStaff = form.cooperateStaff || '';
  base.accountNames = maintainerList
    .map(row => row.personName || row.name || '')
    .filter(Boolean)
    .join(',');
  base.taskItemList = maintItems;
  base.riskList = riskList;

  const scheduleStart = parseDisplayDatetime(form.planStartTime);
  const scheduleEnd = parseDisplayDatetime(form.planEndTime);
  if (scheduleStart) {
    base.scheduleStartDate = scheduleStart;
  }
  if (scheduleEnd) {
    base.scheduleEndDate = scheduleEnd;
  }

  if (selectedEquipment) {
    base.equipment = selectedEquipment;
  } else if (form.equipmentId) {
    base.equipment = { ...(base.equipment || {}), id: form.equipmentId };
  }

  if (form.bugReportId) {
    base.bugReport = {
      ...(base.bugReport || {}),
      id: form.bugReportId,
      code: form.bugReportLabel,
    };
  }

  base.headOfSecurityAccount = form.safetyLeaderId
    ? {
        ...(base.headOfSecurityAccount || {}),
        id: form.safetyLeaderId,
        personName: form.safetyLeaderLabel,
      }
    : base.headOfSecurityAccount;

  base.accountList = maintainerList.map(row => ({
    id: row.id,
    personName: row.personName || row.name || '',
  }));

  if (form.inOutValue === 'NEIBU' && form.serviceDeptId) {
    base.department = {
      id: form.serviceDeptId,
      name: form.serviceDeptLabel,
      uuid: form.serviceDeptUuid || null,
    };
    base.supplier = null;
  } else if (isRepairExternalEntrust(form.inOutValue) && form.serviceDeptId) {
    base.supplier = { id: form.serviceDeptId, name: form.serviceDeptLabel };
    base.department = null;
  }

  return base;
}

/**
 * 扫码查设备：条件对齐设备选择页（OR code/name，value 为数组）
 */
export function buildEquipmentScanParams(orgId, keyword) {
  const children = [
    {
      property: 'orgId',
      value: [orgId],
      operator: 'EQ',
      connect: 'SINGLE',
      children: null,
    },
    {
      property: 'isDelete',
      value: [false],
      operator: 'EQ',
      connect: 'SINGLE',
      children: null,
    },
  ];
  const kw = (keyword || '').trim();
  if (kw) {
    children.push({
      property: null,
      value: null,
      type: null,
      operator: null,
      connect: 'OR',
      children: [
        {
          property: 'code',
          value: [kw],
          operator: 'LIKE',
          connect: 'SINGLE',
          children: null,
        },
        {
          property: 'name',
          value: [kw],
          operator: 'LIKE',
          connect: 'SINGLE',
          children: null,
        },
      ],
    });
  }
  return {
    page: {
      orders: [{ property: 'id', direction: 'ASC' }],
      page: 0,
      size: 10,
    },
    condition: {
      property: null,
      value: null,
      type: null,
      operator: null,
      connect: 'AND',
      children,
    },
    addition: {
      id: orgId,
      type: 'ORG',
    },
  };
}

/** 消费设备选择页回传的缓存 */
export function consumeEquipmentSelection() {
  const selection = uni.getStorageSync(EQUIPMENT_SELECTION_KEY);
  if (!selection) {
    return null;
  }
  uni.removeStorageSync(EQUIPMENT_SELECTION_KEY);
  const item = selection.item || selection;
  const label = selection.label || '';
  if (!item && !label) {
    return null;
  }
  return {
    equipment: item,
    equipmentLabel: label || item.name || '',
    equipmentId: item.id || '',
  };
}

/** 消费隐患单选择页回传的缓存 */
export function consumeBugReportSelection() {
  const selection = uni.getStorageSync(BUG_REPORT_SELECTION_KEY);
  if (!selection) {
    return null;
  }
  uni.removeStorageSync(BUG_REPORT_SELECTION_KEY);
  const item = selection.item;
  if (!item) {
    return null;
  }
  const result = {
    bugReportId: item.id || '',
    bugReportLabel:
      selection.label || item.code || item.exceptionFaultCode || '',
    maintDesc: '',
    equipment: null,
    equipmentId: '',
    equipmentLabel: '',
  };
  const equipment = item.equipment;
  if (equipment?.id) {
    result.equipment = equipment;
    result.equipmentId = equipment.id;
    result.equipmentLabel = formatEquipmentLabelFromBug(equipment);
  }
  const symptom = item.description || item.bugDesc || item.remark || '';
  if (symptom) {
    result.maintDesc = symptom;
  }
  return result;
}
