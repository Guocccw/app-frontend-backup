import { $t } from '@/locale/index.js';
// import { API } from '@/api/index.js';

/** 安全驾驶舱整页 mock（高保真数据） */
function buildMockSafeCockpitData() {
  return {
    riskSummary: $t('ehs.cockpit.riskSummaryMock'),
    todayOverview: {
      pendingHazard: 12,
      dangerousWorkCount: 3,
      algorithmAlarmCount: 87,
      completedActivityCount: 6,
    },
    monthlyWorkStat: [
      { key: 'hazardRectify', label: $t('ehs.cockpit.monthlyHazardRectify'), value: 20 },
      { key: 'dangerousWork', label: $t('ehs.cockpit.monthlyDangerousWork'), value: 7 },
      { key: 'accidentRegister', label: $t('ehs.cockpit.monthlyAccidentRegister'), value: 1 },
      { key: 'safetyActivity', label: $t('ehs.cockpit.monthlySafetyActivity'), value: 11 },
    ],
    hazardInspection: {
      majorCount: 3,
      generalCount: 3,
      unrectified: 3,
      total: 3,
      segments: [
        { key: 'total', label: $t('ehs.cockpit.hazardTotal'), value: 3, color: '#1677FF' },
        { key: 'unrectified', label: $t('ehs.cockpit.hazardUnrectified'), value: 3, color: '#36CFC9' },
      ],
    },
    dangerousWork: {
      pendingInspection: 15,
      segments: [
        { key: 'hotWork', label: $t('ehs.cockpit.workHot'), value: 5, color: '#1677FF' },
        { key: 'highAltitude', label: $t('ehs.cockpit.workHighAltitude'), value: 4, color: '#36CFC9' },
        { key: 'powerCut', label: $t('ehs.cockpit.workPowerCut'), value: 3, color: '#9254DE' },
        { key: 'confinedSpace', label: $t('ehs.cockpit.workConfinedSpace'), value: 3, color: '#FA8C16' },
      ],
    },
    algorithmAlarms: [
      {
        key: 'noHelmet',
        label: $t('ehs.cockpit.alarmNoHelmet'),
        count: 52,
        iconClass: 'safe-algorithm-alarm-card__icon--helmet',
        iconName: 'bell-fill',
        iconColor: '#1677FF',
      },
      {
        key: 'intrusion',
        label: $t('ehs.cockpit.alarmIntrusion'),
        count: 26,
        iconClass: 'safe-algorithm-alarm-card__icon--intrusion',
        iconName: 'man-add-fill',
        iconColor: '#9254DE',
      },
      {
        key: 'ppe',
        label: $t('ehs.cockpit.alarmPpe'),
        count: 9,
        iconClass: 'safe-algorithm-alarm-card__icon--ppe',
        iconName: 'warning-fill',
        iconColor: '#F04438',
      },
    ],
    alarmTrend24h: {
      unit: 'kg/t',
      categories: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', '24:00'],
      series: [
        { name: $t('ehs.cockpit.trendMachineHour'), data: [75, 85, 95, 105, 115, 120, 125] },
        { name: $t('ehs.cockpit.trendPowerConsumption'), data: [55, 65, 72, 80, 88, 92, 95] },
      ],
    },
  };
}

export function createEmptySafeCockpitData() {
  return {
    riskSummary: '',
    todayOverview: {
      pendingHazard: 0,
      dangerousWorkCount: 0,
      algorithmAlarmCount: 0,
      completedActivityCount: 0,
    },
    monthlyWorkStat: [],
    hazardInspection: {
      majorCount: 0,
      generalCount: 0,
      unrectified: 0,
      total: 0,
      segments: [],
    },
    dangerousWork: {
      pendingInspection: 0,
      segments: [],
    },
    algorithmAlarms: [],
    alarmTrend24h: {
      unit: '',
      categories: [],
      series: [],
    },
  };
}

/** 加载安全驾驶舱整页数据 */
export async function loadSafeCockpitPageData() {
  // const res = await API.safety.getSafeCockpitOverview();
  // return normalizeSafeCockpitData(res);
  return buildMockSafeCockpitData();
}
