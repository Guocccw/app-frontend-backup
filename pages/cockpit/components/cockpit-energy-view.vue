<template>
  <view class="ck-energy-view">
    <cockpit-energy-indicator-panel v-if="activeSection === 'indicators'" />
    <cockpit-energy-core-process-panel
      v-else
      v-model:process-key="activeProcess"
    />
  </view>
</template>

<script setup>
import { ref } from 'vue';
import CockpitEnergyIndicatorPanel from './cockpit-energy-indicator-panel.vue';
import CockpitEnergyCoreProcessPanel from './cockpit-energy-core-process-panel.vue';

defineProps({
  activeSection: {
    type: String,
    default: 'indicators',
  },
});

const activeProcess = ref('rawMeal');
</script>

<style lang="scss" scoped>
@import '../utils/cockpit-energy-shared.scss';
</style>
