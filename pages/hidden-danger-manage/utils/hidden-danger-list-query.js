import {
  HIDDEN_DANGER_LIST_PAGE_SIZE,
  TAB_PROCESS_TODO_MAP,
} from './hidden-danger-list-constants.js';
import { buildListOrders } from './hidden-danger-list-format.js';

/** 组装列表/统计查询条件（与旧版 bugmain 一致：processTodo + 可选状态/搜索） */
export function buildListConditionChildren({
  orgId,
  activeTabKey,
  appliedStatuses = [],
  searchKeyword = '',
  includeProcessTodo = true,
}) {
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
  if (includeProcessTodo) {
    const processTodo = TAB_PROCESS_TODO_MAP[activeTabKey];
    if (processTodo != null) {
      children.push({
        property: 'processTodo',
        value: [processTodo],
        operator: 'IN',
        connect: 'SINGLE',
        children: null,
      });
    }
  }
  if (appliedStatuses.length > 0) {
    children.push({
      property: 'status',
      value: [...appliedStatuses],
      operator: 'IN',
      connect: 'SINGLE',
      children: null,
    });
  }
  const kw = (searchKeyword || '').trim();
  if (kw) {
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
  }
  return children;
}

export function buildBugReportListParams(queryContext, page) {
  return {
    page: {
      orders: buildListOrders(),
      page,
      size: HIDDEN_DANGER_LIST_PAGE_SIZE,
    },
    condition: {
      property: null,
      value: null,
      type: null,
      operator: null,
      connect: 'AND',
      children: buildListConditionChildren({
        ...queryContext,
        includeProcessTodo: true,
      }),
    },
    addition: {},
  };
}

export function buildBugReportCountParams(queryContext) {
  return {
    page: {
      orders: buildListOrders(),
      page: 0,
      size: HIDDEN_DANGER_LIST_PAGE_SIZE,
    },
    condition: {
      property: null,
      value: null,
      type: null,
      operator: null,
      connect: 'AND',
      children: buildListConditionChildren({
        ...queryContext,
        includeProcessTodo: false,
      }),
    },
    addition: {},
  };
}

/**
 * 有搜索词时：按 searchForApp 同条件对各 Tab 取分页总数（角标用）
 * size=1 仅拿 total，不拉全量列表
 */
export function buildBugReportTabCountListParams(queryContext, tabKey) {
  return {
    page: {
      orders: buildListOrders(),
      page: 0,
      size: 1,
    },
    condition: {
      property: null,
      value: null,
      type: null,
      operator: null,
      connect: 'AND',
      children: buildListConditionChildren({
        ...queryContext,
        activeTabKey: tabKey,
        includeProcessTodo: true,
      }),
    },
    addition: {},
  };
}

/**
 * 解析 searchForApp 分页总数；无法解析时返回 -1
 */
export function parseBugReportTotal(res) {
  const pageable = res?.pageable || res?.data?.pageable || {};
  const candidates = [
    pageable.totalElements,
    res?.totalElements,
    res?.data?.totalElements,
    res?.data?.total,
    res?.data?.totalCount,
    res?.total,
  ];
  for (let i = 0; i < candidates.length; i += 1) {
    const n = Number(candidates[i]);
    if (Number.isFinite(n) && n >= 0) {
      return n;
    }
  }
  return -1;
}
