/**
 * 电量分析 — 图表配置构建
 */

/**
 * 构建趋势图 option（上下两组 grid）
 */
export function buildTrendOption(analysisData, drillingData) {
  const mainPoints = analysisData.powerRateChange || [];
  const times = drillingData.times.length ? drillingData.times : mainPoints.map(item => item.time);
  const labels = times.map(time => {
    const date = new Date(time);
    return `${date.getMonth() + 1}/${date.getDate()}`;
  });

  const childSeries = (drillingData.electricTrendDataList || []).slice(0, 3).map((item, index) => {
    const color = ['#3a8dfe', '#2fc7d3', '#7b61ff'][index];
    return {
      name: item.name || `区域${index + 1}`,
      type: 'line',
      smooth: true,
      symbol: 'circle',
      symbolSize: 5,
      lineStyle: { width: 2, color },
      itemStyle: { color },
      data: (item.dwhDataList || []).map(point => Number(point.deviation) || 0)
    };
  });

  return {
    color: ['#ff9f43', '#3a8dfe', '#2fc7d3', '#7b61ff'],
    tooltip: { trigger: 'axis' },
    legend: {
      top: 0,
      right: 0,
      itemWidth: 12,
      itemHeight: 8,
      textStyle: { color: '#6b7785', fontSize: 10 }
    },
    grid: [
      { top: 34, left: 2, right: 12, height: 108, containLabel: true },
      { top: 176, left: 2, right: 12, height: 108, containLabel: true }
    ],
    xAxis: [
      {
        type: 'category',
        gridIndex: 0,
        boundaryGap: false,
        data: labels,
        axisTick: { show: false },
        axisLine: { lineStyle: { color: '#e8edf3' } },
        axisLabel: { color: '#8a97a6', fontSize: 10 }
      },
      {
        type: 'category',
        gridIndex: 1,
        boundaryGap: false,
        data: labels,
        axisTick: { show: false },
        axisLine: { lineStyle: { color: '#e8edf3' } },
        axisLabel: { color: '#8a97a6', fontSize: 10 }
      }
    ],
    yAxis: [
      {
        type: 'value',
        gridIndex: 0,
        axisLabel: { color: '#8a97a6', fontSize: 10 },
        splitLine: { lineStyle: { type: 'dashed', color: '#e6ebf1' } }
      },
      {
        type: 'value',
        gridIndex: 1,
        axisLabel: { color: '#8a97a6', fontSize: 10 },
        inverse: true,
        splitLine: { lineStyle: { type: 'dashed', color: '#e6ebf1' } }
      }
    ],
    series: [
      {
        name: '功率偏差',
        type: 'line',
        smooth: true,
        xAxisIndex: 0,
        yAxisIndex: 0,
        symbol: 'circle',
        symbolSize: 5,
        lineStyle: { width: 2, color: '#ff9f43' },
        itemStyle: { color: '#ff9f43' },
        data: mainPoints.map(item => Number(item.deviation) || 0)
      },
      ...childSeries.map(series => ({ ...series, xAxisIndex: 1, yAxisIndex: 1 }))
    ]
  };
}

/**
 * 构建环形占比图 option
 */
export function buildDonutOption(rankList) {
  return {
    color: ['#2f8cff', '#2fc7d3', '#7b61ff', '#5fd36a', '#4169e1', '#ffb155'],
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} kWh ({d}%)'
    },
    series: [
      {
        type: 'pie',
        radius: ['52%', '72%'],
        center: ['50%', '48%'],
        avoidLabelOverlap: true,
        label: {
          formatter: '{d}%',
          color: '#526174',
          fontSize: 11
        },
        labelLine: {
          length: 18,
          length2: 22
        },
        data: rankList.map(item => ({
          name: item.name,
          value: Number(item.value.toFixed(2))
        }))
      }
    ]
  };
}
