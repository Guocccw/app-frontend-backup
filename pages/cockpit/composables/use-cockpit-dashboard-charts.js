import { $t } from '@/locale';
import { COCKPIT_CHART_COLORS } from '../utils/cockpit-chart-colors.js';

/** 驾驶舱图表 option 工厂，页面负责传数据并刷新 chartOption */

export function createSalesBarOption(
  categories,
  productionData,
  salesData,
  legendLabels = {}
) {
  const productionLabel =
    legendLabels.production || $t('cockpit.legendProduction');
  const salesLabel = legendLabels.sales || $t('cockpit.legendSalesVolume');
  const colors = COCKPIT_CHART_COLORS;

  return {
    color: [colors.legendBlue, colors.legendCyan],
    legend: {
      top: 0,
      left: 'center',
      itemWidth: 10,
      itemHeight: 10,
      itemGap: 28,
      icon: 'rect',
      textStyle: {
        color: colors.textSecondary,
        fontSize: 11,
      },
      data: [productionLabel, salesLabel],
    },
    grid: {
      left: 38,
      right: 16,
      top: 36,
      bottom: 28,
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
    },
    xAxis: {
      type: 'category',
      data: categories,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: colors.textPlaceholder, fontSize: 10, margin: 8 },
    },
    yAxis: {
      type: 'value',
      max: 25,
      interval: 5,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: colors.textPlaceholder, fontSize: 10 },
      splitLine: { lineStyle: { color: colors.track, type: 'dashed' } },
    },
    series: [
      {
        name: productionLabel,
        type: 'bar',
        barWidth: 8,
        barGap: '20%',
        data: productionData,
        itemStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: colors.barBlueStart },
              { offset: 1, color: colors.barBlueEnd },
            ],
          },
        },
      },
      {
        name: salesLabel,
        type: 'bar',
        barWidth: 8,
        data: salesData,
        itemStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: colors.barCyanStart },
              { offset: 1, color: colors.barCyanEnd },
            ],
          },
        },
      },
    ],
  };
}

export function createQualityDonutOption(percent) {
  const safePercent = Math.max(0, Math.min(100, Number(percent) || 0));
  const colors = COCKPIT_CHART_COLORS;

  return {
    series: [
      {
        type: 'pie',
        radius: ['72%', '92%'],
        center: ['50%', '50%'],
        silent: true,
        label: {
          show: true,
          position: 'center',
          formatter: `${safePercent}%`,
          fontSize: 13,
          fontWeight: 'bold',
          color: colors.textPrimary,
        },
        labelLine: { show: false },
        data: [
          {
            value: safePercent,
            itemStyle: {
              color: {
                type: 'linear',
                x: 0,
                y: 0,
                x2: 1,
                y2: 1,
                colorStops: [
                  { offset: 0, color: colors.donutStart },
                  { offset: 1, color: colors.primary },
                ],
              },
            },
          },
          {
            value: 100 - safePercent,
            itemStyle: { color: colors.track },
          },
        ],
      },
    ],
  };
}
