/** 核心工序概况折线面积图 option 工厂 */

export function createDualLineAreaOption({
  categories = [],
  seriesA = [],
  seriesB = [],
  yMax = 150,
  yUnit = 'kg/t',
}) {
  return {
    color: ['#FF9A3E', '#006fff'],
    grid: {
      left: 40,
      right: 12,
      top: 8,
      bottom: 24,
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'line',
        lineStyle: { color: '#006fff', width: 1, type: 'dashed' },
      },
      backgroundColor: 'rgba(0, 0, 0, 0.75)',
      borderWidth: 0,
      textStyle: { color: '#ffffff', fontSize: 11 },
      padding: [6, 10],
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: categories,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: '#999999', fontSize: 10, margin: 8 },
    },
    yAxis: {
      type: 'value',
      max: yMax,
      interval: yMax / 5,
      name: yUnit,
      nameTextStyle: { color: '#999999', fontSize: 10, padding: [0, 0, 0, -8] },
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: '#999999', fontSize: 10 },
      splitLine: { lineStyle: { color: '#eef3fb', type: 'dashed' } },
    },
    series: [
      {
        name: 'seriesA',
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        showSymbol: true,
        lineStyle: { width: 2, color: '#FF9A3E' },
        itemStyle: { color: '#FF9A3E', borderColor: '#ffffff', borderWidth: 2 },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(255, 154, 62, 0.35)' },
              { offset: 1, color: 'rgba(255, 154, 62, 0.02)' },
            ],
          },
        },
        data: seriesA,
      },
      {
        name: 'seriesB',
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        showSymbol: true,
        lineStyle: { width: 2, color: '#006fff' },
        itemStyle: { color: '#006fff', borderColor: '#ffffff', borderWidth: 2 },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(0, 111, 255, 0.28)' },
              { offset: 1, color: 'rgba(0, 111, 255, 0.02)' },
            ],
          },
        },
        data: seriesB,
      },
    ],
  };
}

export function cloneChartOption(option) {
  return JSON.parse(JSON.stringify(option));
}

export function createSingleLineAreaOption({
  categories = [],
  series = [],
  yMax = 150,
  yUnit = 'kg/t',
  color = '#006fff',
}) {
  return {
    color: [color],
    grid: {
      left: 40,
      right: 12,
      top: 8,
      bottom: 24,
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'line',
        lineStyle: { color, width: 1, type: 'dashed' },
      },
      backgroundColor: 'rgba(0, 0, 0, 0.75)',
      borderWidth: 0,
      textStyle: { color: '#ffffff', fontSize: 11 },
      padding: [6, 10],
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: categories,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: '#999999', fontSize: 10, margin: 8 },
    },
    yAxis: {
      type: 'value',
      max: yMax,
      interval: yMax / 5,
      name: yUnit,
      nameTextStyle: { color: '#999999', fontSize: 10, padding: [0, 0, 0, -8] },
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: '#999999', fontSize: 10 },
      splitLine: { lineStyle: { color: '#eef3fb', type: 'dashed' } },
    },
    series: [
      {
        name: 'series',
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
              { offset: 0, color: 'rgba(0, 111, 255, 0.28)' },
              { offset: 1, color: 'rgba(0, 111, 255, 0.02)' },
            ],
          },
        },
        data: series,
      },
    ],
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
          lineStyle: { color: '#c6d0dc', width: 1 },
        },
        splitLine: {
          show: true,
          length: 12,
          distance: -18,
          lineStyle: { color: '#9aa8b5', width: 1.5 },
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
          { value: safePercent, itemStyle: { color: '#4A86F7' } },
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
