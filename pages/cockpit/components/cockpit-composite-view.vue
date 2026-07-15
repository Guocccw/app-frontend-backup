<template>
  <view class="ck-composite-view">
    <!-- 综合管理驾驶舱：今日/昨日/本月靠左；其他驾驶舱靠右 -->
    <view class="ck-view-filter-row">
      <cockpit-period-tabs
        :active-period="activePeriod"
        @update:active-period="onPeriodChange"
      />
    </view>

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
import CockpitPeriodTabs from './cockpit-period-tabs.vue';
import { PRODUCTION_METRICS } from '../utils/cockpit-dashboard-mock.js';

defineProps({
  activePeriod: {
    type: String,
    default: 'today',
  },
});

const emit = defineEmits(['section-anchor', 'update:activePeriod']);

const productionMetrics = PRODUCTION_METRICS;

const onPeriodChange = key => {
  emit('update:activePeriod', key);
};
</script>

<style lang="scss" scoped>
@import '../utils/cockpit-tokens.scss';
@import '../utils/cockpit-view-filter-shared.scss';

.ck-composite-view {
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.ck-composite-view__hero {
  padding: 0 $cockpitPagePad 8rpx;
  box-sizing: border-box;
}
</style>
