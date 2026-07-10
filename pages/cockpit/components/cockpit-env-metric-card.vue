<template>
  <view class="ck-env-metric-card">
    <slot name="icon">
      <image
        v-if="displayIcon"
        class="ck-env-metric-card__icon"
        :src="displayIcon"
        mode="aspectFit"
      />
    </slot>
    <view class="ck-env-metric-card__info">
      <text class="ck-env-metric-card__label">{{ displayLabel }}</text>
      <text class="ck-env-metric-card__value">{{ displayValue }}</text>
    </view>
    <slot />
  </view>
</template>

<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { COCKPIT_ASSETS } from '../utils/cockpit-assets.js';

const props = defineProps({
  /** 指标名称，优先于 labelKey */
  label: {
    type: String,
    default: '',
  },
  /** i18n 指标名称键 */
  labelKey: {
    type: String,
    default: '',
  },
  /** 指标数值 */
  value: {
    type: [String, Number],
    default: '',
  },
  /** 左侧图标路径，默认环保监测切图 */
  icon: {
    type: String,
    default: COCKPIT_ASSETS.envTest,
  },
  /** 批量渲染时传入 { labelKey, value, icon } 等字段 */
  metric: {
    type: Object,
    default: null,
  },
});

const { t } = useI18n();

const displayLabel = computed(() => {
  if (props.label) return props.label;
  if (props.metric?.label) return props.metric.label;
  const key = String(props.labelKey || props.metric?.labelKey || '').trim();
  return key ? t(key) : '';
});

const displayValue = computed(() => {
  if (props.value !== '' && props.value != null) return String(props.value);
  if (props.metric?.value != null) return String(props.metric.value);
  return '';
});

const displayIcon = computed(
  () => props.icon || props.metric?.icon || COCKPIT_ASSETS.envTest
);
</script>

<style lang="scss" scoped>
@import '../utils/cockpit-env-metric-card-shared.scss';
</style>
