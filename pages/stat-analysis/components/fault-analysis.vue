<template>
  <StatContentScroll>
    <view v-if="loading" class="loading-wrap">
      <u-loading-icon mode="circle" size="42" />
    </view>

    <template v-else>
      <view class="card">
        <text class="card-title">
          {{ $t('statAnalysis.faultStatDistributionTitle') }}
          {{ $t('statAnalysis.faultStatTopN') }}
        </text>
        <view class="distribution-panel">
          <view class="distribution-panel__chart">
            <StatDonutChart
              variant="fault-distribution"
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
          {{ $t('statAnalysis.faultStatRankTitle') }}
          {{ $t('statAnalysis.faultStatTopN') }}
        </text>
        <view v-if="!rankStat.items.length" class="empty-text">{{
          $t('statAnalysis.faultStatRankEmpty')
        }}</view>
        <view v-else class="rank-list">
          <view
            v-for="(item, index) in rankStat.items"
            :key="index"
            class="rank-item"
            hover-class="rank-item--hover"
            :hover-stay-time="100"
            @click="onRankItemClick(item)"
          >
            <view class="rank-item__head">
              <view class="rank-item__rank">
                <image
                  v-if="getRankMedal(index)"
                  class="rank-item__rank-medal"
                  :src="getRankMedal(index)"
                  mode="aspectFit"
                />
                <text v-else class="rank-item__rank-num">{{ index + 1 }}</text>
              </view>
              <text class="rank-item__name">{{ item.name }}</text>
            </view>
            <view class="rank-item__row">
              <view class="rank-bar-track">
                <view
                  class="rank-bar"
                  :style="buildBarStyle(item.count, rankStat.maxValue)"
                />
              </view>
              <text class="rank-item__value">{{ item.count }}</text>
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
import { STAT_FAULT_DIST_COLORS, buildBarStyle } from '../utils/chart.js';

const RANK_MEDALS = [
  '/static/image/stat-analysis/sort1.png',
  '/static/image/stat-analysis/sort2.png',
  '/static/image/stat-analysis/sort3.png',
];

const { t } = useI18n();
const statQuery = inject(STAT_QUERY_KEY);

const loading = ref(false);
const distributionStat = ref({ items: [] });
const rankStat = ref({ items: [], maxValue: 1 });
const {
  isLegendHidden,
  toggleLegend,
  filterVisibleSegments,
  resetLegendToggle,
} = useStatLegendToggle();

function getRankMedal(index) {
  return RANK_MEDALS[index] || '';
}

function mapFaultStat(data) {
  const faultNums = data?.faultNums;
  if (!faultNums?.dimensions?.length) {
    distributionStat.value = { items: [] };
    rankStat.value = { items: [], maxValue: 1 };
    return;
  }

  const allItems = faultNums.dimensions.map((label, index) => {
    const count = Number(faultNums.source?.[index] || 0);
    return {
      key: `${index}`,
      label,
      count,
      percent: 0,
      value: count,
      color: STAT_FAULT_DIST_COLORS[index % STAT_FAULT_DIST_COLORS.length],
    };
  });

  const topItems = allItems.slice(0, 5);
  const total = topItems.reduce((sum, item) => sum + item.count, 0);
  topItems.forEach(item => {
    item.percent = calcPercent(item.count, total);
    item.value = item.count;
  });

  distributionStat.value = { items: topItems };
  rankStat.value = {
    items: topItems.map(item => ({
      name: item.label,
      count: item.count,
      faultName: item.label,
    })),
    maxValue: Math.max(...topItems.map(item => item.count), 1),
  };
}

function navigateToHazardList(drillContext) {
  if (!statQuery) return;

  uni.setStorageSync(STAT_HAZARD_LIST_CONTEXT_KEY, {
    selectedObject: statQuery.selectedObject.value,
    curSpan: statQuery.curSpan.value,
    currentDate: statQuery.currentDate.value,
    drillSource: 'faultAnalysis',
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
  if (!item?.label) return;
  navigateToHazardList({ faultName: item.label });
}

function onRankItemClick(item) {
  if (!item?.faultName) return;
  navigateToHazardList({ faultName: item.faultName });
}

async function loadData() {
  if (!statQuery) return;
  loading.value = true;
  resetLegendToggle();
  try {
    const res = await API.statAnalysis.getBugFaultAnalysis(
      statQuery.buildTypeLevelParams()
    );
    mapFaultStat(res?.data);
  } catch (error) {
    console.error('[故障分析] 加载失败:', error);
    distributionStat.value = { items: [] };
    rankStat.value = { items: [], maxValue: 1 };
    uni.showToast({ title: t('statAnalysis.taskStatLoadFailed'), icon: 'none' });
  } finally {
    loading.value = false;
  }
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
  color: #999999;
}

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

.card-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #333333;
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
    background-color: #cccccc !important;
  }

  .distribution-legend__label,
  .distribution-legend__value {
    color: #cccccc;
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
  flex: 1;
  min-width: 0;
  font-size: 24rpx;
  color: #666666;
  line-height: 34rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.distribution-legend__value {
  flex-shrink: 0;
  font-size: 24rpx;
  color: #666666;
  line-height: 34rpx;
  text-align: right;
}

.rank-list {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 28rpx;
  margin-top: 28rpx;
}

.rank-item--hover {
  opacity: 0.92;
}

.rank-item__head {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 16rpx;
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
  color: #999999;
  line-height: 40rpx;
}

.rank-item__name {
  flex: 1;
  min-width: 0;
  font-size: 28rpx;
  font-weight: 500;
  color: #333333;
  line-height: 40rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.rank-item__row {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding-left: 60rpx;
}

.rank-bar-track {
  flex: 1;
  min-width: 0;
  height: 20rpx;
  border-radius: 999rpx;
  background: #eef1f6;
  overflow: hidden;
}

.rank-bar {
  height: 100%;
  border-radius: 999rpx;
  min-width: 16rpx;
  background: linear-gradient(90deg, #4d9bff 0%, #2b7cff 100%);
  transition: width 0.3s ease;
}

.rank-item__value {
  flex-shrink: 0;
  min-width: 56rpx;
  font-size: 26rpx;
  color: #999999;
  line-height: 36rpx;
  text-align: right;
}
</style>
