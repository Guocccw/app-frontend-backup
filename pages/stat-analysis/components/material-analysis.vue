<template>
  <StatContentScroll>
    <view v-if="loading" class="loading-wrap">
      <u-loading-icon mode="circle" size="42" />
    </view>

    <template v-else>
      <view class="card">
        <text class="card-title">
          {{ $t('device.materialStatLubricantTitle') }}
          {{ $t('device.materialStatTopN') }}
        </text>
        <view v-if="!lubricantStat.items.length" class="empty-text">{{
          $t('device.taskStatNoData')
        }}</view>
        <view v-else class="bar-list">
          <view
            v-for="(item, index) in lubricantStat.items"
            :key="index"
            class="bar-item"
            hover-class="bar-item--hover"
            :hover-stay-time="100"
            @click="onLubricantItemClick(item)"
          >
            <text class="bar-item__name">{{ item.name }}</text>
            <view class="bar-item__row">
              <view class="bar-track">
                <view
                  class="bar-fill"
                  :style="buildBarStyle(item.count, lubricantStat.maxValue)"
                />
              </view>
              <text class="bar-item__value">{{ item.count }}</text>
            </view>
          </view>
        </view>
      </view>

      <view class="card card--last">
        <text class="card-title">
          {{ $t('device.materialStatSpareTitle') }}
          {{ $t('device.materialStatTopN') }}
        </text>
        <view v-if="!spareStat.items.length" class="empty-text">{{
          $t('device.taskStatNoData')
        }}</view>
        <view v-else class="bar-list">
          <view
            v-for="(item, index) in spareStat.items"
            :key="index"
            class="bar-item"
            hover-class="bar-item--hover"
            :hover-stay-time="100"
            @click="onSpareItemClick(item)"
          >
            <text class="bar-item__name">{{ item.name }}</text>
            <view class="bar-item__row">
              <view class="bar-track">
                <view
                  class="bar-fill"
                  :style="buildBarStyle(item.count, spareStat.maxValue)"
                />
              </view>
              <text class="bar-item__value">{{ item.count }}</text>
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

const { t } = useI18n();
const statQuery = inject(STAT_QUERY_KEY);

const loading = ref(false);
const lubricantStat = ref({ items: [], maxValue: 1 });
const spareStat = ref({ items: [], maxValue: 1 });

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
    uni.showToast({ title: t('device.taskStatLoadFailed'), icon: 'none' });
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

.bar-list {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 32rpx;
  margin-top: 28rpx;
}

.bar-item--hover {
  opacity: 0.92;
}

.bar-item__name {
  display: block;
  margin-bottom: 12rpx;
  font-size: 26rpx;
  color: #333333;
  line-height: 36rpx;
}

.bar-item__row {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.bar-track {
  flex: 1;
  min-width: 0;
}

.bar-fill {
  height: 20rpx;
  border-radius: 999rpx;
  min-width: 16rpx;
  background: linear-gradient(90deg, #6db8ff 0%, #1677ff 100%);
  transition: width 0.3s ease;
}

.bar-item__value {
  flex-shrink: 0;
  min-width: 40rpx;
  font-size: 26rpx;
  color: #999999;
  line-height: 36rpx;
  text-align: right;
}
</style>
