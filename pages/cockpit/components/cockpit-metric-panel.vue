<template>
  <cockpit-panel-card
    :title="title"
    :title-key="titleKey"
    variant="gradient"
    deco="image"
    :deco-image="decoImage"
    :block="false"
  >
    <view
      class="ck-metric-panel__grid"
      :class="`ck-metric-panel__grid--col-${columns}`"
    >
      <cockpit-metric-card
        v-for="item in metrics"
        :key="item.key"
        :metric="item"
      />
    </view>
  </cockpit-panel-card>
</template>

<script setup>
import CockpitPanelCard from './cockpit-panel-card.vue';
import CockpitMetricCard from './cockpit-metric-card.vue';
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
  columns: {
    type: Number,
    default: 3,
  },
  decoImage: {
    type: String,
    default: COCKPIT_ASSETS.metricDeco,
  },
});
</script>

<style lang="scss" scoped>
@import '../utils/cockpit-metric-shared.scss';
</style>
