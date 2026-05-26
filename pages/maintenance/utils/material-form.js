export const MATERIAL_MENU_NO = 'material';
export const MATERIAL_SEQUENCE_COLUMN = 'code';

function buildPagedQuery({ orgId, page = 0, size = 0, children = [] }) {
  const queryChildren = [...children];
  if (orgId) {
    queryChildren.unshift({
      property: 'orgId',
      value: [String(orgId)],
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
      children: queryChildren,
    },
  };
}

export function buildMaterialSequenceRulesQuery(orgId) {
  return {
    page: {
      orders: [{ property: 'id', direction: 'ASC' }],
      page: 0,
      size: 0,
    },
    condition: {
      connect: 'AND',
      children: [
        { property: 'orgId', value: [String(orgId || '')], operator: 'EQ', connect: 'SINGLE' },
        { property: 'menuNo', value: [MATERIAL_MENU_NO], operator: 'EQ', connect: 'SINGLE' },
      ],
    },
  };
}

export function buildMaterialDocNoPayload(orgId) {
  return {
    orgId: String(orgId || ''),
    menuNo: MATERIAL_MENU_NO,
    sequenceColumn: MATERIAL_SEQUENCE_COLUMN,
  };
}

export function buildMaterialCategoriesQuery(orgId) {
  return buildPagedQuery({ orgId, page: 0, size: 0 });
}

export function buildUnitsQuery({ page = 0, size = 200 } = {}) {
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
        {
          property: 'isDelete',
          value: [false],
          operator: 'EQ',
          connect: 'SINGLE',
          children: null,
        },
      ],
    },
  };
}

/**
 * 根据编号规则判断料件编号是否自动取号、是否允许手工编辑。
 * manual=false 或 autoOnly=true 时走 docNo 自动编号；手工编号时受 isCanEdit 控制。
 */
export function resolveMaterialCodeConfig(rule) {
  if (!rule) {
    return { codeEditable: true, shouldFetchDocNo: false };
  }
  if (rule.autoOnly || rule.manual === false) {
    return { codeEditable: false, shouldFetchDocNo: true };
  }
  return { codeEditable: rule.isCanEdit !== false, shouldFetchDocNo: false };
}

function buildMaterialCategoryDTO(category) {
  if (!category?.id) return null;
  return {
    id: String(category.id),
    code: category.code || '',
    name: category.name || '',
  };
}

function buildMaterialUnitPayload(unit) {
  if (!unit?.id) return null;
  return {
    id: String(unit.id),
    code: unit.code || '',
    name: unit.name || '',
    decimalDigits: unit.decimalDigits ?? 3,
  };
}

/** 与后端 /materials/create 契约对齐 */
export function buildCreateMaterialPayload({
  orgId,
  code,
  name,
  spec = '',
  price = '',
  materialCategory,
  unit,
  materialProperty = 'EQUIPMENT',
}) {
  return {
    materialProperty,
    spec: String(spec || '').trim(),
    code: String(code || '').trim(),
    name: String(name || '').trim(),
    orgId: String(orgId || ''),
    price: String(price ?? '').trim(),
    isStockUpdWithActualUsage: true,
    materialCategoryDTO: buildMaterialCategoryDTO(materialCategory),
    unit: buildMaterialUnitPayload(unit),
  };
}
