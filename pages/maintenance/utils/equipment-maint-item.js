import { $t } from '@/locale/index.js';
import { userInfoStore } from '@/stores/user.js';

const MAX_INT_32 = 2147483647;

function pickFirst(source, paths) {
  for (const path of paths) {
    const value = path.split('.').reduce((acc, key) => acc?.[key], source);
    if (value !== null && value !== undefined && value !== '') return value;
  }
  return '';
}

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

export function readLoginUserInfo() {
  try {
    const raw = uni.getStorageSync('userInfo');
    if (raw) {
      return typeof raw === 'string' ? JSON.parse(raw) : raw;
    }
  } catch (error) {
    console.warn('[保养项目] 读取登录用户信息失败:', error);
  }
  return userInfoStore.userInfo || {};
}

export function getCurrentOrgId() {
  const info = readLoginUserInfo();
  return (
    pickFirst(info, ['currentOrgId', 'orgId', 'orgUnit.id', 'orgUnit.orgId', 'org.id', 'person.org.id']) ||
    uni.getStorageSync('currentOrgId') ||
    uni.getStorageSync('orgId') ||
    ''
  );
}

export function toDayStart(timestamp) {
  const date = new Date(timestamp);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
}

export function getMaterialLabelFromMaintItem(maintItem) {
  if (!maintItem) return $t('device.maintenance.maintenanceUtilsEquipmentMaintItem.61eca1');
  if (maintItem.type === 'RUNHUA') return $t('device.maintenance.maintenanceUtilsEquipmentMaintItem.61eca1');
  if (maintItem.name === '清洗') return $t('device.maintenance.maintenanceUtilsEquipmentMaintItem.f1e402');
  return $t('device.maintenance.maintenanceUtilsEquipmentMaintItem.56a0e2');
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
    return list.map(row => normalizeMaterialOption(row.material || row, row));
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

export function normalizeMaterialOption(material, extra = {}) {
  if (!material) {
    return {
      materialId: '',
      name: extra.name || extra.materialName || '',
      code: extra.code || '',
      unit: extra.unit?.name || extra.unitName || '',
      unitId: extra.unit?.id || extra.unitId || '',
      amount: extra.amount || extra.quantity || extra.dosage || '',
    };
  }
  return {
    materialId: material.id || extra.materialId || '',
    name: material.name || extra.materialName || extra.name || '',
    code: material.code || extra.code || '',
    unit: material.unit?.name || extra.unit?.name || extra.unitName || '',
    unitId: material.unit?.id || extra.unit?.id || extra.unitId || '',
    amount: extra.amount || extra.quantity || extra.dosage || '',
    raw: material,
  };
}

export function normalizeEquipmentMaintItem(item) {
  const maintItem = item.maintItem || {};
  const typeLabel = maintItem.name || '';
  return {
    ...item,
    raw: item,
    id: item.id,
    localKey: item.id || item.uuid || `${maintItem.id || 'item'}-${item.lubriPosition || ''}`,
    type: maintItem.type || '',
    typeLabel,
    part: item.lubriPosition || '',
    method: item.lubriType || '',
    pointCount: item.lubriPoint ?? '',
    description: item.remark || '',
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
  const part = item.part || item.lubriPosition || '';
  const typeLabel = item.typeLabel || item.maintItem?.name || '';
  if (item.description || item.remark) return item.description || item.remark;
  return code ? `[${code}]${name}${part}${typeLabel}` : `${name}${part}${typeLabel}`;
}

function buildTaskMaterialList(materialRows, orgId) {
  if (!Array.isArray(materialRows)) return [];
  return materialRows
    .filter(row => row.materialId && String(row.amount ?? '').trim())
    .map(row => ({
      material: row.raw || { id: row.materialId, name: row.name, code: row.code },
      realUsage: String(row.amount).trim(),
      orgId: String(orgId || ''),
    }));
}

export function buildTaskItemPayload(item, orgId) {
  const raw = item.raw || item;
  return {
    maintItem: item.maintItem || raw.maintItem,
    remark: item.description || item.remark || raw.remark || '',
    lubriPoint: item.pointCount === '' || item.pointCount === null || item.pointCount === undefined
      ? toSafeIntegerOrNull(raw.lubriPoint)
      : toSafeIntegerOrNull(item.pointCount),
    lubriPosition: item.part || raw.lubriPosition || '',
    lubriType: item.method || raw.lubriType || null,
    cycleNumber: raw.cycleNumber ?? null,
    cycleType: raw.cycleType || null,
    cycleUnit: raw.cycleUnit || null,
    taskMaterialList: buildTaskMaterialList(item.materialRows, orgId),
    isOpenDetail: true,
    itemId: item.id || raw.id || null,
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
  taskType = 'BAOYANG',
  status = 'DAIZHIXING',
}) {
  return {
    orgId: String(orgId || ''),
    equipment,
    major: major || equipment?.major || 'JIXIE',
    team: team || null,
    accountList: Array.isArray(accountList) ? accountList : [],
    scheduleStartDate,
    taskItemList: (taskItems || []).map(item => buildTaskItemPayload(item, orgId)),
    status,
    taskType,
  };
}
