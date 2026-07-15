import { COCKPIT_DEFAULT_DATE } from './cockpit-date.js';

/** 环保管理驾驶舱演示数据，与 UI 稿数值一致，后续可替换为真实接口 */

const CHART_TIME_CATEGORIES = [
  '00:00',
  '04:00',
  '08:00',
  '12:00',
  '16:00',
  '20:00',
  '24:00',
];

const CHART_RATE = [75, 88, 98, 108, 115, 120, 125];
const CHART_POWER = [50, 58, 66, 74, 80, 86, 90];
const CHART_POWER_ALT = [32, 42, 48, 58, 65, 72, 78];
const CHART_COMPREHENSIVE = [72, 82, 92, 102, 108, 115, 122];

const createSimpleMetric = (key, labelKey, value) => ({
  key,
  labelKey,
  value,
});

const createStatPair = (key, titleKey, average, minimum) => ({
  key,
  titleKey,
  stats: [
    { key: 'avg', labelKey: 'cockpit.envStatAverage', value: average },
    { key: 'min', labelKey: 'cockpit.envStatMinimum', value: minimum },
  ],
});

export const ENVIRONMENTAL_DEFAULT_DATE = COCKPIT_DEFAULT_DATE;

export const ENVIRONMENTAL_AI_DIAGNOSIS = {
  titleKey: 'cockpit.envAiDiagnosisTitle',
  contentKey: 'cockpit.envAiDiagnosisContent',
};

export const ENVIRONMENTAL_PRODUCTION_SECTION = {
  key: 'productionOverview',
  titleKey: 'cockpit.envProductionOverview',
  layout: 'metricRow3',
  metrics: [
    createSimpleMetric(
      'clinkerOutput',
      'cockpit.envMetricClinkerOutput',
      '85.2'
    ),
    createSimpleMetric(
      'coalMillOutput',
      'cockpit.envMetricCoalMillOutput',
      '78.5'
    ),
    createSimpleMetric(
      'clinkerPower',
      'cockpit.envMetricClinkerPower',
      '32.1'
    ),
  ],
  chart: {
    type: 'triple',
    categories: CHART_TIME_CATEGORIES,
    seriesA: CHART_RATE,
    seriesB: CHART_POWER,
    seriesC: CHART_POWER_ALT,
    legendAKey: 'cockpit.energyLegendHourlyRate',
    legendBKey: 'cockpit.energyLegendPowerConsumption',
    legendCKey: 'cockpit.energyLegendPowerConsumption',
    yMax: 150,
    yUnit: 'kg/t',
  },
};

export const ENVIRONMENTAL_DENITRIFICATION_SECTION = {
  key: 'denitrification',
  titleKey: 'cockpit.envDenitrificationRate',
  layout: 'statPair',
  statPairs: [
    createStatPair('operationRate', 'cockpit.envOperationRate', '85.2', '85.2'),
    createStatPair('efficiency', 'cockpit.envEfficiency', '85.2', '85.2'),
  ],
  chart: {
    type: 'dual',
    categories: CHART_TIME_CATEGORIES,
    seriesA: CHART_RATE,
    seriesB: CHART_POWER,
    legendAKey: 'cockpit.energyLegendHourlyRate',
    legendBKey: 'cockpit.energyLegendPowerConsumption',
    yMax: 150,
    yUnit: 'kg/t',
  },
};

export const ENVIRONMENTAL_EMISSION_SECTION = {
  key: 'emissionMonitoring',
  titleKey: 'cockpit.envEmissionMonitoring',
  layout: 'envGrid',
  metrics: [
    createSimpleMetric('so2', 'cockpit.envFlueSo2', '22'),
    createSimpleMetric('nox', 'cockpit.envKilnTailNox', '10'),
    createSimpleMetric('dust', 'cockpit.envFlueDust', '2'),
    createSimpleMetric('ammonia', 'cockpit.envAmmoniaSlip', '2'),
  ],
  chart: {
    type: 'triple',
    categories: CHART_TIME_CATEGORIES,
    seriesA: CHART_RATE,
    seriesB: CHART_POWER,
    seriesC: CHART_COMPREHENSIVE,
    legendAKey: 'cockpit.energyLegendHourlyRate',
    legendBKey: 'cockpit.energyLegendPowerConsumption',
    legendCKey: 'cockpit.energyLegendComprehensivePower',
    yMax: 150,
    yUnit: 'kg/t',
  },
};

export const ENVIRONMENTAL_SECTIONS = [
  ENVIRONMENTAL_PRODUCTION_SECTION,
  ENVIRONMENTAL_DENITRIFICATION_SECTION,
  ENVIRONMENTAL_EMISSION_SECTION,
];
