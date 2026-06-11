<template>
  <energy-card card-class="charts-card">
    <view class="card-title">{{
      $t('energy.energyEnergyPeakValley.20658a')
    }}</view>
    <view class="chart-container trend-chart-container">
      <l-echart ref="priceTrendChartRef"></l-echart>
    </view>
  </energy-card>

  <energy-card card-class="charts-card">
    <view class="card-title card-title--spaced">{{
      $t('energy.energyEnergyPeakValley.11a85d')
    }}</view>
    <view class="chart-container bar-chart-container">
      <l-echart ref="areaBarChartRef"></l-echart>
    </view>
  </energy-card>
</template>

<script setup>
import { nextTick, ref } from 'vue';

import EnergyCard from './EnergyCard.vue';

const priceTrendChartRef = ref(null);
const areaBarChartRef = ref(null);

const initPriceTrendChart = (echarts, priceTrendOption, delay = 100) => {
  nextTick(() => {
    setTimeout(() => {
      if (priceTrendChartRef.value) {
        priceTrendChartRef.value.init(echarts, chart => {
          chart.setOption(priceTrendOption);
        });
      }
    }, delay);
  });
};

const initAreaBarChart = (echarts, areaBarOption, delay = 100) => {
  nextTick(() => {
    setTimeout(() => {
      if (areaBarChartRef.value) {
        areaBarChartRef.value.init(echarts, chart => {
          chart.setOption(areaBarOption);
        });
      }
    }, delay);
  });
};

const initCharts = (echarts, priceTrendOption, areaBarOption, delay = 300) => {
  initPriceTrendChart(echarts, priceTrendOption, delay);
  initAreaBarChart(echarts, areaBarOption, delay);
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
