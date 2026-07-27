/**
 * 质量驾驶舱图表 option 工厂（生料：三率值 / 细度 / SPC）
 * 样式对齐能源核心工序：空心圆点 + 直线 + 浅渐变面积
 */
import { COCKPIT_CHART_COLORS as C } from '../utils/cockpit-chart-colors.js';
import {
  cloneChartOption,
  createDualLineAreaOption,
  createSingleLineAreaOption,
  createTripleLineAreaOption,
} from './use-cockpit-energy-core-charts.js';

const LINE_YELLOW = '#f5b942';
const AREA_YELLOW = 'rgba(245, 185, 66, 0.22)';
const AREA_BLUE = 'rgba(0, 111, 255, 0.16)';
const AREA_PURPLE = 'rgba(139, 92, 246, 0.16)';
const SPC_BAND_BLUE = 'rgba(0, 111, 255, 0.1)';
const SPC_BAND_PURPLE = 'rgba(139, 92, 246, 0.1)';

export { cloneChartOption };

/** 三率值趋势·生料：SM / KH / IM */
export function createQualityThreeRateOption({
  categories = [],
  sm = [],
  kh = [],
  im = [],
  legendSm = 'SM',
  legendKh = 'KH',
  legendIm = 'IM',
  yMin = 0.8,
  yMax = 1.8,
} = {}) {
  const option = createTripleLineAreaOption({
    categories,
    seriesA: sm,
    seriesB: kh,
    seriesC: im,
    legendA: legendSm,
    legendB: legendKh,
    legendC: legendIm,
    yMax,
    yUnit: '',
  });

  // 生料三率值纵轴从 0.8 起，与 UI 稿刻度一致；SM 用偏黄主色贴近稿图
  option.yAxis.min = yMin;
  option.yAxis.max = yMax;
  option.yAxis.interval = (yMax - yMin) / 5;
  // 类目过密时隔点显示，贴近稿图 1/3/5…25
  option.xAxis.axisLabel = {
    ...option.xAxis.axisLabel,
    interval: 1,
  };
  option.color = [LINE_YELLOW, C.primary, C.linePurple];
  if (option.series?.[0]) {
    option.series[0].lineStyle = { width: 1.5, color: LINE_YELLOW };
    option.series[0].itemStyle = {
      color: C.white,
      borderColor: LINE_YELLOW,
      borderWidth: 1.5,
    };
    option.series[0].areaStyle = {
      color: {
        type: 'linear',
        x: 0,
        y: 0,
        x2: 0,
        y2: 1,
        colorStops: [
          { offset: 0, color: AREA_YELLOW },
          { offset: 1, color: 'rgba(255, 255, 255, 0)' },
        ],
      },
    };
  }
  return option;
}

/** 入窑生料细度：80μm / 200μm */
export function createQualityFinenessOption({
  categories = [],
  um80 = [],
  um200 = [],
  legend80 = '80μm',
  legend200 = '200μm',
  yMin = 0,
  yMax = 20,
} = {}) {
  const option = createDualLineAreaOption({
    categories,
    seriesA: um80,
    seriesB: um200,
    legendA: legend80,
    legendB: legend200,
    yMax,
    yUnit: '',
  });

  option.color = [C.primary, C.linePurple];
  option.yAxis.min = yMin;
  option.yAxis.max = yMax;
  option.yAxis.interval = (yMax - yMin) / 5;
  // 类目过密时隔点显示，贴近稿图 1/3/5…25
  option.xAxis.axisLabel = {
    ...option.xAxis.axisLabel,
    interval: 1,
  };
  // 第一序列改为蓝（createDualLineArea 默认橙+蓝）
  if (option.series?.[0]) {
    option.series[0].lineStyle = { width: 1.5, color: C.primary };
    option.series[0].itemStyle = {
      color: C.white,
      borderColor: C.primary,
      borderWidth: 1.5,
    };
    option.series[0].areaStyle = {
      color: {
        type: 'linear',
        x: 0,
        y: 0,
        x2: 0,
        y2: 1,
        colorStops: [
          { offset: 0, color: AREA_BLUE },
          { offset: 1, color: 'rgba(255, 255, 255, 0)' },
        ],
      },
    };
  }
  if (option.series?.[1]) {
    option.series[1].lineStyle = { width: 1.5, color: C.linePurple };
    option.series[1].itemStyle = {
      color: C.white,
      borderColor: C.linePurple,
      borderWidth: 1.5,
    };
  }
  return option;
}

/** 熟料 f-CaO / 出厂单折线趋势；lineTone: blue | purple */
export function createQualityFcaoTrendOption({
  categories = [],
  series = [],
  legend = 'f-CaO',
  yMin = 0.8,
  yMax = 1.8,
  lineTone = 'blue',
} = {}) {
  const isPurple = lineTone === 'purple';
  const lineColor = isPurple ? C.linePurple : C.primary;
  const areaColor = isPurple ? AREA_PURPLE : AREA_BLUE;
  const option = createSingleLineAreaOption({
    categories,
    series,
    legend,
    yMax,
    yUnit: '',
    color: lineColor,
  });
  option.yAxis.min = yMin;
  option.yAxis.max = yMax;
  option.yAxis.interval = (yMax - yMin) / 5;
  option.xAxis.axisLabel = {
    ...option.xAxis.axisLabel,
    interval: 1,
  };
  // createSingleLineArea 对紫色面积色未覆盖，出厂 28d 紫线需补齐
  if (option.series?.[0]) {
    option.series[0].lineStyle = { width: 1.5, color: lineColor };
    option.series[0].itemStyle = {
      color: C.white,
      borderColor: lineColor,
      borderWidth: 1.5,
    };
    option.series[0].areaStyle = {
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
    };
  }
  return option;
}

/** 出厂凝结时间：初凝（橙）/ 终凝（蓝）双折线 */
export function createQualitySettingTimeOption({
  categories = [],
  initialSet = [],
  finalSet = [],
  legendInitial = 'Initial Set',
  legendFinal = 'Final Set',
  yMin = 0.8,
  yMax = 1.8,
} = {}) {
  const option = createDualLineAreaOption({
    categories,
    seriesA: initialSet,
    seriesB: finalSet,
    legendA: legendInitial,
    legendB: legendFinal,
    yMax,
    yUnit: '',
  });
  option.yAxis.min = yMin;
  option.yAxis.max = yMax;
  option.yAxis.interval = (yMax - yMin) / 5;
  option.xAxis.axisLabel = {
    ...option.xAxis.axisLabel,
    interval: 1,
  };
  return option;
}

/**
 * SPC 过程控制：单折线 + UCL/LCL 控制带
 * lineTone: blue | purple，熟料稿 f-CaO 为紫线
 */
export function createQualitySpcOption({
  categories = [],
  series = [],
  legend = 'KH',
  uclValue = 1.86,
  lclValue = 0.609,
  yMin = 0.4,
  yMax = 2.0,
  lineTone = 'blue',
} = {}) {
  const isPurple = lineTone === 'purple';
  const lineColor = isPurple ? C.linePurple : C.primary;
  const areaColor = isPurple ? AREA_PURPLE : AREA_BLUE;
  const bandColor = isPurple ? SPC_BAND_PURPLE : SPC_BAND_BLUE;

  return {
    animation: false,
    color: [lineColor],
    legend: {
      show: true,
      left: 'center',
      top: 0,
      itemWidth: 10,
      itemHeight: 10,
      textStyle: { color: C.textSecondary, fontSize: 11 },
      data: [legend],
    },
    grid: {
      left: 30,
      right: 16,
      top: 52,
      bottom: 28,
      containLabel: false,
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'line',
        lineStyle: { color: lineColor, width: 1, type: 'dashed' },
      },
      backgroundColor: 'rgba(0, 0, 0, 0.75)',
      borderWidth: 0,
      textStyle: { color: C.white, fontSize: 11 },
      padding: [6, 10],
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: categories,
      axisLine: {
        show: true,
        lineStyle: { color: C.axisLine, width: 1 },
      },
      axisTick: { show: false },
      axisLabel: {
        color: C.textPlaceholder,
        fontSize: 10,
        margin: 8,
        interval: 1,
      },
    },
    yAxis: {
      type: 'value',
      min: yMin,
      max: yMax,
      interval: (yMax - yMin) / 5,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: {
        color: C.textPlaceholder,
        fontSize: 10,
        margin: 8,
        align: 'right',
      },
      splitLine: {
        lineStyle: { color: C.gridLine, type: 'dashed', width: 1 },
      },
    },
    series: [
      {
        name: legend,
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
        markLine: {
          silent: true,
          symbol: 'none',
          lineStyle: { type: 'dashed', width: 1, color: lineColor },
          label: {
            color: C.textPlaceholder,
            fontSize: 9,
            formatter: '{b}',
          },
          data: [
            { yAxis: uclValue, name: 'UCL' },
            { yAxis: lclValue, name: 'LCL' },
          ],
        },
        markArea: {
          silent: true,
          itemStyle: { color: bandColor },
          data: [[{ yAxis: lclValue }, { yAxis: uclValue }]],
        },
        data: series,
      },
    ],
  };
}
