import { $t } from '@/locale/index.js';
import { getCurrentOrgId } from '../composables/useOrgInfo.js';

export { getCurrentOrgId };

const MAX_INT_32 = 2147483647;

function toSafeIntegerOrNull(value, { max = MAX_INT_32 } = {}) {
  if (value === '' || value === null || value === undefined) return null;
  const raw = String(value).trim();
  if (!raw) return null;
  if (!/^\d+$/.test(raw)) return null;
  const num = Number(raw);
  if (!Number.isSafeInteger(num)) return null;
  if (num < 0) return null;
  if (num > max) return null;
  return num;
}

export function toDayStart(timestamp) {
  const date = new Date(timestamp);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
}

export function getMaterialLabelFromMaintItem(maintItem) {
  if (!maintItem) return $t('device.maintItemMaterial');
  if (maintItem.type === 'RUNHUA') return $t('device.maintItemMaterial');
  if (maintItem.name === '清洗') return $t('device.maintItemMaterialAndSpare');
  return $t('device.maintItemSparePart');
}

export function buildEquipmentMaintItemsQuery({ orgId, equipmentId, major, page = 0, size = 200 }) {
  const children = [
    { property: 'isDelete', value: [false], operator: 'EQ', connect: 'SINGLE', children: null },
    { property: 'orgId', value: [String(orgId || '')], operator: 'EQ', connect: 'SINGLE', children: null },
    { property: 'equipment.id', value: [String(equipmentId || '')], operator: 'EQ', connect: 'SINGLE', children: null },
  ];
  if (major) {
    children.push({
      property: 'maintItem.major',
      value: [major],
      operator: 'EQ',
      connect: 'SINGLE',
      children: null,
    });
  }
  return {
    page: {
      orders: [{ property: 'id', direction: 'ASC' }],
      page,
      size,
    },
    condition: {
      property: null,
      value: null,
      type: null,
      operator: null,
      connect: 'AND',
      children,
    },
  };
}

export function buildMaintItemCatalogQuery({ orgId, major, page = 0, size = 200 }) {
  return {
    page: {
      orders: [{ property: 'id', direction: 'ASC' }],
      page,
      size,
    },
    condition: {
      property: null,
      value: null,
      type: null,
      operator: null,
      connect: 'AND',
      children: [
        { property: 'orgId', value: [String(orgId || '')], operator: 'EQ', connect: 'SINGLE', children: null },
        { property: 'isDelete', value: [false], operator: 'EQ', connect: 'SINGLE', children: null },
        { property: 'major', value: [major], operator: 'EQ', connect: 'SINGLE', children: null },
      ],
    },
  };
}

function normalizeMaterialRowsFromApi(item) {
  const list = item.eqtMaintItemMaterialList;
  if (Array.isArray(list) && list.length) {
    return list.map(row => ({
      materialId: row.material.id,
      name: row.material.name,
      code: row.material.code,
      unit: row.material.unit.name,
      unitId: row.material.unit.id,
      amount: row.standardUsage ?? '',
      raw: row.material,
    }));
  }
  return [];
}

export function buildMaterialsQuery({ orgId, keyword, page = 0, size = 20 }) {
  const children = [
    { property: 'orgId', value: [String(orgId || '')], operator: 'EQ', connect: 'SINGLE', children: null },
    { property: 'idDelete', value: [0], operator: 'EQ', connect: 'SINGLE', children: null },
    {
      property: 'materialProperty',
      value: ['MAINT', 'EQUIPMENT'],
      operator: 'IN',
      connect: 'SINGLE',
      children: null,
    },
  ];
  const kw = String(keyword || '').trim();
  if (kw) {
    children.push({
      property: 'name',
      value: [kw],
      operator: 'LIKE',
      connect: 'SINGLE',
      children: null,
    });
  }
  return {
    page: {
      orders: [{ property: 'id', direction: 'ASC' }],
      page,
      size,
    },
    condition: {
      property: null,
      value: null,
      type: null,
      operator: null,
      connect: 'AND',
      children,
    },
  };
}

export function normalizeMaterialOption(material) {
  return {
    materialId: material.id,
    name: material.name,
    code: material.code,
    unit: material.unit.name,
    unitId: material.unit.id,
    amount: '',
    raw: material,
  };
}

export function normalizeEquipmentMaintItem(item) {
  const maintItem = item.maintItem;
  return {
    ...item,
    raw: item,
    id: item.id,
    localKey: item.id,
    type: maintItem.type,
    typeLabel: maintItem.name,
    part: item.lubriPosition,
    method: item.lubriType,
    pointCount: item.lubriPoint,
    description: item.remark,
    materialLabel: getMaterialLabelFromMaintItem(maintItem),
    maintItem,
    materialRows: normalizeMaterialRowsFromApi(item),
  };
}

export function buildBatchNewMaintItem({
  maintItem,
  equipment,
  orgId,
  part,
  method,
  pointCount,
  description,
  firstMaintDate,
  sortOrder,
}) {
  return {
    maintItem,
    lubriPosition: part,
    lubriType: method || null,
    // 保养点数后端通常为整数（且可能是 int），这里做一次兜底，避免超大/小数导致保存失败
    lubriPoint: toSafeIntegerOrNull(pointCount),
    firstMaintDate,
    remark: description,
    orgId: String(orgId || ''),
    cycleNumber: 1,
    cycleType: 'SHIJIAN',
    cycleUnit: 'TIAN',
    timeOptions: 'ZUIJIN',
    status: false,
    equipment: { id: String(equipment?.id || '') },
    sortOrder,
  };
}

export function buildMaintItemDescription(equipment, item) {
  const code = equipment?.code || '';
  const name = equipment?.name || '';
  const part = item.part || '';
  const typeLabel = item.typeLabel || '';
  if (item.description) return item.description;
  return code ? `[${code}]${name}${part}${typeLabel}` : `${name}${part}${typeLabel}`;
}

function buildTaskMaterialList(materialRows, orgId) {
  if (!Array.isArray(materialRows)) return [];
  return materialRows
    .filter(row => row.materialId && String(row.amount ?? '').trim())
    .map(row => ({
      material: row.raw,
      realUsage: String(row.amount).trim(),
      orgId: String(orgId || ''),
    }));
}

export function buildTaskItemPayload(item, orgId) {
  const raw = item.raw;
  return {
    maintItem: item.maintItem,
    remark: item.description,
    lubriPoint: toSafeIntegerOrNull(item.pointCount),
    lubriPosition: item.part,
    lubriType: item.method,
    cycleNumber: raw.cycleNumber ?? null,
    cycleType: raw.cycleType,
    cycleUnit: raw.cycleUnit,
    taskMaterialList: buildTaskMaterialList(item.materialRows, orgId),
    isOpenDetail: true,
    itemId: item.id,
  };
}

export function buildSubmitMaintTaskPayload({
  orgId,
  equipment,
  major,
  team,
  accountList,
  scheduleStartDate,
  taskItems,
  maintDesc = '',
  taskType = 'BAOYANG',
  status = 'DAIZHIXING',
}) {
  return {
    orgId: String(orgId || ''),
    equipment,
    major,
    team: team || null,
    accountList: Array.isArray(accountList) ? accountList : [],
    scheduleStartDate,
    maintDesc,
    taskItemList: (taskItems || []).map(item => buildTaskItemPayload(item, orgId)),
    status,
    taskType,
  };
}
