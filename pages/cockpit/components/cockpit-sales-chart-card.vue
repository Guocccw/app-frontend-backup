<template>
  <cockpit-panel-card :title-key="titleKey">
    <view class="rck-sales-summary">
      <text class="rck-sales-summary-txt">
        {{ $t('cockpit.monthlyProduction') }}
        <text class="rck-sales-summary-val">{{ summary.monthlyProduction }}</text>
      </text>
      <text class="rck-sales-summary-txt">
        {{ $t('cockpit.monthlySales') }}
        <text class="rck-sales-summary-val">{{ summary.monthlySales }}</text>
      </text>
    </view>
    <view class="rck-chart-legend">
      <view class="rck-legend-item">
        <view class="rck-legend-dot rck-legend-dot--blue" />
        <text class="rck-legend-txt">{{ $t('cockpit.legendProduction') }}</text>
      </view>
      <view class="rck-legend-item">
        <view class="rck-legend-dot rck-legend-dot--cyan" />
        <text class="rck-legend-txt">{{
          $t('cockpit.legendSalesVolume')
        }}</text>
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
