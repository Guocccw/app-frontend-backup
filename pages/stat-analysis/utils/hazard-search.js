const HAZARD_MAJOR_LABEL_TO_CODE = {
  机械: 'JIXIE',
  工艺: 'GONGYI',
  电气: 'DIANQI',
  电器: 'DIANQI',
  其它: 'QITA',
  其他: 'QITA',
  未知: null,
  Mechanical: 'JIXIE',
  Process: 'GONGYI',
  Electrical: 'DIANQI',
  Other: 'QITA',
  Unknown: null,
};

const HAZARD_MAJOR_CODE_BY_INDEX = ['JIXIE', 'GONGYI', 'DIANQI', 'QITA'];

export function resolveHazardMajorFilter(label, index) {
  const normalized = String(label || '').trim();
  if (
    Object.prototype.hasOwnProperty.call(HAZARD_MAJOR_LABEL_TO_CODE, normalized)
  ) {
    const code = HAZARD_MAJOR_LABEL_TO_CODE[normalized];
    return code ? [code] : [];
  }
  if (index != null && index >= 3) return [];
  const code = HAZARD_MAJOR_CODE_BY_INDEX[index];
  return code ? [code] : [];
}

export function parseHazardEquipmentCode(name) {
  const match = String(name || '').match(/\[([^\]]+)\]/);
  return match?.[1]?.trim() || '';
}

export function isHazardAnalysisDrillQuery(query) {
  return (
    query?.hazardMajor != null ||
    Boolean(query?.equipmentCode) ||
    Boolean(query?.faultName)
  );
}

const HAZARD_STATUS_MAP = {
  all: ['YICHULI', 'YISHENHE', 'YIYANSHOU'],
  processed: ['YICHULI'],
  audited: ['YISHENHE'],
  accepted: ['YIYANSHOU'],
};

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
    pickPersonName(item?.finderAccount) ||
    pickPersonName(item?.submitAccount) ||
    pickPersonName(item?.creator) ||
    ''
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
      value: [query.orgId],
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
      operator: 'GT',
      connect: 'SINGLE',
      children: null,
    });
  }

  if (query.dateRange?.endTime) {
    children.push({
      property: 'findDate',
      value: [query.dateRange.endTime],
      operator: 'LOE',
      connect: 'SINGLE',
      children: null,
    });
  }

  appendSelectedObjectCondition(children, query.selectedObject);

  if (query.hazardMajor != null) {
    children.push({
      property: 'major',
      value: query.hazardMajor,
      operator: query.hazardMajor.length > 0 ? 'EQ' : 'IS_NULL',
      connect: 'SINGLE',
      children: null,
    });
  }

  if (query.equipmentCode) {
    children.push({
      property: 'equipment.code',
      value: [query.equipmentCode],
      operator: 'EQ',
      connect: 'SINGLE',
      children: null,
    });
  }

  if (query.faultName) {
    children.push({
      property: 'faultName',
      value: [query.faultName],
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
    addition: {},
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
    YICHULI: t('statAnalysis.taskStatProcessed'),
    YISHENHE: t('statAnalysis.taskStatAudited'),
    YIYANSHOU: t('statAnalysis.taskStatAccepted'),
    DAISHENHE: t('statAnalysis.taskStatAudited'),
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
