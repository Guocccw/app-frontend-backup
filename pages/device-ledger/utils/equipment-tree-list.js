/** 与旧版 eqtmain 默认分页一致 */
export const LEDGER_PAGE_SIZE = 15;

/** 设备收藏中心业务类型（与管理端 addOrDelCollection 一致） */
export const COLLECTION_BIZ_TYPE = 'EQT_INFO';

/**
 * 树节点按 type 排序：AREA 优先于 EQT（对齐旧版 eqtmain list.sort）
 */
export function sortTreeNodes(nodes) {
  return [...(nodes || [])].sort((a, b) => {
    const x = String(a?.type || '').toLowerCase();
    const y = String(b?.type || '').toLowerCase();
    if (x < y) return -1;
    if (x > y) return 1;
    return 0;
  });
}

/** 构建 id -> 树节点映射，便于面包屑回退 */
export function buildTreeNodeMap(node, map = new Map()) {
  if (!node) return map;
  if (node.id != null) {
    map.set(node.id, node);
  }
  (node.children || []).forEach(child => buildTreeNodeMap(child, map));
  return map;
}

/** 树节点 → 列表行（全部设备 Tab） */
export function treeNodeToRow(node) {
  if (!node) return null;
  const type = String(node.type || '').toUpperCase();
  const childCount = (node.children || []).length;
  const isEqt = type === 'EQT';
  const code = node.data?.code || '';
  const name = node.name || node.data?.name || '';
  const title = code ? `${code} ${name}`.trim() : name;

  return {
    id: node.id,
    type,
    title,
    code,
    name,
    isEqt,
    hasChildren: childCount > 0,
    showArrow: childCount > 0,
    rawNode: node,
  };
}

/** 搜索接口设备 DTO → 列表行 */
export function equipmentDtoToRow(item) {
  if (!item) return null;
  const code = item.code || '';
  const name = item.name || '';
  const title = code ? `${code} ${name}`.trim() : name || '--';
  return {
    id: item.id,
    type: 'EQT',
    title,
    code,
    name,
    isEqt: true,
    showArrow: false,
    rawData: item,
  };
}

/** 解析树节点子级为展示行 */
export function rowsFromTreeChildren(node) {
  const children = sortTreeNodes(node?.children || []);
  return children.map(treeNodeToRow).filter(Boolean);
}

/**
 * 搜索关键词条件：扫码 code EQ（旧版 scan_code2），手输 code/name LIKE
 */
function buildKeywordSearchCondition(keyword, exactCode) {
  const kw = String(keyword || '').trim();
  if (!kw) {
    return null;
  }
  if (exactCode) {
    return {
      property: 'code',
      value: [kw],
      operator: 'EQ',
      connect: 'SINGLE',
      children: null,
    };
  }
  return {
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
        property: 'name',
        value: [kw],
        operator: 'LIKE',
        connect: 'SINGLE',
        children: null,
      },
    ],
  };
}

/**
 * 组装设备搜索请求（对齐旧版 eqtmain.getEqtList / device-card.buildSearchRequest）
 */
export function buildEquipmentSearchRequest(orgId, keyword, page = 0, pageSize = LEDGER_PAGE_SIZE, exactCode = false) {
  const conditions = [
    {
      property: 'orgId',
      value: [orgId],
      operator: 'EQ',
      connect: 'SINGLE',
      children: null,
    },
  ];

  const kwCond = buildKeywordSearchCondition(keyword, exactCode);
  if (kwCond) {
    conditions.push(kwCond);
  }

  return {
    page: {
      page,
      size: pageSize,
      orders: [{ property: 'id', direction: 'ASC' }],
    },
    condition: {
      property: null,
      value: null,
      type: null,
      operator: null,
      connect: 'AND',
      children: conditions,
    },
  };
}

/** 从 DTO 取首个非空字段（兼容 snake_case / camelCase） */
function pickDtoField(item, ...keys) {
  for (const key of keys) {
    const val = item?.[key];
    if (val != null && val !== '') return val;
  }
  return null;
}

/**
 * 收藏列表设备状态：优先 health_status，为空再取 runningStatusEnum
 * 先看health_status字段，枚举是 NORMAL：运行（正常），WARNING：运行（预警），ALARM ：运行（ 报警），STOP：停机	
 * 如果是 null 就是为false，取RunningStatusEnum，枚举是RUN	：运行，STOP：停机，UN_KNOW：未知
 */
export function resolveFavoriteEquipmentStatus(item) {
  const health = pickDtoField(item, 'health_status', 'healthStatus');
  if (health != null) {
    const v = String(health).trim().toUpperCase();
    if (v === 'NORMAL' || v === 'WARNING' || v === 'ALARM' || v === 'STOP') return v;
  }

  const running = pickDtoField(item, 'runningStatusEnum', 'running_status_enum');
  if (running != null) {
    const v = String(running).trim().toUpperCase();
    if (v === 'RUN') return 'RUN';
    if (v === 'STOP') return 'STOP';
    if (v === 'UN_KNOW' || v === 'UNKNOWN') return 'UN_KNOW';
  }

  return 'UN_KNOW';
}

/** 收藏状态 → i18n 键 */
export const FAVORITE_STATUS_I18N_KEY = {
  NORMAL: 'device.ledger.statusNormal',
  WARNING: 'device.ledger.statusWarningRunning',
  ALARM: 'device.ledger.statusAlarmRunning',
  STOP: 'device.ledger.statusStop',
  RUN: 'device.ledger.statusRunning',
  UN_KNOW: 'device.ledger.statusUnknown',
};

export function getFavoriteStatusI18nKey(statusKey) {
  return FAVORITE_STATUS_I18N_KEY[statusKey] || FAVORITE_STATUS_I18N_KEY.UN_KNOW;
}

/** i18n 未命中时兜底（与语言包文案一致，避免热更新未加载新 key 时展示 raw key） */
const FAVORITE_STATUS_FALLBACK_ZH = {
  'device.ledger.statusNormal': '运行（正常）',
  'device.ledger.statusWarningRunning': '运行（预警）',
  'device.ledger.statusAlarmRunning': '运行（报警）',
  'device.ledger.statusStop': '停机',
  'device.ledger.statusRunning': '运行',
  'device.ledger.statusUnknown': '未知',
};

/** 收藏列表状态文案：脚本内 t()，与设备报警等列表页一致 */
export function getFavoriteStatusLabel(statusKey, t) {
  const labelKey = getFavoriteStatusI18nKey(statusKey);
  if (typeof t === 'function') {
    const text = t(labelKey);
    if (text && text !== labelKey) return text;
  }
  return FAVORITE_STATUS_FALLBACK_ZH[labelKey] || FAVORITE_STATUS_FALLBACK_ZH['device.ledger.statusUnknown'];
}

/** 收藏列表状态 → 圆点/标签样式 */
export function getFavoriteStatusStyleSlug(statusKey) {
  const map = {
    NORMAL: 'running',
    RUN: 'running',
    WARNING: 'warning',
    ALARM: 'alarm',
    STOP: 'stop',
    UN_KNOW: 'unknown',
  };
  return map[statusKey] || 'unknown';
}

/** 收藏 Tab：EquipmentDTO → 列表行 */
export function favoriteEquipmentToRow(item, t) {
  if (!item) return null;
  const code = item.code || '';
  const name = item.name || '';
  const title = code ? `${code} ${name}`.trim() : name || '--';
  const statusKey = resolveFavoriteEquipmentStatus(item);
  const statusSlug = getFavoriteStatusStyleSlug(statusKey);

  return {
    id: item.id,
    type: 'EQT',
    title,
    code,
    name,
    isEqt: true,
    showArrow: false,
    statusKey,
    statusLabel: getFavoriteStatusLabel(statusKey, t),
    statusDotClass: `dl-status-dot--${statusSlug}`,
    statusTagClass: `dl-status-tag--${statusSlug}`,
    rawData: item,
  };
}

/**
 * 收藏状态预览假数据（覆盖 health_status / runningStatusEnum 各态，验收完改 false）
 */
export const FAVORITE_STATUS_PREVIEW_ENABLED = false;

const FAVORITE_STATUS_PREVIEW_DTOS = [
  { id: 'mock-fav-normal', code: '演示01', name: 'healthStatus=NORMAL', healthStatus: 'NORMAL' },
  { id: 'mock-fav-warning', code: '演示02', name: 'healthStatus=WARNING', healthStatus: 'WARNING' },
  { id: 'mock-fav-alarm', code: '演示03', name: 'healthStatus=ALARM', healthStatus: 'ALARM' },
  { id: 'mock-fav-health-stop', code: '演示04', name: 'healthStatus=STOP', healthStatus: 'STOP' },
  { id: 'mock-fav-run', code: '演示05', name: 'runningStatusEnum=RUN', runningStatusEnum: 'RUN' },
  { id: 'mock-fav-running-stop', code: '演示06', name: 'runningStatusEnum=STOP', runningStatusEnum: 'STOP' },
  { id: 'mock-fav-unknown', code: '演示07', name: 'runningStatusEnum=UN_KNOW', runningStatusEnum: 'UN_KNOW' },
];

export function buildFavoriteStatusPreviewRows(t) {
  if (!FAVORITE_STATUS_PREVIEW_ENABLED) return [];
  return FAVORITE_STATUS_PREVIEW_DTOS.map(item => favoriteEquipmentToRow(item, t)).filter(Boolean);
}

/**
 * 我的收藏列表请求（对齐管理端 childEquipmentsOfTreeNode + myCollection）
 */
export function buildFavoriteCollectionRequest(orgId, keyword, page = 0, pageSize = LEDGER_PAGE_SIZE, exactCode = false) {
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

  const kwCond = buildKeywordSearchCondition(keyword, exactCode);
  if (kwCond) {
    children.push(kwCond);
  }

  return {
    page: {
      page,
      size: pageSize,
      orders: [{ property: 'id', direction: 'ASC' }],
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
      id: orgId,
      type: 'ORG',
      myCollection: true,
    },
  };
}

/** 收藏/取消收藏请求体 */
export function buildCollectionTogglePayload(equipmentId, collectionFlag) {
  return {
    objId: equipmentId,
    type: COLLECTION_BIZ_TYPE,
    collectionFlag: !!collectionFlag,
  };
}
