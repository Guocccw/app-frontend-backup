<template>
  <view class="spectrum-chart-panel" @tap="handleWrapTap">
    <app-echart :option="option" interactive @chart-click="onChartClick" />
    <view
      v-if="tip.visible"
      class="spectrum-tip-shell"
      :style="tipStyle"
      @tap.stop
    >
      <view class="spectrum-tip">
        <text class="spectrum-tip-line">x: {{ tip.freq }}Hz</text>
        <text class="spectrum-tip-line">y: {{ tip.value }}{{ unitLabel }}</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import AppEchart from '@/components/app-echart/app-echart.vue';
import {
  formatSpectrumTooltipFreq,
  formatSpectrumTooltipValue,
} from '../composables/use-waveform-spectrum-charts.js';

const DOUBLE_TAP_INTERVAL = 350;

const props = defineProps({
  option: { type: Object, default: () => ({}) },
  chartData: { type: Object, default: () => ({ categories: [], values: [] }) },
  unitLabel: { type: String, default: 'm/s²' },
  enableDoubleTap: { type: Boolean, default: false },
});

const emit = defineEmits(['double-tap']);

const tip = ref({
  visible: false,
  left: 0,
  top: 0,
  freq: '',
  value: '',
});

let lastTapAt = 0;
let suppressWrapTapUntil = 0;

const tipStyle = computed(() => ({
  left: `${tip.value.left}px`,
  top: `${tip.value.top}px`,
}));

watch(
  () => props.chartData,
  () => {
    tip.value.visible = false;
  },
  { deep: true }
);

function hideTip() {
  tip.value.visible = false;
}

function onChartClick(payload = {}) {
  const dataIndex = payload.dataIndex ?? 0;
  const categories = Array.isArray(props.chartData.categories) ? props.chartData.categories : [];
  const values = Array.isArray(props.chartData.values) ? props.chartData.values : [];
  const xRaw = categories[dataIndex] ?? dataIndex;
  const yRaw = values[dataIndex] ?? payload.value;

  if (!Number.isFinite(Number(yRaw))) return;

  suppressWrapTapUntil = Date.now() + 100;
  tip.value = {
    visible: true,
    left: Math.max(8, Number(payload.offsetX) || 0) + 12,
    top: Math.max(8, (Number(payload.offsetY) || 0) - 48),
    freq: formatSpectrumTooltipFreq(xRaw),
    value: formatSpectrumTooltipValue(yRaw),
  };
}

function handleWrapTap() {
  const fromChartClick = Date.now() < suppressWrapTapUntil;

  if (props.enableDoubleTap) {
    const now = Date.now();
    if (now - lastTapAt <= DOUBLE_TAP_INTERVAL) {
      lastTapAt = 0;
      hideTip();
      emit('double-tap');
      return;
    }
    lastTapAt = now;
  }

  if (!fromChartClick) {
    hideTip();
  }
}

defineExpose({ hideTip });
</script>

<style lang="scss" scoped>
.spectrum-chart-panel {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.spectrum-tip-shell {
  position: absolute;
  z-index: 12;
  max-width: calc(100% - 24px);
  padding: 2px;
  border-radius: 8px;
  background: linear-gradient(135deg, #67c8ff 0%, #9b7bff 55%, #d66bff 100%);
  box-shadow: 0 4px 16px rgba(22, 119, 255, 0.14);
  box-sizing: border-box;
  pointer-events: auto;
}

.spectrum-tip {
  padding: 10px 14px;
  background-color: #ffffff;
  border-radius: 6px;
  box-sizing: border-box;
}

.spectrum-tip-line {
  display: block;
  font-size: 12px;
  color: #333333;
  line-height: 22px;
  white-space: nowrap;
}
</style>
