<template>
  <energy-card :title="$t('energy.enterpriseEnergyStructure')" class="energy-struct-card">
    <view class="structure-chart">
      <view class="pie-container">
        <app-echart :option="chartOption"></app-echart>
      </view>

      <view v-if="legendItems.length" class="structure-legend">
        <view v-for="item in legendItems" :key="item.key" class="structure-legend__item">
          <view class="structure-legend__dot" :style="{ backgroundColor: item.color }"></view>
          <text class="structure-legend__name">{{ item.name }}</text>
          <text class="structure-legend__percent">{{ item.percent }}%</text>
        </view>
      </view>
    </view>

    <view class="list-card app-energy-list-item" v-for="(item, index) in listData" :key="index">
      <view class="list-header">
        <text class="list-title">{{ item.name }}</text>
        <text class="list-unit">{{ item.unit || $t('energy.unit') }}</text>
      </view>

      <view class="list-rate-row">
        <image class="rate-icon"
          :src="item.isUp ? '/static/image/home-energy/energy-trend-up.svg' : '/static/image/home-energy/energy-trend-down.svg'"
          mode="aspectFit" />
        <text :class="['rate-val', item.isUp ? 'up' : 'down']">
          {{ item.rate }}%
        </text>
        <text class="rate-label">{{ $t('energy.ringGrowth') }}</text>
      </view>

      <view class="progress-row">
        <text class="progress-label">{{ $t('energy.currentPeriod') }}</text>
        <view class="progress-bg">
          <view class="progress-bar current" :style="{ width: item.currentPercent + '%' }"></view>
        </view>
        <text class="progress-value">{{ item.current }}</text>
      </view>

      <view class="progress-row">
        <text class="progress-label">{{ $t('energy.previousPeriod') }}</text>
        <view class="progress-bg">
          <view class="progress-bar prev" :style="{ width: item.prevPercent + '%' }"></view>
        </view>
        <text class="progress-value">{{ item.prev }}</text>
      </view>
    </view>
  </energy-card>
</template>

<script setup>
import { computed, ref } from 'vue';
import AppEchart from '@/components/app-echart/app-echart.vue';
import EnergyCard from './EnergyCard.vue';
import { ENERGY_STRUCTURE_COLORS } from '../composables/useEnergyOverviewCharts.js';

const props = defineProps({
  listData: { type: Array, default: () => [] }
});

const chartOption = ref({});
const legendItems = computed(() => {
  const total = props.listData.reduce((sum, item) => sum + (Number(item.current) || 0), 0);

  return props.listData.map((item, index) => ({
    key: `${item.name}-${index}`,
    name: item.name,
    color: ENERGY_STRUCTURE_COLORS[index % ENERGY_STRUCTURE_COLORS.length],
    percent: total > 0 ? Math.round((Number(item.current) || 0) / total * 100) : 0
  }));
});

const refreshPie = (pieOption) => {
  chartOption.value = JSON.parse(JSON.stringify(pieOption));
};

defineExpose({ refreshPie });
</script>

<style scoped lang="scss">
.structure-chart {
  display: flex;
  align-items: center;
  margin-bottom: 24rpx;
  padding: 0 8rpx;
}

.pie-container {
  flex: 1;
  min-width: 0;
  height: 300rpx;
}

.structure-legend {
  flex: 0 0 200rpx;
  width: 200rpx;
  margin-left: 12rpx;
}

.structure-legend__item {
  display: flex;
  align-items: center;
  gap: 10rpx;
  min-width: 0;
  margin-bottom: 14rpx;
  font-size: 22rpx;
  line-height: 30rpx;
  color: #666;

  &:last-child {
    margin-bottom: 0;
  }
}

.structure-legend__dot {
  flex: 0 0 10rpx;
  width: 10rpx;
  height: 10rpx;
  border-radius: 50%;
}

.structure-legend__name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.structure-legend__percent {
  flex: 0 0 52rpx;
  color: #2F2F2F;
  text-align: right;
}

.list-card {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
  padding: 24rpx;
  border-radius: 16rpx;
  margin-bottom: 24rpx;

  &:last-child {
    margin-bottom: 0;
  }
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;

  .list-title {
    font-size: 28rpx;
    font-weight: 500;
    color: #2F2F2F;
  }

  .list-unit {
    font-size: 24rpx;
    color: #666;
  }
}

.list-rate-row {
  display: flex;
  align-items: center;
  gap: 12rpx;

  .rate-icon {
    width: 32rpx;
    height: 32rpx;
    flex: 0 0 32rpx;
  }

  .rate-val {
    font-size: 36rpx;
    font-weight: 500;
  }

  .rate-label {
    font-size: 24rpx;
    color: #666;
  }

  .up {
    color: #EB5344;
  }

  .down {
    color: #10B981;
  }
}

.progress-row {
  display: flex;
  align-items: center;
}

.progress-label {
  width: 60rpx;
  font-size: 24rpx;
  color: #2F2F2F;
}

.progress-bg {
  flex: 1;
  height: 16rpx;
  background: rgba(0, 0, 0, 0.05);
  border-radius: 8rpx;
  margin: 0 24rpx;
  overflow: hidden;
}

.progress-bar {
  height: 100%;
  border-radius: 8rpx;

  &.current {
    background: #255CF4;
  }

  &.prev {
    background: #38D0D0;
  }
}

.progress-value {
  width: 95rpx;
  font-size: 22rpx;
  color: #666;
  text-align: right;
}
</style>
