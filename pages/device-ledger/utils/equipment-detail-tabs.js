import { formatEquipmentDate } from './equipment-detail.js';

/** 与旧版 Constance.pageSize 一致（constance.js = 10） */
export const DETAIL_TAB_PAGE_SIZE = 10;

function eqCondition(property, value, operator = 'EQ') {
  return {
    property,
    value: Array.isArray(value) ? value : [value],
    operator,
    connect: 'SINGLE',
    children: null,
  };
}

function buildWebRequest(orgId, children, pageNo, pageSize, orders, addition) {
  return {
    ...(addition ? { addition } : {}),
    page: {
      orders,
      page: pageNo,
      size: pageSize,
    },
    condition: {
      property: null,
      value: null,
      type: null,
      operator: null,
      connect: 'AND',
      children: [
        eqCondition('orgId', orgId),
        eqCondition('isDelete', false),
        ...children,
      ],
    },
  };
}

function joinValue(a, b) {
  const left = a === undefined || a === null ? '' : String(a);
  const right = b === undefined || b === null ? '' : String(b);
  return `${left}${right}`.trim() || '—';
}

export function mapSopPatrolRows(list) {
  return (list || []).map((item, index) => ({
    id: item.id || `sop-patrol-${index}`,
    rows: [
      { labelKey: 'device.detail.sopPatrolPosition', value: item.position || '—' },
      { labelKey: 'device.detail.sopPatrolCycle', value: item.cycleQuantity ?? '—' },
      { labelKey: 'device.detail.sopPatrolWorkHour', value: item.scheduleWorkHour ?? '—' },
      { labelKey: 'device.detail.sopPatrolName', value: item.name || '—', multiline: true },
      { labelKey: 'device.detail.sopPatrolMethod', value: item.method || '—', multiline: true },
      { labelKey: 'device.detail.sopPatrolGuide', value: item.guide || '—', multiline: true },
    ],
  }));
}

export function mapSopMaintRows(list) {
  return (list || []).map((item, index) => ({
    id: item.id || `sop-maint-${index}`,
    rows: [
      { labelKey: 'device.detail.sopMaintPosition', value: item.lubriPosition || '—' },
      { labelKey: 'device.detail.sopMaintPoint', value: item.lubriPoint ?? '—' },
      {
        labelKey: 'device.detail.sopMaintCycle',
        value: item.cycleNumberAndUnit || joinValue(item.oilChangeCycleValue, item.oilChangeCycleUnit),
      },
      { labelKey: 'device.detail.sopMaintType', value: item.lubriType || '—' },
      { labelKey: 'device.detail.sopMaintName', value: item.name || '—', multiline: true },
      {
        labelKey: 'device.detail.sopMaintMaterial',
        value: item.lubriGradeAndSupplementQuantity || joinValue(item.lubriGrade, item.supplementQuantity),
        multiline: true,
      },
      {
        labelKey: 'device.detail.sopMaintInitialDate',
        value: `${formatEquipmentDate(item.initialRefuelingDate) || '—'} ${item.initialRefuelingCapacity ?? ''}`.trim(),
      },
      {
        labelKey: 'device.detail.sopMaintTechReq',
        value: item.technicalRequirement || '—',
        multiline: true,
      },
    ],
  }));
}

export function mapSopPartRows(list) {
  return (list || []).map((item, index) => ({
    id: item.id || `sop-part-${index}`,
    title: `${item.specificationsAndModels || ''} ${item.name || ''}`.trim() || '—',
    rows: [
      { labelKey: 'device.detail.sopPartCount', value: item.num ?? '—' },
      {
        labelKey: 'device.detail.sopPartCycle',
        value: item.cycleNumberAndUnit || joinValue(item.replacementPeriodValue, item.replacementPeriodUnit),
      },
    ],
  }));
}

export function mapSopRepairRows(list) {
  return (list || []).map((item, index) => ({
    id: item.id || `sop-repair-${index}`,
    rows: [
      { labelKey: 'device.detail.sopRepairItem', value: item.itemName || '—', multiline: true },
      { labelKey: 'device.detail.sopRepairStandard', value: item.qaStandard || '—', multiline: true },
      { labelKey: 'device.detail.sopRepairRisk', value: item.riskAnalysis || '—', multiline: true },
      { labelKey: 'device.detail.sopRepairMeasure', value: item.controlMeasures || '—', multiline: true },
    ],
  }));
}

export function mapSopBugRows(list) {
  return (list || []).map((item, index) => ({
    id: item.id || `sop-bug-${index}`,
    rows: [
      { labelKey: 'device.detail.sopBugDesc', value: item.description || '—', multiline: true },
      { labelKey: 'device.detail.sopBugCause', value: item.causeOfIssue || '—', multiline: true },
      { labelKey: 'device.detail.sopBugApproach', value: item.approach || '—', multiline: true },
    ],
  }));
}

/** SOP 巡检分页（旧版 eqtTpmInspectionStandards） */
export async function fetchSopPatrolPage(api, orgId, equipmentId, pageNo, pageSize = DETAIL_TAB_PAGE_SIZE) {
  const request = buildWebRequest(
    orgId,
    [eqCondition('equipment.id', equipmentId)],
    pageNo,
    pageSize,
    [{ property: 'id', direction: 'ASC' }],
    { forListView: false }
  );
  const res = await api.deviceLedger.eqtTpmInspectionStandards(request);
  const list = Array.isArray(res?.data) ? res.data : [];
  return mapSopPatrolRows(list);
}

/** SOP 润滑分页（旧版 eqtTpmStandardLubrications） */
export async function fetchSopMaintPage(api, orgId, equipmentId, pageNo, pageSize = DETAIL_TAB_PAGE_SIZE) {
  const request = buildWebRequest(
    orgId,
    [eqCondition('equipment.id', equipmentId)],
    pageNo,
    pageSize,
    [{ property: 'id', direction: 'ASC' }],
    { forListView: false }
  );
  const res = await api.deviceLedger.eqtTpmStandardLubrications(request);
  const list = Array.isArray(res?.data) ? res.data : [];
  const rows = list.map(item => ({
    ...item,
    cycleNumberAndUnit: joinValue(item.oilChangeCycleValue, item.oilChangeCycleUnit),
    lubriGradeAndSupplementQuantity: joinValue(item.lubriGrade, item.supplementQuantity),
  }));
  return mapSopMaintRows(rows);
}

/** SOP 备件分页（旧版 eqtTpmSparePartsReplacements） */
export async function fetchSopPartPage(api, orgId, equipmentId, pageNo, pageSize = DETAIL_TAB_PAGE_SIZE) {
  const request = buildWebRequest(
    orgId,
    [eqCondition('equipment.id', equipmentId)],
    pageNo,
    pageSize,
    [{ property: 'id', direction: 'ASC' }],
    { forListView: false }
  );
  const res = await api.deviceLedger.eqtTpmSparePartsReplacements(request);
  const list = Array.isArray(res?.data) ? res.data : [];
  const rows = list.map(item => ({
    ...item,
    cycleNumberAndUnit: joinValue(item.replacementPeriodValue, item.replacementPeriodUnit),
  }));
  return mapSopPartRows(rows);
}

/** 运维巡检（旧版 getOpPatrol，返回原始列表供 clickOpPatrol） */
export async function fetchOpPatrolRawPage(api, orgId, equipmentCode, pageNo, pageSize = DETAIL_TAB_PAGE_SIZE) {
  const request = buildWebRequest(
    orgId,
    [
      eqCondition('equipment.code', equipmentCode),
      eqCondition('patrolStatus', ['PATROLED'], 'IN'),
    ],
    pageNo,
    pageSize,
    [{ property: 'taskDate', direction: 'DESC' }]
  );
  const res = await api.deviceLedger.searchPatrolTasks(request);
  return Array.isArray(res?.data) ? res.data : [];
}

/** 运维隐患（旧版 getBugList → dao.getBugListByEqt） */
export async function fetchOpBugPage(api, orgId, equipmentCode, pageNo, pageSize = DETAIL_TAB_PAGE_SIZE) {
  const request = buildWebRequest(
    orgId,
    [
      eqCondition('equipment.code', equipmentCode),
      eqCondition('status', ['YISHENHE', 'YIYANSHOU', 'YICHULI'], 'IN'),
    ],
    pageNo,
    pageSize,
    [{ property: 'findDate', direction: 'DESC' }]
  );
  const res = await api.deviceLedger.getBugListByEqt(request);
  return Array.isArray(res?.data) ? res.data : [];
}

/** 运维润滑（旧版 getOpInfo，activeOpName === opMaint） */
export async function fetchOpMaintPage(api, orgId, equipmentCode, pageNo, pageSize = DETAIL_TAB_PAGE_SIZE) {
  const request = buildWebRequest(
    orgId,
    [
      eqCondition('task.equipment.code', equipmentCode),
      eqCondition('task.taskType', 'BAOYANG'),
      eqCondition('task.status', 'YIZHIXING'),
      eqCondition('maintItem.type', 'RUNHUA'),
    ],
    pageNo,
    pageSize,
    [{ property: 'id', direction: 'ASC' }],
    { forListView: false }
  );
  const res = await api.deviceLedger.searchTaskItems(request);
  return (Array.isArray(res?.data) ? res.data : []).map(item => ({
    id: item.task?.id,
    taskType: item.task?.taskType,
    name: item.maintItem?.name,
    lubriPosition: item.lubriPosition,
    endtime: item.task?.maintTaskEndDate,
    account: item.task?.actualExecutorAccount?.personName || '',
    taskMaterialList: item.taskMaterialList || [],
  }));
}

/** 运维备件（旧版 getOpPart） */
export async function fetchOpPartPage(api, orgId, equipmentCode, pageNo, pageSize = DETAIL_TAB_PAGE_SIZE) {
  const request = buildWebRequest(
    orgId,
    [
      eqCondition('taskItem.task.equipment.code', equipmentCode),
      eqCondition('taskItem.task.status', ['YIZHIXING', 'YIYANSHOU'], 'IN'),
      eqCondition('material.materialProperty', 'EQUIPMENT'),
    ],
    pageNo,
    pageSize,
    [{ property: 'taskItem.task.maintTaskEndDate', direction: 'DESC' }],
    { forListView: false }
  );
  const res = await api.deviceLedger.searchTaskItemMaterials(request);
  return (Array.isArray(res?.data) ? res.data : []).map(item => ({
    id: item.taskItem?.task?.id,
    taskType: item.taskItem?.task?.taskType,
    name: item.material?.name,
    spec: item.material?.spec,
    realUsage: item.realUsage,
    endtime: item.taskItem?.task?.maintTaskEndDate,
    account: item.taskItem?.task?.actualExecutorAccount?.personName || '',
  }));
}

/** 运维维护单页（旧版 getRepairList 单次 POST） */
export async function fetchOpRepairPage(api, orgId, equipmentCode, pageNo, pageSize = DETAIL_TAB_PAGE_SIZE) {
  const request = {
    addition: { forListView: false },
    page: {
      orders: [{ property: 'maintTaskEndDate', direction: 'DESC' }],
      page: pageNo,
      size: pageSize,
    },
    condition: {
      property: null,
      value: null,
      type: null,
      operator: null,
      connect: 'AND',
      children: [
        eqCondition('orgId', orgId),
        eqCondition('isDelete', false),
        eqCondition('status', ['YIZHIXING', 'YIYANSHOU'], 'IN'),
        eqCondition('status', 'WEISHENGXIAO', 'NE'),
        eqCondition('taskType', 'WEIXIU'),
        eqCondition('equipment.code', equipmentCode),
      ],
    },
  };
  const res = await api.deviceLedger.searchTasks(request);
  return Array.isArray(res?.data) ? res.data : [];
}

/**
 * 运维维护列表（旧版 getRepairList：满页后 pageNo++ 并递归直到不足一页）
 */
export async function loadOpRepairList(api, orgId, equipmentCode, startPageNo = 0, pageSize = DETAIL_TAB_PAGE_SIZE) {
  const all = [];
  let pageNo = startPageNo;
  let finished = false;

  while (!finished) {
    const rows = await fetchOpRepairPage(api, orgId, equipmentCode, pageNo, pageSize);
    all.push(...rows);
    if (rows.length < pageSize) {
      finished = true;
    } else {
      pageNo += 1;
    }
  }

  return { rows: all, nextPageNo: pageNo + 1, finished: true };
}
