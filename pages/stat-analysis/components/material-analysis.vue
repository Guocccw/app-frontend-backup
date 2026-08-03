<template>
  <StatContentScroll @refresh="onPullRefresh">
    <view v-if="loading" class="loading-wrap">
      <u-loading-icon mode="circle" size="42" />
    </view>

    <stat-load-error v-else-if="loadError" @retry="loadData" />

    <template v-else>
      <view class="card">
        <text class="card-title">
          {{ $t('statAnalysis.materialStatLubricantTitle') }}
          {{ $t('statAnalysis.materialStatTopN') }}
        </text>
        <view v-if="!lubricantStat.items.length" class="empty-text">{{
          $t('common.noData')
        }}</view>
        <view v-else class="rank-list">
          <view
            v-for="(item, index) in lubricantStat.items"
            :key="index"
            class="rank-item"
            hover-class="rank-item--hover"
            :hover-stay-time="100"
            @click="onLubricantItemClick(item)"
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
                    class="rank-bar rank-bar--lubricant"
                    :style="buildBarStyle(item.count, lubricantStat.maxValue)"
                  />
                </view>
                <text class="rank-item__value">{{ item.count }}</text>
              </view>
            </view>
          </view>
        </view>
      </view>

      <view class="card card--last">
        <text class="card-title">
          {{ $t('statAnalysis.materialStatSpareTitle') }}
          {{ $t('statAnalysis.materialStatTopN') }}
        </text>
        <view v-if="!spareStat.items.length" class="empty-text">{{
          $t('common.noData')
        }}</view>
        <view v-else class="rank-list">
          <view
            v-for="(item, index) in spareStat.items"
            :key="index"
            class="rank-item"
            hover-class="rank-item--hover"
            :hover-stay-time="100"
            @click="onSpareItemClick(item)"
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
                    class="rank-bar rank-bar--spare"
                    :style="buildBarStyle(item.count, spareStat.maxValue)"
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
import { API } from '@/api/index.js';
import {
  STAT_QUERY_KEY,
  STAT_WORK_ORDER_LIST_CONTEXT_KEY,
} from '../composables/use-stat-query.js';
import StatContentScroll from './stat-content-scroll.vue';
import StatLoadError from './stat-load-error.vue';
import { buildBarStyle } from '../utils/chart.js';

const RANK_MEDALS = [
  '/static/image/stat-analysis/sort1.png',
  '/static/image/stat-analysis/sort2.png',
  '/static/image/stat-analysis/sort3.png',
];

const statQuery = inject(STAT_QUERY_KEY);

const loading = ref(false);
const loadError = ref(false);
const lubricantStat = ref({ items: [], maxValue: 1 });
const spareStat = ref({ items: [], maxValue: 1 });

function getRankMedal(index) {
  return RANK_MEDALS[index] || '';
}

function mapMaterialList(rows) {
  const items = (Array.isArray(rows) ? rows : []).map(item => ({
    name: item.materialName || '',
    code: item.materialCode || '',
    count: Number(item.sumRealUsage || 0),
  }));
  return {
    items,
    maxValue: Math.max(...items.map(item => item.count), 1),
  };
}

function navigateToMaterialWorkOrderList(drillContext) {
  if (!statQuery) return;

  uni.setStorageSync(STAT_WORK_ORDER_LIST_CONTEXT_KEY, {
    selectedObject: statQuery.selectedObject.value,
    curSpan: statQuery.curSpan.value,
    currentDate: statQuery.currentDate.value,
    drillSource: 'materialAnalysis',
    statusFilter: 'done',
    ...drillContext,
    time: Date.now(),
  });

  const statusQuery = drillContext.statusFilter
    ? `&status=${drillContext.statusFilter}`
    : '&status=done';
  uni.navigateTo({
    url: `/pages/stat-analysis/work-order-list/work-order-list?tab=${drillContext.typeTab}${statusQuery}`,
  });
}

function onLubricantItemClick(item) {
  if (!item?.code) return;
  navigateToMaterialWorkOrderList({
    typeTab: 'maintenance',
    materialTaskType: 'BAOYANG',
    materialCode: item.code,
  });
}

function onSpareItemClick(item) {
  if (!item?.code) return;
  navigateToMaterialWorkOrderList({
    typeTab: 'repair',
    materialTaskType: 'WEIXIU',
    materialCode: item.code,
  });
}

async function loadData(options = {}) {
  if (!statQuery) return;
  const silent = Boolean(options.silent);
  if (!silent) {
    loading.value = true;
  }
  loadError.value = false;
  try {
    const [maintRes, spareRes] = await Promise.all([
      API.statAnalysis.getTaskMaterialForStatisTopN(
        statQuery.buildMaterialParams('MAINT')
      ),
      API.statAnalysis.getTaskMaterialForStatisTopN(
        statQuery.buildMaterialParams('EQUIPMENT')
      ),
    ]);
    lubricantStat.value = mapMaterialList(maintRes?.data);
    spareStat.value = mapMaterialList(spareRes?.data);
  } catch (error) {
    console.error('[用料统计] 加载失败:', error);
    loadError.value = true;
    lubricantStat.value = { items: [], maxValue: 1 };
    spareStat.value = { items: [], maxValue: 1 };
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
  transition: width 0.3s ease;
}

.rank-bar--lubricant {
  background: #2b7cff;
}

.rank-bar--spare {
  background: #14c9c9;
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

