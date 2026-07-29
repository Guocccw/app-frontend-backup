import { $t } from '@/locale';

const toFiniteNumber = value => {
  if (value === null || value === undefined || value === '') return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
};

const formatAxisLabel = (value, gran) => {
  const numericValue = Number(value);
  const date = new Date(Number.isFinite(numericValue) ? numericValue : value);
  if (Number.isNaN(date.getTime())) return '';
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  if (gran === 'HOUR') return `${month}/${day} ${String(date.getHours()).padStart(2, '0')}:00`;
  return `${month}/${day}`;
};

const normalizeTimeKey = value => {
  const number = Number(value);
  if (Number.isFinite(number)) return String(number);
  const timestamp = new Date(value).getTime();
  return Number.isNaN(timestamp) ? String(value) : String(timestamp);
};

const getTimelineKey = (value, gran) =>
  gran === 'BAN' ? formatAxisLabel(value, gran) : normalizeTimeKey(value);

const getPointTime = (point, gran) => gran === 'BAN' ? point.banDate : point.time;

const collectTimeline = (pointGroups, gran) => {
  const timeMap = new Map();
  pointGroups.forEach(points => {
    points.forEach(point => {
      const value = getPointTime(point, gran);
      if (value === null || value === undefined || value === '') return;
      const key = getTimelineKey(value, gran);
      if (!timeMap.has(key)) timeMap.set(key, value);
    });
  });
  return [...timeMap.entries()]
    .sort((left, right) =>
      Number(normalizeTimeKey(left[1])) - Number(normalizeTimeKey(right[1]))
    )
    .map(([, value]) => value);
};

const buildMarkPoint = (data, symbolOffset = [0, '-65%']) => ({
  symbol: 'rect',
  symbolOffset,
  data: [
    { type: 'max', name: $t('common.maximum') },
    { type: 'min', name: $t('common.minimum') }
  ].filter(() => data.some(value => value !== null))
});

const buildBanSeries = (points, timeline, metric, axisIndex) => {
  const teams = [];
  const valuesByTeam = new Map();

  points.forEach(point => {
    const team = String(point.tp || '').trim();
    const time = getPointTime(point, 'BAN');
    if (!team || time === null || time === undefined || time === '') return;
    if (!teams.includes(team)) teams.push(team);
    if (!valuesByTeam.has(team)) valuesByTeam.set(team, new Map());
    valuesByTeam.get(team).set(getTimelineKey(time, 'BAN'), toFiniteNumber(point.deviation));
  });

  const seriesData = teams.map(team =>
    timeline.map(time => valuesByTeam.get(team)?.get(getTimelineKey(time, 'BAN')) ?? null)
  );
  const allValues = seriesData.reduce((values, data) => values.concat(data), []).filter(value => value !== null);
  const maxValue = allValues.length ? Math.max(...allValues) : null;
  const minValue = allValues.length ? Math.min(...allValues) : null;

  return teams.map((team, teamIndex) => {
    const data = seriesData[teamIndex];
    const markData = [];
    const maxIndex = data.indexOf(maxValue);
    const minIndex = data.indexOf(minValue);
    if (maxIndex >= 0 && !seriesData.slice(0, teamIndex).some(values => values.includes(maxValue))) {
      markData.push({
        name: $t('common.maximum'),
        coord: [formatAxisLabel(timeline[maxIndex], 'BAN'), maxValue],
        value: maxValue
      });
    }
    if (minIndex >= 0 && !seriesData.slice(0, teamIndex).some(values => values.includes(minValue))) {
      markData.push({
        name: $t('common.minimum'),
        coord: [formatAxisLabel(timeline[minIndex], 'BAN'), minValue],
        value: minValue
      });
    }
    const color = metric.colors[teamIndex % metric.colors.length];
    return {
      name: $t('energy.electricityTeamMetric', { team, metric: metric.label }),
      type: 'line',
      smooth: true,
      symbol: 'circle',
      symbolSize: 5,
      xAxisIndex: axisIndex,
      yAxisIndex: axisIndex,
      lineStyle: { width: 2, color },
      itemStyle: { color },
      data,
      markPoint: markData.length
        ? { symbol: 'rect', symbolOffset: metric.markPointOffset, data: markData }
        : undefined
    };
  });
};

const buildMetricSeries = (points, timeline, gran, metric, axisIndex) => {
  const valueMap = new Map();
  points.forEach(point => {
    const time = getPointTime(point, gran);
    if (time === null || time === undefined || time === '') return;
    valueMap.set(normalizeTimeKey(time), toFiniteNumber(point.deviation));
  });
  const data = timeline.map(time => valueMap.get(normalizeTimeKey(time)) ?? null);
  return [{
    name: metric.label,
    type: 'line',
    smooth: true,
    symbol: 'circle',
    symbolSize: 5,
    xAxisIndex: axisIndex,
    yAxisIndex: axisIndex,
    lineStyle: { width: 2, color: metric.colors[0] },
    itemStyle: { color: metric.colors[0] },
    data,
    markPoint: buildMarkPoint(data, metric.markPointOffset)
  }];
};

export function buildTrendOption(analysisData, drillingData, gran = 'DAY') {
  const electricityChange = Array.isArray(analysisData.electricityChange) ? analysisData.electricityChange : [];
  const powerRateChange = Array.isArray(analysisData.powerRateChange) ? analysisData.powerRateChange : [];
  const metricGroups = [
    {
      points: electricityChange,
      label: $t('energy.electricityPower'),
      unit: 'kWh',
      colors: ['#2f8cff', '#2fc7d3', '#7b61ff', '#5fd36a'],
      markPointOffset: [0, '-65%'],
      inverse: false
    },
    {
      points: powerRateChange,
      label: $t('energy.electricityCost'),
      unit: $t('energy.unitYuan'),
      colors: ['#ffab48', '#ff7b65', '#8a73e6', '#48c6a8'],
      markPointOffset: [0, '65%'],
      inverse: true
    }
  ].filter(group => group.points.length);

  if (metricGroups.length) {
    const timeline = collectTimeline(metricGroups.map(group => group.points), gran);
    const labels = timeline.map(time => formatAxisLabel(time, gran));
    const groups = metricGroups.map((metric, axisIndex) => ({
      unit: metric.unit,
      inverse: metric.inverse,
      series: gran === 'BAN'
        ? buildBanSeries(metric.points, timeline, metric, axisIndex)
        : buildMetricSeries(metric.points, timeline, gran, metric, axisIndex)
    }));
    return buildTrendChartOption(labels, groups);
  }

  const times = Array.isArray(drillingData.times) ? drillingData.times : [];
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

  return buildTrendChartOption(labels, [{
    unit: 'kWh',
    inverse: false,
    series: childSeries
  }]);
}

function buildTrendChartOption(labels, groups) {
  const isDualAxis = groups.length > 1;
  const series = groups.reduce((result, group) => result.concat(group.series), []);
  const grid = isDualAxis
    ? [
      { top: 52, left: 10, right: 12, height: 72, containLabel: true },
      { top: 156, left: 10, right: 12, bottom: 10, containLabel: true }
    ]
    : { top: 48, left: 8, right: 12, bottom: 18, containLabel: true };
  const xAxis = groups.map((group, index) => ({
    gridIndex: index,
    type: 'category',
    boundaryGap: false,
    data: labels,
    position: index === 0 ? 'bottom' : 'top',
    axisTick: { show: false },
    axisLine: { show: index === 0, lineStyle: { color: '#e8edf3' } },
    axisLabel: {
      show: index === 0,
      color: '#8a97a6',
      fontSize: 10,
      hideOverlap: true
    }
  }));
  const yAxis = groups.map((group, index) => ({
    gridIndex: index,
    type: 'value',
    scale: true,
    inverse: Boolean(group.inverse),
    splitNumber: 4,
    name: group.unit,
    nameLocation: group.inverse ? 'start' : 'end',
    nameGap: 6,
    nameTextStyle: {
      color: '#526174',
      fontSize: 11,
      fontWeight: 500,
      align: 'left'
    },
    axisTick: { show: false },
    axisLine: { show: false },
    axisLabel: { color: '#8a97a6', fontSize: 10 },
    splitLine: { lineStyle: { type: 'dashed', color: '#e6ebf1' } }
  }));

  return {
    color: ['#3a8dfe', '#2fc7d3', '#7b61ff', '#5fd36a', '#ffb155'],
    tooltip: { trigger: 'axis' },
    legend: {
      top: 0,
      right: 0,
      left: 'auto',
      type: 'scroll',
      itemWidth: 12,
      itemHeight: 8,
      textStyle: { color: '#6b7785', fontSize: 10 }
    },
    grid,
    xAxis: isDualAxis ? xAxis : xAxis[0],
    yAxis: isDualAxis ? yAxis : yAxis[0],
    axisPointer: isDualAxis ? { link: [{ xAxisIndex: 'all' }] } : undefined,
    series
  };
}

export function buildDonutOption(rankList) {
  return {
    color: ['#2f8cff', '#2fc7d3', '#7b61ff', '#5fd36a', '#4169e1', '#ffb155'],
    tooltip: { show: false },
    series: [
      {
        type: 'pie',
        radius: ['48%', '70%'],
        center: ['50%', '50%'],
        avoidLabelOverlap: true,
        minShowLabelAngle: 3,
        emphasis: { scale: false },
        label: {
          formatter: '{d}%',
          color: '#526174',
          fontSize: 11
        },
        labelLine: {
          length: 12,
          length2: 14
        },
        data: rankList.map(item => ({
          name: item.name,
          value: Number(item.value.toFixed(2))
        }))
      }
    ]
  };
}
