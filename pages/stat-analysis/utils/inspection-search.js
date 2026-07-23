const PATROL_STATUS_MAP = {
  all: [],
  pending: ['TOPATROL'],
  missed: ['LOSS'],
  done: ['PATROLED'],
};

const TASK_MODE_LABEL_KEY = {
  BAOYANG: 'statAnalysis.taskStatMaintenance',
  WEIXIU: 'statAnalysis.taskStatRepair',
};

function formatPatrolDateTime(value) {
  if (!value) return '--';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '--';
  const pad = num => String(num).padStart(2, '0');
  return `${date.getFullYear()}/${pad(date.getMonth() + 1)}/${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function pickPersonName(person) {
  if (!person) return '';
  if (typeof person === 'string') return person;
  return person.personName || person.name || '';
}

function pickPersonNames(source) {
  if (!source) return '';
  if (typeof source === 'string') return source;
  if (Array.isArray(source)) {
    return source.map(pickPersonName).filter(Boolean).join('、');
  }
  return pickPersonName(source);
}

function pickPlannedInspectors(item) {
  return (
    item?.candidateAccountStr ||
    pickPersonNames(item?.candidateAccount) ||
    pickPersonNames(item?.candidateAccountList) ||
    ''
  );
}

function pickActualInspector(item) {
  return (
    item?.actualAccountStr ||
    pickPersonNames(item?.actualAccount) ||
    pickPersonNames(item?.actualAccountList) ||
    pickPersonName(item?.patrolAccount) ||
    ''
  );
}

function isOverdue(item) {
  const status = String(item?.patrolStatus || '').toUpperCase();
  if (!['TOPATROL', 'LOSS'].includes(status)) return false;
  const endTime = item?.scheduleEndTime;
  if (!endTime) return false;
  const ts = new Date(endTime).getTime();
  return !Number.isNaN(ts) && ts < Date.now();
}

function appendPatrolDateConditions(children, statusTab, dateRange) {
  if (!dateRange?.startTime || !dateRange?.endTime) return;

  const statuses = PATROL_STATUS_MAP[statusTab] || [];

  if (statuses.length > 1) {
    children.push({
      connect: 'OR',
      children: [
        {
          connect: 'AND',
          children: [
            {
              property: 'patrolStatus',
              value: ['TOPATROL', 'LOSS'],
              operator: 'IN',
              connect: 'SINGLE',
              children: null,
            },
            {
              property: 'scheduleStartTime',
              value: [dateRange.startTime],
              operator: 'GT',
              connect: 'SINGLE',
              children: null,
            },
            {
              property: 'scheduleStartTime',
              value: [dateRange.endTime],
              operator: 'LOE',
              connect: 'SINGLE',
              children: null,
            },
          ],
        },
        {
          connect: 'AND',
          children: [
            {
              property: 'patrolStatus',
              value: ['PATROLED'],
              operator: 'IN',
              connect: 'SINGLE',
              children: null,
            },
            {
              property: 'actualEndTime',
              value: [dateRange.startTime],
              operator: 'GT',
              connect: 'SINGLE',
              children: null,
            },
            {
              property: 'actualEndTime',
              value: [dateRange.endTime],
              operator: 'LOE',
              connect: 'SINGLE',
              children: null,
            },
          ],
        },
      ],
    });
    return;
  }

  const timeField =
    statuses[0] === 'PATROLED' ? 'actualEndTime' : 'scheduleStartTime';
  children.push({
    property: timeField,
    value: [dateRange.startTime],
    operator: 'GT',
    connect: 'SINGLE',
    children: null,
  });
  children.push({
    property: timeField,
    value: [dateRange.endTime],
    operator: 'LOE',
    connect: 'SINGLE',
    children: null,
  });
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

export function buildInspectionSearchRequest(query, page = 0, size = 15) {
  if (!query?.orgId) return null;

  const children = [
    {
      property: 'orgId',
      value: [query.orgId],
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

  const statuses = PATROL_STATUS_MAP[query.statusTab] || [];
  if (statuses.length) {
    children.push({
      property: 'patrolStatus',
      value: statuses,
      operator: 'IN',
      connect: 'SINGLE',
      children: null,
    });
  }

  appendPatrolDateConditions(children, query.statusTab, query.dateRange);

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

export function parseInspectionRows(res) {
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.data?.content)) return res.data.content;
  if (Array.isArray(res?.data?.records)) return res.data.records;
  return [];
}

/** 解析分页总数，无法解析时返回 -1 */
export function parseInspectionTotal(res) {
  const data = res?.data;
  if (typeof data?.totalElements === 'number') return data.totalElements;
  if (typeof data?.total === 'number') return data.total;
  if (typeof data?.totalCount === 'number') return data.totalCount;
  if (typeof res?.totalElements === 'number') return res.totalElements;
  return -1;
}

export function normalizeInspectionItem(item, t) {
  const equipment = item?.equipment || {};
  const equipmentCode = equipment.code || item?.equipmentCode || '';
  const equipmentName = equipment.name || item?.equipmentName || '';
  // 设计稿：`[code] name`
  const equipmentTitle = equipmentCode
    ? `[${equipmentCode}] ${equipmentName}`
    : equipmentName || '--';

  const status = String(item?.patrolStatus || '').toUpperCase();
  const statusLabelMap = {
    TOPATROL: t('statAnalysis.taskStatPendingInspection'),
    LOSS: t('statAnalysis.taskStatMissedInspection'),
    PATROLED: t('statAnalysis.taskStatInspected'),
  };
  // 设计稿：漏检紫、已巡检灰；待巡检不展示右侧徽标
  const statusTagClassMap = {
    TOPATROL: '',
    LOSS: 'il-tag--missed',
    PATROLED: 'il-tag--done',
  };

  const taskMode = String(item?.taskMode || '').toUpperCase();
  const categoryTagKey = TASK_MODE_LABEL_KEY[taskMode];
  const categoryTag = categoryTagKey ? t(categoryTagKey) : '';

  return {
    id: item?.id,
    equipmentTitle,
    categoryTag,
    status,
    statusLabel: statusLabelMap[status] || '',
    statusTagClass: statusTagClassMap[status] || '',
    showStatusTag: ['LOSS', 'PATROLED'].includes(status),
    overdue: isOverdue(item),
    plannedInspector: pickPlannedInspectors(item) || '--',
    actualInspector: pickActualInspector(item) || '--',
    plannedTimeText: formatPatrolDateTime(item?.scheduleStartTime),
    finishTimeText: formatPatrolDateTime(
      item?.actualEndTime || item?.actualFinishTime
    ),
    raw: item,
  };
}
