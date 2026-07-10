/** 环保管理驾驶舱折线面积图：复用生产能源核心工序图表样式 */

import {
  createDualLineAreaOption,
  createTripleLineAreaOption,
} from './use-cockpit-energy-core-charts.js';

export function createEnvironmentalDualLineOption(config) {
  return createDualLineAreaOption(config);
}

export function createEnvironmentalTripleLineOption(config) {
  return createTripleLineAreaOption(config);
}

export function buildEnvironmentalChartOption(chartConfig = {}) {
  if (chartConfig.type === 'triple') {
    return createEnvironmentalTripleLineOption(chartConfig);
  }
  return createEnvironmentalDualLineOption(chartConfig);
}
