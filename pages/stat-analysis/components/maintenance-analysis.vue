<template>
  <StatContentScroll>
    <view v-if="loading" class="loading-wrap">
      <u-loading-icon mode="circle" size="42" />
    </view>

    <template v-else>
      <view class="card">
        <text class="card-title">{{
          $t('device.maintStatReminderTitle')
        }}</text>
        <view class="reminder-panel">
          <StatDonutChart
            variant="maint-reminder"
            :segments="filterVisibleSegments(reminderStat.items)"
            height="360rpx"
            @segment-click="onReminderSegmentClick"
          />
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
              <view class="reminder-legend__content">
                <text class="reminder-legend__label">{{ item.label }}</text>
                <text class="reminder-legend__value">{{ item.count }}</text>
              </view>
            </view>
          </view>
        </view>
      </view>

      <view class="card card--last">
        <view class="card-head">
          <text class="card-title"
            >{{ $t('device.maintStatOilTitle') }}
            {{ $t('device.maintStatOilTopN') }}</text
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

        <view v-if="!oilStat.items.length" class="empty-text">{{
          $t('device.taskStatNoData')
        }}</view>
        <view v-else class="oil-list">
          <view
            v-for="(item, index) in oilStat.items"
            :key="index"
            class="oil-item"
            hover-class="oil-item--hover"
            :hover-stay-time="100"
            @click="onOilItemClick(item)"
          >
            <text class="oil-item__name">{{ item.name }}</text>
            <view class="oil-bars">
              <view v-if="!isLegendHidden('standard')" class="oil-bar-row">
                <view
                  class="oil-bar oil-bar--standard"
                  :style="buildBarStyle(item.standard, visibleOilMaxValue)"
                />
              </view>
              <view v-if="!isLegendHidden('actual')" class="oil-bar-row">
                <view
                  class="oil-bar oil-bar--actual"
                  :style="buildBarStyle(item.actual, visibleOilMaxValue)"
                />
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
import { buildBarStyle, STAT_MAINT_REMINDER_COLORS } from '../utils/chart.js';

const { t } = useI18n();
const statQuery = inject(STAT_QUERY_KEY);
const {
  isLegendHidden,
  toggleLegend,
  filterVisibleSegments,
  resetLegendToggle,
} = useStatLegendToggle();

const loading = ref(false);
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

function createEmptyReminderStat() {
  return {
    items: [
      {
        key: 'soon',
        label: t('device.maintStatSoonExpired'),
        count: 0,
        percent: 0,
        value: 0,
        color: STAT_MAINT_REMINDER_COLORS.soon,
      },
      {
        key: 'expired',
        label: t('device.maintStatExpired'),
        count: 0,
        percent: 0,
        value: 0,
        color: STAT_MAINT_REMINDER_COLORS.expired,
      },
      {
        key: 'finished',
        label: t('device.maintStatFinished'),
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
        label: t('device.maintStatStandardUsage'),
        color: '#1ec7c3',
      },
      {
        key: 'actual',
        label: t('device.maintStatActualUsage'),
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
        label: t('device.maintStatSoonExpired'),
        count: soon,
        percent: calcPercent(soon, total),
        value: soon,
        color: STAT_MAINT_REMINDER_COLORS.soon,
      },
      {
        key: 'expired',
        label: t('device.maintStatExpired'),
        count: expired,
        percent: calcPercent(expired, total),
        value: expired,
        color: STAT_MAINT_REMINDER_COLORS.expired,
      },
      {
        key: 'finished',
        label: t('device.maintStatFinished'),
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
        label: standardKey || t('device.maintStatStandardUsage'),
        color: '#1ec7c3',
      },
      {
        key: 'actual',
        label: actualKey || t('device.maintStatActualUsage'),
        color: '#1677ff',
      },
    ],
    items,
  };
}

async function loadData() {
  if (!statQuery) return;
  loading.value = true;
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
    reminderStat.value = createEmptyReminderStat();
    oilStat.value = createEmptyOilStat();
    uni.showToast({ title: t('device.taskStatLoadFailed'), icon: 'none' });
  } finally {
    loading.value = false;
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
  margin-bottom: 24rpx;
  padding: 28rpx 24rpx 32rpx;
  border-radius: 16rpx;
  background: #ffffff;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.05);
}

.card--last {
  margin-bottom: 0;
}

.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin-bottom: 28rpx;
}

.card-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #333333;
  line-height: 42rpx;
}

.empty-text {
  padding: 40rpx 0;
  text-align: center;
  font-size: 26rpx;
  color: #999999;
}

.reminder-panel {
  display: flex;
  align-items: center;
  gap: 8rpx;
  margin-top: 28rpx;
  min-height: 360rpx;
}

.reminder-legend {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 36rpx;
  flex-shrink: 0;
  width: 216rpx;
  padding: 8rpx 0 8rpx 4rpx;
}

.reminder-legend__item {
  display: flex;
  align-items: center;
  gap: 14rpx;
}

.reminder-legend__item--hover {
  opacity: 0.88;
}

.reminder-legend__item--inactive {
  opacity: 0.45;

  .reminder-legend__dot {
    background-color: #cccccc !important;
  }

  .reminder-legend__label,
  .reminder-legend__value {
    color: #cccccc;
  }
}

.reminder-legend__dot {
  width: 12rpx;
  height: 12rpx;
  border-radius: 50%;
  flex-shrink: 0;
}

.reminder-legend__content {
  // flex: 1;
  width: 140rpx;
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
}

.reminder-legend__label {
  font-size: 24rpx;
  color: #999999;
  line-height: 34rpx;
  white-space: nowrap;
}

.reminder-legend__value {
  flex-shrink: 0;
  font-size: 26rpx;
  font-weight: 500;
  color: #333333;
  line-height: 36rpx;
  text-align: right;
}

.oil-legend {
  display: flex;
  align-items: center;
  gap: 20rpx;
  flex-shrink: 0;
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
    background-color: #cccccc !important;
  }

  .oil-legend__text {
    color: #cccccc;
  }
}

.oil-legend__rect {
  width: 16rpx;
  height: 16rpx;
  border-radius: 4rpx;
}

.oil-legend__text {
  font-size: 22rpx;
  color: #999999;
  line-height: 30rpx;
  white-space: nowrap;
}

.oil-list {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 32rpx;
}

.oil-item {
  cursor: pointer;
}

.oil-item--hover {
  opacity: 0.92;
}

.oil-item__name {
  display: block;
  margin-bottom: 12rpx;
  font-size: 26rpx;
  color: #333333;
  line-height: 36rpx;
}

.oil-bars {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}

.oil-bar-row {
  width: 100%;
}

.oil-bar {
  height: 20rpx;
  border-radius: 999rpx;
  min-width: 16rpx;
  transition: width 0.3s ease;
}

.oil-bar--standard {
  background: linear-gradient(90deg, #5ed9d5 0%, #1ec7c3 100%);
}

.oil-bar--actual {
  background: linear-gradient(90deg, #4d9bff 0%, #1677ff 100%);
}
</style>
