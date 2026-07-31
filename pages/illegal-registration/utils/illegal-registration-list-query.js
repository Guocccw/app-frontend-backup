import { ILLEGAL_REGISTRATION_PAGE_SIZE } from './illegal-registration-list-constants.js';

/** 组装列表条件树（与归档 vanlistmix + breakrulemain.getConds 一致） */
export function buildIllegalListConditionChildren({
  orgId,
  searchKeyword = '',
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

  const kw = (searchKeyword || '').trim();
  if (kw) {
    // 编号或提交人姓名模糊匹配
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
      ],
    });
  }

  return children;
}

export function buildIllegalListParams({ orgId, searchKeyword }, page) {
  return {
    page: {
      orders: [{ property: 'id', direction: 'DESC' }],
      page,
      size: ILLEGAL_REGISTRATION_PAGE_SIZE,
    },
    condition: {
      property: null,
      value: null,
      type: null,
      operator: null,
      connect: 'AND',
      children: buildIllegalListConditionChildren({ orgId, searchKeyword }),
    },
    addition: null,
  };
}
