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

const PENDING_STATUS_SET = new Set(['XINJIAN', 'DAIPAIGONG', 'DAIZHIXING', 'DAIWANGONG', 'DAIYANSHOU']);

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
  const list = item?.accountList || item?.repairAccountList || item?.maintAccountList || [];
  if (!Array.isArray(list) || !list.length) {
    return pickPersonName(item?.executor || item?.maintainer || item?.headOfSecurityAccount);
  }
  return list.map(pickPersonName).filter(Boolean).join('、');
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

  const keyword = (query.keyword || '').trim();
  if (keyword) {
    children.push({
      property: null,
      value: null,
      type: null,
      operator: null,
      connect: 'OR',
      children: [
        {
          property: 'equipment.code',
          value: [keyword],
          operator: 'LIKE',
          connect: 'SINGLE',
          children: null,
        },
        {
          property: 'equipment.name',
          value: [keyword],
          operator: 'LIKE',
          connect: 'SINGLE',
          children: null,
        },
      ],
    });
  }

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

  const obj = query.selectedObject;
  if (obj?.type === 'EQP' || obj?.type === 'EQUIPMENT') {
    children.push({
      property: 'equipment.id',
      value: [obj.id],
      operator: 'EQ',
      connect: 'SINGLE',
      children: null,
    });
  }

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
    plannedTimeText: formatWorkOrderDateTime(item?.scheduleStartDate || item?.planStartDate),
    finishTimeText: formatWorkOrderDateTime(item?.maintTaskEndDate || item?.actualEndDate || item?.finishDate),
    raw: item,
  };
}
