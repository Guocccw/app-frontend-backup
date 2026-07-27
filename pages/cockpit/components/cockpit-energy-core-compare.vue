<template>
  <view v-if="hasCompare" class="ck-energy-compare">
    <view v-if="metric.yoy" class="ck-energy-compare__item">
      <text class="ck-energy-compare__key">{{ $t('cockpit.energyYoY') }}</text>
      <image
        class="ck-energy-compare__arrow"
        :src="getTrendIcon(metric.yoy.dir)"
        mode="aspectFit"
      />
      <text
        class="ck-energy-compare__rate"
        :class="getRateClass(metric.yoy.dir)"
      >
        {{ metric.yoy.value }}
      </text>
    </view>
    <view v-if="metric.mom" class="ck-energy-compare__item">
      <text class="ck-energy-compare__key">{{ $t('cockpit.energyMoM') }}</text>
      <image
        class="ck-energy-compare__arrow"
        :src="getTrendIcon(metric.mom.dir)"
        mode="aspectFit"
      />
      <text
        class="ck-energy-compare__rate"
        :class="getRateClass(metric.mom.dir)"
      >
        {{ metric.mom.value }}
      </text>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue';
import { getCockpitTrendIcon } from '../utils/cockpit-assets.js';

const props = defineProps({
  metric: {
    type: Object,
    required: true,
  },
});

const hasCompare = computed(() => !!(props.metric.yoy || props.metric.mom));

/** 设计稿约定：上升红色、下降绿色（与绩效指标卡一致） */
const getRateClass = dir =>
  dir === 'up' ? 'ck-energy-compare__rate--up' : 'ck-energy-compare__rate--down';

const getTrendIcon = dir => getCockpitTrendIcon(dir);
</script>

<style lang="scss" scoped>
@import '../utils/cockpit-energy-core-shared.scss';
</style>
