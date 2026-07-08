<template>
  <view v-if="hasCompare" class="ck-energy-compare">
    <view v-if="metric.yoy" class="ck-energy-compare__item">
      <text class="ck-energy-compare__key">{{ $t('cockpit.energyYoY') }}</text>
      <text
        class="ck-energy-compare__rate"
        :class="getRateClass(metric.yoy.dir)"
      >
        {{ getArrow(metric.yoy.dir) }} {{ metric.yoy.value }}
      </text>
    </view>
    <view v-if="metric.mom" class="ck-energy-compare__item">
      <text class="ck-energy-compare__key">{{ $t('cockpit.energyMoM') }}</text>
      <text
        class="ck-energy-compare__rate"
        :class="getRateClass(metric.mom.dir)"
      >
        {{ getArrow(metric.mom.dir) }} {{ metric.mom.value }}
      </text>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  metric: {
    type: Object,
    required: true,
  },
});

const hasCompare = computed(() => !!(props.metric.yoy || props.metric.mom));

const getRateClass = dir =>
  dir === 'up' ? 'ck-energy-compare__rate--up' : 'ck-energy-compare__rate--down';

const getArrow = dir => (dir === 'up' ? '▲' : '▼');
</script>

<style lang="scss" scoped>
@import '../utils/cockpit-energy-core-shared.scss';
</style>
