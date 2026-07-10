<template>
  <view class="ec-card ec-card--last safe-alarm-trend-card">
    <text class="safe-alarm-trend-card__title">{{
      $t('ehs.cockpit.alarmTrendTitle')
    }}</text>
    <view class="safe-alarm-trend-card__chart">
      <app-echart v-if="hasChartData" :option="chartOption" />
    </view>
  </view>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import AppEchart from '@/components/app-echart/app-echart.vue';
import { buildSafeAlarmTrendOption } from '../utils/safe-cockpit-chart.js';

const props = defineProps({
  data: {
    type: Object,
    default: () => ({}),
  },
});

const chartOption = ref({});

const hasChartData = computed(() => (props.data?.series || []).length > 0);

watch(
  () => props.data,
  data => {
    chartOption.value = JSON.parse(JSON.stringify(buildSafeAlarmTrendOption(data)));
  },
  { immediate: true, deep: true }
);
</script>

<style lang="scss" scoped>
.safe-alarm-trend-card__title {
  display: block;
  font-size: 30rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 42rpx;
}

.safe-alarm-trend-card__chart {
  height: 400rpx;
  margin-top: 8rpx;
}
</style>
