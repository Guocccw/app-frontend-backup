<template>
  <view class="ck-composite-view">
    <view class="ck-composite-view__hero">
      <cockpit-metric-panel
        title-key="cockpit.productionDataTitle"
        :metrics="productionMetrics"
      />
    </view>
    <cockpit-dashboard-panel @section-anchor="emit('section-anchor', $event)" />
  </view>
</template>

<script setup>
import CockpitMetricPanel from './cockpit-metric-panel.vue';
import CockpitDashboardPanel from './cockpit-dashboard-panel.vue';
import { PRODUCTION_METRICS } from '../utils/cockpit-dashboard-mock.js';

const emit = defineEmits(['section-anchor']);

const productionMetrics = PRODUCTION_METRICS;
</script>

<style lang="scss" scoped>
.ck-composite-view {
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.ck-composite-view__hero {
  padding: 0 24rpx 8rpx;
  box-sizing: border-box;
}
</style>
