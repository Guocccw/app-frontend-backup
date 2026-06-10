/**
 * 能源概况 — 图表配置
 */
import { reactive } from 'vue';

/**
 * 创建趋势图初始配置（柱线组合）
 */
export function createTrendOption() {
  return reactive({
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'line',
        lineStyle: { color: '#3A8DFE', width: 2, type: 'dashed' }
      },
      backgroundColor: 'rgba(0, 0, 0, 0.75)',
      textStyle: { color: '#fff', fontSize: 12 },
      padding: [8, 12],
      formatter: function (params) {
        if (!params || params.length === 0) return '';
        let result = params[0].axisValue + '\n';
        params.forEach(item => {
          result += item.marker + ' ' + item.seriesName + ': ' + item.value + '\n';
        });
        return result;
      }
    },
    grid: { top: 30, right: 0, bottom: 20, left: 10, containLabel: true },
    xAxis: {
      type: 'category',
      data: [],
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: '#999', fontSize: 10 }
    },
    yAxis: {
      type: 'value',
      splitLine: { lineStyle: { type: 'dashed', color: '#eee' } },
      axisLabel: { color: '#999', fontSize: 10 }
    },
    series: [
      {
        name: '本期',
        type: 'bar',
        barWidth: 8,
        itemStyle: { color: '#3A8DFE', borderRadius: [4, 4, 0, 0] },
        data: []
      },
      {
        name: '上期',
        type: 'line',
        smooth: false,
        symbol: 'circle',
        symbolSize: 4,
        itemStyle: { color: '#FFAA33' },
        lineStyle: { width: 2 },
        data: []
      }
    ]
  });
}

/**
 * 创建饼图初始配置
 */
export function createPieOption() {
  return reactive({
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(0, 0, 0, 0.75)',
      textStyle: { color: '#fff', fontSize: 12 },
      padding: [8, 12],
      formatter: '{a}\n{b}: {c} ({d}%)'
    },
    color: ['#255CF4', '#21CCFF', '#86DF6C', '#249EFF', '#846BCE'],
    series: [
      {
        type: 'pie',
        radius: ['50%', '75%'],
        center: ['50%', '50%'],
        avoidLabelOverlap: true,
        label: {
          show: true,
          formatter: '{d}%',
          color: '#666',
          fontSize: 12
        },
        labelLine: { smooth: 0.2, length: 15, length2: 15, lineStyle: { width: 1 } },
        data: []
      }
    ]
  });
}
