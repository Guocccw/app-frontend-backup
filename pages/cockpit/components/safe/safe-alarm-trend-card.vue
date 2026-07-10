<template>
  <cockpit-panel-card title-key="cockpit.safetyAlarmTrendTitle" :block="false">
    <view class="safe-alarm-trend-card__chart">
      <app-echart v-if="hasChartData" :option="chartOption" />
    </view>
  </cockpit-panel-card>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import AppEchart from '@/components/app-echart/app-echart.vue';
import CockpitPanelCard from '../cockpit-panel-card.vue';
import { buildSafeAlarmTrendOption } from '../../composables/use-safe-cockpit-charts.js';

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
.safe-alarm-trend-card__chart {
  height: 400rpx;
  margin-top: 8rpx;
}
</style>
