import { COCKPIT_CHART_COLORS as C } from '../utils/cockpit-chart-colors.js';

/** 核心工序概况折线面积图 option 工厂（对齐 UI 稿：空心圆点 + 直线 + 浅渐变） */

const CORE_LINE_ORANGE = C.lineOrange;
const CORE_LINE_BLUE = C.primary;
const CORE_LINE_PURPLE = C.linePurple;

const CORE_AXIS_LABEL_COLOR = C.textPlaceholder;
const CORE_GRID_LINE_COLOR = C.gridLine;
const CORE_X_AXIS_LINE_COLOR = C.axisLine;

const AREA_ORANGE = 'rgba(255, 154, 62, 0.22)';
const AREA_BLUE = 'rgba(0, 111, 255, 0.16)';
const AREA_PURPLE = 'rgba(139, 92, 246, 0.16)';

const buildCoreLineGrid = (withLegend = false) => ({
  // 固定左侧留白，避免 120/150 等刻度在 uni-app 画布中被裁切
  left: 30,
  right: 16,
  top: withLegend ? 52 : 40,
  bottom: 28,
  containLabel: false,
});

/** 图例置于图表内容区顶部居中，与安全驾驶舱 24 小时报警趋势一致 */
const buildCoreLineLegend = (labels = []) => {
  const data = labels.filter(Boolean);
  if (!data.length) {
    return { show: false };
  }
  return {
    show: true,
    left: 'center',
    top: 0,
    itemWidth: 10,
    itemHeight: 10,
    itemGap: 16,
    textStyle: { color: C.textSecondary, fontSize: 11 },
    data,
  };
};

const buildCoreLineTooltip = axisPointerColor => ({
  trigger: 'axis',
  axisPointer: {
    type: 'line',
    lineStyle: { color: axisPointerColor, width: 1, type: 'dashed' },
  },
  backgroundColor: 'rgba(0, 0, 0, 0.75)',
  borderWidth: 0,
  textStyle: { color: C.white, fontSize: 11 },
  padding: [6, 10],
});

const buildCoreLineXAxis = categories => ({
  type: 'category',
  boundaryGap: false,
  data: categories,
  axisLine: {
    show: true,
    lineStyle: { color: CORE_X_AXIS_LINE_COLOR, width: 1 },
  },
  axisTick: { show: false },
  axisLabel: {
    color: CORE_AXIS_LABEL_COLOR,
    fontSize: 10,
    margin: 8,
  },
});

const buildCoreLineYAxis = (yMax, yUnit) => ({
  type: 'value',
  min: 0,
  max: yMax,
  interval: yMax / 5,
  name: yUnit,
  nameLocation: 'end',
  nameGap: 12,
  nameTextStyle: {
    color: CORE_AXIS_LABEL_COLOR,
    fontSize: 10,
    align: 'left',
  },
  axisLine: { show: false },
  axisTick: { show: false },
  axisLabel: {
    color: CORE_AXIS_LABEL_COLOR,
    fontSize: 10,
    margin: 8,
    align: 'right',
  },
  splitLine: {
    lineStyle: { color: CORE_GRID_LINE_COLOR, type: 'dashed', width: 1 },
  },
});

/** 空心圆点折线 + 纵向渐变面积，与 UI 稿图二一致 */
const buildHollowLineAreaSeries = (data, lineColor, areaColor, name = '') => ({
  name,
  type: 'line',
  smooth: false,
  symbol: 'circle',
  symbolSize: 6,
  showSymbol: true,
  lineStyle: { width: 1.5, color: lineColor },
  itemStyle: {
    color: C.white,
    borderColor: lineColor,
    borderWidth: 1.5,
  },
  areaStyle: {
    color: {
      type: 'linear',
      x: 0,
      y: 0,
      x2: 0,
      y2: 1,
      colorStops: [
        { offset: 0, color: areaColor },
        { offset: 1, color: 'rgba(255, 255, 255, 0)' },
      ],
    },
  },
  data,
});

export function createDualLineAreaOption({
  categories = [],
  seriesA = [],
  seriesB = [],
  legendA = '',
  legendB = '',
  yMax = 150,
  yUnit = 'kg/t',
}) {
  const legendLabels = [legendA, legendB];
  const hasLegend = legendLabels.some(Boolean);
  return {
    animation: false,
    color: [CORE_LINE_ORANGE, CORE_LINE_BLUE],
    legend: buildCoreLineLegend(legendLabels),
    grid: buildCoreLineGrid(hasLegend),
    tooltip: buildCoreLineTooltip(CORE_LINE_BLUE),
    xAxis: buildCoreLineXAxis(categories),
    yAxis: buildCoreLineYAxis(yMax, yUnit),
    series: [
      buildHollowLineAreaSeries(
        seriesA,
        CORE_LINE_ORANGE,
        AREA_ORANGE,
        legendA
      ),
      buildHollowLineAreaSeries(seriesB, CORE_LINE_BLUE, AREA_BLUE, legendB),
    ],
  };
}

/** 三线折线面积图：生产概况等三序列趋势（空心圆点 + 直线 + 浅渐变） */
export function createTripleLineAreaOption({
  categories = [],
  seriesA = [],
  seriesB = [],
  seriesC = [],
  legendA = '',
  legendB = '',
  legendC = '',
  yMax = 150,
  yUnit = 'kg/t',
}) {
  const legendLabels = [legendA, legendB, legendC];
  const hasLegend = legendLabels.some(Boolean);
  return {
    animation: false,
    color: [CORE_LINE_ORANGE, CORE_LINE_BLUE, CORE_LINE_PURPLE],
    legend: buildCoreLineLegend(legendLabels),
    grid: buildCoreLineGrid(hasLegend),
    tooltip: buildCoreLineTooltip(CORE_LINE_BLUE),
    xAxis: buildCoreLineXAxis(categories),
    yAxis: buildCoreLineYAxis(yMax, yUnit),
    series: [
      buildHollowLineAreaSeries(
        seriesA,
        CORE_LINE_ORANGE,
        AREA_ORANGE,
        legendA
      ),
      buildHollowLineAreaSeries(seriesB, CORE_LINE_BLUE, AREA_BLUE, legendB),
      buildHollowLineAreaSeries(
        seriesC,
        CORE_LINE_PURPLE,
        AREA_PURPLE,
        legendC
      ),
    ],
  };
}

export function cloneChartOption(option) {
  return JSON.parse(JSON.stringify(option));
}

export function createSingleLineAreaOption({
  categories = [],
  series = [],
  legend = '',
  yMax = 150,
  yUnit = 'kg/t',
  color = CORE_LINE_BLUE,
}) {
  const areaColor = color === CORE_LINE_ORANGE ? AREA_ORANGE : AREA_BLUE;

  return {
    animation: false,
    color: [color],
    legend: buildCoreLineLegend([legend]),
    grid: buildCoreLineGrid(!!legend),
    tooltip: buildCoreLineTooltip(color),
    xAxis: buildCoreLineXAxis(categories),
    yAxis: buildCoreLineYAxis(yMax, yUnit),
    series: [buildHollowLineAreaSeries(series, color, areaColor, legend)],
  };
}

export function createOperationGaugeOption(percent = 83.3) {
  const safePercent = Math.max(0, Math.min(100, Number(percent) || 0));
  const remainPercent = Math.max(0, 100 - safePercent);

  // 参考 pages/energy/composables/useEnergyRunningReportCharts.js：
  // 内圈 gauge 刻度 + 外圈 pie 半环进度；center/radius 与能源运行报告同比例，便于 DOM 文案对齐底部
  return {
    animation: false,
    backgroundColor: 'transparent',
    series: [
      {
        type: 'gauge',
        radius: '118%',
        center: ['50%', '90%'],
        startAngle: 180,
        endAngle: 0,
        min: 0,
        max: 100,
        splitNumber: 10,
        silent: true,
        axisLine: { show: false },
        progress: { show: false },
        pointer: { show: false },
        anchor: { show: false },
        axisLabel: { show: false },
        axisTick: {
          show: true,
          splitNumber: 4,
          length: 7,
          distance: -18,
          lineStyle: { color: C.gaugeTick, width: 1 },
        },
        splitLine: {
          show: true,
          length: 12,
          distance: -18,
          lineStyle: { color: C.gaugeSplit, width: 1.5 },
        },
        title: { show: false },
        detail: { show: false },
        data: [{ value: 0 }],
      },
      {
        type: 'pie',
        radius: ['135%', '155%'],
        center: ['50%', '90%'],
        startAngle: 180,
        clockwise: true,
        silent: true,
        avoidLabelOverlap: false,
        label: { show: false },
        labelLine: { show: false },
        data: [
          { value: safePercent, itemStyle: { color: C.gaugeProgress } },
          {
            value: remainPercent,
            itemStyle: { color: 'rgba(0, 111, 255, 0.12)' },
          },
          { value: 100, itemStyle: { color: 'transparent' } },
        ],
      },
    ],
  };
}
