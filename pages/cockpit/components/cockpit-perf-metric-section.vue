<template>
  <cockpit-panel-card
    :title="title"
    :title-key="titleKey"
    :variant="showDeco ? 'gradient' : 'plain'"
    :deco="showDeco ? 'image' : 'none'"
    :deco-image="decoImage"
  >
    <cockpit-perf-metric-grid :metrics="metrics" :columns="2" />
  </cockpit-panel-card>
</template>

<script setup>
import CockpitPanelCard from './cockpit-panel-card.vue';
import CockpitPerfMetricGrid from './cockpit-perf-metric-grid.vue';
import { COCKPIT_ASSETS } from '../utils/cockpit-assets.js';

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
  /** 是否显示右上角装饰切图 */
  showDeco: {
    type: Boolean,
    default: false,
  },
  /** 右上角装饰切图，默认与生产经营数据一致 */
  decoImage: {
    type: String,
    default: COCKPIT_ASSETS.metricDeco,
  },
});
</script>

<style lang="scss" scoped>
@import '../utils/cockpit-perf-metric-card-shared.scss';
</style>
