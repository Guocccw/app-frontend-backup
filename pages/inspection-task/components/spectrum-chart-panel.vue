<template>
  <view class="spectrum-chart-panel" @tap="handleWrapTap">
    <app-echart :option="option" />
  </view>
</template>

<script setup>
import AppEchart from '@/components/app-echart/app-echart.vue';

const DOUBLE_TAP_INTERVAL = 350;

const props = defineProps({
  option: { type: Object, default: () => ({}) },
  enableDoubleTap: { type: Boolean, default: false },
});

const emit = defineEmits(['double-tap']);

let lastTapAt = 0;

function handleWrapTap() {
  if (!props.enableDoubleTap) return;

  const now = Date.now();
  if (now - lastTapAt <= DOUBLE_TAP_INTERVAL) {
    lastTapAt = 0;
    emit('double-tap');
    return;
  }
  lastTapAt = now;
}
</script>

<style lang="scss" scoped>
.spectrum-chart-panel {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
}
</style>
