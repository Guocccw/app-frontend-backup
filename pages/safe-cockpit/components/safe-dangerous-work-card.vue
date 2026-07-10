<template>
  <view class="ec-card safe-dangerous-work-card">
    <text class="safe-dangerous-work-card__title">{{
      $t('ehs.cockpit.dangerousWorkTitle')
    }}</text>

    <view class="safe-dangerous-work-card__panel">
      <view class="safe-dangerous-work-card__chart">
        <app-echart :option="chartOption" />
      </view>
      <view class="safe-dangerous-work-card__legend">
        <view
          v-for="item in legendItems"
          :key="item.key"
          class="safe-dangerous-work-card__legend-item"
        >
          <view
            class="safe-dangerous-work-card__legend-dot"
            :style="{ backgroundColor: item.color }"
          />
          <text class="safe-dangerous-work-card__legend-label">{{ item.label }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import AppEchart from '@/components/app-echart/app-echart.vue';
import { buildSafeCockpitDonutOption } from '../utils/safe-cockpit-chart.js';

const props = defineProps({
  data: {
    type: Object,
    default: () => ({}),
  },
});

const chartOption = ref({});

const legendItems = computed(() => props.data?.segments || []);

watch(
  () => props.data,
  data => {
    const first = (data?.segments || [])[0];
    const nextOption = buildSafeCockpitDonutOption(data?.segments || [], {
      centerTitle: first?.label || '',
      centerValue: first?.value ?? 0,
    });
    chartOption.value = JSON.parse(JSON.stringify(nextOption));
  },
  { immediate: true, deep: true }
);
</script>

<style lang="scss" scoped>
.safe-dangerous-work-card__title {
  display: block;
  margin-bottom: 20rpx;
  font-size: 30rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 42rpx;
}

.safe-dangerous-work-card__panel {
  display: flex;
  align-items: center;
  gap: 24rpx;
  margin-left: 60rpx;
}

.safe-dangerous-work-card__chart {
  flex: 0 0 280rpx;
  height: 280rpx;
}

.safe-dangerous-work-card__legend {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.safe-dangerous-work-card__legend-item {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.safe-dangerous-work-card__legend-dot {
  width: 12rpx;
  height: 12rpx;
  border-radius: 50%;
}

.safe-dangerous-work-card__legend-label {
  font-size: 24rpx;
  color: #666666;
  line-height: 34rpx;
}
</style>
