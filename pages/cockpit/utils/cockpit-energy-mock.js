/** 生产能源驾驶舱演示数据，与 UI 稿数值一致，后续可替换为真实接口 */

const createMetric = (
  key,
  labelKey,
  value = '5814',
  yoy = { dir: 'up', value: '1.5%' },
  mom = { dir: 'down', value: '1.5%' },
  fullWidth = false
) => ({
  key,
  labelKey,
  value,
  yoy,
  mom,
  fullWidth,
});

export const ENERGY_SECTION_TABS = [
  { key: 'indicators', labelKey: 'cockpit.energyTabIndicators' },
  { key: 'coreProcess', labelKey: 'cockpit.energyTabCoreProcess' },
];

export const ENERGY_PRODUCTION_PERF = [
  createMetric('rawMealOutput', 'cockpit.energyRawMealOutput'),
  createMetric('rawMealRate', 'cockpit.energyRawMealRate'),
  createMetric('clinkerOutput', 'cockpit.energyClinkerOutput'),
  createMetric('clinkerRate', 'cockpit.energyClinkerRate'),
  createMetric('cementOutput', 'cockpit.energyCementOutput'),
  createMetric('cementRate', 'cockpit.energyCementRate'),
];

export const ENERGY_ENERGY_PERF = [
  createMetric('clinkerPower', 'cockpit.energyClinkerPower'),
  createMetric('cementPower', 'cockpit.energyCementPower'),
  createMetric('coalConsumption', 'cockpit.energyCoalConsumption'),
  createMetric('clinkerGeneration', 'cockpit.energyClinkerGeneration'),
];

export const ENERGY_SALES_PERF = [
  createMetric('clinkerSalesTotal', 'cockpit.energyClinkerSalesTotal'),
  createMetric('po325Sales', 'cockpit.energyPo325Sales'),
  createMetric('cementSalesTotal', 'cockpit.energyCementSalesTotal'),
  createMetric('po425Sales', 'cockpit.energyPo425Sales'),
  createMetric('po525Sales', 'cockpit.energyPo525Sales', '5814', undefined, undefined, true),
];
