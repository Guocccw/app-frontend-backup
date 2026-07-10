<template>
  <view class="ec-card safe-monthly-work-bar-card">
    <text class="safe-monthly-work-bar-card__title">{{
      $t('ehs.cockpit.monthlyWorkTitle')
    }}</text>
    <view class="safe-monthly-work-bar-card__chart">
      <app-echart :option="chartOption" />
    </view>
  </view>
</template>

<script setup>
import { ref, watch } from 'vue';
import AppEchart from '@/components/app-echart/app-echart.vue';
import { buildSafeMonthlyBarOption } from '../utils/safe-cockpit-chart.js';

const props = defineProps({
  items: {
    type: Array,
    default: () => [],
  },
});

const chartOption = ref({});

watch(
  () => props.items,
  items => {
    chartOption.value = buildSafeMonthlyBarOption(items);
  },
  { immediate: true, deep: true }
);
</script>

<style lang="scss" scoped>
.safe-monthly-work-bar-card__title {
  display: block;
  margin-bottom: 8rpx;
  font-size: 30rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 42rpx;
}

.safe-monthly-work-bar-card__chart {
  height: 360rpx;
}
</style>
