<template>
  <cockpit-panel-card title-key="cockpit.safetyMonthlyWorkTitle">
    <view class="safe-monthly-work-bar-card__chart">
      <app-echart :option="chartOption" />
    </view>
  </cockpit-panel-card>
</template>

<script setup>
import { ref, watch } from 'vue';
import AppEchart from '@/components/app-echart/app-echart.vue';
import CockpitPanelCard from '../cockpit-panel-card.vue';
import { buildSafeMonthlyBarOption } from '../../composables/use-safe-cockpit-charts.js';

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
.safe-monthly-work-bar-card__chart {
  height: 360rpx;
}
</style>
