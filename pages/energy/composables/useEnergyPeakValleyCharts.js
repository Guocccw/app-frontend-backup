import { reactive } from 'vue';
import { $t } from '@/locale';

export const useEnergyPeakValleyCharts = ({
  t,
  electCostData,
  electricDetail,
  sourceSpanCode,
  summaryCardRef,
  chartsCardRef,
}) => {
  const periodNames = {
    peak: t('energy.periodPeak'),
    valley: t('energy.periodValley'),
    flat: t('energy.periodFlat'),
    tip: t('energy.periodTip'),
  };

  const kwhPieOption = reactive({
    tooltip: { trigger: 'item', formatter: '{b}: {c} kWh ({d}%)' },
    color: ['#FFB800', '#18C7BE', '#2388FF', '#FF514A'],
    series: [
      {
        type: 'pie',
        radius: ['70%', '92%'],
        center: ['50%', '50%'],
        startAngle: 90,
        clockwise: true,
        avoidLabelOverlap: false,
        // 扇区轻微圆角 + 白色描边，弱化分段生硬感
        itemStyle: { borderRadius: 4, borderColor: '#FFF', borderWidth: 2 },
        label: { show: false },
        labelLine: { show: false },
        data: [
          { value: 0, name: periodNames.tip },
          { value: 0, name: periodNames.flat },
          { value: 0, name: periodNames.valley },
          { value: 0, name: periodNames.peak },
        ],
      },
    ],
  });

  const costPieOption = reactive({
    tooltip: { trigger: 'item', formatter: t('energy.tooltipCostItem') },
    color: ['#FFB800', '#18C7BE', '#2388FF', '#FF514A'],
    series: [
      {
        type: 'pie',
        radius: ['70%', '92%'],
        center: ['50%', '50%'],
        startAngle: 90,
        clockwise: true,
        avoidLabelOverlap: false,
        itemStyle: { borderRadius: 4, borderColor: '#FFF', borderWidth: 2 },
        label: { show: false },
        labelLine: { show: false },
        data: [
          { value: 0, name: periodNames.tip },
          { value: 0, name: periodNames.flat },
          { value: 0, name: periodNames.valley },
          { value: 0, name: periodNames.peak },
        ],
      },
    ],
  });

  const priceTrendOption = reactive({
    tooltip: { trigger: 'axis' },
    legend: { show: false },
    grid: { top: 10, right: 0, bottom: 22, left: 0, containLabel: true },
    xAxis: {
      type: 'category',
      data: [],
      axisLine: { lineStyle: { color: '#EDEFF5' } },
      axisTick: { show: false },
      axisLabel: { color: '#8A8F99', fontSize: 10 },
    },
    yAxis: {
      type: 'value',
      splitLine: { lineStyle: { type: 'dashed', color: '#E5E8EF' } },
      axisLabel: { show: false },
    },
    series: [
      {
        name: t('energy.peakValleyActualPrice'),
        type: 'line',
        // 平滑曲线让趋势观感更柔和；目标电价为常量虚线，无需平滑
        smooth: true,
        symbol: 'none',
        itemStyle: { color: '#2388FF' },
        lineStyle: { width: 2, color: '#2388FF' },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(35, 136, 255, 0.18)' },
              { offset: 1, color: 'rgba(35, 136, 255, 0)' },
            ],
          },
        },
        data: [],
      },
      {
        name: t('energy.peakValleyTargetPrice'),
        type: 'line',
        smooth: false,
        symbol: 'none',
        itemStyle: { color: '#FA5454' },
        lineStyle: { type: 'dashed', width: 2 },
        data: [],
      },
    ],
  });

  const areaBarOption = reactive({
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    legend: {
      data: [
        periodNames.peak,
        periodNames.valley,
        periodNames.flat,
        periodNames.tip,
      ],
      top: 0,
      right: 0,
      icon: 'circle',
      itemWidth: 8,
      itemHeight: 8,
      itemGap: 14,
      textStyle: { color: '#4B5563', fontSize: 11 },
    },
    grid: { top: 42, right: 0, bottom: 10, left: 0, containLabel: true },
    xAxis: {
      type: 'category',
      data: [],
      axisLine: { lineStyle: { color: '#EDEFF5' } },
      axisTick: { show: false },
      axisLabel: {
        color: '#8A8F99',
        fontSize: 10,
        formatter(value) {
          return value.length > 4
            ? `${value.substring(0, 4)}\n${value.substring(4)}`
            : value;
        },
      },
    },
    yAxis: {
      type: 'value',
      splitLine: { lineStyle: { type: 'dashed', color: '#DDE2EA' } },
      axisLabel: {
        color: '#8A8F99',
        fontSize: 10,
        formatter(value) {
          if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
          if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
          return value;
        },
      },
    },
    series: [
      {
        name: periodNames.peak,
        type: 'bar',
        stack: 'periodTotal',
        // 用 barMaxWidth 替代固定宽度：区域数量多时柱宽自适应收窄，避免重叠
        barMaxWidth: 28,
        itemStyle: { color: '#FFB800' },
        data: [],
      },
      {
        name: periodNames.valley,
        type: 'bar',
        stack: 'periodTotal',
        barMaxWidth: 28,
        itemStyle: { color: '#18C7BE' },
        data: [],
      },
      {
        name: periodNames.flat,
        type: 'bar',
        stack: 'periodTotal',
        barMaxWidth: 28,
        itemStyle: { color: '#2388FF' },
        data: [],
      },
      {
        name: periodNames.tip,
        type: 'bar',
        stack: 'periodTotal',
        barMaxWidth: 28,
        itemStyle: { color: '#FF514A' },
        data: [],
      },
    ],
  });

  const updatePieCharts = () => {
    // 从 12 点顺时针按“尖、平、谷、峰”排布，保持两张环图与 UI 稿一致。
    kwhPieOption.series[0].data = [
      { value: electCostData.jtotalKwh, name: periodNames.tip },
      { value: electCostData.ptotalKwh, name: periodNames.flat },
      { value: electCostData.gtotalKwh, name: periodNames.valley },
      { value: electCostData.ftotalKwh, name: periodNames.peak },
    ];

    costPieOption.series[0].data = [
      { value: electCostData.jtotalExpense, name: periodNames.tip },
      { value: electCostData.ptotalExpense, name: periodNames.flat },
      { value: electCostData.gtotalExpense, name: periodNames.valley },
      { value: electCostData.ftotalExpense, name: periodNames.peak },
    ];

    summaryCardRef.value?.initCharts(null, kwhPieOption, costPieOption);
  };

  const updatePriceTrendChart = data => {
    if (!data.axises || !data.values) return;

    priceTrendOption.xAxis.data = data.axises.map(timestamp => {
      const date = new Date(timestamp);
      if (sourceSpanCode.value === 'DAY') {
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${month}/${day}`;
      }
      return $t('energy.axisDayLabel', { day: date.getDate() });
    });
    priceTrendOption.series[0].data = data.values.map(v =>
      v !== null && v !== undefined ? Number(v.toFixed(4)) : 0
    );
    priceTrendOption.series[1].data = new Array(data.values.length).fill(
      electricDetail.targetPrice || 0
    );

    chartsCardRef.value?.initPriceTrendChart(null, priceTrendOption);
  };

  const updateAreaBarChart = () => {
    if (!electCostData.children?.length) return;

    areaBarOption.xAxis.data = electCostData.children.map(item => item.name);
    areaBarOption.series[0].data = electCostData.children.map(
      item => (item.data || {}).ftotalKwh || 0
    );
    areaBarOption.series[1].data = electCostData.children.map(
      item => (item.data || {}).gtotalKwh || 0
    );
    areaBarOption.series[2].data = electCostData.children.map(
      item => (item.data || {}).ptotalKwh || 0
    );
    areaBarOption.series[3].data = electCostData.children.map(
      item => (item.data || {}).jtotalKwh || 0
    );

    chartsCardRef.value?.initAreaBarChart(null, areaBarOption);
  };

  const initCharts = () => {
    summaryCardRef.value?.initCharts(null, kwhPieOption, costPieOption, 300);
    chartsCardRef.value?.initCharts(
      null,
      priceTrendOption,
      areaBarOption,
      300
    );
  };

  return {
    updatePieCharts,
    updatePriceTrendChart,
    updateAreaBarChart,
    initCharts,
  };
};
