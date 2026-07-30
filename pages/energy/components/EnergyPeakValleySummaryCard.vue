<template>
  <energy-card card-class="trend-card">
    <view class="pie-row">
      <view class="pie-wrapper">
        <view class="chart-container pie-container">
          <app-echart :option="kwhChartOption"></app-echart>
        </view>
        <view class="pie-center-text">
          <text class="pie-label">{{
            $t('energy.peakValleyTotalPower')
          }}</text>
          <text class="pie-value">{{
            formatNumber(electCostData.totalKwh)
          }}</text>
          <text class="pie-unit">kWh</text>
        </view>
      </view>
      <view class="pie-wrapper">
        <view class="chart-container pie-container">
          <app-echart :option="costChartOption"></app-echart>
        </view>
        <view class="pie-center-text">
          <text class="pie-label">{{
            $t('energy.peakValleyTotalCost')
          }}</text>
          <text class="pie-value">{{
            formatNumber(electCostData.totalExpense)
          }}</text>
          <text class="pie-unit">{{ $t('energy.unitYuan') }}</text>
        </view>
      </view>
    </view>

    <energy-stat-grid :items="statsCards" root-class="stats-grid" />
  </energy-card>
</template>

<script setup>
import { ref } from 'vue';

import AppEchart from '@/components/app-echart/app-echart.vue';
import EnergyCard from './EnergyCard.vue';
import EnergyStatGrid from './EnergyStatGrid.vue';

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

const kwhChartOption = ref({});
const costChartOption = ref({});

const initCharts = (_unused, kwhPieOption, costPieOption) => {
  kwhChartOption.value = JSON.parse(JSON.stringify(kwhPieOption));
  costChartOption.value = JSON.parse(JSON.stringify(costPieOption));
};

defineExpose({
  initCharts,
});
</script>

<style scoped lang="scss">
.trend-card {
  margin-top: -40rpx;
  position: relative;
  z-index: 10;
  padding: 32rpx 28rpx 28rpx;
}

.pie-row {
  display: flex;
  gap: 44rpx;
  margin-bottom: 28rpx;
}

.pie-wrapper {
  flex: 1;
  position: relative;
}

.pie-container {
  height: 240rpx;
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
  font-size: 20rpx;
  color: #8A8F99;
  line-height: 28rpx;
  margin-bottom: 4rpx;
}

.pie-value {
  /* 环形图圆心内宽度有限，数值控制在 26rpx，避免长数字溢出圆环 */
  font-size: 26rpx;
  font-weight: 700;
  line-height: 34rpx;
  color: #2F2F2F;
}

.pie-unit {
  font-size: 18rpx;
  color: #B0B5BF;
  line-height: 24rpx;
  margin-top: 2rpx;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20rpx 24rpx;
}

:deep(.stats-grid .energy-stat-grid__item) {
  min-height: 112rpx;
  border: 0;
  box-shadow: none;
  background: #F6F8FC;
  border-radius: 12rpx;
  padding: 18rpx;
}

:deep(.stats-grid .energy-stat-grid__label) {
  color: #8A8F99;
  font-family: "PingFang SC";
  font-size: 26rpx;
  font-weight: 400;
  line-height: 36rpx;
  margin-bottom: 12rpx;
}

:deep(.stats-grid .energy-stat-grid__value) {
  font-size: 30rpx;
  font-weight: 600;
  line-height: 38rpx;
}

:deep(.stats-grid .energy-stat-grid__unit) {
  color: #8A8F99;
  font-size: 24rpx;
}

.chart-container {
  width: 100%;
}
</style>
