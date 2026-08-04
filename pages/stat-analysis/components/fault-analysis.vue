<template>
  <StatContentScroll @refresh="onPullRefresh">
    <view v-if="loading" class="loading-wrap">
      <u-loading-icon mode="circle" size="42" />
    </view>

    <stat-load-error v-else-if="loadError" @retry="loadData" />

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
              <text class="rank-item__name">{{ item.name }}</text>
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
import StatLoadError from './stat-load-error.vue';
import { STAT_FAULT_DIST_COLORS, buildBarStyle } from '../utils/chart.js';
import { parseHazardEquipmentCode } from '../utils/hazard-search.js';

const RANK_MEDALS = [
  '/static/image/stat-analysis/sort1.png',
  '/static/image/stat-analysis/sort2.png',
  '/static/image/stat-analysis/sort3.png',
];

const { t } = useI18n();
const statQuery = inject(STAT_QUERY_KEY);

const loading = ref(false);
const loadError = ref(false);
const distributionStat = ref(createEmptyDistributionStat());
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

function createEmptyDistributionStat() {
  return {
    items: [
      {
        key: '0',
        label: t('statAnalysis.hazardStatMechanical'),
        count: 0,
        percent: 0,
        value: 0,
        color: STAT_FAULT_DIST_COLORS[0],
      },
      {
        key: '1',
        label: t('statAnalysis.hazardStatProcess'),
        count: 0,
        percent: 0,
        value: 0,
        color: STAT_FAULT_DIST_COLORS[1],
      },
      {
        key: '2',
        label: t('statAnalysis.hazardStatElectrical'),
        count: 0,
        percent: 0,
        value: 0,
        color: STAT_FAULT_DIST_COLORS[2],
      },
      {
        key: '3',
        label: t('statAnalysis.hazardStatOther'),
        count: 0,
        percent: 0,
        value: 0,
        color: STAT_FAULT_DIST_COLORS[3],
      },
    ],
  };
}

function mapDistributionItems(typeData) {
  const items = typeData.dimensions.map((label, index) => {
    const count = Number(typeData.source?.[index] || 0);
    return {
      key: `${index}`,
      label,
      count,
      percent: 0,
      value: count,
      color: STAT_FAULT_DIST_COLORS[index % STAT_FAULT_DIST_COLORS.length],
      faultName: label,
    };
  });
  const total = items.reduce((sum, item) => sum + item.count, 0);
  items.forEach(item => {
    item.percent = calcPercent(item.count, total);
    item.value = item.count;
  });
  return items;
}

function mapDistributionStat(data) {
  // 对齐 Imom faultanalysis：饼图数据源为 faultNums（故障类型 top5）
  const faultNums = data?.faultNums;
  if (faultNums?.dimensions?.length) {
    const items = faultNums.dimensions.slice(0, 5).map((label, index) => {
      const count = Number(faultNums.source?.[index] || 0);
      return {
        key: `${index}`,
        label,
        count,
        percent: 0,
        value: count,
        color: STAT_FAULT_DIST_COLORS[index % STAT_FAULT_DIST_COLORS.length],
        faultName: label,
      };
    });
    const total = items.reduce((sum, item) => sum + item.count, 0);
    items.forEach(item => {
      item.percent = calcPercent(item.count, total);
      item.value = item.count;
    });
    distributionStat.value = { items };
    return;
  }

  const typeData = data?.bugType || data?.faultType;
  if (typeData?.dimensions?.length) {
    distributionStat.value = { items: mapDistributionItems(typeData) };
    return;
  }

  distributionStat.value = createEmptyDistributionStat();
}

function mapRankStat(data) {
  // 对齐 Imom：排名与饼图同源 faultNums top5（故障类型），非设备 TOP
  const faultNums = data?.faultNums;
  if (faultNums?.dimensions?.length) {
    const items = faultNums.dimensions.slice(0, 5).map((label, index) => ({
      name: label,
      count: Number(faultNums.source?.[index] || 0),
      faultName: label,
    }));
    rankStat.value = {
      items,
      maxValue: Math.max(...items.map(item => item.count), 1),
    };
    return;
  }

  const top = data?.bugCountTop5 || data?.faultCountTop5;
  if (top?.dimensions?.length) {
    const items = top.dimensions.map((name, index) => ({
      name,
      count: Number(top.source?.[index] || 0),
      equipmentCode: parseHazardEquipmentCode(name),
    }));
    rankStat.value = {
      items,
      maxValue: Math.max(...items.map(item => item.count), 1),
    };
    return;
  }

  rankStat.value = { items: [], maxValue: 1 };
}

function mapFaultStat(data) {
  mapDistributionStat(data);
  mapRankStat(data);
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
  // 用例 / 故障类型下钻：对象 + 发现时间 + faultName（勿用专业 major）
  const faultName = item?.faultName || item?.label;
  if (!faultName) return;
  navigateToHazardList({ faultName });
}

function onRankItemClick(item) {
  if (item?.faultName) {
    navigateToHazardList({ faultName: item.faultName });
    return;
  }
  // 兼容仅返回设备 TOP 的兜底数据
  if (item?.equipmentCode) {
    navigateToHazardList({ equipmentCode: item.equipmentCode });
  }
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
    const res = await API.statAnalysis.getBugFaultAnalysis(
      statQuery.buildTypeLevelParams()
    );
    mapFaultStat(res?.data);
  } catch (error) {
    console.error('[故障分析] 加载失败:', error);
    loadError.value = true;
    distributionStat.value = createEmptyDistributionStat();
    rankStat.value = { items: [], maxValue: 1 };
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
  flex: 1;
  min-width: 0;
  font-size: 24rpx;
  color: $selectColor;
  line-height: 34rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.distribution-legend__value {
  flex-shrink: 0;
  font-size: 24rpx;
  color: $selectColor;
  line-height: 34rpx;
  text-align: right;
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
  opacity: 0.92;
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
