import { getDateStart } from '@/utils/stat-date.js';

const TASK_TYPE_TAB_MAP = {
  all: null,
  maintenance: 'BAOYANG',
  repair: 'WEIXIU',
};

const STATUS_FILTER_MAP = {
  all: [],
  pending: ['XINJIAN', 'DAIPAIGONG', 'DAIZHIXING', 'DAIWANGONG', 'DAIYANSHOU'],
  done: ['YIZHIXING', 'YIWANGONG', 'YIWANCHENG', 'YIYANSHOU'],
};

const TASK_TYPE_LABEL_KEY = {
  BAOYANG: 'device.taskStatMaintenance',
  WEIXIU: 'device.taskStatRepair',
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
  const list =
    item?.accountList ||
    item?.repairAccountList ||
    item?.maintAccountList ||
    [];
  if (!Array.isArray(list) || !list.length) {
    return pickPersonName(
      item?.executor || item?.maintainer || item?.headOfSecurityAccount
    );
  }
  return list.map(pickPersonName).filter(Boolean).join('、');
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
      property: 'isDelete',
      value: [false],
      operator: 'EQ',
      connect: 'SINGLE',
      children: null,
    },
    {
      property: 'orgId',
      value: [String(query.orgId)],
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

  const taskType = TASK_TYPE_TAB_MAP[query.typeTab];
  if (taskType) {
    children.push({
      property: 'taskType',
      value: [taskType],
      operator: 'EQ',
      connect: 'SINGLE',
      children: null,
    });
  }

  const statuses = STATUS_FILTER_MAP[query.statusFilter] || [];
  if (statuses.length) {
    children.push({
      property: 'status',
      value: statuses,
      operator: 'IN',
      connect: 'SINGLE',
      children: null,
    });
  }

  appendKeywordCondition(children, query.keyword);

  if (query.dateRange?.startTime) {
    children.push({
      property: 'scheduleStartDate',
      value: [query.dateRange.startTime],
      operator: 'GE',
      connect: 'SINGLE',
      children: null,
    });
  }

  if (query.dateRange?.endTime) {
    children.push({
      property: 'scheduleStartDate',
      value: [query.dateRange.endTime],
      operator: 'LE',
      connect: 'SINGLE',
      children: null,
    });
  }

  appendSelectedObjectCondition(children, query.selectedObject);

  const obj = query.selectedObject;
  return {
    page: {
      page,
      size,
      orders: [{ property: 'scheduleStartDate', direction: 'DESC' }],
    },
    condition: {
      property: null,
      value: null,
      type: null,
      operator: null,
      connect: 'AND',
      children,
    },
    addition: {
      id: obj?.id || query.orgId,
      nodeType: obj?.type || 'ORG',
      hasChild: true,
      levelCode: obj?.data?.levelCode ?? null,
      startDate: query.dateRange?.startTime,
      endDate: query.dateRange?.endTime,
      orgId: query.orgId,
    },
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
  const statusLabel = isPending
    ? t('device.repairStatusPendingExec')
    : t('device.workOrderStatusDone');
  const statusTagClass = isPending ? 'wol-tag--pending' : 'wol-tag--done';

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
    finishTimeText: formatWorkOrderDateTime(
      item?.maintTaskEndDate || item?.actualEndDate || item?.finishDate
    ),
    raw: item,
  };
}
