import { $t } from '@/locale';

const DAY_MS = 86400000;

/** 详情提交成功后，列表页 onShow 据此刷新（对齐归档 callback refresh） */
export const INSPECTION_TASK_LIST_REFRESH_KEY = 'inspectionTaskListNeedRefresh';

export const INSPECTION_TASK_TAB_STATUS = {
  pending: 'TOPATROL',
  done: 'PATROLED',
  missed: 'LOSS',
};

/** 近一日时间窗：当前时间往前 24 小时 */
export function getLastDayRange() {
  const now = Date.now();
  return { start: now - DAY_MS, end: now };
}

/** 解析当前登录账号，供「我的已检」筛选使用 */
export function resolveCurrentUserAccount(userInfo = {}) {
  const id =
    userInfo.userId ||
    userInfo.id ||
    userInfo.accountId ||
    userInfo.accountMainId ||
    '';
  const personName =
    userInfo.personName || userInfo.userName || userInfo.name || '';
  if (!id) return null;
  return { id, personName };
}

/** 筛选弹框内时间展示：MM/DD HH:mm */
export function formatPatrolFilterDateTime(value) {
  if (!value || Number(value) <= 0) return '--';
  const date = new Date(Number(value));
  if (Number.isNaN(date.getTime())) return '--';
  const pad = num => String(num).padStart(2, '0');
  return `${pad(date.getMonth() + 1)}/${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function createDefaultDoneFilterRange() {
  const range = getLastDayRange();
  return [range.start, range.end];
}

export function buildDoneTabFilters(filter = {}) {
  return buildAccountDateFilters(filter);
}

export function buildMissedTabFilters(filter = {}) {
  return buildAccountDateFilters(filter);
}

function buildAccountDateFilters(filter = {}) {
  const filters = {};
  const accounts = Array.isArray(filter.accounts) ? filter.accounts : [];
  if (accounts.length) {
    filters.accountIds = accounts.map(item => item.id).filter(Boolean);
  }

  const dateRange = filter.dateRange;
  if (Array.isArray(dateRange) && dateRange.length === 2) {
    filters.dateRange = { start: dateRange[0], end: dateRange[1] };
  }

  return filters;
}

export function isSameAccountSelection(accounts, account) {
  if (!account?.id) return false;
  return (
    Array.isArray(accounts) &&
    accounts.length === 1 &&
    String(accounts[0]?.id) === String(account.id)
  );
}

export function buildPatrolBaseParams(orgId) {
  return {
    patrolType: 'ONSITE',
    nodeType: 'ORG',
    additionFlag: true,
    hasChild: true,
    orgId,
  };
}

export function buildOpexPatrolListRequest({
  orgId,
  tabKey,
  pageNo = 0,
  pageSize = 10,
  filters = {},
}) {
  const patrolStatus = INSPECTION_TASK_TAB_STATUS[tabKey] || 'TOPATROL';
  const request = {
    page: {
      orders: [],
      page: pageNo,
      size: pageSize,
    },
    patrolStatus,
    ...buildPatrolBaseParams(orgId),
  };

  if (tabKey === 'done') {
    // 对齐归档：未显式筛选时不传 actualEndTime*（后端/列表可出历史已检）
    if (filters.dateRange) {
      request.actualEndTimeStart = filters.dateRange.start;
      request.actualEndTimeEnd = filters.dateRange.end;
    }
    if (filters.accountIds?.length) {
      request.actualAccountIds = filters.accountIds;
    }
  }

  if (tabKey === 'missed') {
    if (filters.dateRange) {
      request.scheduleEndTimeStart = filters.dateRange.start;
      request.scheduleEndTimeEnd = filters.dateRange.end;
    }
    if (filters.accountIds?.length) {
      request.lossAccountIds = filters.accountIds;
    }
  }

  return request;
}

export function buildPatrolCountRequest(orgId, tabKey, filters = {}) {
  const patrolStatus = INSPECTION_TASK_TAB_STATUS[tabKey] || 'TOPATROL';
  const request = {
    patrolStatus,
    ...buildPatrolBaseParams(orgId),
  };

  if (tabKey === 'missed') {
    const range = filters.dateRange || getLastDayRange();
    request.scheduleEndTimeStart = range.start;
    request.scheduleEndTimeEnd = range.end;
  }

  return request;
}

export function parseOpexPatrolGroups(res) {
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res)) return res;
  return [];
}

/**
 * 角标数量：取 queryOpexPatrolList 返回的 pageable.totalElements（设备总数口径）。
 * 分组数组中任一分组携带的 pageable 即可；空列表无 pageable 时为 0。
 */
export function parseOpexPatrolTotalElements(res) {
  const groups = parseOpexPatrolGroups(res);
  for (let i = 0; i < groups.length; i += 1) {
    const total = Number(groups[i]?.pageable?.totalElements);
    if (Number.isFinite(total) && total >= 0) {
      return total;
    }
  }

  const candidates = [
    res?.pageable?.totalElements,
    res?.data?.pageable?.totalElements,
    res?.totalElements,
    res?.data?.totalElements,
  ];
  for (let i = 0; i < candidates.length; i += 1) {
    const total = Number(candidates[i]);
    if (Number.isFinite(total) && total >= 0) {
      return total;
    }
  }

  return 0;
}

export function parsePatrolCount(res) {
  if (typeof res === 'number') return res;
  if (typeof res?.data === 'number') return res.data;
  if (typeof res?.data?.count === 'number') return res.data.count;
  return 0;
}

/** 列表展示口径：统计设备卡片数（各组 eqtList 长度之和），非 taskNum 合计 */
export function countEqtInPatrolGroups(groups = []) {
  return (Array.isArray(groups) ? groups : []).reduce(
    (sum, group) => sum + (Array.isArray(group?.eqtList) ? group.eqtList.length : 0),
    0
  );
}

export function formatPatrolDateTime(value) {
  if (!value || Number(value) <= 0) return '--';
  const date = new Date(Number(value));
  if (Number.isNaN(date.getTime())) return '--';
  const pad = num => String(num).padStart(2, '0');
  return `${date.getFullYear()}/${pad(date.getMonth() + 1)}/${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function formatTaskNum(num) {
  const value = Number(num) || 0;
  if (value > 99) return '99+';
  return String(value);
}

/** 单页内合并相邻相同 planId 的分组 */
export function mergeGroupsWithinPage(
  groups = [],
  noPlanLabel = $t('inspectionTask.noPlan')
) {
  const merged = [];

  groups.forEach(group => {
    const normalized = normalizePlanGroup(group, noPlanLabel);
    if (!normalized.eqtList.length) return;

    const last = merged[merged.length - 1];
    if (last && last.planId === normalized.planId) {
      last.eqtList = last.eqtList.concat(normalized.eqtList);
      return;
    }
    merged.push(normalized);
  });

  return merged;
}

function normalizePlanGroup(group, noPlanLabel = $t('inspectionTask.noPlan')) {
  const planId = group?.planId;
  const planName = planId === -1 ? noPlanLabel : group?.planName || noPlanLabel;

  return {
    planId,
    planName,
    // 设备项常不带 planId，回填分组 planId，详情页跳转才能带上计划维度
    eqtList: (group?.eqtList || []).map(item => normalizeEqtItem(item, planId)),
  };
}

function normalizeEqtItem(item, groupPlanId) {
  const eqtCode =
    item?.eqtCode ||
    item?.code ||
    item?.equipmentCode ||
    item?.equipment?.code ||
    '';
  const eqtName = item?.eqtName || item?.name || item?.equipment?.name || '';
  const equipmentTitle = eqtCode ? `[${eqtCode}] ${eqtName}` : eqtName || '--';
  const startTime = Number(item?.startTime) || 0;
  // 已检列表接口可能返回 actualEndTime，与 endTime 等价为实际完成时间
  const endTime =
    Number(item?.actualEndTime) || Number(item?.endTime) || 0;
  const planId =
    item?.planId !== undefined && item?.planId !== null && item?.planId !== ''
      ? item.planId
      : groupPlanId;
  const levelCode =
    item?.levelCode ||
    item?.equipment?.levelCode ||
    item?.eqtLevelCode ||
    '';

  return {
    eqtId: item?.eqtId || item?.equipmentId || item?.equipment?.id || '',
    eqtCode,
    eqtName,
    planId,
    levelCode,
    equipmentTitle,
    taskNum: Number(item?.taskNum) || 0,
    taskIds: item?.taskIds || '',
    checked: false,
    startTime,
    endTime,
    // 与归档 showTaskTime 一致：有预计开始才展示起止区间，否则只展示结束/完成时间
    showEstimatedTime: startTime > 0,
    startTimeText: formatPatrolDateTime(startTime),
    endTimeText: formatPatrolDateTime(endTime),
  };
}

/** 已检 Tab：卡片只展示实际完成时间，不展示预计起止 */
export function applyDoneListPresentation(groups = []) {
  return groups.map(group => ({
    ...group,
    eqtList: (group.eqtList || []).map(item => ({
      ...item,
      showEstimatedTime: false,
    })),
  }));
}

function isNoPlanGroup(group) {
  return group?.planId === -1 || String(group?.planId) === '-1';
}

function compareLevelCode(left, right) {
  return String(left || '').localeCompare(String(right || ''), 'zh-CN', {
    numeric: true,
    sensitivity: 'base',
  });
}

/** 已检设备：实际完成时间倒序，同时间按 levelCode */
export function sortDoneEqtList(eqtList = []) {
  return [...(Array.isArray(eqtList) ? eqtList : [])].sort((left, right) => {
    const endDiff = (Number(right?.endTime) || 0) - (Number(left?.endTime) || 0);
    if (endDiff !== 0) return endDiff;
    return compareLevelCode(left?.levelCode, right?.levelCode);
  });
}

/**
 * 已检列表排序：组内按完成时间倒序+levelCode；
 * 组间无计划置后，有计划按组内最新完成时间倒序
 */
export function sortDonePatrolGroups(groups = []) {
  const next = (Array.isArray(groups) ? groups : []).map(group => ({
    ...group,
    eqtList: sortDoneEqtList(group.eqtList || []),
  }));

  return next.sort((left, right) => {
    const leftNoPlan = isNoPlanGroup(left);
    const rightNoPlan = isNoPlanGroup(right);
    if (leftNoPlan !== rightNoPlan) {
      return leftNoPlan ? 1 : -1;
    }
    const leftMax = Math.max(
      0,
      ...(left.eqtList || []).map(item => Number(item?.endTime) || 0)
    );
    const rightMax = Math.max(
      0,
      ...(right.eqtList || []).map(item => Number(item?.endTime) || 0)
    );
    return rightMax - leftMax;
  });
}

export function collectSelectedTaskIds(groups = []) {
  const ids = [];
  groups.forEach(group => {
    (group?.eqtList || []).forEach(item => {
      if (!item?.checked || !item?.taskIds) return;
      String(item.taskIds)
        .split(',')
        .map(id => id.trim())
        .filter(Boolean)
        .forEach(id => ids.push(id));
    });
  });
  return ids;
}

export function mapGroupsWithSelection(groups = [], checked = false) {
  return groups.map(group => ({
    ...group,
    eqtList: (group.eqtList || []).map(item => ({
      ...item,
      checked,
    })),
  }));
}
export function mergeBoundaryGroups(existingGroups, incomingGroups) {
  if (!existingGroups.length || !incomingGroups.length) {
    return incomingGroups;
  }

  const last = existingGroups[existingGroups.length - 1];
  const first = incomingGroups[0];
  if (!last || !first || last.planId !== first.planId) {
    return incomingGroups;
  }

  last.eqtList = last.eqtList.concat(first.eqtList);
  return incomingGroups.slice(1);
}

