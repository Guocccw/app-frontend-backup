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

export function createPeakValleyDonutOption({
  segments = [],
  totalValue = '52.00',
  centerLabel = '',
}) {
  return {
    color: segments.map(item => item.color),
    series: [
      {
        type: 'pie',
        radius: ['58%', '78%'],
        center: ['50%', '50%'],
        silent: true,
        label: {
          show: true,
          position: 'center',
          formatter: `{a|${centerLabel}}\n{b|${totalValue}}`,
          rich: {
            a: {
              fontSize: 11,
              color: '#999999',
              lineHeight: 18,
            },
            b: {
              fontSize: 16,
              fontWeight: 'bold',
              color: '#2F2F2F',
              lineHeight: 22,
            },
          },
        },
        labelLine: { show: false },
        data: segments.map(item => ({
          value: item.value,
          name: item.name,
          itemStyle: { color: item.color },
        })),
      },
    ],
  };
}

export function createOperationGaugeOption(percent = 83.3, label = '') {
  const safePercent = Math.max(0, Math.min(100, Number(percent) || 0));
  return {
    series: [
      {
        type: 'gauge',
        startAngle: 180,
        endAngle: 0,
        min: 0,
        max: 100,
        radius: '96%',
        center: ['50%', '80%'],
        progress: {
          show: true,
          width: 18,
          roundCap: true,
          itemStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 1,
              y2: 0,
              colorStops: [
                { offset: 0, color: '#3d8bff' },
                { offset: 1, color: '#006fff' },
              ],
            },
          },
        },
        pointer: { show: false },
        axisLine: {
          roundCap: true,
          lineStyle: {
            width: 18,
            color: [[1, 'rgba(0, 111, 255, 0.1)']],
          },
        },
        axisTick: {
          show: true,
          splitNumber: 24,
          distance: -24,
          length: 4,
          lineStyle: {
            color: 'rgba(160, 178, 200, 0.5)',
            width: 1,
          },
        },
        splitLine: {
          show: true,
          distance: -24,
          length: 8,
          lineStyle: {
            color: 'rgba(160, 178, 200, 0.38)',
            width: 1,
          },
        },
        splitNumber: 8,
        axisLabel: { show: false },
        title: { show: false },
        detail: {
          valueAnimation: false,
          offsetCenter: [0, '-8%'],
          formatter: `{val|${safePercent}%}\n{lbl|${label}}`,
          rich: {
            val: {
              fontSize: 22,
              fontWeight: 'bold',
              color: '#2F2F2F',
              lineHeight: 30,
            },
            lbl: {
              fontSize: 11,
              color: '#999999',
              lineHeight: 18,
              fontWeight: 'normal',
            },
          },
        },
        data: [{ value: safePercent }],
      },
    ],
  };
}
