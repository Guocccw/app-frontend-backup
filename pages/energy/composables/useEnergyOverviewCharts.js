/**
 * 能源概况 — 图表配置
 */
import { $t } from '@/locale';

export const ENERGY_STRUCTURE_COLORS = ['#255CF4', '#21CCFF', '#86DF6C', '#249EFF', '#846BCE'];
export const ENERGY_TREND_BAR_COLOR = '#3A8DFE';
export const ENERGY_LIMIT_ALARM_COLOR = '#FA5454';

/**
 * 创建趋势图初始配置（柱线组合）
 */
export function createTrendOption() {
  return {
    tooltip: { trigger: 'axis' },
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
        name: $t('energy.currentPeriod'),
        type: 'bar',
        barWidth: 8,
        itemStyle: { color: ENERGY_TREND_BAR_COLOR, borderRadius: [4, 4, 0, 0] },
        markLine: {
          silent: true,
          symbol: ['none', 'none'],
          precision: 2,
          lineStyle: { color: ENERGY_LIMIT_ALARM_COLOR, width: 1 },
          label: {
            show: true,
            color: ENERGY_LIMIT_ALARM_COLOR,
            position: 'insideEndTop',
            fontSize: 10,
            formatter: '{c}'
          },
          data: []
        },
        data: []
      },
      {
        name: $t('energy.previousPeriod'),
        type: 'line',
        smooth: false,
        symbol: 'circle',
        symbolSize: 4,
        itemStyle: { color: '#FFAA33' },
        lineStyle: { width: 2 },
        data: []
      }
    ]
  };
}

/**
 * 创建饼图初始配置
 */
export function createPieOption() {
  return {
    tooltip: { trigger: 'item' },
    color: ENERGY_STRUCTURE_COLORS,
    series: [
      {
        type: 'pie',
        radius: ['48%', '70%'],
        center: ['50%', '50%'],
        avoidLabelOverlap: true,
        label: { show: false },
        labelLine: { show: false },
        data: []
      }
    ]
  };
}
