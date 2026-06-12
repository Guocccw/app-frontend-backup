<template>
  <energy-card card-class="charts-card">
    <view class="card-title">{{
      $t('energy.energyEnergyPeakValley.20658a')
    }}</view>
    <view class="chart-container trend-chart-container">
      <app-echart :option="priceTrendChartOption"></app-echart>
    </view>
  </energy-card>

  <energy-card card-class="charts-card">
    <view class="card-title card-title--spaced">{{
      $t('energy.energyEnergyPeakValley.11a85d')
    }}</view>
    <view class="chart-container bar-chart-container">
      <app-echart :option="areaBarChartOption"></app-echart>
    </view>
  </energy-card>
</template>

<script setup>
import { ref } from 'vue';

import AppEchart from '@/components/app-echart/app-echart.vue';
import EnergyCard from './EnergyCard.vue';

const priceTrendChartOption = ref({});
const areaBarChartOption = ref({});

const initPriceTrendChart = (_unused, priceTrendOption) => {
  priceTrendChartOption.value = JSON.parse(JSON.stringify(priceTrendOption));
};

const initAreaBarChart = (_unused, areaBarOption) => {
  areaBarChartOption.value = JSON.parse(JSON.stringify(areaBarOption));
};

const initCharts = (_unused, priceTrendOption, areaBarOption) => {
  initPriceTrendChart(null, priceTrendOption);
  initAreaBarChart(null, areaBarOption);
};

defineExpose({
  initPriceTrendChart,
  initAreaBarChart,
  initCharts,
});
</script>

<style scoped lang="scss">
.card-title {
  font-size: 28rpx;
  font-weight: 600;
  color: #2F2F2F;
  line-height: 40rpx;
  margin-bottom: 24rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title--spaced {
  margin-top: 0;
}

.trend-chart-container {
  height: 270rpx;
}

.bar-chart-container {
  height: 330rpx;
}

.chart-container {
  width: 100%;
}
</style>
