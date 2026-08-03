<template>
  <StatContentScroll>
    <view v-if="loading" class="loading-wrap">
      <u-loading-icon mode="circle" size="42" />
    </view>

    <template v-else>
      <view class="card">
        <text class="card-title">
          {{ $t('statAnalysis.alarmStatFrequencyTitle') }}
          {{ $t('statAnalysis.alarmStatTopN') }}
        </text>
        <view class="card-toolbar">
          <view class="include-row">
            <text class="include-row__text">{{
              $t('statAnalysis.alarmStatIncludeChildren')
            }}</text>
            <u-switch
              v-model="includeChildren"
              size="20"
              active-:color="STAT_ANALYSIS_THEME.iconPrimary"
              inactive-color="#dcdfe6"
              @change="loadData"
            />
          </view>
          <view class="chart-legend">
            <view
              class="chart-legend__item"
              :class="{
                'chart-legend__item--inactive': isLegendHidden('count'),
              }"
              hover-class="chart-legend__item--hover"
              :hover-stay-time="100"
              @click="toggleLegend('count')"
            >
              <view class="chart-legend__rect chart-legend__rect--count" />
              <text class="chart-legend__text">{{
                $t('statAnalysis.alarmStatCountLegend')
              }}</text>
            </view>
            <view
              class="chart-legend__item"
              :class="{
                'chart-legend__item--inactive': isLegendHidden('percent'),
              }"
              hover-class="chart-legend__item--hover"
              :hover-stay-time="100"
              @click="toggleLegend('percent')"
            >
              <view class="chart-legend__line" />
              <text class="chart-legend__text">{{
                $t('statAnalysis.alarmStatPercentLegend')
              }}</text>
            </view>
          </view>
        </view>
        <view v-if="!frequencyStat.categories.length" class="empty-text">{{
          $t('common.noData')
        }}</view>
        <view v-else class="combo-chart">
          <app-echart
            :option="frequencyChartOption"
            @chart-click="onFrequencyChartClick"
          />
        </view>
      </view>

      <view class="card card--last">
        <text class="card-title">
          {{ $t('statAnalysis.alarmStatDurationTitle') }}
          {{ $t('statAnalysis.alarmStatTopN') }}
        </text>
        <view v-if="!durationStat.items.length" class="empty-text">{{
          $t('common.noData')
        }}</view>
        <view v-else class="rank-list">
          <view
            v-for="(item, index) in durationStat.items"
            :key="index"
            class="rank-item"
            hover-class="rank-item--hover"
            :hover-stay-time="100"
            @click="onDurationItemClick(item)"
          >
            <view class="rank-item__rank">
              <image
                v-if="getRankMedal(index)"
                class="rank-item__rank-medal"
                :src="getRankMedal(index)"
                mode="aspectFit"
              />
              <text v-else class="rank-item__rank-num">{{ index + 1 }}</text>
            </view>
            <view class="rank-item__body">
              <text class="rank-item__name">{{ item.label }}</text>
              <view class="rank-item__row">
                <view class="rank-bar-track">
                  <view
                    class="rank-bar"
                    :style="buildBarStyle(item.value, durationStat.maxValue)"
                  />
                </view>
                <text class="rank-item__value">{{ item.hoursText }}</text>
              </view>
            </view>
          </view>
        </view>
      </view>
    </template>
  </StatContentScroll>
</template>

<script setup>

import { STAT_ANALYSIS_THEME } from '../utils/stat-analysis-theme.js';
import { inject, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import AppEchart from '@/components/app-echart/app-echart.vue';
import StatContentScroll from './stat-content-scroll.vue';
import {
  STAT_ALARM_LIST_CONTEXT_KEY,
  STAT_QUERY_KEY,
} from '../composables/use-stat-query.js';
import { useStatLegendToggle } from '../composables/use-stat-legend-toggle.js';
import { buildBarStyle } from '../utils/chart.js';

const RANK_MEDALS = [
  '/static/image/stat-analysis/sort1.png',
  '/static/image/stat-analysis/sort2.png',
  '/static/image/stat-analysis/sort3.png',
];

const { t } = useI18n();
const statQuery = inject(STAT_QUERY_KEY);

const loading = ref(false);
const includeChildren = ref(true);
const frequencyChartOption = ref({});
const frequencyStat = ref({
  categories: [],
  counts: [],
  percents: [],
  rows: [],
});
const durationStat = ref({ maxValue: 1, items: [] });
const { hiddenKeys, isLegendHidden, toggleLegend, resetLegendToggle } =
  useStatLegendToggle();

/** 规范化统计行中的工厂对象，供下钻报警列表使用 */
function normalizeAlarmStatTarget(item = {}) {
  const objId = item.objId ?? item.id ?? null;
  if (objId == null || objId === '') return null;
  return {
    objId,
    objType: item.objType || item.nodeType || 'EQT',
    objCode: item.objCode || '',
    objName: item.objName || '',
  };
}

function getRankMedal(index) {
  return RANK_MEDALS[index] || '';
}

function formatDurationHours(seconds) {
  return Math.max(Math.round(Number(seconds || 0) / 3600), 0);
}

// 展示格式：[对象编码]对象名称，与设计稿一致
function formatDurationLabel(item) {
  const code = item.objCode || '';
  const name = item.objName || '';
  if (code && name) return `[${code}]${name}`;
  return name || code || '';
}

// app-echart 经 renderjs 传参时函数会丢失，X 轴文案需预先换行/截断
function wrapFrequencyAxisLabel(raw) {
  const text = String(raw || '').trim();
  if (!text) return '';

  const maxLen = 6;
  const maxLines = 2;
  if (text.length <= maxLen) return text;

  const lines = [];
  let cursor = 0;
  while (lines.length < maxLines && cursor < text.length) {
    let end = Math.min(cursor + maxLen, text.length);
    if (end < text.length) {
      const slice = text.slice(cursor, end);
      const breakAt = Math.max(slice.lastIndexOf(' '), slice.lastIndexOf('_'));
      if (breakAt > 1) {
        end = cursor + breakAt;
      }
    }
    lines.push(text.slice(cursor, end).replace(/[_\s]+$/g, ''));
    cursor = end;
    while (cursor < text.length && /[\s_]/.test(text[cursor])) {
      cursor += 1;
    }
  }

  if (cursor < text.length && lines.length) {
    const lastIndex = lines.length - 1;
    const last = lines[lastIndex];
    lines[lastIndex] = last.length > 1 ? `${last.slice(0, -1)}…` : `${last}…`;
  }

  return lines.join('\n');
}

function mapFrequencyStat(rows) {
  const list = Array.isArray(rows) ? rows : [];
  frequencyStat.value = {
    categories: list.map(item => wrapFrequencyAxisLabel(item.objName || '')),
    counts: list.map(item => Number(item.alarmNum || 0)),
    percents: list.map(item =>
      Number(((item.cumulativePercentage || 0) * 100).toFixed(2))
    ),
    // 与 categories 等长，点击用 dataIndex 反查；无 objId 的项为 null
    rows: list.map(item => normalizeAlarmStatTarget(item)),
  };
}

function mapDurationStat(rows) {
  const list = Array.isArray(rows) ? rows : [];
  const items = list
    .map(item => {
      const target = normalizeAlarmStatTarget(item);
      if (!target) return null;
      const value = Number(item.duration || 0);
      const hours = formatDurationHours(value);
      return {
        ...target,
        label: formatDurationLabel(item),
        value,
        hoursText: `${hours}h`,
      };
    })
    .filter(Boolean);
  const maxValue = Math.max(...items.map(item => item.value), 0);
  durationStat.value = {
    maxValue: maxValue || 1,
    items,
  };
}

function buildFrequencyOption() {
  const countLegend = t('statAnalysis.alarmStatCountLegend');
  const percentLegend = t('statAnalysis.alarmStatPercentLegend');
  const series = [];

  if (!isLegendHidden('count')) {
    series.push({
      name: countLegend,
      type: 'bar',
      barWidth: 14,
      itemStyle: {
        color: '#2b7cff',
        borderRadius: [2, 2, 0, 0],
      },
      data: frequencyStat.value.counts,
    });
  }
  if (!isLegendHidden('percent')) {
    series.push({
      name: percentLegend,
      type: 'line',
      yAxisIndex: 1,
      smooth: true,
      symbol: 'circle',
      symbolSize: 5,
      lineStyle: {
        color: '#ff8a00',
        width: 2,
      },
      itemStyle: { color: '#ff8a00' },
      data: frequencyStat.value.percents,
    });
  }

  return {
    animation: false,
    grid: {
      left: 8,
      right: 8,
      top: 16,
      bottom: 8,
      containLabel: true,
    },
    tooltip: {
      show: true,
      trigger: 'axis',
      confine: true,
      axisPointer: { type: 'shadow' },
      formatter(params) {
        if (!params?.length) return '';
        const lines = [params[0].name];
        params.forEach(item => {
          if (!item.seriesName) return;
          const suffix = item.seriesName === percentLegend ? '%' : '';
          lines.push(`${item.marker}${item.seriesName}: ${item.value}${suffix}`);
        });
        return lines.join('\n');
      },
    },
    xAxis: {
      type: 'category',
      data: frequencyStat.value.categories,
      axisTick: { show: false },
      axisLine: { lineStyle: { color: '#e8edf3' } },
      axisLabel: {
        color: '#999999',
        fontSize: 10,
        lineHeight: 14,
        interval: 0,
        rotate: 40,
        margin: 10,
      },
    },
    yAxis: [
      {
        type: 'value',
        axisLabel: { show: false },
        splitLine: {
          lineStyle: {
            type: 'dashed',
            color: '#e6ebf1',
          },
        },
      },
      {
        type: 'value',
        min: 0,
        max: 100,
        axisLabel: { show: false },
        splitLine: { show: false },
      },
    ],
    series,
  };
}

function refreshFrequencyChart() {
  frequencyChartOption.value = JSON.parse(
    JSON.stringify(buildFrequencyOption())
  );
}

async function loadData() {
  if (!statQuery) return;
  loading.value = true;
  resetLegendToggle();
  try {
    const params = statQuery.buildAlarmParams({
      hasChild: includeChildren.value,
    });
    const [frequencyRes, durationRes] = await Promise.all([
      API.statAnalysis.getAlarmEventNumStatisTopN(params),
      API.statAnalysis.getAlarmEventDurationStatisTopN(params),
    ]);
    mapFrequencyStat(frequencyRes?.data);
    mapDurationStat(durationRes?.data);
    refreshFrequencyChart();
  } catch (error) {
    console.error('[报警统计] 加载失败:', error);
    frequencyStat.value = {
      categories: [],
      counts: [],
      percents: [],
      rows: [],
    };
    durationStat.value = { maxValue: 1, items: [] };
    frequencyChartOption.value = {};
    showNoticeModal({
      title: t('statAnalysis.taskStatLoadFailed'),
      icon: 'none',
    });
  } finally {
    loading.value = false;
  }
}

/**
 * 对齐归档 eqtAlarmList：带入点击对象、统计时间范围、是否包含下级
 */
function navigateToAlarmList(search) {
  if (!statQuery || !search?.objId) return;

  uni.setStorageSync(STAT_ALARM_LIST_CONTEXT_KEY, {
    selectedObject: statQuery.selectedObject.value,
    curSpan: statQuery.curSpan.value,
    currentDate: statQuery.currentDate.value,
    hasChild: includeChildren.value,
    drillSource: 'alarmAnalysis',
    type: 'stats',
    search,
    time: Date.now(),
  });

  uni.navigateTo({
    url: '/pages/device-alarm/device-alarm',
  });
}

function onFrequencyChartClick(params = {}) {
  const index = Number(params.dataIndex);
  if (!Number.isInteger(index) || index < 0) return;
  const target = frequencyStat.value.rows[index];
  if (!target) return;
  navigateToAlarmList(target);
}

function onDurationItemClick(item) {
  if (!item?.objId) return;
  navigateToAlarmList({
    objId: item.objId,
    objType: item.objType,
    objCode: item.objCode,
    objName: item.objName,
  });
}

watch(
  () => statQuery?.refreshToken.value,
  () => {
    loadData();
  },
  { immediate: true }
);

watch(hiddenKeys, () => {
  refreshFrequencyChart();
});
</script>

<style lang="scss" scoped>
.empty-text {
  display: flex;
  justify-content: center;
  padding: 80rpx 0;
  font-size: 26rpx;
  color: $textLighterColor;
}

.card {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  margin-bottom: 24rpx;
  padding: 28rpx 24rpx 32rpx;
  border-radius: 16rpx;
  background: $appLightBgColor;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.05);
}

.card--last {
  margin-bottom: 0;
}

.card-title {
  font-size: 30rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 42rpx;
}

.card-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin-top: 24rpx;
}

.include-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
  flex-shrink: 0;
}

.include-row__text {
  font-size: 24rpx;
  color: $selectColor;
  line-height: 34rpx;
  white-space: nowrap;
}

.chart-legend {
  display: flex;
  align-items: center;
  gap: 20rpx;
  flex-shrink: 0;
}

.chart-legend__item {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.chart-legend__item--hover {
  opacity: 0.88;
}

.chart-legend__item--inactive {
  opacity: 0.45;

  .chart-legend__rect,
  .chart-legend__line {
    background: $disabledColor !important;
  }

  .chart-legend__text {
    color: $disabledColor;
  }
}

.chart-legend__rect {
  width: 16rpx;
  height: 16rpx;
  border-radius: 4rpx;
}

.chart-legend__rect--count {
  background: #2b7cff;
}

.chart-legend__line {
  width: 24rpx;
  height: 4rpx;
  border-radius: 999rpx;
  background: #ff8a00;
}

.chart-legend__text {
  font-size: 22rpx;
  color: $textLighterColor;
  line-height: 30rpx;
  white-space: nowrap;
}

.combo-chart {
  width: 100%;
  height: 400rpx;
  margin-top: 16rpx;
}

.rank-list {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 32rpx;
  margin-top: 28rpx;
}

.rank-item {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.rank-item--hover {
  opacity: 0.88;
}

.rank-item__rank {
  flex-shrink: 0;
  width: 48rpx;
  height: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.rank-item__rank-medal {
  width: 48rpx;
  height: 48rpx;
}

.rank-item__rank-num {
  font-size: 28rpx;
  font-weight: 500;
  color: $textLighterColor;
  line-height: 40rpx;
}

.rank-item__body {
  flex: 1;
  min-width: 0;
}

.rank-item__name {
  display: block;
  font-size: 26rpx;
  color: $textColor;
  line-height: 36rpx;
  margin-bottom: 12rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.rank-item__row {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.rank-bar-track {
  flex: 1;
  min-width: 0;
  height: 16rpx;
  border-radius: 999rpx;
  background: #eef2ff;
  overflow: hidden;
}

.rank-bar {
  height: 100%;
  border-radius: 999rpx;
  min-width: 16rpx;
  background: #2b7cff;
  transition: width 0.3s ease;
}

.rank-item__value {
  flex-shrink: 0;
  min-width: 48rpx;
  font-size: 26rpx;
  color: $textLighterColor;
  line-height: 36rpx;
  text-align: right;
}
</style>
