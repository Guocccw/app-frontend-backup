import { buildWaveformEnvelope } from '../utils/waveform-spectrum.js';

const CHART_BLUE = '#5B9BD5';
const CHART_AREA_FILL = 'rgba(91, 155, 213, 0.28)';
const GRID_LINE = '#E8E8E8';
const AXIS_LABEL = '#999999';
const TOOLTIP_BG = '#ffffff';
const TOOLTIP_BORDER = '#9B7BFF';
const PORTRAIT_X_TARGET_LABELS = 7;
const SPECTRUM_BAR_GRADIENT_TOP = '#5187FF';
const SPECTRUM_BAR_GRADIENT_BOTTOM = '#4BA8FF';

/** 频谱柱形渐变：对应 CSS linear-gradient(180deg, #5187FF 0%, #4BA8FF 100%) */
function buildSpectrumBarGradient(
  topColor = SPECTRUM_BAR_GRADIENT_TOP,
  bottomColor = SPECTRUM_BAR_GRADIENT_BOTTOM
) {
  return {
    type: 'linear',
    x: 0,
    y: 0,
    x2: 0,
    y2: 1,
    colorStops: [
      { offset: 0, color: topColor },
      { offset: 1, color: bottomColor },
    ],
  };
}

function formatSpectrumTooltipFreq(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return String(value ?? 0);
  return num.toFixed(3);
}

function formatSpectrumTooltipValue(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return '--';
  return num.toFixed(3);
}

export { formatSpectrumTooltipFreq, formatSpectrumTooltipValue };

/** 频谱 Y 轴上限：按 0.25 步进取整，贴近设计稿 0~1 刻度 */
function resolveSpectrumAxisMax(values = []) {
  const maxVal = (Array.isArray(values) ? values : []).reduce(
    (max, value) => Math.max(max, Number(value) || 0),
    0
  );
  if (maxVal <= 0) return 1;
  const withHeadroom = maxVal * 1.08;
  const rounded = Math.ceil(withHeadroom * 4) / 4;
  return Math.max(1, rounded);
}

/** 波形 Y 轴对称上限：贴近设计稿 -5~5 这类刻度 */
function resolveWaveformAxisMax(values = []) {
  const maxAbs = (Array.isArray(values) ? values : []).reduce(
    (max, value) => Math.max(max, Math.abs(Number(value) || 0)),
    0
  );
  if (maxAbs <= 0) return 5;
  const withHeadroom = maxAbs * 1.15;
  if (withHeadroom <= 1) return Math.max(0.5, Math.ceil(withHeadroom * 4) / 4);
  if (withHeadroom <= 5) return Math.max(1, Math.ceil(withHeadroom * 2) / 2);
  return Math.ceil(withHeadroom);
}

/** 竖屏 X 轴标签步长：控制最多约 7 个刻度，避免全部挤在一起 */
function resolvePortraitXAxisStep(length = 0) {
  const total = Number(length) || 0;
  if (total <= 8) return 1;
  return Math.max(1, Math.ceil(total / PORTRAIT_X_TARGET_LABELS));
}

function shouldShowPortraitXLabel(index, total, step) {
  const lastIndex = Math.max(0, total - 1);
  return index === 0 || index === lastIndex || index % step === 0;
}

function buildPortraitXAxisLabelFormatter(categories = []) {
  const list = Array.isArray(categories) ? categories : ['0'];
  const step = resolvePortraitXAxisStep(list.length);

  return (value, index) => {
    if (!shouldShowPortraitXLabel(index, list.length, step)) return '';
    const num = Number(value);
    return Number.isFinite(num) ? String(num) : String(value ?? '');
  };
}

function buildPortraitXAxisTickInterval(categories = []) {
  const list = Array.isArray(categories) ? categories : ['0'];
  const step = resolvePortraitXAxisStep(list.length);

  return index => !shouldShowPortraitXLabel(index, list.length, step);
}

function buildPortraitCategoryXAxis(categories = []) {
  const axisCategories = categories.length ? categories : ['0'];
  return {
    type: 'category',
    boundaryGap: false,
    data: axisCategories,
    axisLine: {
      show: true,
      lineStyle: { color: GRID_LINE, width: 1 },
    },
    axisTick: {
      show: true,
      alignWithLabel: true,
      length: 4,
      lineStyle: { color: GRID_LINE },
      interval: buildPortraitXAxisTickInterval(axisCategories),
    },
    axisLabel: {
      color: AXIS_LABEL,
      fontSize: 10,
      interval: 0,
      hideOverlap: true,
      formatter: buildPortraitXAxisLabelFormatter(axisCategories),
    },
  };
}

function buildSpectrumPortraitXAxis(categories = []) {
  return {
    ...buildPortraitCategoryXAxis(categories),
    boundaryGap: true,
  };
}

function buildSpectrumPortraitYAxis(values = []) {
  const max = resolveSpectrumAxisMax(values);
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

function buildSpectrumBarSeries() {
  return {
    type: 'bar',
    data: [],
    barMaxWidth: 3,
    barGap: 0,
    itemStyle: {
      color: buildSpectrumBarGradient(),
      borderRadius: [1, 1, 0, 0],
    },
    emphasis: {
      itemStyle: {
        color: buildSpectrumBarGradient('#6B9AFF', '#66B8FF'),
      },
    },
  };
}

function buildSpectrumTooltip(unitLabel = 'm/s²', categories = []) {
  const categoryList = Array.isArray(categories) ? categories : [];
  return {
    trigger: 'axis',
    triggerOn: 'mousemove',
    show: true,
    confine: true,
    axisPointer: {
      type: 'shadow',
      snap: true,
      shadowStyle: {
        color: 'rgba(91,155,213,0.12)',
      },
    },
    backgroundColor: TOOLTIP_BG,
    borderColor: TOOLTIP_BORDER,
    borderWidth: 1,
    padding: [10, 14],
    textStyle: {
      color: '#333333',
      fontSize: 12,
      lineHeight: 22,
    },
    formatter: params => {
      const row = params?.[0];
      if (!row) return '';
      const index = row.dataIndex ?? 0;
      const xRaw = categoryList[index] ?? row.axisValue ?? index;
      const yRaw = typeof row.data === 'object' ? row.data?.value : row.data;
      return `x: ${formatSpectrumTooltipFreq(xRaw)}Hz\ny: ${formatSpectrumTooltipValue(yRaw)}${unitLabel}`;
    },
  };
}

function buildWaveformTooltip(
  unitLabel = 'm/s²',
  categories = [],
  values = []
) {
  const categoryList = Array.isArray(categories) ? categories : [];
  const valueList = Array.isArray(values) ? values : [];
  return {
    trigger: 'axis',
    triggerOn: 'mousemove',
    show: true,
    confine: true,
    axisPointer: {
      type: 'line',
      snap: true,
      lineStyle: {
        color: 'rgba(91,155,213,0.55)',
        width: 1,
      },
    },
    backgroundColor: TOOLTIP_BG,
    borderColor: TOOLTIP_BORDER,
    borderWidth: 1,
    padding: [10, 14],
    textStyle: {
      color: '#333333',
      fontSize: 12,
      lineHeight: 22,
    },
    formatter: params => {
      const index = params?.[0]?.dataIndex ?? 0;
      const xRaw = categoryList[index] ?? params?.[0]?.axisValue ?? index;
      const yValue = valueList[index];
      if (!Number.isFinite(Number(yValue))) return '';
      return `x: ${xRaw}ms\ny: ${formatSpectrumTooltipValue(yValue)}${unitLabel}`;
    },
  };
}

function buildWaveformValueAxis(maxHint) {
  const max = Number.isFinite(maxHint) && maxHint > 0 ? maxHint : 5;
  return {
    type: 'value',
    min: -max,
    max,
    interval: max / 2,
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

/** 深拷贝图表 option 并保留 formatter 等函数，供 app-echart 刷新时触发更新 */
export function cloneChartOption(source) {
  const cache = new WeakMap();

  function clone(value) {
    if (value === null || typeof value !== 'object') return value;
    if (typeof value === 'function') return value;
    if (cache.has(value)) return cache.get(value);
    if (Array.isArray(value)) {
      const result = [];
      cache.set(value, result);
      value.forEach((item, index) => {
        result[index] = clone(item);
      });
      return result;
    }
    const result = {};
    cache.set(value, result);
    Object.keys(value).forEach(key => {
      result[key] = clone(value[key]);
    });
    return result;
  }

  return clone(source);
}

function buildWaveformLineBase() {
  return {
    sampling: 'none',
    large: false,
    smooth: true,
    symbol: 'none',
  };
}

function buildWaveformHitSeries() {
  return {
    name: 'wave-hit',
    type: 'line',
    data: [],
    ...buildWaveformLineBase(),
    lineStyle: { width: 0, opacity: 0 },
    itemStyle: { opacity: 0 },
    emphasis: {
      scale: false,
      lineStyle: { width: 0, opacity: 0 },
      itemStyle: { opacity: 0 },
    },
    silent: false,
    z: 10,
  };
}

function buildWaveformEnvelopeSeries() {
  const lineStyle = { color: CHART_BLUE, width: 1 };
  return [
    {
      name: 'upper',
      type: 'line',
      data: [],
      ...buildWaveformLineBase(),
      lineStyle,
      areaStyle: { color: CHART_AREA_FILL, origin: 'auto' },
      silent: true,
    },
    {
      name: 'lower',
      type: 'line',
      data: [],
      ...buildWaveformLineBase(),
      lineStyle,
      areaStyle: { color: CHART_AREA_FILL, origin: 'auto' },
      silent: true,
    },
    buildWaveformHitSeries(),
  ];
}

function applyWaveformSeriesData(option, upper = [], lower = [], values = []) {
  const series = buildWaveformEnvelopeSeries();
  series[0].data = upper;
  series[1].data = lower;
  series[2].data = values;
  option.series = series;
}

function applySpectrumSeriesData(option, values = [], barMaxWidth = 3) {
  option.series = [
    {
      ...buildSpectrumBarSeries(),
      barMaxWidth,
      data: values,
    },
  ];
}

export function createWaveformChartOption() {
  return {
    animation: false,
    grid: {
      left: 44,
      right: 18,
      top: 16,
      bottom: 32,
      containLabel: false,
    },
    tooltip: buildWaveformTooltip(),
    xAxis: buildPortraitCategoryXAxis(),
    yAxis: buildWaveformValueAxis(5),
    series: buildWaveformEnvelopeSeries(),
  };
}

export function createSpectrumChartOption() {
  return {
    animation: false,
    grid: {
      left: 44,
      right: 18,
      top: 16,
      bottom: 32,
      containLabel: false,
    },
    tooltip: buildSpectrumTooltip(),
    xAxis: buildSpectrumPortraitXAxis(),
    yAxis: buildSpectrumPortraitYAxis(),
    series: [buildSpectrumBarSeries()],
  };
}

function buildLandscapeCategoryAxis(categories, unit) {
  const axisCategories = categories.length ? categories : ['0'];
  const step = resolvePortraitXAxisStep(axisCategories.length);

  return {
    type: 'category',
    boundaryGap: false,
    data: axisCategories,
    axisLine: {
      show: true,
      lineStyle: { color: GRID_LINE },
    },
    axisTick: {
      show: true,
      alignWithLabel: true,
      length: 4,
      lineStyle: { color: GRID_LINE },
      interval: buildPortraitXAxisTickInterval(axisCategories),
    },
    axisLabel: {
      color: AXIS_LABEL,
      fontSize: 11,
      interval: 0,
      hideOverlap: true,
      formatter: (value, index) => {
        if (!shouldShowPortraitXLabel(index, axisCategories.length, step))
          return '';
        const num = Number(value);
        const label = Number.isFinite(num) ? String(num) : String(value ?? '');
        return `${label}${unit || ''}`;
      },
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
    yAxis: buildWaveformValueAxis(5),
    series: buildWaveformEnvelopeSeries(),
  };
}

function buildLandscapeSpectrumValueAxis(values = []) {
  const max = resolveSpectrumAxisMax(values);
  return {
    type: 'value',
    min: 0,
    max,
    interval: max / 4,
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

/** 横屏全屏频谱图：细柱 + 横向缩放，贴近设计稿 */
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
    xAxis: buildSpectrumPortraitXAxis(),
    yAxis: buildLandscapeSpectrumValueAxis(),
    series: [
      {
        ...buildSpectrumBarSeries(),
        barMaxWidth: 4,
      },
    ],
  };
}

function alignChartSeries(chartData = {}) {
  const values = Array.isArray(chartData.values) ? chartData.values : [];
  const categories = Array.isArray(chartData.categories) ? chartData.categories : [];
  if (!values.length) {
    return { values: [], categories: [] };
  }
  if (!categories.length) {
    return {
      values,
      categories: values.map((_, index) => String(index)),
    };
  }
  const length = Math.min(categories.length, values.length);
  return {
    values: values.slice(0, length),
    categories: categories.slice(0, length),
  };
}

export function applyWaveformChartData(
  option,
  waveform = {},
  unitLabel = 'm/s²'
) {
  const aligned = alignChartSeries(waveform);
  const values = aligned.values;
  const axisCategories = aligned.categories.length
    ? aligned.categories
    : values.map((_, index) => String(index));
  const { upper, lower } = buildWaveformEnvelope(values);
  const axisMax = resolveWaveformAxisMax(values);

  option.xAxis = buildPortraitCategoryXAxis(axisCategories);
  option.yAxis = buildWaveformValueAxis(axisMax);
  applyWaveformSeriesData(option, upper, lower, values);
  option.tooltip = buildWaveformTooltip(unitLabel, axisCategories, values);

  return option;
}

export function applySpectrumChartData(
  option,
  spectrum = {},
  unitLabel = 'm/s²'
) {
  const aligned = alignChartSeries(spectrum);
  const values = aligned.values;
  const axisCategories = aligned.categories.length
    ? aligned.categories
    : values.map((_, index) => String(index));

  option.xAxis = buildSpectrumPortraitXAxis(axisCategories);
  option.yAxis = buildSpectrumPortraitYAxis(values);
  applySpectrumSeriesData(option, values);
  option.tooltip = buildSpectrumTooltip(unitLabel, axisCategories);

  return option;
}

export function applyLandscapeWaveformChartData(
  option,
  waveform = {},
  unitLabel = 'm/s²'
) {
  const aligned = alignChartSeries(waveform);
  const values = aligned.values;
  const axisCategories = aligned.categories.length
    ? aligned.categories
    : values.map((_, index) => String(index));
  const { upper, lower } = buildWaveformEnvelope(values);
  const axisMax = resolveWaveformAxisMax(values);

  option.xAxis = buildLandscapeCategoryAxis(axisCategories, 'ms');
  option.yAxis = buildWaveformValueAxis(axisMax);
  applyWaveformSeriesData(option, upper, lower, values);
  option.tooltip = buildWaveformTooltip(unitLabel, axisCategories, values);

  return option;
}

export function applyLandscapeSpectrumChartData(
  option,
  spectrum = {},
  unitLabel = 'm/s²'
) {
  const aligned = alignChartSeries(spectrum);
  const values = aligned.values;
  const axisCategories = aligned.categories.length
    ? aligned.categories
    : values.map((_, index) => String(index));

  option.xAxis = buildSpectrumPortraitXAxis(axisCategories);
  option.yAxis = buildLandscapeSpectrumValueAxis(values);
  applySpectrumSeriesData(option, values, 4);
  option.tooltip = buildSpectrumTooltip(unitLabel, axisCategories);

  return option;
}

