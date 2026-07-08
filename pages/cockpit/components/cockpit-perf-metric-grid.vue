<template>
  <view
    class="ck-perf-metric-grid"
    :class="[
      `ck-perf-metric-grid--col-${columns}`,
      { 'ck-perf-metric-grid--stack': direction === 'column' },
    ]"
  >
    <cockpit-perf-metric-card
      v-for="item in metrics"
      :key="item.key"
      :metric="item"
      :full-width="!!item.fullWidth || direction === 'column' || columns === 1"
      :compare-direction="compareDirection"
    />
  </view>
</template>

<script setup>
import CockpitPerfMetricCard from './cockpit-perf-metric-card.vue';

defineProps({
  metrics: {
    type: Array,
    default: () => [],
  },
  /** 网格列数：1 | 2 | 3 */
  columns: {
    type: Number,
    default: 2,
  },
  /** row 横向网格 | column 纵向堆叠（如运转率分析侧栏） */
  direction: {
    type: String,
    default: 'row',
  },
  /** 同/环对比排列：row 横排 | column 竖排（三列窄卡适用） */
  compareDirection: {
    type: String,
    default: 'row',
  },
});
</script>

<style lang="scss" scoped>
@import '../utils/cockpit-perf-metric-card-shared.scss';
</style>
