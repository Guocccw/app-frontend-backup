/** 环保管理驾驶舱折线面积图 option 工厂 */

const BASE_GRID = {
  left: 40,
  right: 12,
  top: 8,
  bottom: 24,
};

const BASE_TOOLTIP = {
  trigger: 'axis',
  axisPointer: {
    type: 'line',
    lineStyle: { color: '#006fff', width: 1, type: 'dashed' },
  },
  backgroundColor: 'rgba(0, 0, 0, 0.75)',
  borderWidth: 0,
  textStyle: { color: '#ffffff', fontSize: 11 },
  padding: [6, 10],
};

const BASE_X_AXIS = categories => ({
  type: 'category',
  boundaryGap: false,
  data: categories,
  axisLine: { show: false },
  axisTick: { show: false },
  axisLabel: { color: '#999999', fontSize: 10, margin: 8 },
});

const BASE_Y_AXIS = (yMax, yUnit) => ({
  type: 'value',
  max: yMax,
  interval: yMax / 5,
  name: yUnit,
  nameTextStyle: { color: '#999999', fontSize: 10, padding: [0, 0, 0, -8] },
  axisLine: { show: false },
  axisTick: { show: false },
  axisLabel: { color: '#999999', fontSize: 10 },
  splitLine: { lineStyle: { color: '#eef3fb', type: 'dashed' } },
});

function buildAreaLineSeries(data, color, rgbaStart, rgbaEnd) {
  return {
    type: 'line',
    smooth: true,
    symbol: 'circle',
    symbolSize: 6,
    showSymbol: true,
    lineStyle: { width: 2, color },
    itemStyle: { color, borderColor: '#ffffff', borderWidth: 2 },
    areaStyle: {
      color: {
        type: 'linear',
        x: 0,
        y: 0,
        x2: 0,
        y2: 1,
        colorStops: [
          { offset: 0, color: rgbaStart },
          { offset: 1, color: rgbaEnd },
        ],
      },
    },
    data,
  };
}

export function createEnvironmentalDualLineOption({
  categories = [],
  seriesA = [],
  seriesB = [],
  yMax = 150,
  yUnit = 'kg/t',
}) {
  return {
    color: ['#FF9A3E', '#006fff'],
    grid: BASE_GRID,
    tooltip: BASE_TOOLTIP,
    xAxis: BASE_X_AXIS(categories),
    yAxis: BASE_Y_AXIS(yMax, yUnit),
    series: [
      buildAreaLineSeries(
        seriesA,
        '#FF9A3E',
        'rgba(255, 154, 62, 0.35)',
        'rgba(255, 154, 62, 0.02)'
      ),
      buildAreaLineSeries(
        seriesB,
        '#006fff',
        'rgba(0, 111, 255, 0.28)',
        'rgba(0, 111, 255, 0.02)'
      ),
    ],
  };
}

export function createEnvironmentalTripleLineOption({
  categories = [],
  seriesA = [],
  seriesB = [],
  seriesC = [],
  yMax = 150,
  yUnit = 'kg/t',
}) {
  return {
    color: ['#FF9A3E', '#006fff', '#8B5CF6'],
    grid: BASE_GRID,
    tooltip: BASE_TOOLTIP,
    xAxis: BASE_X_AXIS(categories),
    yAxis: BASE_Y_AXIS(yMax, yUnit),
    series: [
      buildAreaLineSeries(
        seriesA,
        '#FF9A3E',
        'rgba(255, 154, 62, 0.35)',
        'rgba(255, 154, 62, 0.02)'
      ),
      buildAreaLineSeries(
        seriesB,
        '#006fff',
        'rgba(0, 111, 255, 0.28)',
        'rgba(0, 111, 255, 0.02)'
      ),
      buildAreaLineSeries(
        seriesC,
        '#8B5CF6',
        'rgba(139, 92, 246, 0.28)',
        'rgba(139, 92, 246, 0.02)'
      ),
    ],
  };
}

export function buildEnvironmentalChartOption(chartConfig = {}) {
  if (chartConfig.type === 'triple') {
    return createEnvironmentalTripleLineOption(chartConfig);
  }
  return createEnvironmentalDualLineOption(chartConfig);
}
