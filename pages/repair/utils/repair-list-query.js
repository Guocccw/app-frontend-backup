import { TAB_PROCESS_TODO_MAP } from './repair-list-constants.js';

export const buildListOrders = activeTabKey => {
  if (activeTabKey === 'ihaveDealtWithNum') {
    return [{ property: 'maintTaskEndDate', direction: 'DESC' }];
  }
  if (['waitForMeNum', 'inewlyCreatedNum'].includes(activeTabKey)) {
    return [{ property: 'scheduleStartDate', direction: 'ASC' }];
  }
  return [{ property: 'createdDate', direction: 'DESC' }];
};

/** 批量模式下按操作类型过滤状态：派工=XINJIAN，完工/延期=DAIZHIXING */
export const getEffectiveStatuses = ({
  batchFlag,
  batchStatusFilter,
  appliedStatuses,
}) => {
  if (batchFlag && batchStatusFilter.length > 0) {
    return batchStatusFilter;
  }
  return appliedStatuses;
};

/** 追加搜索条件：扫码按设备编码精确匹配；手动输入按编码/名称模糊 */
export const appendSearchCondition = (children, searchKeyword, searchFrom) => {
  const kw = (searchKeyword || '').trim();
  if (!kw) return;

  // 扫码：对齐旧版 scan_code2，仅 EQ 设备编码
  if (searchFrom === 'scan') {
    children.push({
      property: 'equipment.code',
      value: [kw],
      operator: 'EQ',
      connect: 'SINGLE',
      children: null,
    });
    return;
  }

  children.push({
    property: null,
    value: null,
    type: null,
    operator: null,
    connect: 'OR',
    children: [
      {
        property: 'equipment.code',
        value: [kw],
        operator: 'LIKE',
        connect: 'SINGLE',
        children: null,
      },
      {
        property: 'equipment.name',
        value: [kw],
        operator: 'LIKE',
        connect: 'SINGLE',
        children: null,
      },
    ],
  });
};

/** 组装列表/统计查询条件（与旧版 eqtrepairmain 一致：taskType=WEIXIU + processTodo + 可选状态/搜索） */
export const buildListConditionChildren = ({
  orgId,
  activeTabKey,
  searchKeyword,
  searchFrom = 'input',
  includeProcessTodo = true,
  batchFlag = false,
  batchStatusFilter = [],
  appliedStatuses = [],
}) => {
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
    {
      property: 'taskType',
      value: ['WEIXIU'],
      operator: 'EQ',
      connect: 'SINGLE',
      children: null,
    },
    {
      property: 'status',
      value: ['WEISHENGXIAO'],
      operator: 'NE',
      connect: 'SINGLE',
      children: null,
    },
  ];

  const processTodo = TAB_PROCESS_TODO_MAP[activeTabKey];
  if (includeProcessTodo && processTodo != null) {
    children.push({
      property: 'processTodo',
      value: [processTodo],
      operator: 'IN',
      connect: 'SINGLE',
      children: null,
    });
  }

  const effectiveStatuses = getEffectiveStatuses({
    batchFlag,
    batchStatusFilter,
    appliedStatuses,
  });
  if (effectiveStatuses.length > 0) {
    children.push({
      property: 'status',
      value: [...effectiveStatuses],
      operator: 'IN',
      connect: 'SINGLE',
      children: null,
    });
  }

  appendSearchCondition(children, searchKeyword, searchFrom);

  return children;
};

export const parseRepairRows = res => {
  if (Array.isArray(res?.data)) {
    return res.data;
  }
  if (Array.isArray(res?.data?.content)) {
    return res.data.content;
  }
  return [];
};
