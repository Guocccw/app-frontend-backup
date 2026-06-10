const TASK_TYPE_MAP = {
  repair: 'WEIXIU',
  maintenance: 'BAOYANG',
};

const STATUS_MAP = {
  pending: ['DAIZHIXING', 'XINJIAN', 'DAIPAIGONG', 'DAIWANGONG'],
  executed: ['YIZHIXING', 'YIWANGONG', 'YIWANCHENG'],
  acceptance: ['DAIYANSHOU'],
};

function formatDateTime(value) {
  if (!value) return '--';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '--';
  const pad = num => String(num).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function pickPersonName(person) {
  if (!person) return '';
  if (typeof person === 'string') return person;
  return person.personName || person.name || '';
}

function pickExecutorNames(item) {
  const list =
    item.accountList || item.repairAccountList || item.maintAccountList || [];
  if (!Array.isArray(list) || !list.length) {
    return pickPersonName(item.executor || item.maintainer);
  }
  return list.map(pickPersonName).filter(Boolean).join('、');
}

export function buildStatTaskSearchRequest(queryContext, page = 0, size = 10) {
  if (!queryContext) return null;

  const { orgId, selectedObject, dateRange, chartKey, statusKey } =
    queryContext;
  const taskType = TASK_TYPE_MAP[chartKey];
  if (!taskType) return null;

  const children = [
    {
      property: 'isDelete',
      value: [false],
      operator: 'EQ',
      connect: 'SINGLE',
      children: null,
    },
    {
      property: 'taskType',
      value: [taskType],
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

  const statuses = STATUS_MAP[statusKey] || [];
  if (statuses.length) {
    children.push({
      property: 'status',
      value: statuses,
      operator: 'IN',
      connect: 'SINGLE',
      children: null,
    });
  }

  if (orgId) {
    children.push({
      property: 'orgId',
      value: [String(orgId)],
      operator: 'EQ',
      connect: 'SINGLE',
      children: null,
    });
  }

  const obj = selectedObject;
  if (obj?.type === 'EQP' || obj?.type === 'EQUIPMENT') {
    children.push({
      property: 'equipment.id',
      value: [obj.id],
      operator: 'EQ',
      connect: 'SINGLE',
      children: null,
    });
  }

  if (dateRange?.startTime) {
    children.push({
      property: 'scheduleStartDate',
      value: [dateRange.startTime],
      operator: 'GE',
      connect: 'SINGLE',
      children: null,
    });
  }

  if (dateRange?.endTime) {
    children.push({
      property: 'scheduleStartDate',
      value: [dateRange.endTime],
      operator: 'LE',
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
      id: obj?.id || orgId,
      nodeType: obj?.type || 'ORG',
      hasChild: true,
      levelCode: obj?.data?.levelCode ?? null,
      startDate: dateRange?.startTime,
      endDate: dateRange?.endTime,
      orgId,
      taskType,
      chartKey,
      statusKey,
    },
  };
}

export function parseStatTaskRows(res) {
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.data?.content)) return res.data.content;
  if (Array.isArray(res?.data?.records)) return res.data.records;
  return [];
}

export function normalizeStatTaskItem(item) {
  const equipment = item?.equipment || item?.equipmentDTO || {};
  const equipmentCode = equipment.code || item?.equipmentCode || '';
  const equipmentName = equipment.name || item?.equipmentName || '';
  const title = equipmentCode
    ? `[${equipmentCode}]${equipmentName}`
    : equipmentName || '--';

  return {
    id: item?.id || item?.taskId,
    title,
    leaderName: pickPersonName(
      item?.headOfSecurityAccount || item?.leaderAccount || item?.leader
    ),
    executorName: pickExecutorNames(item),
    scheduleTimeText: formatDateTime(
      item?.scheduleStartDate || item?.planStartDate || item?.createdDate
    ),
    raw: item,
  };
}

export function isSameStatTaskSelection(current, chartKey, statusKey) {
  return current?.chartKey === chartKey && current?.statusKey === statusKey;
}
