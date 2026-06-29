import { $t } from '@/locale/index.js';

export const STAT_PIE_COLORS = [
  '#1677ff',
  '#1ec7c3',
  '#7d6df2',
  '#ff8a00',
  '#999999',
];

export const STAT_TASK_PIE_COLORS = {
  pending: '#1677ff',
  executed: '#7d6df2',
  acceptance: '#1ec7c3',
};

// 统计分析环图扇区：端头平直、段间细白分隔（与任务统计维修保养一致）
const STAT_DONUT_SEGMENT_STYLE = {
  padAngle: 1,
  itemStyle: {
    borderRadius: 0,
    borderColor: '#ffffff',
    borderWidth: 1,
  },
};

const DONUT_LABEL_RICH = {
  title: {
    fontSize: 13,
    color: '#666666',
    lineHeight: 18,
  },
  value: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333333',
    lineHeight: 24,
    padding: [2, 0, 0, 0],
  },
};

function buildCenterLabel(centerTitle, centerValue) {
  const lines = [];
  if (centerTitle) {
    lines.push(`{title|${centerTitle}}`);
  }
  if (centerValue != null && centerValue !== '') {
    lines.push(`{value|${centerValue}}`);
  }
  return lines.join('\n');
}

function resolveSegmentName(item) {
  return item.label || item.name || item.key || '';
}

function buildDonutTooltipFormatter() {
  return params => {
    const name = resolveSegmentName(params.data || {}) || params.name || '';
    const value = params.value ?? 0;
    const percent = params.percent ?? 0;
    const shareLabel = $t('statAnalysis.chartTooltipShare');
    return `${name}：${value}\n${shareLabel}${percent}%`;
  };
}

// 隐患分布环形图配色：机械 / 工艺 / 电器 / 其他
export const STAT_HAZARD_DIST_COLORS = [
  '#50D4FF',
  '#8E71D1',
  '#2B7CFF',
  '#81E364',
];

const HAZARD_DIST_CHART_ORDER = ['2', '1', '0', '3'];

function sortHazardDistSegments(segments) {
  const map = Object.fromEntries(
    (segments || []).map(item => [String(item.key), item])
  );
  const ordered = HAZARD_DIST_CHART_ORDER.map(key => map[key]).filter(
    item => item && Number(item.value) > 0
  );
  if (ordered.length) return ordered;
  return [...(segments || [])]
    .filter(item => Number(item.value) > 0)
    .sort((a, b) => Number(b.value) - Number(a.value));
}

function buildDistributionDonutSeriesBase(options = {}) {
  const { center = ['42%', '50%'], radius = ['50%', '70%'] } = options;
  return {
    type: 'pie',
    radius,
    center,
    clockwise: true,
    startAngle: 90,
    ...STAT_DONUT_SEGMENT_STYLE,
    label: {
      show: true,
      position: 'outside',
      formatter: params =>
        `${params.data?.percent ?? Math.round(params.percent)}%`,
      fontSize: 12,
      color: '#999999',
      fontWeight: 'normal',
      distanceToLabelLine: 4,
    },
    labelLine: {
      show: true,
      length: 6,
      length2: 10,
      smooth: false,
      lineStyle: { width: 1 },
    },
    emphasis: {
      scale: false,
    },
  };
}

function mapDistributionDonutData(segments) {
  return segments.map(item => ({
    name: resolveSegmentName(item),
    value: Number(item.value),
    percent: item.percent ?? 0,
    key: item.key,
    label: item.label,
    itemStyle: { color: item.color },
    labelLine: { lineStyle: { color: item.color } },
  }));
}

function sortFaultDistSegments(segments) {
  return [...(segments || [])]
    .filter(item => Number(item.value) > 0)
    .sort((a, b) => Number(b.value) - Number(a.value));
}

function buildDistributionDonutOption(segments, options = {}) {
  const {
    emptyColor = '#eef1f6',
    sortSegments = segs => (segs || []).filter(item => Number(item.value) > 0),
    center = ['40%', '50%'],
    radius = ['48%', '68%'],
  } = options;
  const validSegments = sortSegments(segments);
  const seriesBase = buildDistributionDonutSeriesBase({ center, radius });

  if (!validSegments.length) {
    return {
      animation: false,
      series: [
        {
          ...seriesBase,
          silent: true,
          label: { show: false },
          labelLine: { show: false },
          data: [{ value: 1, itemStyle: { color: emptyColor } }],
        },
      ],
    };
  }

  return {
    animation: false,
    tooltip: {
      show: true,
      trigger: 'item',
      confine: true,
      formatter: buildDonutTooltipFormatter(),
    },
    series: [
      {
        ...seriesBase,
        data: mapDistributionDonutData(validSegments),
      },
    ],
  };
}

export function buildHazardDistributionDonutOption(segments, options = {}) {
  const option = buildDistributionDonutOption(segments, {
    ...options,
    sortSegments: sortHazardDistSegments,
    center: ['44%', '50%'],
    radius: ['50%', '70%'],
  });
  const series = option.series?.[0];
  if (series?.data?.length) {
    series.data = series.data.map(item => ({
      ...item,
      labelLine: { lineStyle: { color: '#D9D9D9' } },
    }));
  }
  return option;
}

export function buildFaultDistributionDonutOption(segments, options = {}) {
  const option = buildDistributionDonutOption(segments, {
    ...options,
    sortSegments: sortFaultDistSegments,
    center: ['44%', '50%'],
    radius: ['50%', '70%'],
  });
  // 右侧已有自定义图例，关闭环图外侧标签，减轻真机窄屏 canvas 绘制压力
  const series = option.series?.[0];
  if (series) {
    series.label = { show: false };
    series.labelLine = { show: false };
  }
  return option;
}

export const STAT_FAULT_DIST_COLORS = STAT_HAZARD_DIST_COLORS;

export const STAT_MAINT_REMINDER_COLORS = {
  soon: '#14c9c9',
  expired: '#8e70fa',
  finished: '#1677ff',
};

const MAINT_REMINDER_CHART_ORDER = ['finished', 'expired', 'soon'];

function sortMaintReminderSegments(segments) {
  const map = Object.fromEntries(
    (segments || []).map(item => [item.key, item])
  );
  return MAINT_REMINDER_CHART_ORDER.map(key => map[key]).filter(
    item => item && Number(item.value) > 0
  );
}

export function buildMaintReminderDonutOption(segments, options = {}) {
  const { emptyColor = '#eef1f6' } = options;
  const validSegments = sortMaintReminderSegments(segments);
  const seriesBase = buildDistributionDonutSeriesBase({
    center: ['44%', '50%'],
    radius: ['50%', '70%'],
  });

  if (!validSegments.length) {
    return {
      animation: false,
      series: [
        {
          ...seriesBase,
          silent: true,
          label: { show: false },
          labelLine: { show: false },
          data: [{ value: 1, itemStyle: { color: emptyColor } }],
        },
      ],
    };
  }

  return {
    animation: false,
    tooltip: {
      show: true,
      trigger: 'item',
      confine: true,
      formatter: buildDonutTooltipFormatter(),
    },
    series: [
      {
        ...seriesBase,
        data: mapDistributionDonutData(validSegments),
      },
    ],
  };
}

export function buildOutsideLabelDonutOption(segments, options = {}) {
  const { emptyColor = '#eef1f6' } = options;
  const validSegments = (segments || []).filter(item => Number(item.value) > 0);

  if (!validSegments.length) {
    return {
      animation: false,
      series: [
        {
          type: 'pie',
          radius: ['46%', '66%'],
          center: ['50%', '50%'],
          silent: true,
          label: { show: false },
          labelLine: { show: false },
          data: [{ value: 1, itemStyle: { color: emptyColor } }],
        },
      ],
    };
  }

  return {
    animation: false,
    tooltip: {
      show: true,
      trigger: 'item',
      confine: true,
      formatter: buildDonutTooltipFormatter(),
    },
    series: [
      {
        type: 'pie',
        radius: ['46%', '66%'],
        center: ['50%', '50%'],
        padAngle: 4,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#ffffff',
          borderWidth: 4,
        },
        label: {
          show: true,
          position: 'outside',
          formatter: '{d}%',
          fontSize: 11,
        },
        labelLine: {
          show: true,
          length: 8,
          length2: 10,
          lineStyle: { width: 1 },
        },
        data: validSegments.map(item => ({
          name: resolveSegmentName(item),
          value: Number(item.value),
          key: item.key,
          label: item.label,
          itemStyle: { color: item.color },
          label: { color: item.color },
          labelLine: { lineStyle: { color: item.color } },
        })),
      },
    ],
  };
}

export function buildDonutChartOption(segments, options = {}) {
  const {
    centerTitle = '',
    centerValue = null,
    emptyColor = '#eef1f6',
  } = options;
  const validSegments = (segments || []).filter(item => Number(item.value) > 0);
  const centerLabel = buildCenterLabel(centerTitle, centerValue);
  const labelOption = {
    show: !!centerLabel,
    position: 'center',
    formatter: () => centerLabel,
    rich: DONUT_LABEL_RICH,
  };

  if (!validSegments.length) {
    return {
      animation: false,
      series: [
        {
          type: 'pie',
          radius: ['62%', '82%'],
          silent: true,
          label: labelOption,
          labelLine: { show: false },
          data: [{ value: 1, itemStyle: { color: emptyColor } }],
        },
      ],
    };
  }

  return {
    animation: false,
    tooltip: {
      show: true,
      trigger: 'item',
      confine: true,
      formatter: buildDonutTooltipFormatter(),
    },
    series: [
      {
        type: 'pie',
        radius: ['62%', '82%'],
        ...STAT_DONUT_SEGMENT_STYLE,
        label: labelOption,
        labelLine: { show: false },
        data: validSegments.map(item => ({
          name: resolveSegmentName(item),
          value: Number(item.value),
          key: item.key,
          label: item.label,
          itemStyle: { color: item.color },
        })),
      },
    ],
  };
}

export function buildRingStyle(segments, options = {}) {
  const gapPercent = options.gapPercent ?? 1.2;
  const total = segments.reduce(
    (sum, item) => sum + Number(item.value || 0),
    0
  );
  if (!total) {
    return { background: '#eef1f6' };
  }

  const validSegments = segments.filter(item => Number(item.value) > 0);
  const gapTotal = gapPercent * validSegments.length;
  const dataTotal = Math.max(100 - gapTotal, 0);
  let start = 0;
  const stops = [];

  validSegments.forEach((item, index) => {
    const segPercent = (Number(item.value) / total) * dataTotal;
    const end = start + segPercent;
    stops.push(`${item.color} ${start}% ${end}%`);
    start = end;
    if (index < validSegments.length - 1) {
      stops.push(`#ffffff ${start}% ${start + gapPercent}%`);
      start += gapPercent;
    }
  });

  return { background: `conic-gradient(from -90deg, ${stops.join(', ')})` };
}

export function buildDonutLabelStyle(item, segments, radius = 92) {
  let startPercent = 0;
  for (const seg of segments) {
    if (seg.key === item.key) break;
    startPercent += seg.value;
  }
  const total = segments.reduce((sum, seg) => sum + seg.value, 0);
  const midPercent = startPercent + item.value / 2;
  const angle = (midPercent / total) * 360 - 90;
  const rad = (angle * Math.PI) / 180;
  const x = Math.cos(rad) * radius;
  const y = Math.sin(rad) * radius;
  return {
    transform: `translate(calc(-50% + ${x}rpx), calc(-50% + ${y}rpx))`,
  };
}

export function buildBarStyle(value, maxValue) {
  const width = maxValue ? Math.max((value / maxValue) * 100, 8) : 0;
  return { width: `${width}%` };
}

