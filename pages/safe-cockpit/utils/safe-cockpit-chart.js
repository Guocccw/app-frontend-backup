const DONUT_LABEL_RICH = {
  title: {
    fontSize: 12,
    color: '#999999',
    lineHeight: 18,
  },
  value: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333333',
    lineHeight: 26,
    padding: [4, 0, 0, 0],
  },
};

function buildCenterLabel(centerTitle, centerValue, valueOnTop = false) {
  const lines = [];
  const first = valueOnTop ? centerValue : centerTitle;
  const second = valueOnTop ? centerTitle : centerValue;
  const firstKey = valueOnTop ? 'value' : 'title';
  const secondKey = valueOnTop ? 'title' : 'value';

  if (first != null && first !== '') {
    lines.push(`{${firstKey}|${first}}`);
  }
  if (second != null && second !== '') {
    lines.push(`{${secondKey}|${second}}`);
  }
  return lines.join('\n');
}

function buildCenterLabelOption(centerTitle, centerValue, valueOnTop = false) {
  const centerLabel = buildCenterLabel(centerTitle, centerValue, valueOnTop);
  return {
    show: !!centerLabel,
    position: 'center',
    formatter: centerLabel,
    rich: DONUT_LABEL_RICH,
  };
}

function mapDonutSegmentData(segments, centerTitle, centerValue, valueOnTop = false) {
  const centerLabelOption = buildCenterLabelOption(centerTitle, centerValue, valueOnTop);

  return segments.map((item, index) => {
    const base = {
      name: item.label || item.name || '',
      value: Number(item.value) || 0,
      itemStyle: { color: item.color },
    };

    if (index === 0) {
      return {
        ...base,
        label: centerLabelOption,
        emphasis: { label: centerLabelOption },
      };
    }

    return {
      ...base,
      label: { show: false },
      emphasis: { label: { show: false } },
    };
  });
}

/** 安全驾驶舱环图（中心文案挂第一项扇区） */
export function buildSafeCockpitDonutOption(segments, options = {}) {
  const {
    centerTitle = '',
    centerValue = '',
    valueOnTop = false,
    emptyColor = '#eef1f6',
  } = options;
  const validSegments = (segments || []).filter(item => Number(item.value) > 0);
  const centerLabelOption = buildCenterLabelOption(centerTitle, centerValue, valueOnTop);

  if (!validSegments.length) {
    return {
      animation: false,
      series: [
        {
          type: 'pie',
          radius: ['62%', '82%'],
          silent: true,
          label: centerLabelOption,
          labelLine: { show: false },
          data: [{ value: 1, itemStyle: { color: emptyColor } }],
        },
      ],
    };
  }

  return {
    animation: false,
    tooltip: { show: true, trigger: 'item', confine: true },
    series: [
      {
        type: 'pie',
        radius: ['62%', '82%'],
        padAngle: 1,
        itemStyle: {
          borderColor: '#ffffff',
          borderWidth: 1,
        },
        label: { show: false },
        labelLine: { show: false },
        emphasis: { scale: false },
        data: mapDonutSegmentData(validSegments, centerTitle, centerValue, valueOnTop),
      },
    ],
  };
}

/** 月度安全工作统计柱状�?*/
export function buildSafeMonthlyBarOption(items) {
  const list = items || [];
  return {
    animation: false,
    grid: { top: 24, right: 8, bottom: 4, left: 8, containLabel: true },
    xAxis: {
      type: 'category',
      data: list.map(item => item.label),
      axisLine: { show: true, lineStyle: { color: '#eeeeee' } },
      axisTick: { show: false },
      axisLabel: { color: '#999999', fontSize: 11 },
    },
    yAxis: {
      type: 'value',
      min: 0,
      max: 25,
      interval: 5,
      splitLine: { lineStyle: { type: 'dashed', color: '#eeeeee' } },
      axisLabel: { color: '#999999', fontSize: 11 },
    },
    series: [
      {
        type: 'bar',
        barWidth: 19,
        data: list.map(item => ({
          value: Number(item.value) || 0,
          itemStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: '#4B9BFF' },
                { offset: 1, color: '#1677FF' },
              ],
            },
            borderRadius: [4, 4, 0, 0],
          },
        })),
      },
    ],
  };
}

export function buildSafeAlarmTrendOption(data) {
  const categories = data?.categories || [];
  const seriesList = data?.series || [];
  const unit = data?.unit || '';
  // 固定列宽 + 右对齐：数字个位对齐，单位与刻度共用同一列
  const yLabelWidth = 28;
  const yLabelGap = 10;

  return {
    animation: false,
    legend: {
      left: 'center',
      top: 0,
      itemWidth: 10,
      itemHeight: 10,
      textStyle: { color: '#666666', fontSize: 11 },
      data: seriesList.map(item => item.name),
    },
    // H5 renderjs：containLabel 会导致 y 轴刻度不渲染，left 手动预留（同波形图）
    grid: { top: 52, right: 14, bottom: 32, left: 44, containLabel: false },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: categories,
      axisLine: { show: true, lineStyle: { color: '#eeeeee' } },
      axisTick: {
        show: true,
        alignWithLabel: true,
        interval: 0,
        lineStyle: { color: '#cccccc' },
        length: 4,
      },
      axisLabel: {
        interval: 0,
        margin: 8,
        color: '#999999',
        fontSize: 10,
      },
    },
    yAxis: {
      type: 'value',
      min: 0,
      name: unit,
      nameLocation: 'end',
      nameRotate: 0,
      nameGap: yLabelGap,
      nameTextStyle: {
        color: '#999999',
        fontSize: 11,
        align: 'right',
        width: yLabelWidth,
      },
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { lineStyle: { type: 'dashed', color: '#eeeeee' } },
      axisLabel: {
        show: true,
        color: '#999999',
        fontSize: 11,
        align: 'right',
        width: yLabelWidth,
        margin: yLabelGap,
      },
    },
    series: seriesList.map((item, index) => ({
      name: item.name,
      type: 'line',
      smooth: true,
      symbol: 'circle',
      symbolSize: 6,
      data: item.data || [],
      lineStyle: { width: 2, color: index === 0 ? '#FA8C16' : '#1677FF' },
      itemStyle:
        index === 0
          ? { color: '#ffffff', borderColor: '#FA8C16', borderWidth: 2 }
          : { color: '#1677FF' },
      areaStyle:
        index === 1
          ? {
              color: {
                type: 'linear',
                x: 0,
                y: 0,
                x2: 0,
                y2: 1,
                colorStops: [
                  { offset: 0, color: 'rgba(22, 119, 255, 0.25)' },
                  { offset: 1, color: 'rgba(22, 119, 255, 0.02)' },
                ],
              },
            }
          : undefined,
    })),
  };
}
