import { $t } from '@/locale/index.js';
// import { API } from '@/api/index.js';

export const COCKPIT_PERIODS = ['today', 'yesterday', 'month'];
export const OM_BOARD_TABS = ['inspection', 'hazard', 'lubrication', 'maintenance'];

/** 在线监测设备空态 */
export function createEmptyOnlineMonitorStat() {
  return {
    normal: 0,
    alarm: 0,
    warning: 0,
    shutdown: 0,
  };
}

/** 核心功勋运转率空态 */
export function createEmptyOperationRateStat() {
  return {
    rawMaterial: 0,
    calcination: 0,
    cementMill: 0,
  };
}

function calcPercent(count, total) {
  return total > 0 ? Math.round((count / total) * 1000) / 10 : 0;
}

/** 由 legend 项生成运维看板 stat，环图中心取第一项名称与数量 */
function buildOmBoardStatFromLegend(tab, items) {
  const total = items.reduce((sum, item) => sum + (Number(item.count) || 0), 0);
  const legend = items.map(item => ({
    key: item.key,
    label: item.labelKey ? $t(item.labelKey) : item.label,
    count: Number(item.count) || 0,
    percent: item.percent != null ? item.percent : calcPercent(item.count, total),
    color: item.color,
  }));
  const segments = legend.map(item => ({
    key: item.key,
    label: item.label,
    value: item.count,
    color: item.color,
  }));

  return {
    tab,
    centerTitle: legend[0]?.label || '',
    centerValue: legend[0]?.count ?? 0,
    legend,
    segments,
  };
}

/** 各 tab legend 模板（原型顺序与文案） */
function buildInspectionOmBoard(scale = 1) {
  const pending = Math.max(0, Math.round(15 * scale));
  const missed = Math.max(0, Math.round(2 * scale));
  const done = 0;
  const usePrototypePercent = scale === 1;

  return buildOmBoardStatFromLegend('inspection', [
    {
      key: 'pending',
      labelKey: 'device.cockpit.legendPendingInspection',
      count: pending,
      percent: usePrototypePercent ? 80 : undefined,
      color: '#2b7cff',
    },
    {
      key: 'missed',
      labelKey: 'device.cockpit.legendMissedInspection',
      count: missed,
      percent: usePrototypePercent ? 20 : undefined,
      color: '#1ec7c3',
    },
    {
      key: 'done',
      labelKey: 'device.cockpit.legendInspected',
      count: done,
      percent: 0,
      color: '#8e71d1',
    },
  ]);
}

function buildHazardOmBoard(scale = 1) {
  return buildOmBoardStatFromLegend('hazard', [
    {
      key: 'pendingAudit',
      labelKey: 'device.cockpit.legendPendingAudit',
      count: Math.max(0, Math.round(150 * scale)),
      color: '#f5a623',
    },
    {
      key: 'processing',
      labelKey: 'device.cockpit.legendProcessing',
      count: Math.max(0, Math.round(17 * scale)),
      color: '#ff6b4a',
    },
    {
      key: 'processed',
      labelKey: 'device.cockpit.legendProcessed',
      count: Math.max(0, Math.round(80 * scale)),
      color: '#1ec7c3',
    },
    {
      key: 'accepted',
      labelKey: 'device.cockpit.legendAccepted',
      count: Math.max(0, Math.round(1 * scale)),
      color: '#f5a623',
    },
  ]);
}

function buildLubricationOmBoard(scale = 1) {
  const count = Math.max(0, Math.round(6 * scale));
  const usePrototypePercent = scale === 1;

  return buildOmBoardStatFromLegend('lubrication', [
    {
      key: 'expiring',
      labelKey: 'device.cockpit.legendExpiring',
      count,
      percent: usePrototypePercent ? 10 : undefined,
      color: '#f5a623',
    },
    {
      key: 'expired',
      labelKey: 'device.cockpit.legendExpired',
      count,
      percent: usePrototypePercent ? 10 : undefined,
      color: '#ff6b4a',
    },
    {
      key: 'completed',
      labelKey: 'device.cockpit.legendLubricationCompleted',
      count,
      percent: usePrototypePercent ? 10 : undefined,
      color: '#1ec7c3',
    },
  ]);
}

function buildMaintenanceOmBoard(scale = 1) {
  return buildOmBoardStatFromLegend('maintenance', [
    {
      key: 'pending',
      labelKey: 'device.cockpit.legendPendingExecute',
      count: Math.max(0, Math.round(16 * scale)),
      color: '#2b7cff',
    },
    {
      key: 'executed',
      labelKey: 'device.cockpit.legendExecuted',
      count: Math.max(0, Math.round(1 * scale)),
      color: '#1ec7c3',
    },
    {
      key: 'accepted',
      labelKey: 'device.cockpit.legendMaintenanceAccepted',
      count: 0,
      percent: 0,
      color: '#52c41a',
    },
  ]);
}

function buildOmBoardByTab(scale = 1) {
  return {
    inspection: buildInspectionOmBoard(scale),
    hazard: buildHazardOmBoard(scale),
    lubrication: buildLubricationOmBoard(scale),
    maintenance: buildMaintenanceOmBoard(scale),
  };
}

/** 运维看板空态：按 tab 保留对应 legend 结构，数值为 0 */
export function createEmptyOmBoardStat(tab = 'inspection') {
  const emptyBoard = buildOmBoardByTab(0);
  return (
    emptyBoard[tab] || {
      tab,
      centerTitle: '',
      centerValue: 0,
      legend: [],
      segments: [],
    }
  );
}

/** 在线监测设备 mock（不受时间分段影响） */
function getMockOnlineMonitorStat() {
  return {
    normal: 3,
    alarm: 3,
    warning: 4,
    shutdown: 3,
  };
}

/** 按时间分段 mock：影响运转率 / 运维看板 / TOP5 */
const MOCK_PERIOD_DATA = {
  today: {
    operationRate: { rawMaterial: 58.2, calcination: 61.5, cementMill: 59.8 },
    omBoard: buildOmBoardByTab(0.8),
    alarmTop5: [
      { name: '3221-B05带式输送机', count: 18 },
      { name: '3221-B06带式输送机', count: 15 },
      { name: '3221-C01回转窑', count: 12 },
      { name: '3221-D02水泥磨', count: 9 },
      { name: '3221-E03风机', count: 6 },
    ],
  },
  yesterday: {
    operationRate: { rawMaterial: 60.7, calcination: 60.7, cementMill: 60.7 },
    omBoard: buildOmBoardByTab(1),
    alarmTop5: [
      { name: '3221-B05带式输送机', count: 30 },
      { name: '3221-B06带式输送机', count: 26 },
      { name: '3221-C01回转窑', count: 22 },
      { name: '3221-D02水泥磨', count: 18 },
      { name: '3221-E03风机', count: 12 },
    ],
  },
  month: {
    operationRate: { rawMaterial: 62.4, calcination: 59.1, cementMill: 63.6 },
    omBoard: buildOmBoardByTab(3),
    alarmTop5: [
      { name: '3221-B05带式输送机', count: 86 },
      { name: '3221-B06带式输送机', count: 72 },
      { name: '3221-C01回转窑', count: 65 },
      { name: '3221-D02水泥磨', count: 54 },
      { name: '3221-E03风机', count: 41 },
    ],
  },
};

function resolvePeriodData(period) {
  return MOCK_PERIOD_DATA[period] || MOCK_PERIOD_DATA.yesterday;
}

/** 在线监测设备 */
export async function loadOnlineMonitorStat() {
  // const res = await API.deviceLedger.getEquipmentCockpitOnlineMonitor();
  // return mapOnlineMonitorStat(res?.data);
  return getMockOnlineMonitorStat();
}

/** 核心功勋运转率 */
export async function loadOperationRateStat(period = 'yesterday') {
  // const res = await API.deviceLedger.getEquipmentCockpitOperationRate({ period });
  // return mapOperationRateStat(res?.data);
  return { ...resolvePeriodData(period).operationRate };
}

/** 运维看板（按 tab 返回全量） */
export async function loadOmBoardStatMap(period = 'yesterday') {
  // const results = await Promise.all(
  //   OM_BOARD_TABS.map(tab => API.deviceLedger.getEquipmentCockpitOmBoard({ period, tab }))
  // );
  // return OM_BOARD_TABS.reduce((acc, tab, index) => {
  //   acc[tab] = mapOmBoardStatFromApi(tab, results[index]?.data);
  //   return acc;
  // }, {});
  return { ...resolvePeriodData(period).omBoard };
}

/** 设备报警次数 TOP5 */
export async function loadAlarmTop5Stat(period = 'yesterday') {
  // const res = await API.deviceLedger.getEquipmentCockpitAlarmTop5({ period });
  // return (res?.data || []).slice(0, 5).map(mapAlarmTop5Item);
  return [...resolvePeriodData(period).alarmTop5];
}

/** 受时间分段影响的三个看板数据 */
export async function loadEquipmentCockpitPeriodData(period = 'yesterday') {
  const [operationRateStat, omBoardByTab, alarmTop5] = await Promise.all([
    loadOperationRateStat(period),
    loadOmBoardStatMap(period),
    loadAlarmTop5Stat(period),
  ]);

  return {
    operationRateStat,
    omBoardByTab,
    alarmTop5: (alarmTop5 || []).slice(0, 5),
  };
}

/** 页面首屏聚合加载 */
export async function loadEquipmentCockpitPageData(period = 'yesterday') {
  const [monitorStat, periodData] = await Promise.all([
    loadOnlineMonitorStat(),
    loadEquipmentCockpitPeriodData(period),
  ]);

  return {
    monitorStat,
    ...periodData,
  };
}
