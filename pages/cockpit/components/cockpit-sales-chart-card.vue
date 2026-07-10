<template>
  <cockpit-panel-card :title-key="titleKey">
    <view class="rck-sales-summary">
      <view class="rck-sales-summary-item">
        <text class="rck-sales-summary-label">{{
          $t('cockpit.monthlyProduction')
        }}</text>
        <text class="rck-sales-summary-value">{{
          summary.monthlyProduction
        }}</text>
      </view>
      <view class="rck-sales-summary-item">
        <text class="rck-sales-summary-label">{{
          $t('cockpit.monthlySales')
        }}</text>
        <text class="rck-sales-summary-value">{{ summary.monthlySales }}</text>
      </view>
    </view>
    <view class="rck-chart-wrap">
      <app-echart :option="chartOption" />
    </view>
  </cockpit-panel-card>
</template>

<script setup>
import AppEchart from '@/components/app-echart/app-echart.vue';
import CockpitPanelCard from './cockpit-panel-card.vue';

defineProps({
  titleKey: {
    type: String,
    required: true,
  },
  summary: {
    type: Object,
    default: () => ({}),
  },
  chartOption: {
    type: Object,
    default: () => ({}),
  },
});
</script>

<style lang="scss" scoped>
@import '../utils/cockpit-dashboard-shared.scss';
</style>
