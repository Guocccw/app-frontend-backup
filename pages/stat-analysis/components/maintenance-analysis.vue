<template>
  <StatContentScroll @refresh="onPullRefresh">
    <view v-if="loading" class="loading-wrap">
      <u-loading-icon mode="circle" size="42" />
    </view>

    <stat-load-error v-else-if="loadError" @retry="loadData" />

    <template v-else>
      <view class="card">
        <text class="card-title">{{
          $t('statAnalysis.maintStatReminderTitle')
        }}</text>
        <view class="reminder-panel">
          <view class="reminder-panel__chart">
            <StatDonutChart
              variant="maint-reminder"
              :segments="filterVisibleSegments(reminderStat.items)"
              height="360rpx"
              @segment-click="onReminderSegmentClick"
            />
          </view>
          <view class="reminder-legend">
            <view
              v-for="item in reminderStat.items"
              :key="item.key"
              class="reminder-legend__item"
              :class="{
                'reminder-legend__item--inactive': isLegendHidden(item.key),
              }"
              hover-class="reminder-legend__item--hover"
              :hover-stay-time="100"
              @click="toggleLegend(item.key)"
            >
              <view
                class="reminder-legend__dot"
                :style="{ backgroundColor: item.color }"
              />
              <text class="reminder-legend__text"
                >{{ item.label }} {{ item.count }}</text
              >
            </view>
          </view>
        </view>
      </view>

      <view class="card card--last">
        <view class="card-head">
          <text class="card-title"
            >{{ $t('statAnalysis.maintStatOilTitle') }}
            {{ $t('statAnalysis.maintStatOilTopN') }}</text
          >
          <view class="oil-legend">
            <view
              v-for="item in oilStat.legend"
              :key="item.key"
              class="oil-legend__item"
              :class="{
                'oil-legend__item--inactive': isLegendHidden(item.key),
              }"
              hover-class="oil-legend__item--hover"
              :hover-stay-time="100"
              @click="toggleLegend(item.key)"
            >
              <view
                class="oil-legend__rect"
                :style="{ backgroundColor: item.color }"
              />
              <text class="oil-legend__text">{{ item.label }}</text>
            </view>
          </view>
        </view>

        <view v-if="!oilStat.items.length" class="empty-text">
          <image
            style="width: 100%"
            src="/static/image/stat-analysis/no-oil-consumption-moment.png"
            mode="aspectFit"
          />
        </view>
        <view v-else class="oil-list">
          <view
            v-for="(item, index) in oilStat.items"
            :key="index"
            class="oil-item"
            hover-class="oil-item--hover"
            :hover-stay-time="100"
            @click="onOilItemClick(item)"
          >
            <view class="oil-item__head">
              <view class="oil-item__rank">
                <image
                  v-if="getOilRankMedal(index)"
                  class="oil-item__rank-medal"
                  :src="getOilRankMedal(index)"
                  mode="aspectFit"
                />
                <text v-else class="oil-item__rank-num">{{ index + 1 }}</text>
              </view>
              <text class="oil-item__name">{{ item.name }}</text>
            </view>
            <view class="oil-bars">
              <view v-if="!isLegendHidden('actual')" class="oil-bar-row">
                <view class="oil-bar-track">
                  <view
                    class="oil-bar-fill oil-bar-fill--actual"
                    :style="buildBarStyle(item.actual, visibleOilMaxValue)"
                  />
                </view>
                <text class="oil-bar-value">{{
                  formatOilValue(item.actual)
                }}</text>
              </view>
              <view v-if="!isLegendHidden('standard')" class="oil-bar-row">
                <view class="oil-bar-track">
                  <view
                    class="oil-bar-fill oil-bar-fill--standard"
                    :style="buildBarStyle(item.standard, visibleOilMaxValue)"
                  />
                </view>
                <text class="oil-bar-value">{{
                  formatOilValue(item.standard)
                }}</text>
              </view>
            </view>
          </view>
        </view>
      </view>
    </template>
  </StatContentScroll>
</template>

<script setup>

import { computed, inject, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { calcPercent } from '@/utils/stat-date.js';
import {
  STAT_QUERY_KEY,
  STAT_WORK_ORDER_LIST_CONTEXT_KEY,
} from '../composables/use-stat-query.js';
import { useStatLegendToggle } from '../composables/use-stat-legend-toggle.js';
import StatContentScroll from './stat-content-scroll.vue';
import StatDonutChart from './stat-donut-chart.vue';
import StatLoadError from './stat-load-error.vue';
import { buildBarStyle, STAT_MAINT_REMINDER_COLORS } from '../utils/chart.js';

const OIL_RANK_MEDALS = [
  '/static/image/stat-analysis/sort1.png',
  '/static/image/stat-analysis/sort2.png',
  '/static/image/stat-analysis/sort3.png',
];

const { t } = useI18n();
const statQuery = inject(STAT_QUERY_KEY);
const {
  isLegendHidden,
  toggleLegend,
  filterVisibleSegments,
  resetLegendToggle,
} = useStatLegendToggle();

const loading = ref(false);
const loadError = ref(false);
const reminderStat = ref(createEmptyReminderStat());
const oilStat = ref(createEmptyOilStat());

const visibleOilMaxValue = computed(() => {
  const showStandard = !isLegendHidden('standard');
  const showActual = !isLegendHidden('actual');
  const values = oilStat.value.items.flatMap(item => {
    const list = [];
    if (showStandard) list.push(item.standard);
    if (showActual) list.push(item.actual);
    return list;
  });
  return Math.max(...values, 1);
});

function getOilRankMedal(index) {
  return OIL_RANK_MEDALS[index] || '';
}

function formatOilValue(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return '0';
  return Number.isInteger(num) ? String(num) : num.toFixed(1);
}

function createEmptyReminderStat() {
  return {
    items: [
      {
        key: 'soon',
        label: t('statAnalysis.maintStatSoonExpired'),
        count: 0,
        percent: 0,
        value: 0,
        color: STAT_MAINT_REMINDER_COLORS.soon,
      },
      {
        key: 'expired',
        label: t('statAnalysis.maintStatExpired'),
        count: 0,
        percent: 0,
        value: 0,
        color: STAT_MAINT_REMINDER_COLORS.expired,
      },
      {
        key: 'finished',
        label: t('common.completed'),
        count: 0,
        percent: 0,
        value: 0,
        color: STAT_MAINT_REMINDER_COLORS.finished,
      },
    ],
  };
}

function createEmptyOilStat() {
  return {
    maxValue: 1,
    legend: [
      {
        key: 'standard',
        label: t('statAnalysis.maintStatStandardUsage'),
        color: '#14c9c9',
      },
      {
        key: 'actual',
        label: t('statAnalysis.maintStatActualUsage'),
        color: '#1677ff',
      },
    ],
    items: [],
  };
}

function mapReminderStat(data) {
  const remind = data?.remind || {};
  const soon = Number(remind.soonExpiredNum || 0);
  const expired = Number(remind.expiredNum || 0);
  const finished = Number(remind.finishedNum || 0);
  const total = soon + expired + finished;
  reminderStat.value = {
    items: [
      {
        key: 'soon',
        label: t('statAnalysis.maintStatSoonExpired'),
        count: soon,
        percent: calcPercent(soon, total),
        value: soon,
        color: STAT_MAINT_REMINDER_COLORS.soon,
      },
      {
        key: 'expired',
        label: t('statAnalysis.maintStatExpired'),
        count: expired,
        percent: calcPercent(expired, total),
        value: expired,
        color: STAT_MAINT_REMINDER_COLORS.expired,
      },
      {
        key: 'finished',
        label: t('common.completed'),
        count: finished,
        percent: calcPercent(finished, total),
        value: finished,
        color: STAT_MAINT_REMINDER_COLORS.finished,
      },
    ],
  };
}

function mapOilStat(data) {
  const consume = data?.consume;
  if (!consume?.source?.length || !consume?.dimensions?.length) {
    oilStat.value = createEmptyOilStat();
    return;
  }
  const nameKey = consume.dimensions[0];
  const standardKey = consume.dimensions[1];
  const actualKey = consume.dimensions[2];
  const items = consume.source.map(row => ({
    name: row[nameKey] || '',
    code: row.code || '',
    standard: Number(row[standardKey] || 0),
    actual: Number(row[actualKey] || 0),
  }));
  const maxValue = Math.max(
    ...items.flatMap(item => [item.standard, item.actual]),
    1
  );
  oilStat.value = {
    maxValue,
    legend: [
      {
        key: 'standard',
        label: standardKey || t('statAnalysis.maintStatStandardUsage'),
        color: '#14c9c9',
      },
      {
        key: 'actual',
        label: actualKey || t('statAnalysis.maintStatActualUsage'),
        color: '#1677ff',
      },
    ],
    items,
  };
}

async function loadData(options = {}) {
  if (!statQuery) return;
  const silent = Boolean(options.silent);
  if (!silent) {
    loading.value = true;
  }
  loadError.value = false;
  resetLegendToggle();
  try {
    const params = statQuery.buildTypeLevelParams({ hasChild: true });
    const [reminderRes, oilRes] = await Promise.all([
      API.statAnalysis.getMaintReminderAndHistory(params),
      API.statAnalysis.getMaintMaterialConsume(params),
    ]);
    mapReminderStat(reminderRes?.data);
    mapOilStat(oilRes?.data);
  } catch (error) {
    console.error('[保养分析] 加载失败:', error);
    loadError.value = true;
    reminderStat.value = createEmptyReminderStat();
    oilStat.value = createEmptyOilStat();
  } finally {
    if (!silent) {
      loading.value = false;
    }
  }
}

async function onPullRefresh(done) {
  try {
    await loadData({ silent: true });
  } finally {
    done?.();
  }
}

const MAINT_REMINDER_DRILL_MAP = {
  soon: { maintReminderKey: 'soon', statusFilter: 'pending' },
  expired: { maintReminderKey: 'expired', statusFilter: 'pending' },
  finished: { maintReminderKey: 'finished', statusFilter: 'done' },
};

function navigateToMaintWorkOrderList(drillContext) {
  if (!statQuery) return;

  uni.setStorageSync(STAT_WORK_ORDER_LIST_CONTEXT_KEY, {
    selectedObject: statQuery.selectedObject.value,
    curSpan: statQuery.curSpan.value,
    currentDate: statQuery.currentDate.value,
    typeTab: 'maintenance',
    drillSource: 'maintAnalysis',
    ...drillContext,
    time: Date.now(),
  });

  const statusQuery = drillContext.statusFilter
    ? `&status=${drillContext.statusFilter}`
    : '';
  uni.navigateTo({
    url: `/pages/stat-analysis/work-order-list/work-order-list?tab=maintenance${statusQuery}`,
  });
}

function onReminderSegmentClick({ key }) {
  const drillContext = MAINT_REMINDER_DRILL_MAP[key];
  if (!drillContext) return;
  navigateToMaintWorkOrderList(drillContext);
}

function onOilItemClick(item) {
  if (!item?.code) return;
  navigateToMaintWorkOrderList({
    materialCode: item.code,
    statusFilter: 'done',
  });
}

watch(
  () => statQuery?.refreshToken.value,
  () => {
    loadData();
  },
  { immediate: true }
);
</script>

<style lang="scss" scoped>
.card {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  margin-bottom: 20rpx;
  padding: 28rpx 24rpx 32rpx;
  border-radius: 24rpx;
  background: $appLightBgColor;
  box-shadow: 0 4rpx 24rpx rgba(0, 0, 0, 0.06);
  box-sizing: border-box;
}

.card--last {
  margin-bottom: 0;
}

.card-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16rpx;
}

.card-title {
  flex: 1;
  min-width: 0;
  font-size: 30rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 42rpx;
}

.empty-text {
  padding: 40rpx 0;
  text-align: center;
  font-size: 26rpx;
  color: $textLighterColor;
}

.reminder-panel {
  display: flex;
  align-items: center;
  gap: 4rpx;
  // margin-top: 24rpx;
  min-height: 360rpx;
}

.reminder-panel__chart {
  flex: 1;
  min-width: 0;
  /* 真机 renderjs 需明确高度，避免 app-echart 量到 0 高导致饼图空白 */
  height: 360rpx;
}

.reminder-legend {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 32rpx;
  flex-shrink: 0;
  width: 196rpx;
  padding: 8rpx 0;
}

.reminder-legend__item {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.reminder-legend__item--hover {
  opacity: 0.88;
}

.reminder-legend__item--inactive {
  opacity: 0.45;

  .reminder-legend__dot {
    background-color: $disabledColor !important;
  }

  .reminder-legend__text {
    color: $disabledColor;
  }
}

.reminder-legend__dot {
  width: 12rpx;
  height: 12rpx;
  border-radius: 50%;
  flex-shrink: 0;
}

.reminder-legend__text {
  font-size: 24rpx;
  color: $selectColor;
  line-height: 34rpx;
  white-space: nowrap;
}

.oil-legend {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 16rpx;
  flex-shrink: 0;
  max-width: 320rpx;
}

.oil-legend__item {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.oil-legend__item--hover {
  opacity: 0.88;
}

.oil-legend__item--inactive {
  opacity: 0.45;

  .oil-legend__rect {
    background-color: $disabledColor !important;
  }

  .oil-legend__text {
    color: $disabledColor;
  }
}

.oil-legend__rect {
  width: 16rpx;
  height: 16rpx;
  border-radius: 4rpx;
}

.oil-legend__text {
  font-size: 22rpx;
  color: $textLighterColor;
  line-height: 30rpx;
  white-space: nowrap;
}

.oil-list {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 20rpx;
  margin-top: 28rpx;
}

.oil-item {
  padding: 24rpx 20rpx;
  border-radius: 16rpx;
  background-color: $appLightBgColor;
  background-image: url(/static/image/todo/item_bg.png);
  background-repeat: no-repeat;
  background-size: 100% 100%;
  background-position: center;
  box-sizing: border-box;
}

.oil-item--hover {
  opacity: 0.92;
}

.oil-item__head {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 16rpx;
}

.oil-item__rank {
  flex-shrink: 0;
  width: 48rpx;
  height: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.oil-item__rank-medal {
  width: 48rpx;
  height: 48rpx;
}

.oil-item__rank-num {
  font-size: 28rpx;
  font-weight: 500;
  color: $textLighterColor;
  line-height: 40rpx;
}

.oil-item__name {
  flex: 1;
  min-width: 0;
  font-size: 28rpx;
  font-weight: 500;
  color: $textColor;
  line-height: 40rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.oil-bars {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.oil-bar-row {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.oil-bar-track {
  flex: 1;
  min-width: 0;
  height: 20rpx;
  border-radius: 999rpx;
  background: $uni-bg-color-grey;
  overflow: hidden;
}

.oil-bar-fill {
  height: 100%;
  border-radius: 999rpx;
  min-width: 16rpx;
  transition: width 0.3s ease;
}

.oil-bar-fill--actual {
  background: linear-gradient(90deg, #4d9bff 0%, $mainColor 100%);
}

.oil-bar-fill--standard {
  background: linear-gradient(90deg, #5ed9d5 0%, #14c9c9 100%);
}

.oil-bar-value {
  flex-shrink: 0;
  min-width: 56rpx;
  font-size: 26rpx;
  color: $textLighterColor;
  line-height: 36rpx;
  text-align: right;
}
</style>
