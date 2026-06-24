<template>
  <StatContentScroll>
    <view v-if="loading" class="loading-wrap">
      <u-loading-icon mode="circle" size="42" />
    </view>

    <template v-else>
      <view class="card">
        <text class="card-title">
          {{ $t('statAnalysis.materialStatLubricantTitle') }}
          {{ $t('statAnalysis.materialStatTopN') }}
        </text>
        <view v-if="!lubricantStat.items.length" class="empty-text">{{
          $t('statAnalysis.taskStatNoData')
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
                  class="rank-bar rank-bar--lubricant"
                  :style="buildBarStyle(item.count, lubricantStat.maxValue)"
                />
              </view>
              <text class="rank-item__value">{{ item.count }}</text>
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
          $t('statAnalysis.taskStatNoData')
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
                  class="rank-bar rank-bar--spare"
                  :style="buildBarStyle(item.count, spareStat.maxValue)"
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
import {
  STAT_QUERY_KEY,
  STAT_WORK_ORDER_LIST_CONTEXT_KEY,
} from '../composables/use-stat-query.js';
import StatContentScroll from './stat-content-scroll.vue';
import { buildBarStyle } from '../utils/chart.js';

const RANK_MEDALS = [
  '/static/image/stat-analysis/sort1.png',
  '/static/image/stat-analysis/sort2.png',
  '/static/image/stat-analysis/sort3.png',
];

const { t } = useI18n();
const statQuery = inject(STAT_QUERY_KEY);

const loading = ref(false);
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

async function loadData() {
  if (!statQuery) return;
  loading.value = true;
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
    lubricantStat.value = { items: [], maxValue: 1 };
    spareStat.value = { items: [], maxValue: 1 };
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
  padding: 80rpx 0;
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
  transition: width 0.3s ease;
}

.rank-bar--lubricant {
  background: linear-gradient(90deg, #4d9bff 0%, #1677ff 100%);
}

.rank-bar--spare {
  background: linear-gradient(90deg, #5ed9d5 0%, #14c9c9 100%);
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
