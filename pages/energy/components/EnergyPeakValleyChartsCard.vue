<template>
  <energy-card card-class="charts-card">
    <view class="card-title">
      <text>{{ $t('energy.peakValleyAvgPriceTrend') }}</text>
      <view
        class="price-comparison"
        :class="`price-comparison--${priceTrendDirection}`"
      >
        <u-icon
          v-if="priceTrendIconName"
          class="price-comparison__icon"
          :name="priceTrendIconName"
          :color="priceTrendIconColor"
          size="22rpx"
        />
        <text class="price-comparison__actual">{{ actualPriceText }}</text>
        <text class="price-comparison__separator">/</text>
        <text class="price-comparison__target">{{ targetPriceText }}</text>
      </view>
    </view>
    <view class="chart-container trend-chart-container">
      <app-echart :option="priceTrendChartOption"></app-echart>
    </view>
  </energy-card>

  <energy-card card-class="charts-card">
    <view class="card-title card-title--spaced">{{
      $t('energy.peakValleyRegionAnalysis')
    }}</view>
    <view class="chart-container bar-chart-container">
      <app-echart :option="areaBarChartOption"></app-echart>
    </view>
  </energy-card>
</template>

<script setup>
import { computed, ref } from 'vue';

import AppEchart from '@/components/app-echart/app-echart.vue';
import EnergyCard from './EnergyCard.vue';

const props = defineProps({
  electricDetail: {
    type: Object,
    default: () => ({ price: 0, targetPrice: 0 }),
  },
  formatNumber: {
    type: Function,
    default: value => {
      const number = Number(value);
      return Number.isFinite(number) ? number.toFixed(2) : '0.00';
    },
  },
});

const priceTrendChartOption = ref({});
const areaBarChartOption = ref({});

const actualPrice = computed(() => Number(props.electricDetail?.price));
const targetPrice = computed(() => Number(props.electricDetail?.targetPrice));

// 实际价低于目标价代表成本节约，按需求显示绿色下降箭头；超出目标则显示红色上升箭头。
const priceTrendDirection = computed(() => {
  if (
    !Number.isFinite(actualPrice.value) ||
    !Number.isFinite(targetPrice.value)
  ) {
    return 'flat';
  }
  if (actualPrice.value > targetPrice.value) return 'up';
  if (actualPrice.value < targetPrice.value) return 'down';
  return 'flat';
});

const priceTrendIconName = computed(() => {
  if (priceTrendDirection.value === 'up') {
    return 'arrow-up-fill';
  }
  if (priceTrendDirection.value === 'down') {
    return 'arrow-down-fill';
  }
  return '';
});

const priceTrendIconColor = computed(() =>
  priceTrendDirection.value === 'down' ? '#0ABF73' : '#EB5344'
);

const actualPriceText = computed(() => props.formatNumber(actualPrice.value));
const targetPriceText = computed(() => props.formatNumber(targetPrice.value));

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

.price-comparison {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  color: $textColor;
  font-size: 28rpx;
  font-weight: 600;
  line-height: 40rpx;
}

.price-comparison__icon {
  flex-shrink: 0;
  margin-right: 6rpx;
}

.price-comparison--down .price-comparison__actual {
  color: #0ABF73;
}

.price-comparison--up .price-comparison__actual {
  color: $trendNegativeColor;
}

.price-comparison__separator {
  margin: 0 8rpx;
}

.price-comparison__separator,
.price-comparison__target {
  color: $textColor;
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
