import { buildWaveformEnvelope } from '../utils/waveform-spectrum.js';

const CHART_BLUE = '#5B9BD5';
const GRID_LINE = '#E8E8E8';
const AXIS_LABEL = '#999999';

function buildCategoryAxis(categories, unit) {
  return {
    type: 'category',
    boundaryGap: false,
    data: categories.length ? categories : ['0'],
    axisLine: { show: false },
    axisTick: { show: false },
    axisLabel: {
      color: AXIS_LABEL,
      fontSize: 10,
      formatter: value => `${value}${unit || ''}`,
    },
  };
}

function buildValueAxis(maxHint) {
  const max = Number.isFinite(maxHint) && maxHint > 0 ? maxHint : 5;
  const interval = max / 2;
  return {
    type: 'value',
    min: -max,
    max,
    interval,
    axisLine: { show: false },
    axisTick: { show: false },
    axisLabel: {
      color: AXIS_LABEL,
      fontSize: 10,
    },
    splitLine: {
      lineStyle: {
        color: GRID_LINE,
        type: 'dashed',
      },
    },
  };
}

function buildSpectrumValueAxis(maxHint) {
  const max = Number.isFinite(maxHint) && maxHint > 0 ? maxHint : 1;
  return {
    type: 'value',
    min: 0,
    max,
    interval: max / 4,
    axisLine: { show: false },
    axisTick: { show: false },
    axisLabel: {
      color: AXIS_LABEL,
      fontSize: 10,
    },
    splitLine: {
      lineStyle: {
        color: GRID_LINE,
        type: 'dashed',
      },
    },
  };
}

export function createWaveformChartOption() {
  return {
    animation: false,
    grid: {
      left: 42,
      right: 16,
      top: 18,
      bottom: 28,
      containLabel: false,
    },
    tooltip: {
      trigger: 'axis',
      confine: true,
      backgroundColor: '#ffffff',
      borderColor: '#1677ff',
      borderWidth: 1,
      textStyle: { color: '#333333', fontSize: 12 },
    },
    xAxis: buildCategoryAxis([], 'ms'),
    yAxis: buildValueAxis(5),
    series: [
      {
        name: 'lower',
        type: 'line',
        data: [],
        smooth: true,
        symbol: 'none',
        stack: 'envelope',
        lineStyle: { color: CHART_BLUE, width: 1.5 },
      },
      {
        name: 'band',
        type: 'line',
        data: [],
        smooth: true,
        symbol: 'none',
        stack: 'envelope',
        lineStyle: { color: CHART_BLUE, width: 1.5 },
        areaStyle: {
          color: 'rgba(91,155,213,0.28)',
        },
      },
    ],
  };
}

export function createSpectrumChartOption() {
  return {
    animation: false,
    grid: {
      left: 42,
      right: 16,
      top: 18,
      bottom: 28,
      containLabel: false,
    },
    tooltip: buildSpectrumTooltip(),
    xAxis: {
      type: 'category',
      boundaryGap: true,
      data: [],
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: {
        color: AXIS_LABEL,
        fontSize: 10,
      },
    },
    yAxis: buildSpectrumValueAxis(1),
    series: [
      {
        type: 'bar',
        data: [],
        barMaxWidth: 10,
        itemStyle: {
          color: CHART_BLUE,
          borderRadius: [2, 2, 0, 0],
        },
      },
    ],
  };
}

function buildWaveformTooltip(unitLabel = 'm/s²') {
  return {
    trigger: 'axis',
    confine: true,
    backgroundColor: '#ffffff',
    borderColor: '#1677ff',
    borderWidth: 1,
    textStyle: { color: '#333333', fontSize: 12 },
  };
}

function buildLandscapeCategoryAxis(categories, unit) {
  return {
    type: 'category',
    boundaryGap: false,
    data: categories.length ? categories : ['0'],
    axisLine: {
      show: true,
      lineStyle: { color: GRID_LINE },
    },
    axisTick: { show: false },
    axisLabel: {
      color: AXIS_LABEL,
      fontSize: 11,
      formatter: value => `${value}${unit || ''}`,
    },
  };
}

/** 横屏全屏波形图：对称包络 + 横向缩放 */
export function createLandscapeWaveformChartOption() {
  return {
    animation: false,
    grid: {
      left: 48,
      right: 24,
      top: 24,
      bottom: 52,
      containLabel: false,
    },
    tooltip: buildWaveformTooltip(),
    dataZoom: [
      {
        type: 'inside',
        xAxisIndex: 0,
        filterMode: 'none',
      },
      {
        type: 'slider',
        xAxisIndex: 0,
        height: 18,
        bottom: 8,
        borderColor: 'transparent',
        backgroundColor: '#f0f4fa',
        fillerColor: 'rgba(91,155,213,0.25)',
        handleStyle: { color: CHART_BLUE },
        textStyle: { color: AXIS_LABEL, fontSize: 10 },
      },
    ],
    xAxis: buildLandscapeCategoryAxis([], 'ms'),
    yAxis: buildValueAxis(5),
    series: [
      {
        name: 'lower',
        type: 'line',
        data: [],
        smooth: true,
        symbol: 'none',
        stack: 'envelope',
        lineStyle: { color: CHART_BLUE, width: 1.5 },
      },
      {
        name: 'band',
        type: 'line',
        data: [],
        smooth: true,
        symbol: 'none',
        stack: 'envelope',
        lineStyle: { color: CHART_BLUE, width: 1.5 },
        areaStyle: {
          color: 'rgba(91,155,213,0.28)',
        },
      },
    ],
  };
}

function buildSpectrumTooltip(unitLabel = 'm/s²') {
  return {
    trigger: 'axis',
    confine: true,
    backgroundColor: '#ffffff',
    borderColor: '#1677ff',
    borderWidth: 1,
    textStyle: { color: '#333333', fontSize: 12 },
    formatter: params => {
      const row = params?.[0];
      if (!row) return '';
      return `x: ${row.axisValue}Hz\ny: ${row.data}${unitLabel}`;
    },
  };
}

function buildLandscapeSpectrumValueAxis(values = []) {
  const maxVal = values.reduce((max, value) => Math.max(max, Math.abs(Number(value) || 0)), 0);
  const axisMax = maxVal > 0 ? Math.max(5, Math.ceil(maxVal * 1.2 * 10) / 10) : 5;
  const interval = axisMax / 2;
  return {
    type: 'value',
    min: -axisMax,
    max: axisMax,
    interval,
    axisLine: { show: false },
    axisTick: { show: false },
    axisLabel: {
      color: AXIS_LABEL,
      fontSize: 11,
    },
    splitLine: {
      lineStyle: {
        color: GRID_LINE,
        type: 'dashed',
      },
    },
  };
}

/** 横屏全屏频谱图：对称 Y 轴 + 横向缩放，贴近设计稿 */
export function createLandscapeSpectrumChartOption() {
  return {
    animation: false,
    grid: {
      left: 48,
      right: 24,
      top: 24,
      bottom: 52,
      containLabel: false,
    },
    tooltip: buildSpectrumTooltip(),
    dataZoom: [
      {
        type: 'inside',
        xAxisIndex: 0,
        filterMode: 'none',
      },
      {
        type: 'slider',
        xAxisIndex: 0,
        height: 18,
        bottom: 8,
        borderColor: 'transparent',
        backgroundColor: '#f0f4fa',
        fillerColor: 'rgba(91,155,213,0.25)',
        handleStyle: { color: CHART_BLUE },
        textStyle: { color: AXIS_LABEL, fontSize: 10 },
      },
    ],
    xAxis: {
      type: 'category',
      boundaryGap: true,
      data: [],
      axisLine: {
        show: true,
        lineStyle: { color: GRID_LINE },
      },
      axisTick: { show: false },
      axisLabel: {
        color: AXIS_LABEL,
        fontSize: 11,
      },
    },
    yAxis: buildLandscapeSpectrumValueAxis([]),
    series: [
      {
        type: 'bar',
        data: [],
        barMaxWidth: 6,
        itemStyle: {
          color: CHART_BLUE,
          borderRadius: [1, 1, 0, 0],
        },
      },
    ],
  };
}

export function applyWaveformChartData(option, waveform = {}, unitLabel = 'm/s²') {
  const values = Array.isArray(waveform.values) ? waveform.values : [];
  const categories = Array.isArray(waveform.categories) ? waveform.categories : [];
  const { lower, band } = buildWaveformEnvelope(values);
  const maxAbs = values.reduce((max, value) => Math.max(max, Math.abs(Number(value) || 0)), 0);

  option.xAxis = buildCategoryAxis(
    categories.length ? categories : values.map((_, index) => String(index)),
    'ms'
  );
  option.yAxis = buildValueAxis(maxAbs > 0 ? Math.ceil(maxAbs * 1.2 * 10) / 10 : 5);
  option.series[0].data = lower;
  option.series[1].data = band;
  option.tooltip.formatter = params => {
    const index = params?.[0]?.dataIndex ?? 0;
    const xValue = categories[index] ?? index;
    const yValue = values[index];
    if (!Number.isFinite(yValue)) return '';
    return `x: ${xValue}ms\ny: ${yValue}${unitLabel}`;
  };

  return option;
}

export function applySpectrumChartData(option, spectrum = {}, unitLabel = 'm/s²') {
  const values = Array.isArray(spectrum.values) ? spectrum.values : [];
  const categories = Array.isArray(spectrum.categories) ? spectrum.categories : [];
  const maxValue = values.reduce((max, value) => Math.max(max, Number(value) || 0), 0);

  option.xAxis.data = categories.length ? categories : values.map((_, index) => String(index));
  option.yAxis = buildSpectrumValueAxis(maxValue > 0 ? Math.ceil(maxValue * 1.2 * 1000) / 1000 : 1);
  option.series[0].data = values;
  option.tooltip = buildSpectrumTooltip(unitLabel);

  return option;
}

export function applyLandscapeWaveformChartData(option, waveform = {}, unitLabel = 'm/s²') {
  const values = Array.isArray(waveform.values) ? waveform.values : [];
  const categories = Array.isArray(waveform.categories) ? waveform.categories : [];
  const { lower, band } = buildWaveformEnvelope(values);
  const maxAbs = values.reduce((max, value) => Math.max(max, Math.abs(Number(value) || 0)), 0);

  option.xAxis = buildLandscapeCategoryAxis(
    categories.length ? categories : values.map((_, index) => String(index)),
    'ms'
  );
  option.yAxis = buildValueAxis(maxAbs > 0 ? Math.ceil(maxAbs * 1.2 * 10) / 10 : 5);
  option.series[0].data = lower;
  option.series[1].data = band;
  option.tooltip = buildWaveformTooltip(unitLabel);
  option.tooltip.formatter = params => {
    const index = params?.[0]?.dataIndex ?? 0;
    const xValue = categories[index] ?? index;
    const yValue = values[index];
    if (!Number.isFinite(yValue)) return '';
    return `x: ${xValue}ms\ny: ${yValue}${unitLabel}`;
  };

  return option;
}

export function applyLandscapeSpectrumChartData(option, spectrum = {}, unitLabel = 'm/s²') {
  const values = Array.isArray(spectrum.values) ? spectrum.values : [];
  const categories = Array.isArray(spectrum.categories) ? spectrum.categories : [];

  option.xAxis.data = categories.length ? categories : values.map((_, index) => String(index));
  option.yAxis = buildLandscapeSpectrumValueAxis(values);
  option.series[0].data = values;
  option.tooltip = buildSpectrumTooltip(unitLabel);

  return option;
}
