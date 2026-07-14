import { $t } from '@/locale';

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

  return {
    color: ['#4E8CFF', '#33E2E2'],
    legend: {
      top: 0,
      left: 'center',
      itemWidth: 10,
      itemHeight: 10,
      itemGap: 28,
      icon: 'rect',
      textStyle: {
        color: '#666666',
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
      axisLabel: { color: '#999999', fontSize: 10, margin: 8 },
    },
    yAxis: {
      type: 'value',
      max: 25,
      interval: 5,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: '#999999', fontSize: 10 },
      splitLine: { lineStyle: { color: '#eef3fb', type: 'dashed' } },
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
              { offset: 0, color: '#5ea2ff' },
              { offset: 1, color: '#2c76f6' },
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
              { offset: 0, color: '#9cf5f6' },
              { offset: 1, color: '#72dedf' },
            ],
          },
        },
      },
    ],
  };
}

export function createQualityDonutOption(percent) {
  const safePercent = Math.max(0, Math.min(100, Number(percent) || 0));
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
          color: '#333333',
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
                  { offset: 0, color: '#5B9CF5' },
                  { offset: 1, color: '#006fff' },
                ],
              },
            },
          },
          {
            value: 100 - safePercent,
            itemStyle: { color: '#eef3fb' },
          },
        ],
      },
    ],
  };
}

