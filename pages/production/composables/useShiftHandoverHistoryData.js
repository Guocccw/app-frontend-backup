/**
 * 统计与历史页面 —— 数据状态、树操作、记录映射、统计计算、导航操作
 * 从 shift-handover-history.vue 拆分，保留完整业务逻辑不变。
 */
import {
  computed,
  ref,
} from 'vue';
import { useI18n } from 'vue-i18n';
import { userInfoStore } from '@/stores/user.js';
import { useDictStore } from '@/stores/dict.js';
import {
  showConfirmModal,
} from '@/utils/modal.js';
import { normalizeProductionScopeOptions } from '../utils/production-scope-selector.js';

const DEFAULT_DATE_RANGE_DAYS = 5;
const STAT_COLOR_COUNT = 5;
const RAW_MATERIAL_NAME_ALIASES = new Set(['raw mate', 'raw material preparation']);

// ─── 日期工具（纯函数，无 i18n 依赖） ───

const padDatePart = value => String(value).padStart(2, '0');

const formatDateOnly = date =>
  `${date.getFullYear()}-${padDatePart(date.getMonth() + 1)}-${padDatePart(date.getDate())}`;

const addDays = (date, days) => {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
};

const createDefaultDateRange = (baseDate = new Date()) => ({
  start: formatDateOnly(addDays(baseDate, 1 - DEFAULT_DATE_RANGE_DAYS)),
  end: formatDateOnly(baseDate),
});

const getDateTimestamp = (value, endOfDay = false) => {
  const date = new Date(`${value}T${endOfDay ? '23:59:59' : '00:00:00'}`);
  return date.getTime();
};

// ─── 树操作（纯函数） ───

const normalizeTree = node => {
  if (!node) return null;
  return {
    id: node.id,
    name: node.name,
    type: node.type || node.data?.type || 'AREA',
    levelCode: node.levelCode || node.data?.levelCode || '',
    data: node.data || {},
    root: Boolean(node.root),
    children: Array.isArray(node.children) ? node.children.map(normalizeTree).filter(Boolean) : [],
  };
};

const findFirstLeafPath = node => {
  if (!node) return [];
  const children = node.children || [];
  if (!children.length) return [node];
  for (const child of children) {
    const path = findFirstLeafPath(child);
    if (path.length) return [node, ...path];
  }
  return [node];
};

const findNodePath = (node, targetId, path = []) => {
  if (!node || !targetId) return [];
  const nextPath = node.root ? path : [...path, node];
  if (String(node.id) === String(targetId)) return nextPath;
  for (const child of node.children || []) {
    const childPath = findNodePath(child, targetId, nextPath);
    if (childPath.length) return childPath;
  }
  return [];
};

// ─── 通用辅助（纯函数） ───

const getNumericValue = value => {
  const num = Number(value);
  return Number.isFinite(num) ? num : 0;
};

const getErrorMessage = error => {
  const payload = error?.data || error?.response?.data || error;
  return payload?.errors?.[0]?.errmsg || payload?.message || payload?.errMsg || '';
};

const decodeJsonParam = value => {
  if (!value) return null;
  try {
    return JSON.parse(decodeURIComponent(value));
  } catch (error) {
    console.warn('[统计与历史] 参数解析失败:', error);
    return null;
  }
};

/** 构建带过滤的 query string，跳过空值 */
const buildQueryString = query =>
  Object.entries(query)
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join('&');

export const useShiftHandoverHistoryData = () => {
  const { t } = useI18n();
  const userStore = userInfoStore();

  // ─── 页面状态 ───

  const activeTab = ref('stats');
  const loading = ref(false);
  const treeLoading = ref(false);
  const treeErrorText = ref('');
  const scrollTop = ref(0);
  const pageQuery = ref({});
  const shiftTree = ref(null);
  const showLinePicker = ref(false);
  const showDatePicker = ref(false);
  const selectedPath = ref([]);
  const selectedAreaNode = ref(null);
  const selectedNodeId = ref('');
  const selectedNodeType = ref('AREA');
  const orgId = ref('');
  const stopRecords = ref([]);
  const abnormalRecords = ref([]);
  const shiftRecords = ref([]);
  const deletingRecordIds = ref([]);
  const indicatorGroups = ref([]);
  const countSummary = ref({ defectNum: 0, manuNum: 0, stopNum: 0, sceneNum: 0 });
  const planQuota = ref({});
  const productionTeams = ref([]);
  const productionRecordTypes = ref([]);
  const stopCountData = ref({});
  const stopTopData = ref({});
  const hasShownOnce = ref(false);
  const dateRange = ref(createDefaultDateRange());

  // ─── tabs 配置 ───

  const tabs = [
    { key: 'stats', label: t('system.shiftHandoverStatsTab') },
    { key: 'stop', label: t('system.shiftHandoverStopTab') },
    { key: 'abnormal', label: t('system.shiftHandoverAbnormalTab') },
    { key: 'shift', label: t('system.shiftHandoverShiftTab') },
  ];

  // ─── 派生状态 ───

  const activeTabLabel = computed(() => tabs.find(item => item.key === activeTab.value)?.label || '');
  const normalizeScopeDisplayName = name => {
    const displayName = String(name || '').trim();
    const normalizedName = displayName.toLowerCase().replace(/[.\s]+$/g, '');
    return RAW_MATERIAL_NAME_ALIASES.has(normalizedName)
      ? t('system.shiftHandoverDefaultLine')
      : displayName;
  };
  const currentBreadcrumb = computed(() => {
    const rootName = shiftTree.value?.name || shiftTree.value?.data?.name || '';
    const pathNames = selectedPath.value.filter(Boolean);
    const fullPath = rootName && rootName !== pathNames[0]
      ? [rootName, ...pathNames]
      : pathNames;
    return fullPath.map(normalizeScopeDisplayName);
  });
  const currentLineLabel = computed(() => currentBreadcrumb.value.join(' > '));
  const datePickerMaxDate = computed(() => formatDateOnly(new Date()));
  const scopeOptions = computed(() => normalizeProductionScopeOptions(shiftTree.value));

  const overviewCards = computed(() => [
    {
      label: t('system.shiftHandoverShiftTab'),
      value: countSummary.value.manuNum || 0,
      icon: '/static/image/production/shift-handover/summary-production-note.png',
    },
    {
      label: t('system.shiftHandoverStopCountShort'),
      value: countSummary.value.stopNum || 0,
      icon: '/static/image/production/shift-handover/summary-stop-count.png',
    },
    {
      label: t('system.shiftHandoverDefectCount'),
      value: countSummary.value.defectNum || 0,
      icon: '/static/image/production/shift-handover/summary-defect-count.png',
    },
    {
      label: t('system.shiftHandoverSceneIssueCount'),
      value: countSummary.value.sceneNum || 0,
      icon: '/static/image/production/shift-handover/summary-scene-issue.png',
    },
  ]);

  const currentRecords = computed(() => {
    if (activeTab.value === 'stop') return stopRecords.value;
    if (activeTab.value === 'abnormal') return abnormalRecords.value;
    if (activeTab.value === 'shift') return shiftRecords.value;
    return [];
  });

  // ─── 格式化工具（闭包捕获 t，与本页面绑定的格式） ───

  const formatDateTime = value => {
    if (!value && value !== 0) return t('common.notFilled');
    const time = Number(value);
    const date = Number.isFinite(time) ? new Date(time) : new Date(value);
    if (Number.isNaN(date.getTime())) return String(value);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hour = String(date.getHours()).padStart(2, '0');
    const minute = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day} ${hour}:${minute}`;
  };

  const formatDateLabel = value => {
    if (!value && value !== 0) return t('common.unknownTime');
    const time = Number(value);
    const date = Number.isFinite(time) ? new Date(time) : new Date(value);
    if (Number.isNaN(date.getTime())) return String(value);
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const hour = String(date.getHours()).padStart(2, '0');
    const minute = String(date.getMinutes()).padStart(2, '0');
    const second = String(date.getSeconds()).padStart(2, '0');
    return `${month}/${day} ${hour}:${minute}:${second}`;
  };

  const valueOrFallback = (...values) => {
    for (const value of values) {
      if (value !== undefined && value !== null && value !== '') return value;
    }
    return t('common.notFilled');
  };

  const pickTime = item => (
    item.start ||
    item.shiftTime ||
    item.handoverTime ||
    item.createTime ||
    item.insertTime ||
    item.updateTime ||
    item.createdDate ||
    item.lastModifiedDate ||
    ''
  );

  const formatDuration = value => {
    if (value === null || value === undefined || value === '') return t('common.notFilled');
    const num = Number(value);
    if (!Number.isFinite(num)) return String(value);
    const totalSeconds = num >= 1000 && num % 1000 === 0 ? Math.floor(num / 1000) : Math.floor(num);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    if (days > 0) return `${days}d${hours}h${minutes}m`;
    if (hours > 0) return `${hours}h${minutes}m${seconds}s`;
    if (minutes > 0) return `${minutes}m${seconds}s`;
    return `${seconds}s`;
  };

  // ─── 字典映射 ───

  const stopTypeMap = {
    exception: t('system.shiftHandoverStopTypeException'),
    normal: t('system.shiftHandoverStopTypeNormal'),
  };

  const dictStore = useDictStore();

  const getStopReasonLabel = (stopType, stopReasonType) => {
    if (!stopReasonType) return '';
    const category = stopType === 'normal' ? 'StopReason' : 'ExceptionStopReason';
    return dictStore.getLabel(category, stopReasonType) || stopReasonType;
  };

  // ─── 记录映射 ───

  const mapStopRecord = item => {
    const equipment = item.equipmentDTO || {};
    const log = item.lastBoundManuLog || {};
    const time = pickTime(item);
    const stopType = stopTypeMap[log.stopType] || valueOrFallback(log.stopType);
    return {
      id: `stop-${item.id || time}`,
      rawId: item.id || '',
      type: 'stop',
      raw: item,
      title: t('system.shiftHandoverStopRecordTitle'),
      time: formatDateLabel(time),
      desc: valueOrFallback(equipment.name, equipment.code, item.tagCode),
      operator: valueOrFallback(log.insertMan?.personName, log.insertMan?.name, item.operatorName),
      team: valueOrFallback(item.shiftName, item.teamName, log.shiftName),
      typeName: valueOrFallback(stopType, t('system.shiftHandoverStopRecordTitle')),
      fields: [
        { label: t('system.shiftHandoverFieldStopPosition'), value: valueOrFallback(`${equipment.code || ''} ${equipment.name || ''}`.trim(), item.tagCode) },
        { label: t('system.shiftHandoverFieldStartTime'), value: formatDateTime(item.start || time) },
        { label: t('system.shiftHandoverFieldDuration'), value: formatDuration(item.duration) },
        { label: t('system.shiftHandoverFieldStopType'), value: valueOrFallback(stopType) },
        { label: t('system.shiftHandoverFieldStopReason'), value: getStopReasonLabel(log.stopType, log.stopReasonType) || valueOrFallback(log.stopReasonType) },
        { label: t('system.shiftHandoverFieldStopRemark'), value: valueOrFallback(log.stopRemark) },
        { label: t('system.shiftHandoverFieldOperator'), value: valueOrFallback(log.insertMan?.personName, log.insertMan?.name, item.operatorName) },
      ],
      actions: [t('system.shiftHandoverSplit'), t('common.abnormal'), t('common.normal'), t('system.shiftHandoverView')],
    };
  };

  const formatRecordType = value => {
    const dict = {
      '1': t('system.shiftHandoverShiftTab'),
      '3': t('system.shiftHandoverAbnormalTab'),
    };
    const key = value !== undefined && value !== null ? String(value) : '';
    return dict[key] || valueOrFallback(value);
  };

  const mapShiftRecord = item => {
    const person = item.insertMan || item.personInfo || {};
    const time = pickTime(item);
    return {
      id: `shift-${item.id || time}`,
      rawId: item.id || '',
      type: 'shift',
      raw: item,
      title: formatRecordType(item.recordType ?? item.logType),
      time: formatDateLabel(time),
      desc: valueOrFallback(item.log, item.remark, item.shiftRemark, item.content, item.description),
      operator: valueOrFallback(person.personName, person.name, item.personName, item.userName),
      team: valueOrFallback(item.shiftName, item.teamName, item.className),
      typeName: formatRecordType(item.recordType ?? item.logType),
      fields: [
        { label: t('system.shiftHandoverFieldNoteTime'), value: formatDateTime(time) },
        { label: t('system.shiftHandoverFieldNoteType'), value: formatRecordType(item.recordType ?? item.logType) },
        { label: t('system.shiftHandoverFieldNoteContent'), value: valueOrFallback(item.log, item.remark, item.shiftRemark, item.content, item.description) },
      ],
      actions: [t('common.delete'), t('common.edit'), t('system.shiftHandoverView')],
    };
  };

  const mapAbnormalRecord = item => {
    const equipment = item.exceptionPositionEqtDTO || item.equipmentDTO || {};
    const person = item.insertMan || {};
    const time = pickTime(item);
    return {
      id: `abnormal-${item.id || time}`,
      rawId: item.id || '',
      type: 'abnormal',
      raw: item,
      title: t('system.shiftHandoverAbnormalTab'),
      time: formatDateLabel(time),
      desc: valueOrFallback(item.exceptionDesc, item.log, item.abnormalDesc, item.description, equipment.name),
      operator: valueOrFallback(person.personName, person.name, item.operatorName, item.personName),
      team: valueOrFallback(item.shiftName, item.teamName, item.className),
      typeName: t('system.shiftHandoverAbnormalTab'),
      fields: [
        { label: t('system.shiftHandoverFieldAbnormalTime'), value: formatDateTime(time) },
        { label: t('system.shiftHandoverFieldAbnormalEquipment'), value: valueOrFallback(`${equipment.code || ''} ${equipment.name || ''}`.trim(), equipment.name, equipment.code) },
        { label: t('system.shiftHandoverFieldHasStop'), value: item.exceptionCauseStop ? t('common.yes') : t('common.no') },
      ],
      actions: [t('common.delete'), t('common.edit'), t('system.shiftHandoverView')],
    };
  };

  // ─── 统计计算 ───

  const normalizeBarRows = rows => {
    const maxValue = Math.max(...rows.map(item => item.value), 1);
    const filledRows = rows.length ? rows : [];
    return filledRows.map(item => ({
      ...item,
      value: item.value || 0,
      percent: Math.max(4, Math.round(((item.value || 0) / maxValue) * 100)),
    }));
  };

  const buildStatsFromEntries = (entries, emptyEntries = []) => {
    const filtered = entries
      .filter(([name, value]) => name && name !== t('common.notFilled') && Number.isFinite(Number(value)) && Number(value) > 0)
      .slice(0, 5);
    const source = filtered.length ? filtered : emptyEntries.slice(0, 5);
    const total = source.reduce((sum, [, value]) => sum + getNumericValue(value), 0);
    return source.map(([name, value], index) => {
      const numericValue = getNumericValue(value);
      return {
        name,
        value: numericValue,
        percent: total ? Math.round((numericValue / total) * 100) : 0,
        colorIndex: index % STAT_COLOR_COUNT,
      };
    });
  };

  /** planThingsQuota 的 tableKeep/tableAnomaly 行数据包在 data 中。 */
  const getQuotaData = item => (
    item?.data && typeof item.data === 'object' && !Array.isArray(item.data) ? item.data : item
  );

  const getQuotaName = item => {
    const data = getQuotaData(item);
    return valueOrFallback(
      data?.name,
      data?.shiftName,
      data?.teamName,
      data?.typeName,
      data?.logTypeName,
      data?.shiftRecordTypes?.name,
      data?.shiftRecordTypeDTO?.name,
      typeof data?.shiftRecordTypes === 'object' ? '' : data?.shiftRecordTypes,
      data?.shiftDisplayKpiName,
      item?.name,
      item?.shiftName,
      item?.teamName,
      item?.typeName,
      item?.logTypeName,
      item?.shiftDisplayKpiName
    );
  };

  const getQuotaValue = item => getNumericValue(getQuotaData(item)?.value);

  const normalizeGroupDefinitions = value => (Array.isArray(value) ? value : [])
    .map(item => {
      const accountKeys = (Array.isArray(item?.accounts) ? item.accounts : [])
        .flatMap(accountItem => {
          const account = accountItem?.account || accountItem || {};
          return [
            account?.id,
            account?.uuid,
            account?.personName,
            account?.name,
            account?.loginName,
            account?.accountName,
          ];
        });
      const id = String(item?.id ?? '').trim();
      const uuid = String(item?.uuid ?? '').trim();
      const code = String(item?.code ?? '').trim();
      const name = String(item?.name ?? '').trim();
      return {
        id,
        uuid,
        code,
        name,
        aliases: [...new Set([id, uuid, code, name, ...accountKeys]
          .map(key => String(key ?? '').trim())
          .filter(Boolean))],
      };
    })
    .filter(item => item.name);

  const getQuotaGroupKeys = item => {
    const data = getQuotaData(item);
    return [
      data?.id,
      data?.uuid,
      data?.code,
      data?.teamId,
      data?.teamUuid,
      data?.teamCode,
      data?.shiftId,
      data?.shiftCode,
      data?.shiftRecordTypeId,
      data?.recordTypeId,
      data?.name,
      data?.shiftName,
      data?.teamName,
      data?.typeName,
      data?.logTypeName,
      typeof data?.shiftRecordTypes === 'object' ? '' : data?.shiftRecordTypes,
      data?.shiftRecordTypes?.id,
      data?.shiftRecordTypes?.code,
      data?.shiftRecordTypes?.name,
      data?.shiftRecordTypeDTO?.id,
      data?.shiftRecordTypeDTO?.code,
      data?.shiftRecordTypeDTO?.name,
      data?.insertMan?.id,
      data?.insertMan?.personName,
      data?.account?.id,
      data?.account?.personName,
      item?.id,
      item?.uuid,
      item?.code,
      item?.teamId,
      item?.shiftRecordTypeId,
      item?.name,
    ]
      .map(key => String(key ?? '').trim())
      .filter(Boolean);
  };

  /** 统计接口只提供数值，班级/记事类型名称以各自的业务接口为准。 */
  const resolveQuotaGroupName = (item, index, definitions, fallbackName) => {
    const quotaKeys = new Set(getQuotaGroupKeys(item));
    const matched = definitions.find(definition => definition.aliases.some(key => quotaKeys.has(key)));
    return matched?.name
      || definitions[index]?.name
      || getQuotaName(item)
      || fallbackName;
  };

  const buildStatsFromQuota = (value, fallbackName, definitions = []) => {
    const emptyEntries = definitions.map(item => [item.name, 0]);
    const buildGroupedStats = entries => {
      const groupedEntries = new Map();
      entries.forEach(([name, count]) => {
        groupedEntries.set(name, (groupedEntries.get(name) || 0) + getNumericValue(count));
      });
      return buildStatsFromEntries([...groupedEntries.entries()], emptyEntries);
    };
    if (Array.isArray(value)) {
      return buildGroupedStats(value.map((item, index) => [
        resolveQuotaGroupName(item, index, definitions, fallbackName),
        getQuotaValue(item),
      ]));
    }
    if (value && typeof value === 'object') {
      return buildGroupedStats(Object.entries(value).map(([name, item], index) => [
        resolveQuotaGroupName({ name, value: item }, index, definitions, fallbackName),
        getNumericValue(item),
      ]));
    }
    return buildStatsFromEntries([], emptyEntries);
  };

  const buildStopReasonStats = data => {
    const entries = [];
    Object.entries(data?.exception || {}).forEach(([key, value]) => {
      entries.push([`${t('system.shiftHandoverAbnormalPrefix')}${dictStore.getLabel('ExceptionStopReason', key) || key}`, value]);
    });
    Object.entries(data?.normal || {}).forEach(([key, value]) => {
      entries.push([`${t('system.shiftHandoverNormalPrefix')}${dictStore.getLabel('StopReason', key) || key}`, value]);
    });
    return buildStatsFromEntries(entries);
  };

  const formatStopTopName = key => {
    const match = String(key).match(/^\[([^\]]+)\]([^\]]+)/);
    if (match) return `${match[1]} ${match[2]}`.trim();
    return String(key).split(']').filter(Boolean).slice(0, 2).join(' ');
  };

  const sumObjectValues = value =>
    Object.values(value || {}).reduce((sum, item) => sum + getNumericValue(item), 0);

  const buildStopTopGroupRows = value => normalizeBarRows(
    Object.entries(value || {})
      .map(([key, reasonMap]) => ({ name: formatStopTopName(key), value: sumObjectValues(reasonMap) }))
      .filter(item => item.value > 0)
      .sort((a, b) => b.value - a.value)
      .slice(0, 5)
  );

  const buildStopTopGroups = data => [
    { title: t('system.shiftHandoverStopTopException'), rows: buildStopTopGroupRows(data?.exception) },
    { title: t('system.shiftHandoverStopTopNormal'), rows: buildStopTopGroupRows(data?.normal) },
  ].filter(group => group.rows.length);

  /** 指标归一化：将后端各种格式的指标数据统一为 { title, rows } 分组 */
  const normalizeIndicators = data => {
    // planThingsQuota 的 table 可能是“指标分组 -> data 明细数组”，需要先展开明细，
    // 否则外层分组没有 shiftDisplayKpiName/name，页面会退化成“生产指标/未分组”。
    const tableGroups = Array.isArray(data?.table) ? data.table.map(group => group.data) : [];
    const table = tableGroups.flat();
    if (table.length) {
      // 参考旧 Web 端：所有指标列共用第一列的班组/人员名称，避免不同指标列名称不一致。
      const firstColumn = tableGroups[0];
      const getFirstColumnRowName = index => {
        const firstColumnItem = firstColumn[index];
        const accountNames = [];
        if (firstColumnItem.acount) {
          firstColumnItem.acount.forEach(account => accountNames.push(account.personName));
        }
        return accountNames.length
          ? `${firstColumnItem.name}(${accountNames.join(',')})`
          : firstColumnItem.name;
      };
      const groupsMap = new Map();
      tableGroups.forEach(group => {
        const firstItem = group[0];
        const title = firstItem.shiftDisplayKpiUnitName
          ? `${firstItem.shiftDisplayKpiName}(${firstItem.shiftDisplayKpiUnitName})`
          : firstItem.shiftDisplayKpiName;
        const currentRows = groupsMap.get(title) || [];
        group.forEach((item, index) => {
          currentRows.push({
            name: getFirstColumnRowName(index),
            value: getNumericValue(item.value),
            unit: item.shiftDisplayKpiUnitName,
          });
        });
        groupsMap.set(title, currentRows);
      });
      return Array.from(groupsMap.entries()).map(([title, rows]) => {
        return { title, rows: normalizeBarRows(rows) };
      });
    }

    const series = Array.isArray(data?.series) ? data.series : [];
    if (series.length) {
      const rows = series.slice(0, 4).map(item => ({
        name: item?.name || t('system.shiftHandoverIndicator'),
        value: getNumericValue(Array.isArray(item?.data) ? item.data[item.data.length - 1] : item?.value),
      }));
      return rows.length ? [{ title: t('system.shiftHandoverRawMaterialOutput'), rows: normalizeBarRows(rows) }] : [];
    }

    const rawList = Array.isArray(data?.data)
      ? data.data
      : Array.isArray(data?.list)
        ? data.list
        : Array.isArray(data)
          ? data
          : [];
    const groups = rawList.map(group => {
      const rowsSource = Array.isArray(group?.cards)
        ? group.cards
        : Array.isArray(group?.children)
          ? group.children
          : Array.isArray(group?.data)
            ? group.data
            : [group];
      return {
        title: group?.title || group?.name || group?.areaName || t('system.shiftHandoverRawMaterialOutput'),
        rows: normalizeBarRows(rowsSource.slice(0, 4).map(item => ({
          name: item?.title || item?.project || item?.name || item?.kpiName || t('system.shiftHandoverFallbackQuotaName'),
          value: getNumericValue(item?.currentValue ?? item?.value ?? item?.current ?? item?.currentShiftValue),
        }))),
      };
    }).filter(group => group.rows.length);
    return groups.slice(0, 2);
  };

  // ─── 统计 computed ───

  const shiftTeamStats = computed(() => buildStatsFromQuota(
    planQuota.value.tableKeep,
    t('system.shiftHandoverStatNormalRecord'),
    productionTeams.value,
  ));
  const shiftTypeStats = computed(() => buildStatsFromQuota(
    planQuota.value.tablekeepType,
    t('system.shiftHandoverStatNormalType'),
    productionRecordTypes.value,
  ));
  const abnormalTeamStats = computed(() => buildStatsFromQuota(planQuota.value.tableAnomaly, t('system.shiftHandoverStatAbnormalRecord')));
  const abnormalTypeStats = computed(() => buildStatsFromQuota(planQuota.value.tableAnomalyType, t('system.shiftHandoverStatAbnormalType')));
  const stopReasonStats = computed(() => buildStopReasonStats(stopCountData.value));
  const stopTopGroups = computed(() => buildStopTopGroups(stopTopData.value));

  const shiftStatBlocks = computed(() => [
    { title: t('system.shiftHandoverStatByTeam'), items: shiftTeamStats.value },
    { title: t('system.shiftHandoverStatByShiftType'), items: shiftTypeStats.value },
  ]);
  const abnormalStatBlocks = computed(() => [
    { title: t('system.shiftHandoverStatByTeam'), items: abnormalTeamStats.value },
    { title: t('system.shiftHandoverStatByShiftType'), items: abnormalTypeStats.value },
  ]);
  const stopStatBlocks = computed(() => [
    { title: t('system.shiftHandoverStatByStopReason'), items: stopReasonStats.value },
  ]);

  // ─── 请求参数 ───

  const buildBaseParams = () => ({
    nodeId: selectedNodeId.value,
    nodeType: selectedNodeType.value || 'AREA',
    isTwoShift: false,
    startDate: String(getDateTimestamp(dateRange.value.start)),
    endDate: String(getDateTimestamp(dateRange.value.end, true)),
  });

  const buildStatParams = () => ({
    startDate: getDateTimestamp(dateRange.value.start),
    endDate: getDateTimestamp(dateRange.value.end, true),
    orgId: orgId.value,
    nodeId: selectedNodeId.value,
    nodeType: selectedNodeType.value || 'AREA',
  });

  const getSelectedAreaLevelCode = () => {
    const area = selectedAreaNode.value || {};
    return String(
      area.levelCode
      || area.data?.levelCode
      || area.area?.levelCode
      || area.data?.area?.levelCode
      || ''
    ).trim();
  };

  const buildProductionTeamParams = () => {
    const children = [
      { property: 'orgId', value: [String(orgId.value)], operator: 'EQ', connect: 'SINGLE', children: null },
      { property: 'isDelete', value: [false], operator: 'EQ', connect: 'SINGLE', children: null },
    ];
    const levelCode = getSelectedAreaLevelCode();
    if (levelCode) {
      children.push({
        property: 'area.levelCode',
        value: [levelCode],
        operator: 'STARTS_WITH',
        connect: 'SINGLE',
        children: null,
      });
    }
    return {
      page: {
        orders: [{ property: 'id', direction: 'ASC' }],
        page: 0,
        size: 10,
      },
      condition: { connect: 'AND', children },
      addition: null,
    };
  };

  // ─── 业务函数 ───

  const resolveOrgId = () => {
    const info = userStore.userInfo || {};
    return (
      pageQuery.value.orgId ||
      info.currentOrgId ||
      info.orgId ||
      info?.orgUnit?.id ||
      info?.orgUnit?.orgId ||
      info?.orgUnit?.parentId ||
      ''
    );
  };

  // ─── 数据加载 ───

  const loadTree = async () => {
    if (!orgId.value) return;
    treeLoading.value = true;
    treeErrorText.value = '';
    try {
      const res = await uni.$API.shiftHandover.getShiftTree(orgId.value);
      if (res?.status === 'success' && res.data) {
        shiftTree.value = normalizeTree(res.data);
        const queryPath = findNodePath(shiftTree.value, selectedNodeId.value);
        if (queryPath.length) {
          await selectPickerPath(queryPath, false);
          return;
        }
        if (selectedNodeId.value && selectedAreaNode.value?.id) return;
        const defaultPath = findFirstLeafPath(shiftTree.value).slice(1);
        if (defaultPath.length) await selectPickerPath(defaultPath, false);
      } else {
        shiftTree.value = null;
        treeErrorText.value = t('system.shiftHandoverLoadTreeFail');
      }
    } catch (error) {
      console.error('[统计与历史] 加载班组排班树失败:', error);
      shiftTree.value = null;
      treeErrorText.value = t('system.shiftHandoverLoadTreeFail');
    } finally {
      treeLoading.value = false;
    }
  };

  // 加载统计概览数据（countNum, planThingsQuota, stopCount, stopTop）
  const loadStatsAndCounts = async () => {
    if (!selectedNodeId.value) return;
    loading.value = true;
    try {
      const statParams = buildStatParams();
      const [countRes, quotaRes, stopCountRes, stopTopRes, teamRes, recordTypeRes] = await Promise.all([
        uni.$API.shiftHandover.getHandoverCountNum(statParams),
        uni.$API.shiftHandover.getPlanThingsQuota(statParams),
        uni.$API.shiftHandover.getStopCount(statParams),
        uni.$API.shiftHandover.getStopTop(statParams),
        uni.$API.shiftHandover.getProductionTeams(buildProductionTeamParams()).catch(error => {
          console.warn('[统计与历史] 加载生产记事班级失败，使用统计接口名称兜底:', error);
          return null;
        }),
        uni.$API.shiftHandover.getShiftRecordTypes(selectedNodeId.value).catch(error => {
          console.warn('[统计与历史] 加载生产记事类型失败，使用统计接口名称兜底:', error);
          return null;
        }),
      ]);
      countSummary.value = {
        defectNum: getNumericValue(countRes?.data?.defectNum),
        manuNum: getNumericValue(countRes?.data?.manuNum),
        stopNum: getNumericValue(countRes?.data?.stopNum),
        sceneNum: getNumericValue(countRes?.data?.sceneNum),
      };
      planQuota.value = quotaRes?.data || {};
      productionTeams.value = normalizeGroupDefinitions(teamRes?.data);
      productionRecordTypes.value = normalizeGroupDefinitions(recordTypeRes?.data);
      stopCountData.value = stopCountRes?.data || {};
      stopTopData.value = stopTopRes?.data || {};
      indicatorGroups.value = normalizeIndicators(planQuota.value);
    } catch (error) {
      console.error('[统计与历史] 加载统计数据失败:', error);
      showNoticeModal({ title: t('system.shiftHandoverLoadStatsFail'), icon: 'none' });
    } finally {
      loading.value = false;
    }
  };

  // 按 tab 懒加载记录列表（匹配 webui shiftshistoryrecord 参考：各 tab 独立查询）
  const loadRecordsForTab = async tabKey => {
    if (!selectedNodeId.value) return;
    if (tabKey === 'stats') return;
    loading.value = true;
    try {
      if (tabKey === 'stop') {
        const res = await uni.$API.shiftHandover.getStopList({ ...buildBaseParams(), isPaged: false });
        stopRecords.value = Array.isArray(res?.data) ? res.data.map(mapStopRecord) : [];
      } else if (tabKey === 'abnormal') {
        const res = await uni.$API.shiftHandover.getShiftList({ ...buildBaseParams(), logType: '3', isPaged: true, pageNumber: 1, pageSize: 50 });
        abnormalRecords.value = Array.isArray(res?.data) ? res.data.map(mapAbnormalRecord) : [];
      } else if (tabKey === 'shift') {
        const res = await uni.$API.shiftHandover.getShiftList({ ...buildBaseParams(), logType: '1', isPaged: true, pageNumber: 1, pageSize: 50 });
        shiftRecords.value = Array.isArray(res?.data) ? res.data.map(mapShiftRecord) : [];
      }
    } catch (error) {
      console.error(`[统计与历史] 加载${tabKey}记录失败:`, error);
      showNoticeModal({ title: t('system.shiftHandoverLoadRecordsFail'), icon: 'none' });
    } finally {
      loading.value = false;
    }
  };

  // ─── 节点选择 ───

  const selectPickerPath = async (path, shouldLoad = true) => {
    if (!path.length) return;
    const leaf = path[path.length - 1];
    selectedNodeId.value = leaf.id;
    selectedNodeType.value = leaf.type || 'AREA';
    selectedAreaNode.value = leaf;
    selectedPath.value = path.map(item => item.name);
    showLinePicker.value = false;
    if (shouldLoad) {
      await loadStatsAndCounts();
      if (activeTab.value !== 'stats') {
        await loadRecordsForTab(activeTab.value);
      }
    }
  };

  const openLineSelector = () => {
    showLinePicker.value = true;
  };

  const confirmScope = async ({ path }) => {
    const rawPath = path.map(node => node.raw || node);
    await selectPickerPath(rawPath);
  };

  // ─── 页面操作 ───

  const setActiveTab = key => {
    activeTab.value = key;
    scrollTop.value = scrollTop.value === 0 ? 1 : 0;
    // webui 参考：切换 tab 时对未加载的记录 tab 触发独立查询
    if (key !== 'stats') {
      loadRecordsForTab(key);
    }
  };

  const changeDateRange = () => {
    showDatePicker.value = true;
  };

  const confirmDateRange = async range => {
    dateRange.value = { start: range.start, end: range.end };
    await loadStatsAndCounts();
    if (activeTab.value !== 'stats') {
      await loadRecordsForTab(activeTab.value);
    }
  };

  // ─── 记录操作与导航 ───

  const removeDeletingRecordId = id => {
    deletingRecordIds.value = deletingRecordIds.value.filter(item => item !== id);
  };

  const deleteManufacturingRecord = async record => {
    const recordId = String(record.rawId || record.raw?.id || '');
    if (!recordId) {
      showNoticeModal({ title: t('system.shiftHandoverNoRecordId'), icon: 'none' });
      return;
    }
    if (deletingRecordIds.value.includes(recordId)) return;
    const recordName = record.type === 'shift' ? t('system.shiftHandoverShiftTab') : t('system.shiftHandoverAbnormalTab');

    const res = await showConfirmModal({
      title: t('common.confirmDelete'),
      content: t('system.shiftHandoverDeleteConfirm', { recordName }),
      cancelText: t('common.cancel'),
      confirmText: t('common.delete'),
      confirmColor: '#e5484d',
    });
    if (!res.confirm) return;

    deletingRecordIds.value = [...deletingRecordIds.value, recordId];
    uni.showLoading({ title: t('common.deleting'), mask: true });
    try {
      await uni.$API.shiftHandover.deleteManufacturingLog(recordId);
      uni.hideLoading();
      showNoticeModal({ title: t('common.deleteSuccess'), icon: 'success' });
      await loadStatsAndCounts();
      if (activeTab.value !== 'stats') {
        await loadRecordsForTab(activeTab.value);
      }
    } catch (error) {
      console.error(`[统计与历史] 删除${recordName}失败:`, error);
      uni.hideLoading();
      showNoticeModal({ title: getErrorMessage(error) || t('common.deleteFail'), icon: 'none' });
    } finally {
      removeDeletingRecordId(recordId);
    }
  };

  const editAbnormalRecord = record => {
    if (!orgId.value) {
      showNoticeModal({ title: t('common.orgMissing'), icon: 'none' });
      return;
    }
    uni.setStorageSync('abnormalReportEditRecord', {
      record: record.raw || {},
      path: selectedPath.value,
    });
    uni.navigateTo({
      url: `/pages/production/abnormal-report-create?mode=edit&id=${record.rawId || ''}&orgId=${orgId.value}&source=history`,
    });
  };

  const editShiftRecord = record => {
    if (!orgId.value) {
      showNoticeModal({ title: t('common.orgMissing'), icon: 'none' });
      return;
    }
    uni.setStorageSync('manufacturingLogEditRecord', {
      record: record.raw || {},
      path: selectedPath.value,
    });
    uni.navigateTo({
      url: `/pages/production/manufacturing-log-create?mode=edit&id=${record.rawId || ''}&orgId=${orgId.value}`,
    });
  };

  const goStopRecordPage = (record, action) => {
    if (!orgId.value) {
      showNoticeModal({ title: t('common.orgMissing'), icon: 'none' });
      return;
    }
    const storageKey = `stopRecordCreate:${Date.now()}`;
    uni.setStorageSync(storageKey, {
      record: record.raw || {},
      area: selectedAreaNode.value || {},
      path: selectedPath.value,
    });
    const queryString = buildQueryString({
      type: action === t('common.normal') ? 'normal' : 'exception',
      orgId: orgId.value,
      nodeId: selectedNodeId.value,
      nodeType: selectedNodeType.value || 'AREA',
      storageKey,
    });
    uni.navigateTo({ url: `/pages/production/stop-record-create?${queryString}` });
  };

  const goStopSplitPage = record => {
    if (!orgId.value) {
      showNoticeModal({ title: t('common.orgMissing'), icon: 'none' });
      return;
    }
    const storageKey = `stopRecordSplit:${Date.now()}`;
    uni.setStorageSync(storageKey, {
      record: record.raw || {},
      area: selectedAreaNode.value || {},
      path: selectedPath.value,
    });
    const queryString = buildQueryString({
      orgId: orgId.value,
      nodeId: selectedNodeId.value,
      nodeType: selectedNodeType.value || 'AREA',
      storageKey,
    });
    uni.navigateTo({ url: `/pages/production/stop-record-split?${queryString}` });
  };

  const goStopViewPage = record => {
    if (!orgId.value) {
      showNoticeModal({ title: t('common.orgMissing'), icon: 'none' });
      return;
    }
    const storageKey = `stopRecordView:${Date.now()}`;
    uni.setStorageSync(storageKey, {
      record: record.raw || {},
      area: selectedAreaNode.value || {},
      path: selectedPath.value,
    });
    const queryString = buildQueryString({
      orgId: orgId.value,
      nodeId: selectedNodeId.value,
      nodeType: selectedNodeType.value || 'AREA',
      storageKey,
    });
    uni.navigateTo({ url: `/pages/production/stop-record-view?${queryString}` });
  };

  const goShiftViewPage = record => {
    if (!orgId.value) {
      showNoticeModal({ title: t('common.orgMissing'), icon: 'none' });
      return;
    }
    const storageKey = `manufacturingLogView:${Date.now()}`;
    uni.setStorageSync(storageKey, {
      record: record.raw || {},
      path: selectedPath.value,
    });
    const queryString = buildQueryString({ orgId: orgId.value, storageKey });
    uni.navigateTo({ url: `/pages/production/manufacturing-log-view?${queryString}` });
  };

  const goAbnormalViewPage = record => {
    if (!orgId.value) {
      showNoticeModal({ title: t('common.orgMissing'), icon: 'none' });
      return;
    }
    const storageKey = `abnormalReportView:${Date.now()}`;
    uni.setStorageSync(storageKey, {
      record: record.raw || {},
      path: selectedPath.value,
    });
    const queryString = buildQueryString({ orgId: orgId.value, storageKey, source: 'history' });
    uni.navigateTo({ url: `/pages/production/abnormal-report-view?${queryString}` });
  };

  const handleRecordAction = async (record, action) => {
    if (record.type === 'stop' && action === t('system.shiftHandoverSplit')) {
      goStopSplitPage(record);
      return;
    }
    if (record.type === 'stop' && action === t('system.shiftHandoverView')) {
      goStopViewPage(record);
      return;
    }
    if (record.type === 'stop' && (action === t('common.normal') || action === t('common.abnormal'))) {
      goStopRecordPage(record, action);
      return;
    }
    if ((record.type === 'abnormal' || record.type === 'shift') && action === t('common.delete')) {
      await deleteManufacturingRecord(record);
      return;
    }
    if (record.type === 'abnormal' && action === t('common.edit')) {
      editAbnormalRecord(record);
      return;
    }
    if (record.type === 'abnormal' && action === t('system.shiftHandoverView')) {
      goAbnormalViewPage(record);
      return;
    }
    if (record.type === 'shift' && action === t('common.edit')) {
      editShiftRecord(record);
      return;
    }
    if (record.type === 'shift' && action === t('system.shiftHandoverView')) {
      goShiftViewPage(record);
      return;
    }
    showNoticeModal({ title: t('system.shiftHandoverActionPending', { action }), icon: 'none' });
  };

  const createRecord = () => {
    if (!selectedNodeId.value || !selectedAreaNode.value) {
      showNoticeModal({ title: t('system.shiftHandoverChooseSection'), icon: 'none' });
      return;
    }
    const query = {
      orgId: orgId.value,
      source: 'history',
      area: encodeURIComponent(JSON.stringify(selectedAreaNode.value)),
      path: encodeURIComponent(JSON.stringify(selectedPath.value)),
    };
    const queryString = Object.entries(query).map(([key, value]) => `${key}=${value}`).join('&');
    uni.showActionSheet({
      itemList: [t('system.shiftHandoverAbnormalTab'), t('system.shiftHandoverShiftTab')],
      success: res => {
        const targetUrl = res.tapIndex === 0
          ? '/pages/production/abnormal-report-create'
          : '/pages/production/manufacturing-log-create';
        uni.navigateTo({ url: `${targetUrl}?${queryString}` });
      },
    });
  };

  const goWorkbench = () => {
    uni.navigateBack({
      delta: 1,
      fail: () => {
        uni.redirectTo({ url: '/pages/production/shift-handover' });
      },
    });
  };

  // ─── 页面生命周期入口 ───

  const initPage = async options => {
    pageQuery.value = options || {};
    orgId.value = resolveOrgId();

    const area = decodeJsonParam(pageQuery.value.area);
    const path = decodeJsonParam(pageQuery.value.path);
    selectedNodeId.value = pageQuery.value.nodeId || '';
    selectedNodeType.value = pageQuery.value.nodeType || 'AREA';
    if (area?.id) {
      selectedAreaNode.value = area;
      selectedNodeId.value = selectedNodeId.value || area.id;
      selectedNodeType.value = pageQuery.value.nodeType || area.type || 'AREA';
    }
    if (Array.isArray(path)) selectedPath.value = path;

    await loadTree();
    await loadStatsAndCounts();
    if (activeTab.value !== 'stats') {
      await loadRecordsForTab(activeTab.value);
    }
  };

  const onPageShow = () => {
    if (!hasShownOnce.value) {
      hasShownOnce.value = true;
      return;
    }
    const shouldRefresh = uni.getStorageSync('manufacturingLogCreated');
    if (shouldRefresh) {
      uni.removeStorageSync('manufacturingLogCreated');
    }
    if (selectedNodeId.value && !loading.value) {
      loadStatsAndCounts();
      if (activeTab.value !== 'stats') {
        loadRecordsForTab(activeTab.value);
      }
    }
  };

  return {
    // 状态
    activeTab,
    loading,
    treeLoading,
    treeErrorText,
    scrollTop,
    showLinePicker,
    showDatePicker,
    selectedPath,
    selectedNodeId,
    dateRange,
    indicatorGroups,

    // tabs
    tabs,

    // 派生状态
    activeTabLabel,
    currentLineLabel,
    currentBreadcrumb,
    datePickerMaxDate,
    scopeOptions,
    overviewCards,
    currentRecords,
    stopStatBlocks,
    abnormalStatBlocks,
    stopTopGroups,
    shiftStatBlocks,

    // 操作
    setActiveTab,
    changeDateRange,
    confirmDateRange,
    openLineSelector,
    confirmScope,
    loadTree,
    loadStatsAndCounts,
    loadRecordsForTab,
    handleRecordAction,
    createRecord,
    goWorkbench,

    // 生命周期入口
    initPage,
    onPageShow,

    // i18n
    t,
  };
};
