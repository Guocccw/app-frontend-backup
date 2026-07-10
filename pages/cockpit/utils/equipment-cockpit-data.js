import { $t } from '@/locale/index.js';
// import { API } from '@/api/index.js';

export const COCKPIT_PERIODS = ['today', 'yesterday', 'month'];
export const OM_BOARD_TABS = ['inspection', 'hazard', 'lubrication', 'maintenance'];

/** ???????? */
export function createEmptyOnlineMonitorStat() {
  return {
    normal: 0,
    alarm: 0,
    warning: 0,
    shutdown: 0,
  };
}

/** ????????? */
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

/** ? legend ??????? stat?????????????? */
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

/** ? tab legend ??????????? */
function buildInspectionOmBoard(scale = 1) {
  const pending = Math.max(0, Math.round(15 * scale));
  const missed = Math.max(0, Math.round(2 * scale));
  const done = 0;
  const usePrototypePercent = scale === 1;

  return buildOmBoardStatFromLegend('inspection', [
    {
      key: 'pending',
      labelKey: 'cockpit.equipmentLegendPendingInspection',
      count: pending,
      percent: usePrototypePercent ? 80 : undefined,
      color: '#2b7cff',
    },
    {
      key: 'missed',
      labelKey: 'cockpit.equipmentLegendMissedInspection',
      count: missed,
      percent: usePrototypePercent ? 20 : undefined,
      color: '#1ec7c3',
    },
    {
      key: 'done',
      labelKey: 'cockpit.equipmentLegendInspected',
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
      labelKey: 'cockpit.equipmentLegendPendingAudit',
      count: Math.max(0, Math.round(150 * scale)),
      color: '#f5a623',
    },
    {
      key: 'processing',
      labelKey: 'cockpit.equipmentLegendProcessing',
      count: Math.max(0, Math.round(17 * scale)),
      color: '#ff6b4a',
    },
    {
      key: 'processed',
      labelKey: 'cockpit.equipmentLegendProcessed',
      count: Math.max(0, Math.round(80 * scale)),
      color: '#1ec7c3',
    },
    {
      key: 'accepted',
      labelKey: 'cockpit.equipmentLegendAccepted',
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
      labelKey: 'cockpit.equipmentLegendExpiring',
      count,
      percent: usePrototypePercent ? 10 : undefined,
      color: '#f5a623',
    },
    {
      key: 'expired',
      labelKey: 'cockpit.equipmentLegendExpired',
      count,
      percent: usePrototypePercent ? 10 : undefined,
      color: '#ff6b4a',
    },
    {
      key: 'completed',
      labelKey: 'cockpit.equipmentLegendLubricationCompleted',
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
      labelKey: 'cockpit.equipmentLegendPendingExecute',
      count: Math.max(0, Math.round(16 * scale)),
      color: '#2b7cff',
    },
    {
      key: 'executed',
      labelKey: 'cockpit.equipmentLegendExecuted',
      count: Math.max(0, Math.round(1 * scale)),
      color: '#1ec7c3',
    },
    {
      key: 'accepted',
      labelKey: 'cockpit.equipmentLegendMaintenanceAccepted',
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

/** ???????? tab ???? legend ?????? 0 */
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

/** ?????? mock?????????? */
function getMockOnlineMonitorStat() {
  return {
    normal: 3,
    alarm: 3,
    warning: 4,
    shutdown: 3,
  };
}

/** ????? mock?????? / ???? / TOP5 */
const MOCK_PERIOD_DATA = {
  today: {
    operationRate: { rawMaterial: 58.2, calcination: 61.5, cementMill: 59.8 },
    omBoard: buildOmBoardByTab(0.8),
    alarmTop5: [
      { name: '3221-B05?????', count: 18 },
      { name: '3221-B06?????', count: 15 },
      { name: '3221-C01???', count: 12 },
      { name: '3221-D02???', count: 9 },
      { name: '3221-E03??', count: 6 },
    ],
  },
  yesterday: {
    operationRate: { rawMaterial: 60.7, calcination: 60.7, cementMill: 60.7 },
    omBoard: buildOmBoardByTab(1),
    alarmTop5: [
      { name: '3221-B05?????', count: 30 },
      { name: '3221-B06?????', count: 26 },
      { name: '3221-C01???', count: 22 },
      { name: '3221-D02???', count: 18 },
      { name: '3221-E03??', count: 12 },
    ],
  },
  month: {
    operationRate: { rawMaterial: 62.4, calcination: 59.1, cementMill: 63.6 },
    omBoard: buildOmBoardByTab(3),
    alarmTop5: [
      { name: '3221-B05?????', count: 86 },
      { name: '3221-B06?????', count: 72 },
      { name: '3221-C01???', count: 65 },
      { name: '3221-D02???', count: 54 },
      { name: '3221-E03??', count: 41 },
    ],
  },
};

function resolvePeriodData(period) {
  return MOCK_PERIOD_DATA[period] || MOCK_PERIOD_DATA.yesterday;
}

/** ?????? */
export async function loadOnlineMonitorStat() {
  // const res = await API.deviceLedger.getEquipmentCockpitOnlineMonitor();
  // return mapOnlineMonitorStat(res?.data);
  return getMockOnlineMonitorStat();
}

/** ??????? */
export async function loadOperationRateStat(period = 'yesterday') {
  // const res = await API.deviceLedger.getEquipmentCockpitOperationRate({ period });
  // return mapOperationRateStat(res?.data);
  return { ...resolvePeriodData(period).operationRate };
}

/** ?????? tab ????? */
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

/** ?????? TOP5 */
export async function loadAlarmTop5Stat(period = 'yesterday') {
  // const res = await API.deviceLedger.getEquipmentCockpitAlarmTop5({ period });
  // return (res?.data || []).slice(0, 5).map(mapAlarmTop5Item);
  return [...resolvePeriodData(period).alarmTop5];
}

/** ?????????????? */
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

/** ???????? */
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
