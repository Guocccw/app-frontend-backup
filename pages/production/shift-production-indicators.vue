<template>
  <view class="indicator-page">
    <custom-nav-bar :title="t('system.shiftHandoverIndicatorLink')" bg-color="#ffffff" tint-color="#111111" :blur="false" />

    <scroll-view scroll-y class="indicator-scroll">
      <view class="indicator-content">
        <view v-if="loading" class="state-panel">
          <uni-icons type="spinner-cycle" size="24" color="#1778FD"></uni-icons>
          <text>{{ t('system.shiftHandoverLoadingIndicators') }}</text>
        </view>

        <view v-else-if="errorMessage" class="state-panel">
          <uni-icons type="info" size="26" color="#b7c2d2"></uni-icons>
          <text>{{ errorMessage }}</text>
        </view>

        <view v-else-if="!sections.length" class="state-panel">
          <uni-icons type="list" size="26" color="#b7c2d2"></uni-icons>
          <text>{{ t('system.shiftHandoverNoIndicators') }}</text>
        </view>

        <template v-else>
          <view
            v-for="(section, sectionIndex) in sections"
            :key="section.title"
            class="section-card"
          >
            <text class="section-title">{{ section.title }}</text>

            <view class="metric-list">
              <view
                v-for="(card, cardIndex) in section.cards"
                :key="`${section.title}-${card.title}`"
                class="metric-card"
              >
                <view class="metric-head">
                  <text class="metric-title">{{ card.title }}</text>
                  <view class="chart-expand" @tap.stop="openPreview(section, card)">
                    <image
                      class="chart-expand-icon"
                      src="/static/image/production/chart-rotate.png"
                      mode="aspectFit"
                    />
                  </view>
                </view>

                <text class="metric-value">{{ card.currentValue }}</text>

                <view class="metric-meta">
                  <text>{{ t('system.shiftProductionIndicatorPreviousShift') }}：{{ card.previousValue }}</text>
                  <text>{{ t('system.shiftProductionIndicatorBest30') }}：{{ card.best30Value }}</text>
                </view>

                <view class="chart-box">
                  <l-echart
                    class="trend-chart"
                    :ref="el => setChartRef(el, sectionIndex, cardIndex)"
                  ></l-echart>
                </view>
              </view>
            </view>
          </view>
        </template>
      </view>
    </scroll-view>

    <!-- App 端锁定原生横屏；H5/小程序保留竖屏视口内的旋转预览 -->
    <view v-if="showPreview" class="chart-preview-mask" @tap="closePreview">
      <view
        class="chart-preview-landscape"
        :class="{ 'chart-preview-landscape--native': isNativeLandscapePreview }"
        @tap.stop
      >
        <view class="chart-preview-header">
          <text class="chart-preview-title">{{ previewCard?.title || t('system.shiftProductionIndicatorDetail') }}</text>
          <view class="chart-preview-close" @tap="closePreview">
            <uni-icons type="closeempty" size="18" color="#6b7280"></uni-icons>
          </view>
        </view>

        <view class="chart-preview-meta">
          <text>{{ t('system.shiftProductionIndicatorCurrent') }}：{{ previewCard?.currentValue ?? '--' }}</text>
          <text>{{ t('system.shiftProductionIndicatorPreviousShift') }}：{{ previewCard?.previousValue ?? '--' }}</text>
          <text>{{ t('system.shiftProductionIndicatorBest30') }}：{{ previewCard?.best30Value ?? '--' }}</text>
        </view>

        <view class="chart-preview-chart">
          <l-echart class="preview-trend-chart" :ref="setPreviewChartRef"></l-echart>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { nextTick, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { onBackPress } from '@dcloudio/uni-app';
import * as echarts from 'echarts';
// #ifdef APP-HARMONY
import { lockAppScreenOrientation } from '@/utils/harmony-api.js';
// #endif
const { t } = useI18n();

// Mose 开发
// 页面状态
const loading = ref(false);
const errorMessage = ref('');
const sections = ref([]);
const pageQuery = ref({});
const pageReady = ref(false);
const chartRefs = {};
const showPreview = ref(false);
const previewSection = ref(null);
const previewCard = ref(null);
const previewChartRef = ref(null);
let previewRenderTimer = null;
let portraitResizeTimer = null;
let isNativeLandscapePreview = false;
// #ifdef APP-PLUS || APP-HARMONY
isNativeLandscapePreview = true;
// #endif

// 工具函数
const normalizeMetricValue = value => {
  if (value === null || value === undefined || value === '') return null;
  const num = Number(value);
  return Number.isFinite(num) ? num : value;
};

const formatMetricValue = value => {
  if (value === null || value === undefined || value === '') return '--';
  return typeof value === 'number' ? value.toFixed(2).replace(/\.00$/, '') : String(value);
};

const getLatestValue = values => {
  if (!Array.isArray(values)) return null;
  for (let index = values.length - 1; index >= 0; index -= 1) {
    const normalized = normalizeMetricValue(values[index]);
    if (normalized !== null && normalized !== undefined) return normalized;
  }
  return null;
};

const getPreviousValue = values => {
  if (!Array.isArray(values) || values.length < 2) return null;
  for (let index = values.length - 2; index >= 0; index -= 1) {
    const normalized = normalizeMetricValue(values[index]);
    if (normalized !== null && normalized !== undefined) return normalized;
  }
  return null;
};

const getBestValue = values => {
  if (!Array.isArray(values)) return null;
  const numericValues = values
    .map(item => normalizeMetricValue(item))
    .filter(item => typeof item === 'number' && Number.isFinite(item));
  if (!numericValues.length) return null;
  return Math.max(...numericValues);
};

const normalizeCard = (card, xAxisLabels = []) => {
  const trend = Array.isArray(card?.trend)
    ? card.trend.map(value => normalizeMetricValue(value))
    : Array.isArray(card?.values)
      ? card.values.map(value => normalizeMetricValue(value))
      : Array.isArray(card?.data)
        ? card.data.map(value => normalizeMetricValue(value))
        : [];
  const latestValue = getLatestValue(trend);

  return {
    title: card?.title || card?.project || card?.name || card?.kpiName || card?.indicatorName || t('system.shiftProductionIndicatorUnnamed'),
    currentValue: formatMetricValue(card?.currentValue ?? card?.value ?? card?.current ?? card?.currentShiftValue ?? latestValue),
    previousValue: formatMetricValue(card?.previousValue ?? card?.lastValue ?? card?.previous ?? card?.lastShiftValue ?? getPreviousValue(trend)),
    best30Value: formatMetricValue(card?.best30Value ?? card?.bestValue ?? card?.best30 ?? card?.thirtyDayBestValue ?? getBestValue(trend)),
    trend,
    xAxisLabels,
  };
};

const normalizeSections = value => {
  if (!Array.isArray(value)) return [];
  return value
    .map(section => ({
      title: section?.title || section?.name || section?.areaName || section?.category || t('system.shiftHandoverIndicator'),
      cards: Array.isArray(section?.cards)
        ? section.cards.map(normalizeCard)
        : Array.isArray(section?.children)
          ? section.children.map(normalizeCard)
          : Array.isArray(section?.data)
            ? section.data.map(normalizeCard)
            : [normalizeCard(section)],
    }))
    .filter(section => section.cards.length);
};

const getIndicatorAreaId = () => {
  if (pageQuery.value.areaId) return pageQuery.value.areaId;
  if (pageQuery.value.nodeId) return pageQuery.value.nodeId;

  try {
    const area = pageQuery.value.area ? JSON.parse(decodeURIComponent(pageQuery.value.area)) : null;
    return area?.id || '';
  } catch (error) {
    console.warn('[近两班生产指标] 解析区域参数失败:', error);
    return '';
  }
};

const normalizeIndicatorResponse = data => {
  const xAxisLabels = Array.isArray(data?.xAxis) && data.xAxis.length
    ? (Array.isArray(data.xAxis[0]?.data) ? data.xAxis[0].data : [])
    : [];

  if (Array.isArray(data?.series)) {
    return [
      {
        title: t('system.shiftHandoverIndicatorLink'),
        xAxisLabels,
        cards: data.series.map(item => normalizeCard({
          title: item?.name,
          data: item?.data,
        }, xAxisLabels)),
      },
    ].filter(section => section.cards.length);
  }

  if (Array.isArray(data)) return normalizeSections(data);
  if (Array.isArray(data?.sections)) return normalizeSections(data.sections);
  if (Array.isArray(data?.list)) return normalizeSections(data.list);
  if (Array.isArray(data?.records)) return normalizeSections(data.records);
  if (Array.isArray(data?.data)) return normalizeSections(data.data);
  return normalizeSections(data ? [data] : []);
};

const createTrendOption = (values, xAxisLabels = [], isLandscapePreview = false) => {
  const numericValues = (Array.isArray(values) ? values : [])
    .map(item => normalizeMetricValue(item))
    .filter(item => typeof item === 'number' && Number.isFinite(item));
  const yMax = numericValues.length ? Math.max(...numericValues, 0) : 100;

  return {
    animation: false,
    grid: isLandscapePreview
      ? { top: 24, right: 24, bottom: 36, left: 48 }
      : { top: 8, right: 0, bottom: 18, left: 0 },
    tooltip: {
      trigger: 'axis',
      confine: true,
    },
    xAxis: {
      type: 'category',
      data: xAxisLabels.length ? xAxisLabels : values.map((_, index) => index + 1),
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: {
        show: true,
        color: '#9aa5b1',
        fontSize: isLandscapePreview ? 11 : 9,
        interval: 'auto',
      },
      splitLine: { show: false },
    },
    yAxis: {
      type: 'value',
      min: 0,
      max: Math.max(yMax, 100),
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: {
        show: true,
        color: '#9aa5b1',
        fontSize: isLandscapePreview ? 11 : 9,
      },
      splitLine: { show: false },
    },
    series: [
      {
        type: 'line',
        data: values,
        smooth: true,
        showSymbol: false,
        connectNulls: true,
        itemStyle: {
          color: '#1677ff',
        },
        lineStyle: {
          width: 2,
          color: '#1677ff',
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(22, 119, 255, 0.20)' },
            { offset: 1, color: 'rgba(22, 119, 255, 0.02)' },
          ]),
        },
      },
    ],
  };
};

// 业务函数
const setChartRef = (el, sectionIndex, cardIndex) => {
  if (!el) return;
  chartRefs[`${sectionIndex}-${cardIndex}`] = el;
};

const setPreviewChartRef = el => {
  if (!el) return;
  previewChartRef.value = el;
};

const clearPreviewTimers = () => {
  if (previewRenderTimer) {
    clearTimeout(previewRenderTimer);
    previewRenderTimer = null;
  }
  if (portraitResizeTimer) {
    clearTimeout(portraitResizeTimer);
    portraitResizeTimer = null;
  }
};

const lockPreviewLandscape = () => {
  // #ifdef APP-PLUS
  try {
    plus.screen.lockOrientation('landscape-primary');
  } catch (error) {
    console.warn('[近两班生产指标] 横屏锁定失败:', error);
  }
  // #endif
  // #ifdef APP-HARMONY
  lockAppScreenOrientation('landscape-primary');
  // #endif
};

const restorePortraitOrientation = () => {
  // #ifdef APP-PLUS
  try {
    plus.screen.unlockOrientation();
    plus.screen.lockOrientation('portrait-primary');
  } catch (error) {
    console.warn('[近两班生产指标] 竖屏恢复失败:', error);
  }
  // #endif
  // #ifdef APP-HARMONY
  lockAppScreenOrientation('portrait-primary');
  // #endif
};

const resizePortraitCharts = () => {
  Object.values(chartRefs).forEach(chartRef => {
    if (typeof chartRef?.resize === 'function') {
      chartRef.resize();
    }
  });
};

const renderCharts = async () => {
  if (!pageReady.value || loading.value || !sections.value.length) return;

  await nextTick();
  setTimeout(() => {
    sections.value.forEach((section, sectionIndex) => {
      section.cards.forEach((card, cardIndex) => {
        const chartRef = chartRefs[`${sectionIndex}-${cardIndex}`];
        if (!chartRef || typeof chartRef.init !== 'function') return;

        chartRef.init(echarts, chart => {
          chart.setOption(createTrendOption(card.trend, section.xAxisLabels), true);
        });
      });
    });
  }, 0);
};

const renderPreviewChart = async () => {
  if (!pageReady.value || !showPreview.value || !previewCard.value) return;

  await nextTick();
  if (previewRenderTimer) clearTimeout(previewRenderTimer);
  // 真机原生横屏切换有重排过程，待横屏尺寸稳定后再初始化画布。
  const layoutDelay = isNativeLandscapePreview ? 380 : 120;
  previewRenderTimer = setTimeout(() => {
    previewRenderTimer = null;
    const chartRef = previewChartRef.value;
    const card = previewCard.value;
    if (!showPreview.value || !card || typeof chartRef?.init !== 'function') return;

    const xAxisLabels = previewSection.value?.xAxisLabels || [];
    const option = createTrendOption(card.trend, xAxisLabels, true);

    chartRef.init(echarts, chart => {
      chart.setOption(option, true);
      setTimeout(() => {
        if (typeof chartRef.resize === 'function') {
          chartRef.resize();
        } else if (typeof chart.resize === 'function') {
          chart.resize();
        }
      }, 80);
    });
  }, layoutDelay);
};

const loadIndicators = async () => {
  loading.value = true;
  errorMessage.value = '';
  try {
    const areaId = getIndicatorAreaId();
    if (!areaId) {
      sections.value = [];
      errorMessage.value = t('system.shiftProductionIndicatorNoArea');
      return;
    }

    const res = await uni.$API.shiftHandover.getProductionIndicatorList(areaId);
    sections.value = normalizeIndicatorResponse(res?.data);
  } catch (error) {
    console.error('[近两班生产指标] 加载指标失败:', error);
    sections.value = [];
    errorMessage.value = error?.errors?.[0]?.errmsg || error?.message || t('system.shiftProductionIndicatorLoadFail');
  } finally {
    loading.value = false;
    renderCharts();
  }
};

const openPreview = (section, card) => {
  previewSection.value = section || null;
  previewCard.value = card || null;
  showPreview.value = true;
  lockPreviewLandscape();
  renderPreviewChart();
};

const closePreview = () => {
  clearPreviewTimers();
  showPreview.value = false;
  previewSection.value = null;
  previewCard.value = null;
  previewChartRef.value = null;
  restorePortraitOrientation();
  portraitResizeTimer = setTimeout(() => {
    portraitResizeTimer = null;
    resizePortraitCharts();
  }, 380);
};

// 生命周期
onLoad(options => {
  restorePortraitOrientation();
  pageQuery.value = options || {};
  loadIndicators();
});

onReady(() => {
  pageReady.value = true;
  renderCharts();
  renderPreviewChart();
});

onBackPress(() => {
  if (!showPreview.value) return false;
  closePreview();
  return true;
});

onUnload(() => {
  clearPreviewTimers();
  restorePortraitOrientation();
});
</script>

<style lang="scss" scoped>
.indicator-page {
  position: relative;
  min-height: 100vh;
  background: #f5f5f5;
  color: #2f2f2f;
  font-family: "PingFang SC", sans-serif;
  overflow: hidden;
}

.indicator-scroll {
  height: calc(100vh - var(--status-bar-height, 44px) - 44px);
  box-sizing: border-box;
}

.indicator-content {
  box-sizing: border-box;
  min-height: 100%;
  padding: 24rpx 24rpx calc(148rpx + env(safe-area-inset-bottom));
}

.section-card {
  width: 100%;
  box-sizing: border-box;
  margin-bottom: 32rpx;
  padding: 24rpx;
  border-radius: 16rpx;
  background: #ffffff;
}

.section-title {
  display: block;
  color: #2f2f2f;
  font-size: 28rpx;
  font-weight: 600;
  line-height: 40rpx;
}

.metric-list {
  margin-top: 18rpx;
}

.metric-card {
  width: 100%;
  min-height: 424rpx;
  box-sizing: border-box;
  margin-bottom: 32rpx;
  padding: 24rpx;
  border-radius: 12rpx;
  background: #f6f8fb;
}

.metric-card:last-child {
  margin-bottom: 0;
}

.metric-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.metric-title {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #3d4757;
  font-size: 28rpx;
  font-weight: 400;
  line-height: 40rpx;
}

.chart-expand {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 42rpx;
  height: 42rpx;
  border-radius: 999rpx;
  background: rgba(23, 120, 253, 0.08);
}

.chart-expand-icon {
  width: 32rpx;
  height: 32rpx;
}

.metric-value {
  display: block;
  margin-top: 12rpx;
  color: #343a46;
  font-size: 40rpx;
  font-weight: 700;
  line-height: 56rpx;
}

.metric-meta {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  column-gap: 24rpx;
  margin-top: 4rpx;
  color: #747b87;
  font-size: 28rpx;
  line-height: 40rpx;
}

.metric-meta text {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.chart-box {
  width: 100%;
  height: 206rpx;
  margin-top: 12rpx;
}

.trend-chart {
  width: 100%;
  height: 206rpx;
}

.state-panel {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 520rpx;
  gap: 20rpx;
  color: #8b95a5;
  font-size: 26rpx;
}

.chart-preview-mask {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 1100;
  background: #f5f5f5;
}

.chart-preview-landscape {
  position: absolute;
  top: 50%;
  left: 50%;
  display: flex;
  flex-direction: column;
  width: 100vh;
  height: 100vw;
  padding: calc(24rpx + env(safe-area-inset-top)) 32rpx calc(24rpx + env(safe-area-inset-bottom));
  box-sizing: border-box;
  background: #ffffff;
  transform: translate(-50%, -50%) rotate(90deg);
}

.chart-preview-landscape--native {
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  padding:
    calc(24rpx + env(safe-area-inset-top))
    calc(32rpx + env(safe-area-inset-right))
    calc(24rpx + env(safe-area-inset-bottom))
    calc(32rpx + env(safe-area-inset-left));
  transform: none;
}

.chart-preview-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.chart-preview-title {
  min-width: 0;
  color: #1f2937;
  font-size: 30rpx;
  font-weight: 600;
  line-height: 42rpx;
}

.chart-preview-close {
  width: 52rpx;
  height: 52rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 999rpx;
  background: #f3f4f6;
}

.chart-preview-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx 20rpx;
  margin-top: 16rpx;
  color: #6b7280;
  font-size: 24rpx;
  line-height: 34rpx;
}

.chart-preview-chart {
  flex: 1;
  width: 100%;
  min-height: 0;
  margin-top: 18rpx;
}

.preview-trend-chart {
  width: 100%;
  height: 100%;
}
</style>
