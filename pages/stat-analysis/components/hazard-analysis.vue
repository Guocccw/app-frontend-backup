<template>
  <StatContentScroll>
    <view v-if="loading" class="loading-wrap">
      <u-loading-icon mode="circle" size="42" />
    </view>

    <template v-else>
      <view class="card">
        <text class="card-title">{{
          $t('statAnalysis.hazardStatDistributionTitle')
        }}</text>
        <view class="distribution-panel">
          <view class="distribution-panel__chart">
            <StatDonutChart
              variant="hazard-distribution"
              :segments="filterVisibleSegments(distributionStat.items)"
              height="360rpx"
              @segment-click="onDistributionSegmentClick"
            />
          </view>
          <view class="distribution-legend">
            <view
              v-for="item in distributionStat.items"
              :key="item.key"
              class="distribution-legend__item"
              :class="{
                'distribution-legend__item--inactive': isLegendHidden(item.key),
              }"
              hover-class="distribution-legend__item--hover"
              :hover-stay-time="100"
              @click="toggleLegend(item.key)"
            >
              <view
                class="distribution-legend__dot"
                :style="{ backgroundColor: item.color }"
              />
              <view class="distribution-legend__content">
                <text class="distribution-legend__label">{{ item.label }}</text>
                <text class="distribution-legend__value">{{ item.count }}</text>
              </view>
            </view>
          </view>
        </view>
      </view>

      <view class="card card--last">
        <text class="card-title">
          {{ $t('statAnalysis.hazardStatDeviceTitle') }}
          {{ $t('statAnalysis.hazardStatDeviceTopN') }}
        </text>
        <view v-if="!deviceStat.items.length" class="empty-text">{{
          $t('statAnalysis.hazardStatDeviceEmpty')
        }}</view>
        <view v-else class="device-list">
          <view
            v-for="(item, index) in deviceStat.items"
            :key="index"
            class="device-item"
            hover-class="device-item--hover"
            :hover-stay-time="100"
            @click="onDeviceItemClick(item)"
          >
            <view class="device-item__rank">
              <image
                v-if="getDeviceRankMedal(index)"
                class="device-item__rank-medal"
                :src="getDeviceRankMedal(index)"
                mode="aspectFit"
              />
              <text v-else class="device-item__rank-num">{{ index + 1 }}</text>
            </view>
            <view class="device-item__body">
              <text class="device-item__name">{{ item.name }}</text>
              <view class="device-item__row">
                <view class="device-bar-track">
                  <view
                    class="device-bar"
                    :style="buildBarStyle(item.count, deviceStat.maxValue)"
                  />
                </view>
                <text class="device-item__value">{{ item.count }}</text>
              </view>
            </view>
          </view>
        </view>
      </view>
    </template>
  </StatContentScroll>
</template>

<script setup>

import { inject, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { calcPercent } from '@/utils/stat-date.js';
import {
  STAT_QUERY_KEY,
  STAT_HAZARD_LIST_CONTEXT_KEY,
} from '../composables/use-stat-query.js';
import { useStatLegendToggle } from '../composables/use-stat-legend-toggle.js';
import StatContentScroll from './stat-content-scroll.vue';
import StatDonutChart from './stat-donut-chart.vue';
import { STAT_HAZARD_DIST_COLORS, buildBarStyle } from '../utils/chart.js';
import {
  parseHazardEquipmentCode,
  resolveHazardMajorFilter,
} from '../utils/hazard-search.js';

const DEVICE_RANK_MEDALS = [
  '/static/image/stat-analysis/sort1.png',
  '/static/image/stat-analysis/sort2.png',
  '/static/image/stat-analysis/sort3.png',
];

const { t } = useI18n();
const statQuery = inject(STAT_QUERY_KEY);

const loading = ref(false);
const distributionStat = ref(createEmptyDistributionStat());
const deviceStat = ref({ items: [], maxValue: 1 });
const {
  isLegendHidden,
  toggleLegend,
  filterVisibleSegments,
  resetLegendToggle,
} = useStatLegendToggle();

function getDeviceRankMedal(index) {
  return DEVICE_RANK_MEDALS[index] || '';
}

function createEmptyDistributionStat() {
  return {
    items: [
      {
        key: '0',
        label: t('statAnalysis.hazardStatMechanical'),
        count: 0,
        percent: 0,
        value: 0,
        color: STAT_HAZARD_DIST_COLORS[0],
      },
      {
        key: '1',
        label: t('statAnalysis.hazardStatProcess'),
        count: 0,
        percent: 0,
        value: 0,
        color: STAT_HAZARD_DIST_COLORS[1],
      },
      {
        key: '2',
        label: t('statAnalysis.hazardStatElectrical'),
        count: 0,
        percent: 0,
        value: 0,
        color: STAT_HAZARD_DIST_COLORS[2],
      },
      {
        key: '3',
        label: t('statAnalysis.hazardStatOther'),
        count: 0,
        percent: 0,
        value: 0,
        color: STAT_HAZARD_DIST_COLORS[3],
      },
    ],
  };
}

function mapDistributionStat(data) {
  const bugType = data?.bugType;
  if (!bugType?.dimensions?.length) {
    distributionStat.value = createEmptyDistributionStat();
    return;
  }
  const items = bugType.dimensions.map((label, index) => {
    const count = Number(bugType.source?.[index] || 0);
    return {
      key: `${index}`,
      label,
      count,
      percent: 0,
      value: count,
      color: STAT_HAZARD_DIST_COLORS[index % STAT_HAZARD_DIST_COLORS.length],
      majorFilter: resolveHazardMajorFilter(label, index),
    };
  });
  const total = items.reduce((sum, item) => sum + item.count, 0);
  items.forEach(item => {
    item.percent = calcPercent(item.count, total);
    item.value = item.count;
  });
  distributionStat.value = { items };
}

function mapDeviceStat(data) {
  const top = data?.bugCountTop5;
  if (!top?.dimensions?.length) {
    deviceStat.value = { items: [], maxValue: 1 };
    return;
  }
  const items = top.dimensions.map((name, index) => ({
    name,
    count: Number(top.source?.[index] || 0),
    equipmentCode: parseHazardEquipmentCode(name),
  }));
  deviceStat.value = {
    items,
    maxValue: Math.max(...items.map(item => item.count), 1),
  };
}

async function loadData() {
  if (!statQuery) return;
  loading.value = true;
  resetLegendToggle();
  try {
    const res = await API.statAnalysis.getBugAnalysis(
      statQuery.buildTypeLevelParams()
    );
    mapDistributionStat(res?.data);
    mapDeviceStat(res?.data);
  } catch (error) {
    console.error('[隐患分析] 加载失败:', error);
    distributionStat.value = createEmptyDistributionStat();
    deviceStat.value = { items: [], maxValue: 1 };
    showNoticeModal({
      title: t('statAnalysis.taskStatLoadFailed'),
      icon: 'none',
    });
  } finally {
    loading.value = false;
  }
}

function navigateToHazardList(drillContext) {
  if (!statQuery) return;

  uni.setStorageSync(STAT_HAZARD_LIST_CONTEXT_KEY, {
    selectedObject: statQuery.selectedObject.value,
    curSpan: statQuery.curSpan.value,
    currentDate: statQuery.currentDate.value,
    drillSource: 'hazardAnalysis',
    statusTab: 'all',
    ...drillContext,
    time: Date.now(),
  });

  uni.navigateTo({
    url: '/pages/stat-analysis/hidden-danger-list?tab=all',
  });
}

function onDistributionSegmentClick({ key }) {
  const item = distributionStat.value.items.find(
    segment => segment.key === key
  );
  if (!item) return;
  navigateToHazardList({
    hazardMajor: item.majorFilter,
  });
}

function onDeviceItemClick(item) {
  if (!item?.equipmentCode) return;
  navigateToHazardList({
    equipmentCode: item.equipmentCode,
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
.empty-text {
  display: flex;
  justify-content: center;
  padding: 120rpx 0;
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

.distribution-panel {
  display: flex;
  align-items: center;
  gap: 4rpx;
  margin-top: 24rpx;
  min-height: 360rpx;
}

.distribution-panel__chart {
  flex: 1;
  min-width: 0;
  /* 真机 renderjs 需明确高度，避免 app-echart 量到 0 高导致饼图空白 */
  height: 360rpx;
}

.distribution-legend {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 32rpx;
  flex-shrink: 0;
  width: 196rpx;
  padding: 8rpx 0;
}

.distribution-legend__item {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.distribution-legend__item--hover {
  opacity: 0.88;
}

.distribution-legend__item--inactive {
  opacity: 0.45;

  .distribution-legend__dot {
    background-color: $disabledColor !important;
  }

  .distribution-legend__label,
  .distribution-legend__value {
    color: $disabledColor;
  }
}

.distribution-legend__dot {
  width: 12rpx;
  height: 12rpx;
  border-radius: 50%;
  flex-shrink: 0;
}

.distribution-legend__content {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
}

.distribution-legend__label {
  font-size: 24rpx;
  color: $selectColor;
  line-height: 34rpx;
  white-space: nowrap;
}

.distribution-legend__value {
  flex-shrink: 0;
  font-size: 24rpx;
  color: $selectColor;
  line-height: 34rpx;
  text-align: right;
}

.device-list {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 32rpx;
  margin-top: 28rpx;
}

.device-item {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.device-item--hover {
  opacity: 0.92;
}

.device-item__rank {
  flex-shrink: 0;
  width: 48rpx;
  height: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.device-item__rank-medal {
  width: 48rpx;
  height: 48rpx;
}

.device-item__rank-num {
  font-size: 28rpx;
  font-weight: 500;
  color: $textLighterColor;
  line-height: 40rpx;
}

.device-item__body {
  flex: 1;
  min-width: 0;
}

.device-item__name {
  display: block;
  font-size: 26rpx;
  color: $textColor;
  line-height: 36rpx;
  margin-bottom: 12rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.device-item__row {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.device-bar-track {
  flex: 1;
  min-width: 0;
  height: 16rpx;
  border-radius: 999rpx;
  background: #eef2ff;
  overflow: hidden;
}

.device-bar {
  height: 100%;
  border-radius: 999rpx;
  min-width: 16rpx;
  background: #2b7cff;
  transition: width 0.3s ease;
}

.device-item__value {
  flex-shrink: 0;
  min-width: 48rpx;
  font-size: 26rpx;
  color: $textLighterColor;
  line-height: 36rpx;
  text-align: right;
}
</style>

