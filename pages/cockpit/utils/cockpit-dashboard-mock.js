import { COCKPIT_ASSETS } from './cockpit-assets.js';

/** 驾驶舱页演示数据，与 UI 稿数值一致，后续可替换为真实接口 */
export const COCKPIT_PERIOD_TABS = [
  { key: 'today', labelKey: 'cockpit.periodToday' },
  { key: 'yesterday', labelKey: 'cockpit.periodYesterday' },
  { key: 'month', labelKey: 'cockpit.periodMonth' },
];

export const COCKPIT_SECTION_TABS = [
  { key: 'sales', labelKey: 'cockpit.tabSalesAnalysis' },
  { key: 'equipment', labelKey: 'cockpit.tabEquipmentStatus' },
  { key: 'quality', labelKey: 'cockpit.tabQualityEnv' },
  { key: 'material', labelKey: 'cockpit.tabRawMaterial' },
];

/** 分类 Tab 与 scroll-into-view 锚点 id 映射（点击 Tab 时跳转到对应区块） */
export const COCKPIT_SECTION_ANCHORS = {
  sales: 'ck-anchor-sales',
  equipment: 'ck-anchor-equipment',
  quality: 'ck-anchor-quality',
  material: 'ck-anchor-material',
};

export const PRODUCTION_METRICS = [
  {
    key: 'clinker',
    labelKey: 'cockpit.metricClinkerOutput',
    value: '999.9',
    icon: COCKPIT_ASSETS.clinkerProd,
  },
  {
    key: 'cement',
    labelKey: 'cockpit.metricCementOutput',
    value: '129.9',
    icon: COCKPIT_ASSETS.electricity,
  },
  {
    key: 'power',
    labelKey: 'cockpit.metricWasteHeatPower',
    value: '999.9',
    icon: COCKPIT_ASSETS.electricity,
  },
  {
    key: 'clinkerSales',
    labelKey: 'cockpit.metricClinkerSales',
    value: '999.9',
    icon: COCKPIT_ASSETS.clinker,
  },
  {
    key: 'cementSales',
    labelKey: 'cockpit.metricCementSales',
    value: '999.9',
    icon: COCKPIT_ASSETS.cement,
  },
  {
    key: 'gridPower',
    labelKey: 'cockpit.metricGridPower',
    value: '999.9',
    icon: COCKPIT_ASSETS.electricity,
  },
];

export const SALES_SUMMARY = {
  monthlyProduction: '151.92t',
  monthlySales: '151.92t',
};

export const SALES_CHART_PRODUCTION = [14, 20, 18, 22, 19, 24, 21];
export const SALES_CHART_SALES = [12, 17, 15, 19, 16, 21, 18];

export const EQUIPMENT_HEALTH = {
  date: '2026-06-18',
  kilnDays: 22,
  normal: '151.92t',
  abnormal: '151.92t',
  stopped: '151.92t',
};

export const QUALITY_DONUTS = [
  { key: 'hm', label: 'HM', percent: 30 },
  { key: 'sm', label: 'SM', percent: 100 },
  { key: 'im', label: 'IM', percent: 30 },
  { key: 'fcao', label: 'f-CaO', percent: 30 },
];

export const ENV_AIR_METRICS = [
  { key: 'head1', labelKey: 'cockpit.envKilnHeadDust', value: '999.9' },
  { key: 'tail1', labelKey: 'cockpit.envKilnTailDust', value: '999.9' },
  { key: 'head2', labelKey: 'cockpit.envKilnHeadDust', value: '999.9' },
  { key: 'tail2', labelKey: 'cockpit.envKilnTailDust', value: '999.9' },
];

export const ENV_TRAFFIC_SUMMARY = {
  totalTrips: 99,
  inPlantValue: '151.92',
  inPlantUnit: 't',
};

export const ENV_TRAFFIC_RANK = [
  { key: 1, name: 'XXX', value: 149509.84, rankType: 'gold' },
  { key: 2, name: 'XXX', value: 133863.9, rankType: 'silver' },
  { key: 3, name: 'XXX', value: 128420.15, rankType: 'bronze' },
  { key: 4, name: 'XXX', value: 115680.42, rankType: 'text' },
  { key: 5, name: 'XXX', value: 98234.56, rankType: 'text' },
];

