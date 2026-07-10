<template>
  <view class="ck-energy-panel">
    <cockpit-perf-metric-section
      title-key="cockpit.energyProductionPerf"
      :metrics="productionMetrics"
      show-deco
    />
    <cockpit-perf-metric-section
      title-key="cockpit.energyEnergyPerf"
      :metrics="energyMetrics"
    />
    <cockpit-perf-metric-section
      title-key="cockpit.energySalesPerf"
      :metrics="salesMetrics"
    />
  </view>
</template>

<script setup>
import CockpitPerfMetricSection from './cockpit-perf-metric-section.vue';
import {
  ENERGY_ENERGY_PERF,
  ENERGY_PRODUCTION_PERF,
  ENERGY_SALES_PERF,
} from '../utils/cockpit-energy-mock.js';

const productionMetrics = ENERGY_PRODUCTION_PERF;
const energyMetrics = ENERGY_ENERGY_PERF;
const salesMetrics = ENERGY_SALES_PERF;
</script>

<style lang="scss" scoped>
@import '../utils/cockpit-energy-shared.scss';
</style>
