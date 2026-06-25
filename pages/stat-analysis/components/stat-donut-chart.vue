<template>
  <view
    class="stat-donut-chart"
    :class="{
      'stat-donut-chart--outside': FULL_WIDTH_VARIANTS.includes(variant),
    }"
    :style="chartStyle"
  >
    <l-echart ref="chartRef" />
  </view>
</template>

<script setup>
import { computed, nextTick, ref, watch } from 'vue';
import * as echarts from 'echarts';
import {
  buildDonutChartOption,
  buildFaultDistributionDonutOption,
  buildHazardDistributionDonutOption,
  buildMaintReminderDonutOption,
  buildOutsideLabelDonutOption,
} from '../utils/chart.js';

const FULL_WIDTH_VARIANTS = [
  'outside-label',
  'maint-reminder',
  'hazard-distribution',
  'fault-distribution',
];

const props = defineProps({
  segments: {
    type: Array,
    default: () => [],
  },
  centerTitle: {
    type: String,
    default: '',
  },
  centerValue: {
    type: [Number, String],
    default: null,
  },
  variant: {
    type: String,
    default: 'center',
  },
  size: {
    type: String,
    default: '280rpx',
  },
  height: {
    type: String,
    default: '360rpx',
  },
});

const chartStyle = computed(() => {
  if (FULL_WIDTH_VARIANTS.includes(props.variant)) {
    return { width: '100%', height: props.height };
  }
  return { width: props.size, height: props.size };
});

function buildChartOption() {
  switch (props.variant) {
    case 'maint-reminder':
      return buildMaintReminderDonutOption(props.segments);
    case 'hazard-distribution':
      return buildHazardDistributionDonutOption(props.segments);
    case 'fault-distribution':
      return buildFaultDistributionDonutOption(props.segments);
    case 'outside-label':
      return buildOutsideLabelDonutOption(props.segments);
    default:
      return buildDonutChartOption(props.segments, {
        centerTitle: props.centerTitle,
        centerValue: props.centerValue,
      });
  }
}

const emit = defineEmits(['segmentClick']);

const chartRef = ref(null);

function bindChartClick(chart) {
  chart.off('click');
  chart.on('click', params => {
    const segment = props.segments[params.dataIndex];
    if (!segment) return;
    emit('segmentClick', {
      dataIndex: params.dataIndex,
      key: segment.key || params.data?.key,
      value: Number(segment.value ?? params.value ?? 0),
    });
  });
}

function refreshChart() {
  nextTick(() => {
    setTimeout(() => {
      if (!chartRef.value) return;
      chartRef.value.init(echarts, chart => {
        chart.setOption(buildChartOption(), true);
        bindChartClick(chart);
      });
    }, 80);
  });
}

watch(
  () => [props.segments, props.centerTitle, props.centerValue, props.variant],
  refreshChart,
  { deep: true, immediate: true }
);
</script>

<style lang="scss" scoped>
.stat-donut-chart {
  flex-shrink: 0;
}

.stat-donut-chart--outside {
  flex: 1;
  min-width: 0;
}
</style>

