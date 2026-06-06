const HAZARD_STATUS_MAP = {
  all: [],
  processed: ['YICHULI'],
  audited: ['YISHENHE'],
  accepted: ['YIYANSHOU'],
};

function formatHazardDateTime(value) {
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

function pickDiscoverer(item) {
  return (
    pickPersonName(item?.finderAccount)
    || pickPersonName(item?.submitAccount)
    || pickPersonName(item?.creator)
    || ''
  );
}

export function buildHazardSearchRequest(query, page = 0, size = 15) {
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
  ];

  const statuses = HAZARD_STATUS_MAP[query.statusTab] || [];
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
      property: 'findDate',
      value: [query.dateRange.startTime],
      operator: 'GE',
      connect: 'SINGLE',
      children: null,
    });
  }

  if (query.dateRange?.endTime) {
    children.push({
      property: 'findDate',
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
      orders: [{ property: 'findDate', direction: 'DESC' }],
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

export function parseHazardRows(res) {
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.data?.content)) return res.data.content;
  if (Array.isArray(res?.data?.records)) return res.data.records;
  return [];
}

export function normalizeHazardItem(item, t) {
  const equipment = item?.equipment || {};
  const equipmentCode = equipment.code || item?.equipmentCode || '';
  const equipmentName = equipment.name || item?.equipmentName || '';
  const equipmentTitle = equipmentCode
    ? `[${equipmentCode}] ${equipmentName}`
    : equipmentName || '--';

  const status = String(item?.status || '').toUpperCase();
  const statusLabelMap = {
    YICHULI: t('device.taskStatProcessed'),
    YISHENHE: t('device.taskStatAudited'),
    YIYANSHOU: t('device.taskStatAccepted'),
    DAISHENHE: t('device.taskStatAudited'),
  };
  const statusTagClassMap = {
    YICHULI: 'hl-tag--processed',
    YISHENHE: 'hl-tag--audited',
    YIYANSHOU: 'hl-tag--accepted',
    DAISHENHE: 'hl-tag--audited',
  };

  return {
    id: item?.id,
    equipmentTitle,
    status,
    statusLabel: statusLabelMap[status] || status || '',
    statusTagClass: statusTagClassMap[status] || 'hl-tag--processed',
    discoverer: pickDiscoverer(item) || '--',
    discoverTimeText: formatHazardDateTime(item?.findDate),
    symptomText: (item?.description || '').trim() || '--',
    raw: item,
  };
}
