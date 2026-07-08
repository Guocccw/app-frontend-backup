<template>
  <cockpit-panel-card
    :title="title"
    :title-key="titleKey"
    variant="gradient"
    :deco="showDeco ? 'chart' : 'none'"
  >
    <cockpit-perf-metric-grid :metrics="metrics" :columns="2" />
  </cockpit-panel-card>
</template>

<script setup>
import CockpitPanelCard from './cockpit-panel-card.vue';
import CockpitPerfMetricGrid from './cockpit-perf-metric-grid.vue';

defineProps({
  title: {
    type: String,
    default: '',
  },
  titleKey: {
    type: String,
    default: '',
  },
  metrics: {
    type: Array,
    default: () => [],
  },
  showDeco: {
    type: Boolean,
    default: false,
  },
});
</script>

<style lang="scss" scoped>
@import '../utils/cockpit-perf-metric-card-shared.scss';
</style>
