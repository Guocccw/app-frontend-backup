<template>
  <view v-if="show" class="wsa-landscape">
    <view class="wsa-landscape-header">
      <view
        class="wsa-landscape-back"
        hover-class="wsa-landscape-back--hover"
        :hover-stay-time="100"
        @click="$emit('close')"
      >
        <uni-icons type="left" size="20" :color="INSPECTION_TASK_THEME.iconDark" />
      </view>
      <text class="wsa-landscape-breadcrumb">{{ breadcrumbText }}</text>
    </view>

    <view class="wsa-landscape-body">
      <view class="wsa-landscape-card">
        <text class="wsa-landscape-card-title">{{ titleText }}</text>
        <view
          class="wsa-landscape-chart-wrap"
          :class="{ 'wsa-landscape-chart-wrap--tap': enableChartTap }"
          @tap="handleChartTap"
        >
          <view :key="chartMountKey" class="wsa-landscape-chart-inner">
            <spectrum-chart-panel
              v-if="chartMode === 'spectrum'"
              :option="chartOption"
              :enable-double-tap="enableChartTap"
              @double-tap="$emit('close')"
            />
            <app-echart v-else :option="chartOption" />
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { INSPECTION_TASK_THEME } from '../utils/inspection-task-theme.js';
import { computed, nextTick, ref, watch } from 'vue';
import AppEchart from '@/components/app-echart/app-echart.vue';
import SpectrumChartPanel from './spectrum-chart-panel.vue';

const DOUBLE_TAP_INTERVAL = 350;

const props = defineProps({
  show: { type: Boolean, default: false },
  titleText: { type: String, default: '' },
  breadcrumbSegments: { type: Array, default: () => [] },
  chartOption: { type: Object, default: () => ({}) },
  chartMode: { type: String, default: '' },
  enableChartTap: { type: Boolean, default: false },
});

const emit = defineEmits(['close']);

const chartMountKey = ref(0);
let lastChartTapAt = 0;

const breadcrumbText = computed(() => {
  const segments = Array.isArray(props.breadcrumbSegments)
    ? props.breadcrumbSegments.filter(Boolean)
    : [];
  return segments.join(' > ') || '';
});

// 横屏旋转后容器尺寸才稳定，延迟重建图表避免只渲染左上角
watch(
  () => props.show,
  visible => {
    if (!visible) {
      lastChartTapAt = 0;
      return;
    }
    nextTick(() => {
      setTimeout(() => {
        chartMountKey.value += 1;
      }, 360);
    });
  }
);

function handleChartTap() {
  if (!props.enableChartTap || props.chartMode === 'spectrum') return;
  const now = Date.now();
  if (now - lastChartTapAt <= DOUBLE_TAP_INTERVAL) {
    lastChartTapAt = 0;
    emit('close');
    return;
  }
  lastChartTapAt = now;
}
</script>

<style lang="scss" scoped>
.wsa-landscape {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 999;
  display: flex;
  flex-direction: column;
  padding: calc(12rpx + env(safe-area-inset-top)) calc(24rpx + env(safe-area-inset-right))
    calc(12rpx + env(safe-area-inset-bottom)) calc(24rpx + env(safe-area-inset-left));
  background: linear-gradient(180deg, rgba($mainColor, 0.06) 0%, $uni-bg-color-grey 38%, $uni-bg-color-grey 100%);
  box-sizing: border-box;
}

.wsa-landscape-header {
  flex-shrink: 0;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12rpx;
  min-height: 64rpx;
  margin-bottom: 12rpx;
  padding-right: 8rpx;
  background-color: $uni-bg-color-grey;
  box-sizing: border-box;
}

.wsa-landscape-back {
  width: 56rpx;
  height: 56rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.wsa-landscape-back--hover {
  opacity: 0.75;
}

.wsa-landscape-breadcrumb {
  flex: 1;
  min-width: 0;
  font-size: 28rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 40rpx;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.wsa-landscape-body {
  flex: 1;
  min-height: 0;
  height: 0;
  display: flex;
  flex-direction: column;
}

.wsa-landscape-card {
  flex: 1;
  min-height: 0;
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 24rpx 28rpx 20rpx;
  background-color: $appLightBgColor;
  border-radius: 24rpx;
  box-shadow: 0 8rpx 24rpx rgba($mainColor, 0.08);
  box-sizing: border-box;
}

.wsa-landscape-card-title {
  flex-shrink: 0;
  margin-bottom: 8rpx;
  font-size: 30rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 42rpx;
}

.wsa-landscape-chart-wrap {
  flex: 1;
  min-height: 0;
  width: 100%;
  position: relative;
  overflow: hidden;
}

.wsa-landscape-chart-wrap--tap {
  position: relative;
}

.wsa-landscape-chart-inner {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  pointer-events: auto;
}
</style>
