/** 核心工序概况演示数据，与 UI 稿数值一致，后续可替换为真实接口 */

import { COCKPIT_CHART_COLORS } from './cockpit-chart-colors.js';

const CHART_CATEGORIES = ['1', '2', '3', '4', '5', '6', '7'];
const CHART_TIME_CATEGORIES = [
  '00:00',
  '04:00',
  '08:00',
  '12:00',
  '16:00',
  '20:00',
  '24:00',
];
/** 生料概况双折线：台时 / 电耗（与 UI 稿趋势一致） */
const CHART_RAW_MEAL_RATE = [75, 88, 98, 108, 115, 120, 125];
const CHART_RAW_MEAL_POWER = [50, 58, 66, 74, 80, 86, 90];
const CHART_RAW_MEAL_SINGLE_POWER = [72, 82, 92, 102, 108, 115, 122];
const CHART_SERIES_A = [80, 120, 90, 130, 110, 140, 100];
const CHART_SERIES_B = [60, 100, 85, 115, 95, 125, 88];
const CHART_SINGLE_UP = [70, 95, 88, 120, 105, 130, 98];
const CHART_UPWARD_A = [90, 110, 100, 125, 115, 135, 105];
const CHART_UPWARD_B = [75, 95, 92, 118, 108, 128, 98];

const createMetric = (
  key,
  labelKey,
  value = '5814',
  yoy = { dir: 'up', value: '1.5%' },
  mom = { dir: 'down', value: '1.5%' }
) => ({
  key,
  labelKey,
  value,
  yoy,
  mom,
});

/** 无同比/环比的指标卡（如计划完成率、自用电率） */
const createPlainMetric = (key, labelKey, value) => ({
  key,
  labelKey,
  value,
});

export const ENERGY_PROCESS_TABS = [
  { key: 'rawMeal', labelKey: 'cockpit.energyProcessRawMeal' },
  { key: 'calcination', labelKey: 'cockpit.energyProcessCalcination' },
  { key: 'cement', labelKey: 'cockpit.energyProcessCement' },
];

const buildDualChart = (
  legendAKey,
  legendBKey,
  seriesA,
  seriesB,
  categories = CHART_CATEGORIES
) => ({
  legendAKey,
  legendBKey,
  categories,
  seriesA,
  seriesB,
  yMax: 150,
  yUnit: 'kg/t',
});

const buildSingleChart = (legendKey, series, categories = CHART_CATEGORIES) => ({
  type: 'single',
  legendKey,
  categories,
  series,
  yMax: 150,
  yUnit: 'kg/t',
});

const buildPeakValleySection = () => ({
  key: 'peakValley',
  layout: 'peakValley',
  titleKey: 'cockpit.energyRawMealPeakValley',
  donut: {
    totalValue: '52.00',
    centerLabelKey: 'cockpit.peakTotalFee',
    /** 饼图扇区顺序：从 12 点顺时针，与 UI 稿色块位置一致 */
    chartSegmentOrder: ['valley', 'flat', 'peak', 'sharp'],
    segments: [
      {
        key: 'sharp',
        labelKey: 'cockpit.energyPeakSharp',
        priceValue: '1.2',
        value: 38,
        color: COCKPIT_CHART_COLORS.peakSegSharp,
      },
      {
        key: 'peak',
        labelKey: 'cockpit.energyPeakHigh',
        priceValue: '1.2',
        value: 17,
        color: COCKPIT_CHART_COLORS.peakSegPeak,
      },
      {
        key: 'flat',
        labelKey: 'cockpit.energyPeakFlat',
        priceValue: '1.2',
        value: 17,
        color: COCKPIT_CHART_COLORS.peakSegFlat,
      },
      {
        key: 'valley',
        labelKey: 'cockpit.energyPeakValleySeg',
        priceValue: '1.2',
        value: 28,
        color: COCKPIT_CHART_COLORS.peakSegValley,
      },
    ],
  },
  footerMetric: createMetric(
    'avgPrice',
    'cockpit.energyRawMealAvgPrice',
    '300000'
  ),
});

const buildPlanSalesSection = () => ({
  key: 'planSales',
  layout: 'grid',
  titleKey: 'cockpit.energyCorePlanSales',
  metrics: [
    createMetric('monthlyOutput', 'cockpit.energyCoreMonthlyOutput'),
    createMetric('monthlySales', 'cockpit.energyCoreMonthlySales'),
    {
      key: 'monthlyPlan',
      labelKey: 'cockpit.energyCoreMonthlyPlan',
      value: '5814',
    },
    {
      key: 'planRate',
      labelKey: 'cockpit.energyCorePlanRate',
      value: '60.7%',
    },
  ],
  chartToggles: [],
  charts: {
    default: buildDualChart(
      'cockpit.energyLegendOutput',
      'cockpit.energyLegendSalesVolume',
      CHART_UPWARD_A,
      CHART_UPWARD_B
    ),
  },
});

const RAW_MEAL_CORE = {
  showBanner: false,
  sections: [
    {
      key: 'production',
      layout: 'metricRow3',
      shell: 'gradient',
      showDeco: true,
      titleKey: 'cockpit.energyCoreProductionOverview',
      metrics: [
        createMetric('rawMealRate', 'cockpit.energyRawMealCoreRate', '300000'),
        createMetric('rawMealPower', 'cockpit.energyRawMealCorePower', '25'),
        createMetric('operationRate', 'cockpit.energyRawMealOperationRate', '5814'),
      ],
      chart: buildDualChart(
        'cockpit.energyLegendHourlyRate',
        'cockpit.energyLegendPowerConsumption',
        CHART_RAW_MEAL_RATE,
        CHART_RAW_MEAL_POWER,
        CHART_TIME_CATEGORIES
      ),
    },
    {
      key: 'output',
      layout: 'outputBlock',
      titleKey: 'cockpit.energyRawMealOutputTitle',
      heroMetric: createMetric(
        'monthlyOutput',
        'cockpit.energyCoreMonthlyOutput',
        '300000'
      ),
      subMetrics: [
        {
          key: 'monthlyPlan',
          labelKey: 'cockpit.energyRawMealMonthlyPlan',
          value: '25',
        },
        {
          key: 'completion',
          labelKey: 'cockpit.energyRawMealCompletion',
          value: '83.3%',
        },
      ],
      chart: buildSingleChart(
        'cockpit.energyLegendPowerConsumption',
        CHART_RAW_MEAL_SINGLE_POWER,
        CHART_TIME_CATEGORIES
      ),
    },
    buildPeakValleySection(),
    {
      key: 'operation',
      layout: 'operationGauge',
      titleKey: 'cockpit.energyRawMealOperation',
      gauge: { percent: 83.3, labelKey: 'cockpit.energyRawMealGaugeLabel' },
      metrics: [
        createMetric('rawMealOutput', 'cockpit.energyRawMealOutput'),
        createMetric('rawMealRate', 'cockpit.energyRawMealRate'),
      ],
    },
  ],
};

const CALCINATION_CORE = {
  showBanner: true,
  bannerKey: 'cockpit.energyKilnSafetyDays',
  safetyDays: 365,
  sections: [
    {
      key: 'production',
      layout: 'grid',
      titleKey: 'cockpit.energyCoreProductionOverview',
      columns: 2,
      metrics: [
        createMetric('clinkerRate', 'cockpit.energyCoreClinkerRate'),
        createMetric('clinkerPower', 'cockpit.energyCoreClinkerPower'),
        createMetric('clinkerTotalPower', 'cockpit.energyCoreClinkerTotalPower'),
        createMetric('coalConsumption', 'cockpit.energyCoalConsumption'),
      ],
      chartToggles: [
        { key: 'ratePower', labelKey: 'cockpit.energyChartRatePower' },
        { key: 'comprehensive', labelKey: 'cockpit.energyChartComprehensive' },
      ],
      charts: {
        ratePower: buildDualChart(
          'cockpit.energyLegendHourlyRate',
          'cockpit.energyLegendPowerConsumption',
          CHART_RAW_MEAL_RATE,
          CHART_RAW_MEAL_POWER,
          CHART_TIME_CATEGORIES
        ),
        comprehensive: buildDualChart(
          'cockpit.energyLegendComprehensivePower',
          'cockpit.energyLegendCoalConsumption',
          CHART_RAW_MEAL_SINGLE_POWER,
          CHART_RAW_MEAL_POWER,
          CHART_TIME_CATEGORIES
        ),
      },
    },
    {
      key: 'planSales',
      layout: 'grid',
      titleKey: 'cockpit.energyCorePlanSales',
      columns: 2,
      metrics: [
        createMetric('monthlyOutput', 'cockpit.energyCoreMonthlyOutput'),
        createMetric('monthlySales', 'cockpit.energyCoreMonthlySales'),
        createPlainMetric(
          'monthlyPlan',
          'cockpit.energyCoreMonthlyPlan',
          '5814'
        ),
        createPlainMetric(
          'planRate',
          'cockpit.energyCorePlanRate',
          '60.7%'
        ),
      ],
      chartToggles: [],
      charts: {
        default: buildDualChart(
          'cockpit.energyLegendOutput',
          'cockpit.energyLegendSalesVolume',
          CHART_UPWARD_A,
          CHART_UPWARD_B,
          CHART_TIME_CATEGORIES
        ),
      },
    },
    {
      key: 'wasteHeatCoal',
      layout: 'grid',
      titleKey: 'cockpit.energyCoreWasteHeatCoal',
      columns: 3,
      metrics: [
        createMetric('powerGen', 'cockpit.energyCorePowerGen', '300000'),
        createMetric('powerPerClinker', 'cockpit.energyCorePowerPerClinker', '25'),
        createPlainMetric(
          'selfUseRate',
          'cockpit.energyCoreSelfUseRate',
          '13.3%'
        ),
        createMetric('coalMillOutput', 'cockpit.energyCoreCoalMillOutput', '300000'),
        createMetric('coalMillRate', 'cockpit.energyCoreCoalMillRate', '25'),
        createMetric('coalMillPower', 'cockpit.energyCoreCoalMillPower'),
      ],
      chartToggles: [
        { key: 'wasteHeat', labelKey: 'cockpit.energyChartWasteHeat' },
        { key: 'coalMill', labelKey: 'cockpit.energyChartCoalMill' },
      ],
      charts: {
        wasteHeat: buildDualChart(
          'cockpit.energyLegendPowerGen',
          'cockpit.energyLegendPowerPerClinker',
          CHART_UPWARD_A,
          CHART_UPWARD_B,
          CHART_TIME_CATEGORIES
        ),
        coalMill: buildDualChart(
          'cockpit.energyLegendCoalMillOutput',
          'cockpit.energyLegendCoalMillPower',
          CHART_RAW_MEAL_RATE,
          CHART_RAW_MEAL_POWER,
          CHART_TIME_CATEGORIES
        ),
      },
    },
  ],
};

const CEMENT_CORE = {
  showBanner: false,
  sections: [
    {
      key: 'production',
      layout: 'metricRow3',
      titleKey: 'cockpit.energyCoreProductionOverview',
      metrics: [
        createMetric('cementMill1Rate', 'cockpit.energyCementMill1Rate', '300,000'),
        createMetric('processPower', 'cockpit.energyCementProcessPower', '25'),
        createMetric('operationRate', 'cockpit.energyCementOperationRate', '5814'),
      ],
      chart: buildDualChart(
        'cockpit.energyLegendHourlyRate',
        'cockpit.energyLegendPowerConsumption',
        CHART_UPWARD_A,
        CHART_UPWARD_B
      ),
    },
    buildPlanSalesSection(),
    buildPeakValleySection(),
    {
      key: 'operation',
      layout: 'operationGauge',
      titleKey: 'cockpit.energyRawMealOperation',
      gauge: { percent: 83.3, labelKey: 'cockpit.energyRawMealGaugeLabel' },
      metrics: [
        createMetric('monthlyRuntime', 'cockpit.energyCementMonthlyRuntime'),
        createMetric('monthlyShutdown', 'cockpit.energyCementMonthlyShutdown'),
      ],
    },
  ],
};

export const ENERGY_CORE_PROCESS_MAP = {
  rawMeal: RAW_MEAL_CORE,
  calcination: CALCINATION_CORE,
  cement: CEMENT_CORE,
};

export function getCoreProcessData(processKey) {
  return ENERGY_CORE_PROCESS_MAP[processKey] || CALCINATION_CORE;
}
