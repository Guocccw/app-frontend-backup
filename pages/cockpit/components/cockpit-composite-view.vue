<template>
  <cockpit-dashboard-panel @section-anchor="emit('section-anchor', $event)" />
</template>

<script setup>
import CockpitDashboardPanel from './cockpit-dashboard-panel.vue';

const emit = defineEmits(['section-anchor']);
</script>
