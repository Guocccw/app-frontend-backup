<template>
  <view class="indicator-page">
    <custom-nav-bar bg-color="#ffffff" tint-color="#111111" :blur="false">
      <template #center>
        <custom-scope-trigger
          :text="currentScopeLabel"
          :placeholder="t('common.selectProductionScope')"
          @click="openScopePicker"
        />
      </template>
    </custom-nav-bar>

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
            :key="`${sectionIndex}-${section.title}`"
            class="section-card"
          >
            <text v-if="showSectionTitles" class="section-title">{{ section.title }}</text>

            <view class="metric-list">
              <view
                v-for="(card, cardIndex) in section.cards"
                :key="`${sectionIndex}-${cardIndex}-${card.title}`"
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

                <view class="metric-value-row">
                  <text class="metric-value">{{ card.currentValue }}</text>
                  <text v-if="card.unit" class="metric-unit">（{{ card.unit }}）</text>
                </view>

                <view class="metric-meta">
                  <text>{{ t('system.shiftProductionIndicatorPreviousShift') }}：{{ card.previousValue }}</text>
                  <text>{{ t('system.shiftProductionIndicatorBest30') }}：{{ card.best30Value }}</text>
                </view>

                <view class="chart-box">
                  <app-echart
                    class="trend-chart"
                    :option="card.chartOption"
                  ></app-echart>
                </view>
              </view>
            </view>
          </view>
        </template>
      </view>
    </scroll-view>

    <custom-scope-picker
      v-model:show="showScopePicker"
      :title="t('common.selectProductionScope')"
      :options="scopeOptions"
      :selected-id="selectedNodeId"
      :loading="scopeLoading"
      :error-text="scopeErrorMessage"
      search-mode="always"
      @retry="retryScopeTree"
      @confirm="handleScopeConfirm"
    />

  </view>
  <custom-global-modal />
</template>

<script setup>
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import AppEchart from '@/components/app-echart/app-echart.vue';
import { normalizeProductionScopeOptions } from './utils/production-scope-selector.js';
const { t, te } = useI18n();

// Mose 开发
// 页面状态
const loading = ref(false);
const errorMessage = ref('');
const sections = ref([]);
const pageQuery = ref({});
const indicatorTree = ref(null);
const showScopePicker = ref(false);
const scopeLoading = ref(false);
const scopeErrorMessage = ref('');
const selectedNodeId = ref('');
const selectedNodeType = ref('');
const selectedAreaNode = ref(null);
const selectedScopeNode = ref(null);
const selectedPath = ref([]);

const scopeOptions = computed(() => normalizeProductionScopeOptions(
  indicatorTree.value,
  ['SHENGCHANXIAN', 'GONGYIDUAN'],
));
const currentScopeLabel = computed(() => (
  selectedPath.value.join(' > ') || selectedAreaNode.value?.name || ''
));
const showSectionTitles = computed(() => Boolean(
  selectedNodeType.value === 'SHENGCHANXIAN' || selectedScopeNode.value?.children?.length,
));

// 工具函数
const normalizeMetricValue = value => {
  if (value === null || value === undefined || value === '') return null;
  const num = Number(value);
  return Number.isFinite(num) ? num : value;
};

const firstValue = (...values) => values.find(value => (
  value !== undefined && value !== null && value !== ''
));

const getTrendValues = card => {
  const candidates = [
    card?.trend,
    card?.values,
    card?.data,
    card?.chartData,
    card?.history,
    card?.list,
    card?.records,
  ];
  const directSource = candidates.find(Array.isArray);
  const objectSource = candidates.find(item => item && typeof item === 'object' && !Array.isArray(item));
  const source = directSource || firstValue(
    objectSource?.trend,
    objectSource?.values,
    objectSource?.data,
    objectSource?.list,
    objectSource?.records,
  );
  if (!Array.isArray(source)) return [];

  return source.map(item => {
    if (!item || typeof item !== 'object') return normalizeMetricValue(item);
    return normalizeMetricValue(firstValue(
      item.value,
      item.y,
      item.currentValue,
      item.current,
      item.data,
    ));
  });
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

const decodeJsonParam = value => {
  if (!value) return null;
  try {
    return JSON.parse(decodeURIComponent(value));
  } catch (error) {
    console.warn('[近两班生产指标] 解析页面参数失败:', error);
    return null;
  }
};

const findNodePath = (nodes, targetId, path = []) => {
  const normalizedTargetId = String(targetId || '');
  if (!normalizedTargetId) return [];
  for (const node of nodes || []) {
    const nextPath = [...path, node];
    if (String(node.id) === normalizedTargetId) return nextPath;
    const childPath = findNodePath(node.children, targetId, nextPath);
    if (childPath.length) return childPath;
  }
  return [];
};

const initializeSelectionFromQuery = () => {
  selectedNodeId.value = String(firstValue(
    pageQuery.value.areaId,
    pageQuery.value.nodeId,
    '',
  ));
  selectedNodeType.value = pageQuery.value.nodeType || '';
  selectedAreaNode.value = decodeJsonParam(pageQuery.value.area) || null;
  const queryPath = decodeJsonParam(pageQuery.value.path);
  selectedPath.value = Array.isArray(queryPath) ? queryPath : [];
};

const syncSelectionWithTree = () => {
  const path = findNodePath(scopeOptions.value, selectedNodeId.value);
  if (!path.length) return;
  const node = path[path.length - 1];
  selectedScopeNode.value = node;
  selectedNodeType.value = node.type;
  selectedAreaNode.value = node.raw || node;
  selectedPath.value = path.map(item => item.name).filter(Boolean);
};

const resolveI18nTitle = value => {
  const source = String(value || '').trim();
  if (!source) return '';

  const keyMatch = source.match(/^\$t\(['"](.+?)['"]\)$/);
  const key = keyMatch?.[1] || source;
  if (!te(key)) return '';

  const translated = t(key);
  return translated && translated !== key ? translated : '';
};

const normalizeSectionTitle = value => String(value || '').trim();

const getProductionNodeType = node => node?.data?.type || node?.type || '';

const normalizeIndicatorLookupKey = value => String(value || '')
  .trim()
  .toLowerCase()
  .replace(/^(本班|current\s+)/i, '')
  .replace(/[\s_-—–]/g, '');

const buildIndicatorUnitLookup = data => {
  const rows = Array.isArray(data?.shiftDisplayKpiDTOS)
    ? data.shiftDisplayKpiDTOS
    : [];
  const byId = new Map();
  const byName = new Map();

  rows.forEach(item => {
    const unit = String(item?.unit?.name ?? item?.unit?.code ?? '').trim();
    const id = String(item?.id ?? '').trim();
    if (id) byId.set(id, unit);

    [
      item?.name,
      item?.shiftDisplayKpiName,
      item?.factoryObjectParam?.name,
      item?.factoryObjectParam?.code,
    ].forEach(name => {
      const key = normalizeIndicatorLookupKey(name);
      if (key) byName.set(key, unit);
    });
  });

  return { byId, byName };
};

const findConfiguredIndicatorUnit = (card, sourceTitle, unitLookup) => {
  if (!unitLookup) return { matched: false, unit: '' };

  const dataObject = card?.data && typeof card.data === 'object' && !Array.isArray(card.data)
    ? card.data
    : {};
  const idCandidates = [
    card?.shiftDisplayKpiId,
    card?.id,
    dataObject.shiftDisplayKpiId,
    dataObject.id,
  ];
  for (const value of idCandidates) {
    const id = String(value ?? '').trim();
    if (id && unitLookup.byId.has(id)) {
      return { matched: true, unit: unitLookup.byId.get(id) };
    }
  }

  const nameCandidates = [
    sourceTitle,
    card?.name,
    card?.shiftDisplayKpiName,
    card?.title,
    card?.project,
    card?.name,
    card?.kpiName,
    card?.indicatorName,
    dataObject.shiftDisplayKpiName,
    dataObject.name,
  ];
  for (const value of nameCandidates) {
    const key = normalizeIndicatorLookupKey(value);
    if (key && unitLookup.byName.has(key)) {
      return { matched: true, unit: unitLookup.byName.get(key) };
    }
  }

  return { matched: false, unit: '' };
};

const getIndicatorUnit = (card, sourceTitle, unitLookup) => {
  const configuredUnit = findConfiguredIndicatorUnit(card, sourceTitle, unitLookup);
  return configuredUnit.matched ? configuredUnit.unit : '';
};

const getIndicatorTitle = card => {
  const i18nTitle = resolveI18nTitle(firstValue(
    card?.titleI18nKey,
    card?.nameI18nKey,
    card?.i18nKey,
    card?.internationalKey,
    card?.shiftDisplayKpiI18nKey,
  ));
  if (i18nTitle) return i18nTitle;

  const sourceTitle = String(firstValue(
    card?.name,
    card?.shiftDisplayKpiName,
    card?.title,
    card?.project,
    card?.name,
    card?.kpiName,
    card?.indicatorName,
    t('system.shiftProductionIndicatorUnnamed'),
  ));

  const translatedSourceTitle = resolveI18nTitle(sourceTitle);
  if (translatedSourceTitle) return translatedSourceTitle;
  return sourceTitle;
};

const normalizeCard = (card, xAxisLabels = [], sectionTitle = '', unitLookup = null) => {
  // 接口的 series 行除了 data 数组外还可能直接携带当前班、上班和最优值，
  // 不能只重组 title/data，否则卡片数值和趋势数据会一起丢失。
  const trend = getTrendValues(card);
  const dataObject = card?.data && typeof card.data === 'object' && !Array.isArray(card.data)
    ? card.data
    : {};
  const latestValue = getLatestValue(trend);
  const sourceTitle = firstValue(
    card?.name,
    card?.shiftDisplayKpiName,
    card?.title,
    card?.project,
    card?.name,
    card?.kpiName,
    card?.indicatorName,
    t('system.shiftProductionIndicatorUnnamed'),
  );

  return {
    title: getIndicatorTitle(card),
    unit: getIndicatorUnit(card, sourceTitle, unitLookup),
    currentValue: formatMetricValue(firstValue(
      card?.currentValue,
      card?.value,
      card?.current,
      card?.currentShiftValue,
      dataObject.currentValue,
      dataObject.value,
      dataObject.current,
      dataObject.currentShiftValue,
      latestValue,
    )),
    previousValue: formatMetricValue(firstValue(
      card?.previousValue,
      card?.lastValue,
      card?.previous,
      card?.lastShiftValue,
      dataObject.previousValue,
      dataObject.lastValue,
      dataObject.previous,
      dataObject.lastShiftValue,
      getPreviousValue(trend),
    )),
    best30Value: formatMetricValue(firstValue(
      card?.best30Value,
      card?.bestValue,
      card?.best30,
      card?.thirtyDayBestValue,
      dataObject.best30Value,
      dataObject.bestValue,
      dataObject.best30,
      dataObject.thirtyDayBestValue,
      getBestValue(trend),
    )),
    trend,
    xAxisLabels,
    chartOption: {},
  };
};

const getXAxisLabels = data => {
  const xAxis = data?.xAxis;
  if (Array.isArray(xAxis)) {
    const axis = xAxis[0];
    return Array.isArray(axis?.data) ? axis.data : xAxis;
  }
  return Array.isArray(xAxis?.data) ? xAxis.data : [];
};

const normalizeSections = (value, defaultXAxisLabels = [], unitLookup = null) => {
  if (!Array.isArray(value)) return [];
  return value
    .map(section => {
      const xAxisLabels = getXAxisLabels(section).length
        ? getXAxisLabels(section)
        : defaultXAxisLabels;
      const sectionTitle = normalizeSectionTitle(
        section?.title || section?.name || section?.areaName || section?.category,
      );
      return {
        title: sectionTitle,
        cards: Array.isArray(section?.cards)
          ? section.cards.map(card => normalizeCard(card, xAxisLabels, sectionTitle, unitLookup))
          : Array.isArray(section?.children)
            ? section.children.map(card => normalizeCard(card, xAxisLabels, sectionTitle, unitLookup))
            : Array.isArray(section?.series)
              ? section.series.map(card => normalizeCard(card, xAxisLabels, sectionTitle, unitLookup))
            : Array.isArray(section?.data)
              ? section.data.map(card => normalizeCard(card, xAxisLabels, sectionTitle, unitLookup))
              : [normalizeCard(section, xAxisLabels, sectionTitle, unitLookup)],
      };
    })
    .filter(section => section.cards.length);
};

const getIndicatorAreaId = () => {
  if (selectedNodeId.value) return selectedNodeId.value;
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

const normalizeIndicatorResponse = (data, fallbackXAxisLabels = [], unitLookup = null) => {
  const xAxisLabels = getXAxisLabels(data).length
    ? getXAxisLabels(data)
    : fallbackXAxisLabels;

  const isSeriesList = Array.isArray(data) && data.some(item => (
    item && typeof item === 'object' && Array.isArray(item.data)
  ));

  if (isSeriesList) {
    const sectionTitle = normalizeSectionTitle('');
    return [{
      title: sectionTitle,
      xAxisLabels,
      cards: data.map(item => normalizeCard(item, xAxisLabels, sectionTitle, unitLookup)),
    }];
  }

  if (Array.isArray(data?.series)) {
    const sectionTitle = normalizeSectionTitle('');
    return [
      {
        title: sectionTitle,
        xAxisLabels,
        // 保留 series 行上的 current/previous/best 等接口字段。
        cards: data.series.map(item => normalizeCard(item, xAxisLabels, sectionTitle, unitLookup)),
      },
    ].filter(section => section.cards.length);
  }

  if (Array.isArray(data)) return normalizeSections(data, xAxisLabels, unitLookup);
  if (Array.isArray(data?.sections)) return normalizeSections(data.sections, xAxisLabels, unitLookup);
  if (Array.isArray(data?.list)) return normalizeSections(data.list, xAxisLabels, unitLookup);
  if (Array.isArray(data?.records)) return normalizeSections(data.records, xAxisLabels, unitLookup);
  if (Array.isArray(data?.data)) return normalizeSections(data.data, xAxisLabels, unitLookup);
  if (data?.data && typeof data.data === 'object') return normalizeIndicatorResponse(data.data, xAxisLabels, unitLookup);
  return normalizeSections(data ? [data] : [], xAxisLabels, unitLookup);
};

const createTrendOption = (values, xAxisLabels = [], isLandscapePreview = false, metricName = '') => {
  const trendValues = Array.isArray(values) ? values : [];
  const numericValues = (Array.isArray(values) ? values : [])
    .map(item => normalizeMetricValue(item))
    .filter(item => typeof item === 'number' && Number.isFinite(item));
  const yMax = numericValues.length ? Math.max(...numericValues, 0) : 100;

  return {
    animation: false,
    grid: isLandscapePreview
      ? { top: 18, right: 24, bottom: 70, left: 16 }
      : { top: 12, right: 8, bottom: 36, left: 8 },
    tooltip: {
      trigger: 'axis',
      confine: true,
    },
    dataZoom: isLandscapePreview && trendValues.length > 10
      ? [
        {
          type: 'inside',
          xAxisIndex: 0,
          startValue: Math.max(0, trendValues.length - 10),
          endValue: trendValues.length - 1,
          filterMode: 'none',
          zoomLock: true,
          zoomOnMouseWheel: false,
          moveOnMouseWheel: true,
          moveOnMouseMove: true,
          preventDefaultMouseMove: true,
          throttle: 50,
        },
        {
          type: 'slider',
          xAxisIndex: 0,
          startValue: Math.max(0, trendValues.length - 10),
          endValue: trendValues.length - 1,
          filterMode: 'none',
          zoomLock: true,
          realtime: true,
          bottom: 6,
          height: 24,
          showDetail: false,
          showDataShadow: false,
          brushSelect: false,
          borderColor: 'transparent',
          backgroundColor: '#edf2f8',
          fillerColor: 'rgba(23, 120, 253, 0.28)',
          handleSize: 28,
          handleStyle: {
            color: '#1778fd',
            borderColor: '#ffffff',
            borderWidth: 2,
          },
        },
      ]
      : [],
    xAxis: {
      type: 'category',
      data: xAxisLabels.length ? xAxisLabels : (Array.isArray(values) ? values : []).map((_, index) => index + 1),
      axisLine: { show: false },
      axisTick: { show: true, length: 4, lineStyle: { color: '#c7d0dc' } },
      axisLabel: {
        show: true,
        color: '#9aa5b1',
        fontSize: isLandscapePreview ? 11 : 9,
        interval: 'auto',
        rotate: 0,
        hideOverlap: true,
      },
      splitLine: { show: false },
    },
    yAxis: {
      type: 'value',
      show: false,
      min: 0,
      max: Math.max(yMax, 100),
    },
    series: [
      {
        type: 'bar',
        name: metricName,
        data: (Array.isArray(values) ? values : []).map(value => ({
          value,
          itemStyle: { color: '#2383ff', borderRadius: [4, 4, 0, 0] },
        })),
        barMaxWidth: 10,
        barCategoryGap: '55%',
        itemStyle: {
          color: '#1677ff',
        },
      },
    ],
  };
};

const cloneChartOption = option => JSON.parse(JSON.stringify(option || {}));

const applyChartOptions = groups => groups.map(section => ({
  ...section,
  cards: section.cards.map(card => ({
    ...card,
    chartOption: cloneChartOption(createTrendOption(card.trend, card.xAxisLabels, false, card.title)),
  })),
}));

/** 指标接口按工艺段查询，选中产线时按树中的工艺段逐一取数并分组展示。 */
const getProcessNodes = node => {
  if (!node) return [];
  if (getProductionNodeType(node) === 'GONGYIDUAN') return [node];
  return (node.children || []).flatMap(getProcessNodes);
};

const loadIndicatorSection = async processNode => {
  const [indicatorRes, recordSetRes] = await Promise.all([
    uni.$API.shiftHandover.getProductionIndicatorList(processNode.id),
    uni.$API.shiftHandover.getShiftRecordSetByAreaIdAndType(processNode.id, 'AREA').catch(error => {
      console.warn('[近两班生产指标] 加载指标单位失败:', error);
      return null;
    }),
  ]);
  const unitLookup = recordSetRes
    ? buildIndicatorUnitLookup(recordSetRes.data)
    : null;
  const normalizedGroups = normalizeIndicatorResponse(indicatorRes.data, [], unitLookup);
  const cards = normalizedGroups.flatMap(group => group.cards);
  if (!cards.length) return null;

  return {
    title: processNode.name,
    xAxisLabels: normalizedGroups[0]?.xAxisLabels || [],
    cards,
  };
};

const loadScopeTree = async () => {
  const orgId = pageQuery.value.orgId;
  if (!orgId) {
    scopeErrorMessage.value = t('common.orgMissing');
    return;
  }

  scopeLoading.value = true;
  scopeErrorMessage.value = '';
  try {
    const res = await uni.$API.shiftHandover.getShiftTree(orgId);
    if (res?.status !== 'success' || !res.data) {
      throw new Error(t('system.shiftHandoverLoadTreeFail'));
    }
    indicatorTree.value = res.data;
    syncSelectionWithTree();
  } catch (error) {
    console.error('[近两班生产指标] 加载产线树失败:', error);
    indicatorTree.value = null;
    scopeErrorMessage.value = t('system.shiftHandoverLoadTreeFail');
  } finally {
    scopeLoading.value = false;
  }
};

const openScopePicker = () => {
  showScopePicker.value = true;
};

const retryScopeTree = async () => {
  await loadScopeTree();
  showScopePicker.value = true;
};

const handleScopeConfirm = ({ node, path }) => {
  selectedScopeNode.value = node;
  selectedNodeId.value = node.id;
  selectedNodeType.value = node.type;
  selectedAreaNode.value = node.raw || node;
  selectedPath.value = path.map(item => item.name).filter(Boolean);
  loadIndicators();
};

const loadIndicators = async () => {
  loading.value = true;
  errorMessage.value = '';
  try {
    const selectedNode = selectedScopeNode.value || selectedAreaNode.value;
    const areaId = getIndicatorAreaId();
    if (!areaId || !selectedNode) {
      sections.value = [];
      errorMessage.value = t('system.shiftProductionIndicatorNoArea');
      return;
    }

    const processNodes = getProductionNodeType(selectedNode) === 'GONGYIDUAN'
      ? [selectedNode]
      : getProcessNodes(selectedNode);
    const loadedSections = await Promise.all(processNodes.map(loadIndicatorSection));
    sections.value = applyChartOptions(loadedSections.filter(Boolean));
  } catch (error) {
    console.error('[近两班生产指标] 加载指标失败:', error);
    sections.value = [];
    errorMessage.value = error?.errors?.[0]?.errmsg || error?.message || t('system.shiftProductionIndicatorLoadFail');
  } finally {
    loading.value = false;
  }
};

const openPreview = (section, card) => {
  const stateKey = `shift-indicator-chart-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const payload = {
    title: card?.title || t('system.shiftProductionIndicatorDetail'),
    currentValue: card?.currentValue ?? '--',
    previousValue: card?.previousValue ?? '--',
    best30Value: card?.best30Value ?? '--',
    unit: card?.unit || '',
    chartOption: cloneChartOption(createTrendOption(
      card?.trend,
      card?.xAxisLabels || section?.xAxisLabels || [],
      true,
      card?.title,
    )),
  };

  try {
    uni.setStorageSync(stateKey, payload);
  } catch (error) {
    console.error('[近两班生产指标] 横屏数据暂存失败:', error);
    showNoticeModal({ title: t('system.shiftProductionIndicatorLoadFail'), icon: 'none' });
    return;
  }

  uni.navigateTo({
    url: `/pages/production/shift-production-indicator-chart?stateKey=${stateKey}`,
    fail: () => uni.removeStorageSync(stateKey),
  });
};

// 生命周期
onLoad(async options => {
  pageQuery.value = options || {};
  initializeSelectionFromQuery();
  // 先按入口路由中的工艺段直接加载，树接口只负责提供新的范围选择，
  // 不能因为树加载失败或回显延迟而阻断原有的指标页面。
  const initialIndicatorsPromise = loadIndicators();
  await loadScopeTree();
  await initialIndicatorsPromise;
});
</script>

<style lang="scss" scoped>
.indicator-page {
  position: relative;
  min-height: 100vh;
  background: $shiftIndicatorPageBg;
  color: $shiftIndicatorTitleColor;
  font-family: "PingFang SC", sans-serif;
  overflow: hidden;
}

.indicator-page :deep(.nav-center) {
  min-width: 0;
}

.indicator-page :deep(.scope-trigger) {
  width: 100%;
  min-width: 0;
  justify-content: flex-start;
}

.indicator-page :deep(.scope-trigger__text) {
  flex: 1 1 auto;
  max-width: none;
}

.indicator-scroll {
  height: calc(100vh - var(--status-bar-height, 44px) - 44px);
  box-sizing: border-box;
}

.indicator-content {
  box-sizing: border-box;
  min-height: 100%;
  padding: $shiftIndicatorCardPadding $left-right-gap calc(148rpx + env(safe-area-inset-bottom));
}

.section-card {
  width: 100%;
  box-sizing: border-box;
  margin-bottom: $shiftIndicatorSectionGap;
}

.section-title {
  display: block;
  margin-bottom: 18rpx;
  color: $shiftIndicatorTitleColor;
  font-size: 28rpx;
  font-weight: 600;
  line-height: 40rpx;
}

.metric-list {
  margin-top: 0;
}

.metric-card {
  width: 100%;
  min-height: $shiftIndicatorCardMinHeight;
  box-sizing: border-box;
  margin-bottom: $shiftIndicatorSectionGap;
  padding: $shiftIndicatorCardPadding;
  border-radius: $shiftIndicatorCardRadius;
  background: $shiftIndicatorCardBg;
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
  color: $shiftIndicatorMetricTitleColor;
  font-size: 28rpx;
  font-weight: 400;
  line-height: 40rpx;
}

.metric-value-row {
  display: flex;
  align-items: baseline;
  gap: 12rpx;
  margin-top: 12rpx;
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
  color: $shiftIndicatorTitleColor;
  font-size: 40rpx;
  font-weight: 700;
  line-height: 56rpx;
}

.metric-unit {
  color: $shiftIndicatorSecondaryTextColor;
  font-size: 24rpx;
  line-height: 36rpx;
  white-space: nowrap;
}

.metric-meta {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  column-gap: 24rpx;
  margin-top: 4rpx;
  color: $shiftIndicatorSecondaryTextColor;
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
  height: $shiftIndicatorChartHeight;
  margin-top: 12rpx;
}

.trend-chart {
  width: 100%;
  height: $shiftIndicatorChartHeight;
}

.state-panel {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: $shiftIndicatorCardMinHeight;
  gap: 20rpx;
  color: $shiftIndicatorMutedTextColor;
  font-size: 26rpx;
}

</style>
