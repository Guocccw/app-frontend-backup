import { $t } from '@/locale';

const DAY_MS = 86400000;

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
    const range = filters.dateRange || getLastDayRange();
    request.actualEndTimeStart = range.start;
    request.actualEndTimeEnd = range.end;
    if (filters.accountIds?.length) {
      request.actualAccountIds = filters.accountIds;
    }
  }

  if (tabKey === 'missed') {
    const range = filters.dateRange || getLastDayRange();
    request.scheduleEndTimeStart = range.start;
    request.scheduleEndTimeEnd = range.end;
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

export function parsePatrolCount(res) {
  if (typeof res === 'number') return res;
  if (typeof res?.data === 'number') return res.data;
  if (typeof res?.data?.count === 'number') return res.data.count;
  return 0;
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

function normalizePlanGroup(
  group,
  noPlanLabel = $t('inspectionTask.noPlan')
) {
  const planId = group?.planId;
  const planName = planId === -1 ? noPlanLabel : group?.planName || noPlanLabel;

  return {
    planId,
    planName,
    // 设备项常不带 planId，回填分组 planId，详情页跳转才能带上计划维度
    eqtList: (group?.eqtList || []).map(item =>
      normalizeEqtItem(item, planId)
    ),
  };
}

function normalizeEqtItem(item, groupPlanId) {
  const eqtCode =
    item?.eqtCode || item?.code || item?.equipmentCode || item?.equipment?.code || '';
  const eqtName = item?.eqtName || item?.name || item?.equipment?.name || '';
  const equipmentTitle = eqtCode ? `[${eqtCode}] ${eqtName}` : eqtName || '--';
  const startTime = Number(item?.startTime) || 0;
  const endTime = Number(item?.endTime) || 0;
  const planId =
    item?.planId !== undefined && item?.planId !== null && item?.planId !== ''
      ? item.planId
      : groupPlanId;

  return {
    eqtId: item?.eqtId,
    eqtCode,
    eqtName,
    planId,
    equipmentTitle,
    taskNum: Number(item?.taskNum) || 0,
    taskIds: item?.taskIds || '',
    checked: false,
    startTime,
    endTime,
    showEstimatedTime: startTime > 0 || endTime > 0,
    startTimeText: formatPatrolDateTime(startTime),
    endTimeText: formatPatrolDateTime(endTime),
  };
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
