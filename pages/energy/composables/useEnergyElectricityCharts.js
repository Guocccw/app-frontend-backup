import { $t } from '@/locale';

const toFiniteNumber = value => {
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
};

const formatAxisLabel = (value, gran) => {
  const date = new Date(Number(value));
  if (Number.isNaN(date.getTime())) return '';
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  if (gran === 'HOUR') return `${month}/${day} ${String(date.getHours()).padStart(2, '0')}:00`;
  return `${month}/${day}`;
};

const buildMarkPoint = data => ({
  symbol: 'rect',
  symbolOffset: [0, '-65%'],
  data: [
    { type: 'max', name: $t('common.maximum') },
    { type: 'min', name: $t('common.minimum') }
  ].filter(() => data.some(value => value !== null))
});

const buildBanSeries = points => {
  const labels = [];
  const teams = [];
  const valuesByTeam = new Map();

  points.forEach(point => {
    const label = formatAxisLabel(point.banDate, 'BAN');
    const team = String(point.tp || '').trim();
    if (!label || !team) return;
    if (!labels.includes(label)) labels.push(label);
    if (!teams.includes(team)) teams.push(team);
    if (!valuesByTeam.has(team)) valuesByTeam.set(team, new Map());
    valuesByTeam.get(team).set(label, toFiniteNumber(point.deviation));
  });

  const seriesData = teams.map(team =>
    labels.map(label => valuesByTeam.get(team)?.get(label) ?? null)
  );
  const allValues = seriesData.reduce((values, data) => values.concat(data), []).filter(value => value !== null);
  const maxValue = allValues.length ? Math.max(...allValues) : null;
  const minValue = allValues.length ? Math.min(...allValues) : null;

  return {
    labels,
    series: teams.map((team, teamIndex) => {
      const data = seriesData[teamIndex];
      const markData = [];
      const maxIndex = data.indexOf(maxValue);
      const minIndex = data.indexOf(minValue);
      if (maxIndex >= 0 && !seriesData.slice(0, teamIndex).some(values => values.includes(maxValue))) {
        markData.push({ name: $t('common.maximum'), coord: [labels[maxIndex], maxValue], value: maxValue });
      }
      if (minIndex >= 0 && !seriesData.slice(0, teamIndex).some(values => values.includes(minValue))) {
        markData.push({ name: $t('common.minimum'), coord: [labels[minIndex], minValue], value: minValue });
      }
      return {
        name: team,
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 5,
        data,
        markPoint: markData.length ? { symbol: 'rect', symbolOffset: [0, '-65%'], data: markData } : undefined
      };
    })
  };
};

export function buildTrendOption(analysisData, drillingData, gran = 'DAY') {
  const electricityChange = Array.isArray(analysisData.electricityChange) ? analysisData.electricityChange : [];
  if (gran === 'BAN' && electricityChange.length) {
    const banChart = buildBanSeries(electricityChange);
    return buildTrendChartOption(banChart.labels, banChart.series);
  }

  if (electricityChange.length) {
    const labels = electricityChange.map(point => formatAxisLabel(point.time, gran));
    const data = electricityChange.map(point => toFiniteNumber(point.deviation));
    return buildTrendChartOption(labels, [{
      name: $t('energy.electricityTitle'),
      type: 'line',
      smooth: true,
      symbol: 'circle',
      symbolSize: 5,
      data,
      markPoint: buildMarkPoint(data)
    }]);
  }

  const mainPoints = analysisData.powerRateChange || [];
  const times = drillingData.times.length ? drillingData.times : mainPoints.map(item => item.time);
  const labels = times.map(time => formatAxisLabel(time, gran));

  const childSeries = (drillingData.electricTrendDataList || []).slice(0, 3).map((item, index) => {
    const color = ['#3a8dfe', '#2fc7d3', '#7b61ff'][index];
    return {
      name: item.name || $t('energy.regionFallback', { index: index + 1 }),
      type: 'line',
      smooth: true,
      symbol: 'circle',
      symbolSize: 5,
      lineStyle: { width: 2, color },
      itemStyle: { color },
      data: (item.dwhDataList || []).map(point => Number(point.deviation) || 0)
    };
  });

  return buildTrendChartOption(labels, childSeries);
}

function buildTrendChartOption(labels, series) {
  return {
    color: ['#3a8dfe', '#2fc7d3', '#7b61ff', '#5fd36a', '#ffb155'],
    tooltip: { trigger: 'axis' },
    legend: {
      top: 0,
      right: 0,
      itemWidth: 12,
      itemHeight: 8,
      textStyle: { color: '#6b7785', fontSize: 10 }
    },
    grid: { top: 48, left: 8, right: 12, bottom: 18, containLabel: true },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: labels,
      axisTick: { show: false },
      axisLine: { lineStyle: { color: '#e8edf3' } },
      axisLabel: { color: '#8a97a6', fontSize: 10 }
    },
    yAxis: {
      type: 'value',
      axisLabel: { color: '#8a97a6', fontSize: 10 },
      splitLine: { lineStyle: { type: 'dashed', color: '#e6ebf1' } }
    },
    series
  };
}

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
