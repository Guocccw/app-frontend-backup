<template>
  <view class="ck-metric-card">
    <text class="ck-metric-card__label">{{ displayLabel }}</text>
    <view class="ck-metric-card__foot">
      <text class="ck-metric-card__value">{{ displayValue }}</text>
      <slot name="icon">
        <image
          v-if="displayIcon"
          class="ck-metric-card__icon"
          :src="displayIcon"
          mode="aspectFit"
        />
      </slot>
    </view>
    <slot />
  </view>
</template>

<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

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
  /** 右下角图标路径 */
  icon: {
    type: String,
    default: '',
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
  () => props.icon || props.metric?.icon || ''
);
</script>

<style lang="scss" scoped>
@import '../utils/cockpit-metric-card-shared.scss';
</style>
