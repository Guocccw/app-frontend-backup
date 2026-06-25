import { getDateStart } from '@/utils/stat-date.js';

const TASK_TYPE_TAB_MAP = {
  all: ['BAOYANG', 'WEIXIU'],
  maintenance: ['BAOYANG'],
  repair: ['WEIXIU'],
};

const STATUS_FILTER_MAP = {
  all: [],
  pending: ['XINJIAN', 'DAIPAIGONG', 'DAIZHIXING', 'DAIWANGONG', 'DAIYANSHOU'],
  executed: ['YIZHIXING'],
  done: ['YIZHIXING', 'YIWANGONG', 'YIWANCHENG', 'YIYANSHOU'],
};

/** 任务统计维护保养饼图切片 → 接口 status */
const TASK_STATS_STATUS_MAP = {
  pending: ['DAIZHIXING'],
  executed: ['YIZHIXING'],
  acceptance: ['YIYANSHOU'],
};

const WORK_ORDER_STATUS_LABEL_KEY = {
  DAIZHIXING: 'statAnalysis.repairStatusPendingExec',
  YIZHIXING: 'statAnalysis.taskStatExecuted',
  YIYANSHOU: 'statAnalysis.taskStatPendingAcceptance',
};

const TASK_TYPE_LABEL_KEY = {
  BAOYANG: 'statAnalysis.taskStatMaintenance',
  WEIXIU: 'statAnalysis.taskStatRepair',
};

const PENDING_STATUS_SET = new Set([
  'XINJIAN',
  'DAIPAIGONG',
  'DAIZHIXING',
  'DAIWANGONG',
  'DAIYANSHOU',
]);

function formatWorkOrderDateTime(value) {
  if (!value) return '--';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '--';
  const pad = num => String(num).padStart(2, '0');
  return `${date.getFullYear()}.${date.getMonth() + 1}.${date.getDate()} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function pickPersonName(person) {
  if (!person) return '';
  if (typeof person === 'string') return person;
  return person.personName || person.name || '';
}

function pickExecutorNames(item) {
  const actualExecutor = pickPersonName(item?.actualExecutorAccount);
  if (actualExecutor) return actualExecutor;

  const list =
    item?.accountList ||
    item?.repairAccountList ||
    item?.maintAccountList ||
    [];
  if (!Array.isArray(list) || !list.length) {
    return pickPersonName(
      item?.executor ||
        item?.maintainer ||
        item?.headOfSecurityAccount ||
        item?.leaderAccount
    );
  }
  return list.map(pickPersonName).filter(Boolean).join('、');
}

function resolveTaskTypes(query) {
  if (query?.materialCode && !query?.maintReminderKey) {
    return [resolveMaterialDrillTaskType(query)];
  }
  return TASK_TYPE_TAB_MAP[query?.typeTab] || TASK_TYPE_TAB_MAP.all;
}

function resolveWorkOrderStatuses(query) {
  if (query?.taskStatsStatusKey) {
    return TASK_STATS_STATUS_MAP[query.taskStatsStatusKey] || [];
  }
  return STATUS_FILTER_MAP[query?.statusFilter] || [];
}

function appendSelectedObjectCondition(children, selectedObject) {
  if (!selectedObject) return;

  if (selectedObject.type === 'AREA') {
    const levelCode = selectedObject.data?.levelCode;
    if (!levelCode) return;
    children.push({
      property: 'equipment.area.levelCode',
      value: [levelCode],
      operator: 'STARTS_WITH',
      connect: 'SINGLE',
      children: null,
    });
    return;
  }

  if (selectedObject.type === 'EQP' || selectedObject.type === 'EQUIPMENT') {
    const code = selectedObject.data?.code || selectedObject.code;
    if (!code) return;
    children.push({
      property: 'equipment.code',
      value: [code],
      operator: 'EQ',
      connect: 'SINGLE',
      children: null,
    });
  }
}

function appendKeywordCondition(children, keyword) {
  const kw = (keyword || '').trim();
  if (!kw) return;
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

function appendTimeRangeCondition(children, timeField, startTime, endTime) {
  if (startTime != null) {
    children.push({
      property: timeField,
      value: [startTime],
      operator: 'GT',
      connect: 'SINGLE',
      children: null,
    });
  }
  if (endTime != null) {
    children.push({
      property: timeField,
      value: [endTime],
      operator: 'LOE',
      connect: 'SINGLE',
      children: null,
    });
  }
}

function buildBaseWorkOrderChildren(orgId) {
  return [
    {
      property: 'isDelete',
      value: [false],
      operator: 'EQ',
      connect: 'SINGLE',
      children: null,
    },
    {
      property: 'orgId',
      value: [orgId],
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
}

export function isMaintAnalysisDrillQuery(query) {
  return Boolean(query?.maintReminderKey || query?.materialCode);
}

function resolveMaterialDrillTaskType(query) {
  if (query?.materialTaskType) return query.materialTaskType;
  if (query?.typeTab === 'repair') return 'WEIXIU';
  if (query?.typeTab === 'maintenance') return 'BAOYANG';
  return 'BAOYANG';
}

/** 保养/用料分析下钻：饼图、柱图（物料消耗） */
export function buildMaintAnalysisWorkOrderRequest(query, page = 0, size = 15) {
  if (!query?.orgId) return null;
  if (!isMaintAnalysisDrillQuery(query)) return null;

  const taskType =
    query.materialCode && !query.maintReminderKey
      ? resolveMaterialDrillTaskType(query)
      : 'BAOYANG';

  const children = buildBaseWorkOrderChildren(query.orgId);
  children.push({
    property: 'taskType',
    value: [taskType],
    operator: 'IN',
    connect: 'SINGLE',
    children: null,
  });

  let timeField = 'scheduleStartDate';
  let startTime = query.dateRange?.startTime;
  let endTime = query.dateRange?.endTime;
  let statuses = [];
  let addition = {};

  const todayStart = getDateStart(Date.now());

  if (query.maintReminderKey === 'soon') {
    statuses = ['DAIZHIXING'];
    timeField = 'scheduleStartDate';
    startTime = todayStart;
    endTime = query.dateRange?.endTime;
  } else if (query.maintReminderKey === 'expired') {
    statuses = ['DAIZHIXING'];
    timeField = 'scheduleStartDate';
    startTime = query.dateRange?.startTime;
    endTime = todayStart - 1;
  } else if (query.maintReminderKey === 'finished') {
    statuses = ['YIZHIXING', 'YIYANSHOU'];
    timeField = 'maintTaskEndDate';
  } else if (query.materialCode) {
    statuses = ['YIZHIXING', 'YIYANSHOU'];
    timeField = 'maintTaskEndDate';
    addition = { materialCodeList: [query.materialCode] };
  }

  if (statuses.length) {
    children.push({
      property: 'status',
      value: statuses,
      operator: 'IN',
      connect: 'SINGLE',
      children: null,
    });
  }

  appendTimeRangeCondition(children, timeField, startTime, endTime);
  appendKeywordCondition(children, query.keyword);
  appendSelectedObjectCondition(children, query.selectedObject);

  return {
    page: {
      page,
      size,
      orders: [{ property: 'code', direction: 'DESC' }],
    },
    condition: {
      property: null,
      value: null,
      type: null,
      operator: null,
      connect: 'AND',
      children,
    },
    addition,
  };
}

export function buildWorkOrderSearchRequest(query, page = 0, size = 15) {
  if (!query?.orgId) return null;

  const children = [
    {
      property: 'orgId',
      value: [String(query.orgId)],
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

  const taskTypes = resolveTaskTypes(query);
  if (taskTypes.length) {
    children.push({
      property: 'taskType',
      value: taskTypes,
      operator: 'IN',
      connect: 'SINGLE',
      children: null,
    });
  }

  const statuses = resolveWorkOrderStatuses(query);
  if (statuses.length) {
    children.push({
      property: 'status',
      value: statuses,
      operator: 'IN',
      connect: 'SINGLE',
      children: null,
    });
  }

  appendTimeRangeCondition(
    children,
    'scheduleStartDate',
    query.dateRange?.startTime,
    query.dateRange?.endTime
  );
  appendKeywordCondition(children, query.keyword);
  appendSelectedObjectCondition(children, query.selectedObject);

  return {
    page: {
      page,
      size,
      orders: [{ property: 'code', direction: 'DESC' }],
    },
    condition: {
      property: null,
      value: null,
      type: null,
      operator: null,
      connect: 'AND',
      children,
    },
    addition: {},
  };
}

export function parseWorkOrderRows(res) {
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.data?.content)) return res.data.content;
  if (Array.isArray(res?.data?.records)) return res.data.records;
  return [];
}

export function normalizeWorkOrderItem(item, t) {
  const equipment = item?.equipment || item?.equipmentDTO || {};
  const equipmentCode = equipment.code || item?.equipmentCode || '';
  const equipmentName = equipment.name || item?.equipmentName || '';
  const equipmentTitle = equipmentCode
    ? `[${equipmentCode}] ${equipmentName}`
    : equipmentName || '--';

  const taskType = String(item?.taskType || '').toUpperCase();
  const categoryTagKey = TASK_TYPE_LABEL_KEY[taskType];
  const categoryTag = categoryTagKey ? t(categoryTagKey) : '';

  const status = String(item?.status || '').toUpperCase();
  const isPending = PENDING_STATUS_SET.has(status);
  const statusLabelKey = WORK_ORDER_STATUS_LABEL_KEY[status];
  const statusLabel = statusLabelKey
    ? t(statusLabelKey)
    : isPending
      ? t('statAnalysis.repairStatusPendingExec')
      : t('statAnalysis.workOrderStatusDone');
  const statusTagClass = isPending ? 'wol-tag--pending' : 'wol-tag--done';

  const finishTimeSource =
    status === 'DAIZHIXING'
      ? item?.scheduleEndDate || item?.maintTaskEndDate
      : item?.maintTaskEndDate || item?.actualEndDate || item?.finishDate;

  return {
    id: item?.id || item?.taskId,
    equipmentTitle,
    categoryTag,
    taskType,
    status,
    statusLabel,
    statusTagClass,
    executorName: pickExecutorNames(item) || '--',
    plannedTimeText: formatWorkOrderDateTime(
      item?.scheduleStartDate || item?.planStartDate
    ),
    finishTimeText: formatWorkOrderDateTime(finishTimeSource),
    raw: item,
  };
}
