/** 环保管理驾驶舱折线面积图：复用生产能源核心工序图表样式 */

import {
  cloneChartOption,
  createDualLineAreaOption,
  createTripleLineAreaOption,
} from './use-cockpit-energy-core-charts.js';

const translateLegend = (t, key) => {
  const text = String(key || '').trim();
  return text && typeof t === 'function' ? t(text) : '';
};

export function createEnvironmentalDualLineOption(chartConfig = {}, t) {
  return createDualLineAreaOption({
    categories: chartConfig.categories,
    seriesA: chartConfig.seriesA,
    seriesB: chartConfig.seriesB,
    legendA: translateLegend(t, chartConfig.legendAKey),
    legendB: translateLegend(t, chartConfig.legendBKey),
    yMax: chartConfig.yMax,
    yUnit: chartConfig.yUnit,
  });
}

export function createEnvironmentalTripleLineOption(chartConfig = {}, t) {
  return createTripleLineAreaOption({
    categories: chartConfig.categories,
    seriesA: chartConfig.seriesA,
    seriesB: chartConfig.seriesB,
    seriesC: chartConfig.seriesC,
    legendA: translateLegend(t, chartConfig.legendAKey),
    legendB: translateLegend(t, chartConfig.legendBKey),
    legendC: translateLegend(t, chartConfig.legendCKey),
    yMax: chartConfig.yMax,
    yUnit: chartConfig.yUnit,
  });
}

export function buildEnvironmentalChartOption(chartConfig = {}, t) {
  if (chartConfig.type === 'triple') {
    return createEnvironmentalTripleLineOption(chartConfig, t);
  }
  return createEnvironmentalDualLineOption(chartConfig, t);
}

/** 供 app-echart 刷新：深拷贝 option 触发 renderjs 更新 */
export function cloneEnvironmentalChartOption(chartConfig = {}, t) {
  return cloneChartOption(buildEnvironmentalChartOption(chartConfig, t));
}
