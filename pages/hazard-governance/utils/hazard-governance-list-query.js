import { HAZARD_GOV_PAGE_SIZE } from './hazard-governance-list-constants.js';

/** 组装列表/统计条件（对齐归档 hidangermain.getConds） */
export function buildHazardGovConditionChildren({
  orgId,
  processTodo,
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

  if (includeProcessTodo && processTodo != null && processTodo !== '') {
    // UI「待办」用 00，请求转为 0
    const value = processTodo === '00' ? ['0'] : [String(processTodo)];
    children.push({
      property: 'processTodo',
      value,
      operator: 'IN',
      connect: 'SINGLE',
      children: null,
    });
  }

  const kw = (searchKeyword || '').trim();
  if (kw) {
    // 设计稿：编号或提交人；归档另支持发现区域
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
          property: 'submitter.personName',
          value: [kw],
          operator: 'LIKE',
          connect: 'SINGLE',
          children: null,
        },
        {
          property: 'discoverArea.name',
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

export function buildHazardGovListParams(ctx, page) {
  return {
    page: {
      orders: [{ property: 'id', direction: 'DESC' }],
      page,
      size: HAZARD_GOV_PAGE_SIZE,
    },
    condition: {
      property: null,
      value: null,
      type: null,
      operator: null,
      connect: 'AND',
      children: buildHazardGovConditionChildren({
        ...ctx,
        includeProcessTodo: true,
      }),
    },
    addition: null,
  };
}

/** 角标统计：不含 processTodo（对齐归档 count 与列表共用 getParam 时的差异由侧调用控制） */
export function buildHazardGovCountParams(ctx) {
  return {
    page: {
      orders: [{ property: 'id', direction: 'DESC' }],
      page: 0,
      size: HAZARD_GOV_PAGE_SIZE,
    },
    condition: {
      property: null,
      value: null,
      type: null,
      operator: null,
      connect: 'AND',
      children: buildHazardGovConditionChildren({
        ...ctx,
        processTodo: null,
        includeProcessTodo: false,
      }),
    },
    addition: null,
  };
}
