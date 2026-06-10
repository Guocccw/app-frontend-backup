<template>
  <energy-card card-class="trend-card">
    <view class="pie-row">
      <view class="pie-wrapper">
        <view class="chart-container pie-container">
          <l-echart ref="kwhPieChartRef"></l-echart>
        </view>
        <view class="pie-center-text">
          <text class="pie-label">{{
            $t('energy.energyEnergyPeakValley.e6f63c')
          }}</text>
          <text class="pie-value">{{
            formatNumber(electCostData.totalKwh)
          }}</text>
          <text class="pie-unit">kWh</text>
        </view>
      </view>
      <view class="pie-wrapper">
        <view class="chart-container pie-container">
          <l-echart ref="costPieChartRef"></l-echart>
        </view>
        <view class="pie-center-text">
          <text class="pie-label">{{
            $t('energy.energyEnergyPeakValley.0e0e10')
          }}</text>
          <text class="pie-value">{{
            formatNumber(electCostData.totalExpense)
          }}</text>
          <text class="pie-unit">元</text>
        </view>
      </view>
    </view>

    <energy-stat-grid :items="statsCards" root-class="stats-grid" />
  </energy-card>
</template>

<script setup>
import { nextTick, ref } from 'vue';

import EnergyCard from '@/components/energy-card/energy-card.vue';
import EnergyStatGrid from '@/components/energy-stat-grid/energy-stat-grid.vue';

defineProps({
  electCostData: {
    type: Object,
    required: true,
  },
  statsCards: {
    type: Array,
    default: () => [],
  },
  formatNumber: {
    type: Function,
    required: true,
  },
});

const kwhPieChartRef = ref(null);
const costPieChartRef = ref(null);

const initCharts = (echarts, kwhPieOption, costPieOption, delay = 100) => {
  nextTick(() => {
    setTimeout(() => {
      if (kwhPieChartRef.value) {
        kwhPieChartRef.value.init(echarts, chart => {
          chart.setOption(kwhPieOption);
        });
      }
      if (costPieChartRef.value) {
        costPieChartRef.value.init(echarts, chart => {
          chart.setOption(costPieOption);
        });
      }
    }, delay);
  });
};

defineExpose({
  initCharts,
});
</script>

<style scoped lang="scss">
.trend-card {
  margin-top: -30rpx;
  position: relative;
  z-index: 10;
}

.pie-row {
  display: flex;
  gap: 24rpx;
  margin-bottom: 32rpx;
}

.pie-wrapper {
  flex: 1;
  position: relative;
}

.pie-container {
  height: 360rpx;
}

.pie-center-text {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  pointer-events: none;
}

.pie-label {
  font-size: 22rpx;
  color: #999;
  margin-bottom: 8rpx;
}

.pie-value {
  font-size: 32rpx;
  font-weight: 600;
  color: #2f2f2f;
}

.pie-unit {
  font-size: 20rpx;
  color: #999;
  margin-top: 4rpx;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24rpx;
}

.chart-container {
  width: 100%;
}
</style>
