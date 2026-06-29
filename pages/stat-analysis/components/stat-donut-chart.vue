<template>
  <view
    class="stat-donut-chart"
    :class="{
      'stat-donut-chart--outside': FULL_WIDTH_VARIANTS.includes(variant),
    }"
    :style="chartStyle"
  >
    <app-echart :option="chartOption" @chart-click="onChartClick" />
  </view>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import AppEchart from '@/components/app-echart/app-echart.vue';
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

const emit = defineEmits(['segmentClick']);

const chartOption = ref({});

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

function refreshChart() {
  chartOption.value = JSON.parse(JSON.stringify(buildChartOption()));
}

function onChartClick(params) {
  const key = params.data?.key;
  const segment = key
    ? props.segments.find(item => String(item.key) === String(key))
    : props.segments[params.dataIndex];
  if (!segment) return;
  emit('segmentClick', {
    dataIndex: params.dataIndex,
    key: segment.key || key,
    value: Number(segment.value ?? params.value ?? 0),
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
  width: 100%;
  min-width: 0;
}
</style>
