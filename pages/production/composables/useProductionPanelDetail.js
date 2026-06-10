import { computed, nextTick, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import * as echarts from 'echarts';
import { userInfoStore } from '@/stores/user.js';

/**
 * 生产看板详情页核心逻辑
 * 包含页面状态、日期工具、数据处理、图表配置与业务函数
 */
export function useProductionPanelDetail() {
  const { t } = useI18n();
  const userStore = userInfoStore();
  const chartRefs = new Map();

  // ── 页面状态 ──
  const pageLoading = ref(false);
  const errorMessage = ref('');
  const menuInfo = ref({});
  const chartCards = ref([]);
  const hasReady = ref(false);
  const activePeriodKey = ref('last7');
  const activeGran = ref('DAY');
  const startDate = ref(createDefaultStartDate());
  const endDate = ref(createDefaultEndDate());

  // ── 派生状态 ──
  const pageTitle = computed(() => {
    return (
      menuInfo.value.menuName ||
      menuInfo.value.shortName ||
      menuInfo.value.menuNo ||
      t('system.productionPanelDetailTitle')
    );
  });

  const menuCode = computed(() => {
    const info = menuInfo.value || {};
    return String(info.menuNo || info.menuCode || info.code || info.id || '').trim();
  });

  const orgId = computed(() => {
    const info = userStore.userInfo || {};
    return (
      info.currentOrgId ||
      info.orgId ||
      info.orgUnit?.id ||
      info.orgUnit?.orgId ||
      ''
    );
  });

  const startDateText = computed(() => formatDateInput(startDate.value));
  const endDateText = computed(() => formatDateInput(endDate.value));
  const activeGranLabel = computed(() => {
    return granOptions.find(item => item.value === activeGran.value)?.label || activeGran.value;
  });
  const activePeriodLabel = computed(() => {
    return periodOptions.find(item => item.value === activePeriodKey.value)?.label || t('system.productionPanelPeriodCustom');
  });

  // ── 配置常量 ──
  const periodOptions = [
    { value: 'today', label: t('system.productionPanelPeriodToday') },
    { value: 'yesterday', label: t('system.productionPanelPeriodYesterday') },
    { value: 'last7', label: t('system.productionPanelPeriodLast7') },
    { value: 'last30', label: t('system.productionPanelPeriodLast30') },
    { value: 'month', label: t('system.productionPanelPeriodMonth') },
    { value: 'lastMonth', label: t('system.productionPanelPeriodLastMonth') },
    { value: 'custom', label: t('system.productionPanelPeriodCustom') },
  ];

  const granOptions = [
    { value: 'HOUR', label: t('system.productionPanelGranHour') },
    { value: 'SHIFT', label: t('system.productionPanelGranShift') },
    { value: 'DAY', label: t('system.productionPanelGranDay') },
    { value: 'WEEK', label: t('system.productionPanelGranWeek') },
    { value: 'MONTH', label: t('system.productionPanelGranMonth') },
    { value: 'QUARTER', label: t('system.productionPanelGranQuarter') },
    { value: 'YEAR', label: t('system.productionPanelGranYear') },
  ];

  // ── 日期工具函数 ──
  function createDefaultStartDate() {
    return getRangeByPeriod('last7').start;
  }

  function createDefaultEndDate() {
    return getRangeByPeriod('last7').end;
  }

  function cloneDate(date) {
    return new Date(date.getTime());
  }

  function startOfDay(date) {
    const next = cloneDate(date);
    next.setHours(0, 0, 0, 0);
    return next;
  }

  function endOfDay(date) {
    const next = cloneDate(date);
    next.setHours(23, 59, 59, 999);
    return next;
  }

  function startOfMonth(date) {
    return new Date(date.getFullYear(), date.getMonth(), 1, 0, 0, 0, 0);
  }

  function endOfMonth(date) {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59, 999);
  }

  function getRangeByPeriod(periodKey) {
    const today = new Date();
    const end = endOfDay(today);
    const start = startOfDay(today);

    switch (periodKey) {
      case 'today':
        return { start, end };
      case 'yesterday': {
        const prev = new Date(today);
        prev.setDate(prev.getDate() - 1);
        return { start: startOfDay(prev), end: endOfDay(prev) };
      }
      case 'last7': {
        const prev = new Date(today);
        prev.setDate(prev.getDate() - 6);
        return { start: startOfDay(prev), end };
      }
      case 'last30': {
        const prev = new Date(today);
        prev.setDate(prev.getDate() - 29);
        return { start: startOfDay(prev), end };
      }
      case 'month':
        return { start: startOfMonth(today), end: endOfMonth(today) };
      case 'lastMonth': {
        const prev = new Date(today.getFullYear(), today.getMonth() - 1, 1);
        return { start: startOfMonth(prev), end: endOfMonth(prev) };
      }
      default:
        return { start, end };
    }
  }

  function formatDateInput(date) {
    const value = date instanceof Date ? date : new Date(date);
    if (Number.isNaN(value.getTime())) {
      return '';
    }
    const year = value.getFullYear();
    const month = String(value.getMonth() + 1).padStart(2, '0');
    const day = String(value.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  // ── 数据处理函数 ──
  function decodeParam(value) {
    if (value === undefined || value === null) return '';
    return decodeURIComponent(String(value));
  }

  function readStoragePayload(key) {
    if (!key) return null;
    try {
      return uni.getStorageSync(key);
    } catch (e) {
      return null;
    }
  }

  function clearStoragePayload(key) {
    if (!key) return;
    try {
      uni.removeStorageSync(key);
    } catch (e) {
      // ignore
    }
  }

  function normalizeResponse(res) {
    if (typeof res === 'string') {
      try {
        return JSON.parse(res);
      } catch (e) {
        return null;
      }
    }
    return res;
  }

  function normalizeMenuPayload(payload) {
    if (!payload) return {};
    if (typeof payload === 'string') {
      try {
        return JSON.parse(payload);
      } catch (e) {
        return {};
      }
    }
    return payload;
  }

  function extractRows(res) {
    if (Array.isArray(res?.data)) return res.data;
    if (Array.isArray(res?.data?.list)) return res.data.list;
    if (Array.isArray(res?.data?.records)) return res.data.records;
    if (Array.isArray(res?.list)) return res.list;
    if (Array.isArray(res?.records)) return res.records;
    return [];
  }

  function toFiniteNumber(value) {
    if (value === null || value === undefined || value === '') return null;
    const numberValue = Number(value);
    return Number.isFinite(numberValue) ? numberValue : null;
  }

  function formatNumberText(value) {
    const numberValue = toFiniteNumber(value);
    if (numberValue === null) return '--';
    return numberValue.toFixed(2).replace(/\.?0+$/, '');
  }

  // 根据当前粒度格式化时间轴标签
  function formatAxisLabel(timestamp) {
    const date = new Date(Number(timestamp));
    if (Number.isNaN(date.getTime())) return '';
    if (activeGran.value === 'HOUR') {
      return `${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:00`;
    }
    if (activeGran.value === 'MONTH') {
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    }
    if (activeGran.value === 'YEAR') {
      return `${date.getFullYear()}`;
    }
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${month}-${day}`;
  }

  // ── 图表数据函数 ──
  function resolveOrgId() {
    return String(orgId.value || '').trim();
  }

  function getPointTimestamp(point) {
    if (Array.isArray(point)) {
      return String(point[0] ?? '');
    }
    if (point && typeof point === 'object') {
      return String(
        point.timestamp ??
          point.time ??
          point.date ??
          point.x ??
          point.label ??
          point.key ??
          ''
      );
    }
    return '';
  }

  function getPointValue(point) {
    if (Array.isArray(point)) {
      return toFiniteNumber(point[1]);
    }
    if (point && typeof point === 'object') {
      return toFiniteNumber(
        point.value ?? point.y ?? point.amount ?? point.number ?? point.data
      );
    }
    return toFiniteNumber(point);
  }

  function getSeriesPoints(source) {
    const points = Array.isArray(source?.values) ? source.values : [];
    return points
      .map(point => ({
        timestamp: getPointTimestamp(point),
        value: getPointValue(point),
      }))
      .filter(item => item.timestamp);
  }

  function getCardSeriesRows(card) {
    if (Array.isArray(card?.displayList) && card.displayList.length) {
      return card.displayList;
    }
    return [card];
  }

  function normalizeCard(item) {
    const seriesRows = getCardSeriesRows(item).map(row => ({
      ...row,
      points: getSeriesPoints(row),
    }));
    const timestamps = Array.from(
      new Set(seriesRows.flatMap(row => row.points.map(point => point.timestamp)))
    ).sort((a, b) => Number(a) - Number(b));
    const seriesNames = seriesRows
      .map(row => row.name || row.title || item.name || '')
      .filter(Boolean);

    const latestValue = getLatestValue(seriesRows);
    const maxValue = getMaxValue(seriesRows);
    const minValue = getMinValue(seriesRows);
    const chartType = item.chartType || seriesRows[0]?.chartType || 'line';
    const key = String(item.id || item.menuCode || item.name || item.sortOrder || timestamps.join('-'));

    return {
      key,
      title: item.name || item.title || item.menuName || t('system.productionPanelUnnamedChart'),
      chartType,
      chartTypeLabel: chartType ? String(chartType).toUpperCase() : 'LINE',
      seriesNames,
      seriesRows,
      timestamps,
      latestText: formatNumberText(latestValue),
      maxText: formatNumberText(maxValue),
      minText: formatNumberText(minValue),
      hasData: timestamps.length > 0 && seriesRows.some(row => row.points.length > 0),
    };
  }

  function getLatestValue(seriesRows) {
    for (let i = seriesRows.length - 1; i >= 0; i -= 1) {
      const row = seriesRows[i];
      for (let j = row.points.length - 1; j >= 0; j -= 1) {
        const value = row.points[j]?.value;
        if (value !== null && value !== undefined) {
          return value;
        }
      }
    }
    return null;
  }

  function getMaxValue(seriesRows) {
    const values = seriesRows.flatMap(row =>
      row.points.map(point => point.value).filter(value => Number.isFinite(value))
    );
    if (!values.length) return null;
    return Math.max(...values);
  }

  function getMinValue(seriesRows) {
    const values = seriesRows.flatMap(row =>
      row.points.map(point => point.value).filter(value => Number.isFinite(value))
    );
    if (!values.length) return null;
    return Math.min(...values);
  }

  // ── 图表配置函数 ──
  function defaultSeriesColor(index) {
    const colors = ['#1778fd', '#35c99a', '#ff9f2f', '#7a5cff', '#d9001b'];
    return colors[index % colors.length];
  }

  function buildChartOption(card) {
    const xAxis = card.timestamps.map(formatAxisLabel);
    const series = card.seriesRows.map((row, index) => {
      const pointMap = new Map(row.points.map(point => [point.timestamp, point.value]));
      const seriesData = card.timestamps.map(timestamp => {
        const value = pointMap.get(timestamp);
        return value === undefined ? null : value;
      });
      const color = row.chartColor || row.lineColor || row.alarmColor || defaultSeriesColor(index);
      const seriesType = row.chartType || card.chartType || 'line';

      return {
        name: row.name || row.title || t('system.productionPanelSeriesName', { index: index + 1 }),
        type: seriesType === 'bar' ? 'bar' : 'line',
        data: seriesData,
        smooth: seriesType !== 'bar',
        symbol: 'circle',
        symbolSize: 6,
        barWidth: 12,
        itemStyle: {
          color,
        },
        lineStyle: {
          color,
          width: 2,
        },
        areaStyle:
          seriesType === 'line'
            ? {
                color: `${color}22`,
              }
            : undefined,
      };
    });

    return {
      animation: false,
      legend: {
        show: series.length > 1,
        top: 0,
        icon: 'circle',
        textStyle: {
          color: '#667085',
          fontSize: 12,
        },
      },
      grid: {
        left: 10,
        right: 12,
        top: series.length > 1 ? 36 : 14,
        bottom: 8,
        containLabel: true,
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'line' },
        formatter(params) {
          const title = params?.[0]?.axisValue || '';
          const rows = params.map(item => {
            const value = item.value === null || item.value === undefined ? '-' : item.value;
            return `${item.marker}${item.seriesName}: ${value}`;
          });
          return [title, ...rows].join('<br/>');
        },
      },
      xAxis: {
        type: 'category',
        data: xAxis,
        axisLine: { lineStyle: { color: '#d8dee8' } },
        axisTick: { show: false },
        axisLabel: {
          color: '#8b97a8',
          fontSize: 12,
        },
      },
      yAxis: {
        type: 'value',
        axisLabel: {
          color: '#8b97a8',
          fontSize: 12,
        },
        splitLine: {
          lineStyle: {
            color: '#edf1f7',
            type: 'dashed',
          },
        },
      },
      series,
    };
  }

  // ── chartRef 管理 ──
  function setChartRef(el, key) {
    if (!el || !key) return;
    chartRefs.set(key, el);
  }

  // ── 业务函数 ──

  // 当页面 ready 且有图表数据时，逐一初始化 echarts 实例并渲染
  function renderCharts() {
    if (!hasReady.value || !chartCards.value.length) return;
    nextTick(() => {
      setTimeout(() => {
        chartCards.value.forEach(card => {
          const chartRef = chartRefs.get(card.key);
          if (!chartRef) return;
          chartRef.init(echarts, chart => {
            chart.setOption(buildChartOption(card), true);
          });
        });
      }, 80);
    });
  }

  // 根据当前查询条件调用接口加载图表数据
  async function loadChartData() {
    if (!menuCode.value) {
      errorMessage.value = t('system.productionPanelNoMenuCode');
      return;
    }
    const resolvedOrgId = resolveOrgId();
    if (!resolvedOrgId) {
      errorMessage.value = t('system.productionPanelNoOrg');
      return;
    }
    const start = startDate.value.getTime();
    const end = endDate.value.getTime();
    if (!Number.isFinite(start) || !Number.isFinite(end) || start > end) {
      errorMessage.value = t('system.productionPanelInvalidRange');
      return;
    }

    pageLoading.value = true;
    errorMessage.value = '';
    chartCards.value = [];
    try {
      const res = normalizeResponse(
        await uni.$API.production.getKanbanConfigsByMenu({
          menuCode: menuCode.value,
          startDate: start,
          endDate: end,
          gran: activeGran.value,
          orgId: resolvedOrgId,
        })
      );
      const rows = extractRows(res);
      chartCards.value = rows
        .slice()
        .sort((a, b) => Number(a?.sortOrder ?? 0) - Number(b?.sortOrder ?? 0))
        .map(normalizeCard)
        .filter(card => card.hasData || card.seriesRows.length > 0);
      renderCharts();
    } catch (error) {
      console.warn('加载生产看板详情失败:', error);
      errorMessage.value = error?.message || error?.msg || t('system.productionPanelLoadChartFail');
      uni.showToast({
        title: errorMessage.value,
        icon: 'none',
        duration: 3000,
      });
    } finally {
      pageLoading.value = false;
    }
  }

  // 接收查询页面返回的筛选条件并重新加载数据
  function applyQueryResult(payload) {
    if (!payload) return;
    const nextPeriod = String(payload.periodKey || '').trim();
    const nextGran = String(payload.gran || '').trim();
    const nextStart = Number(payload.startDate);
    const nextEnd = Number(payload.endDate);

    if (nextPeriod) {
      activePeriodKey.value = nextPeriod;
    }
    if (nextGran) {
      activeGran.value = nextGran;
    }
    if (Number.isFinite(nextStart) && nextStart > 0) {
      startDate.value = new Date(nextStart);
    }
    if (Number.isFinite(nextEnd) && nextEnd > 0) {
      endDate.value = new Date(nextEnd);
    }
    loadChartData();
  }

  // 跳转到查询条件页，通过 storage 传参，eventChannel 回收结果
  function openQueryPage() {
    const payload = {
      periodKey: activePeriodKey.value,
      gran: activeGran.value,
      startDate: startDate.value.getTime(),
      endDate: endDate.value.getTime(),
    };
    const stateKey = `production-panel-query-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    uni.setStorageSync(stateKey, payload);
    uni.navigateTo({
      url: `/pages/production/production-panel-query?stateKey=${stateKey}`,
      success: res => {
        res.eventChannel.on('confirm', next => {
          applyQueryResult(next);
        });
      },
    });
  }

  return {
    // 状态
    pageLoading,
    errorMessage,
    menuInfo,
    chartCards,
    hasReady,
    activePeriodKey,
    activeGran,
    startDate,
    endDate,

    // 派生
    pageTitle,
    menuCode,
    startDateText,
    endDateText,
    activeGranLabel,
    activePeriodLabel,

    // chartRef 管理
    setChartRef,

    // 业务
    loadChartData,
    renderCharts,
    openQueryPage,

    // 生命周期辅助
    decodeParam,
    readStoragePayload,
    clearStoragePayload,
    normalizeMenuPayload,
    getRangeByPeriod,
  };
}
