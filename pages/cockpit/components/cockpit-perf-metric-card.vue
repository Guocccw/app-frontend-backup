<template>
  <view
    class="ck-perf-metric-card"
    :class="{ 'ck-perf-metric-card--full': isFullWidth }"
  >
    <view class="ck-perf-metric-card__inner">
      <text class="ck-perf-metric-card__label">{{ displayLabel }}</text>
      <text class="ck-perf-metric-card__value">{{ displayValue }}</text>
      <slot name="compare">
        <view
          v-if="hasCompare"
          class="ck-perf-metric-card__compare"
          :class="{
            'ck-perf-metric-card__compare--column': compareDirection === 'column',
          }"
        >
          <view
            v-if="displayYoy"
            class="ck-perf-metric-card__compare-item"
          >
            <text class="ck-perf-metric-card__compare-key">{{
              $t('cockpit.energyYoY')
            }}</text>
            <image
              class="ck-perf-metric-card__compare-arrow"
              :src="getTrendIcon(displayYoy.dir)"
              mode="aspectFit"
            />
            <text
              class="ck-perf-metric-card__compare-rate"
              :class="getRateClass(displayYoy.dir)"
            >
              {{ displayYoy.value }}
            </text>
          </view>
          <view
            v-if="displayMom"
            class="ck-perf-metric-card__compare-item"
          >
            <text class="ck-perf-metric-card__compare-key">{{
              $t('cockpit.energyMoM')
            }}</text>
            <image
              class="ck-perf-metric-card__compare-arrow"
              :src="getTrendIcon(displayMom.dir)"
              mode="aspectFit"
            />
            <text
              class="ck-perf-metric-card__compare-rate"
              :class="getRateClass(displayMom.dir)"
            >
              {{ displayMom.value }}
            </text>
          </view>
        </view>
      </slot>
      <slot />
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { getCockpitTrendIcon } from '../utils/cockpit-assets.js';

const props = defineProps({
  /** 指标名称 */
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
  /** 同比 { dir: 'up'|'down', value: '1.5%' } */
  yoy: {
    type: Object,
    default: null,
  },
  /** 环比 { dir: 'up'|'down', value: '1.5%' } */
  mom: {
    type: Object,
    default: null,
  },
  /** 批量渲染时传入完整字段 */
  metric: {
    type: Object,
    default: null,
  },
  /** 是否占满整行（如销售绩效末项） */
  fullWidth: {
    type: Boolean,
    default: false,
  },
  /** 同/环对比排列：row 横排 | column 竖排 */
  compareDirection: {
    type: String,
    default: 'row',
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

const displayYoy = computed(
  () => props.yoy || props.metric?.yoy || null
);

const displayMom = computed(
  () => props.mom || props.metric?.mom || null
);

const isFullWidth = computed(
  () => props.fullWidth || !!props.metric?.fullWidth
);

const hasCompare = computed(
  () => !!(displayYoy.value || displayMom.value)
);

/** 设计稿约定：上升红色、下降绿色 */
const getRateClass = dir =>
  dir === 'up'
    ? 'ck-perf-metric-card__compare-rate--up'
    : 'ck-perf-metric-card__compare-rate--down';

const getTrendIcon = dir => getCockpitTrendIcon(dir);
</script>

<style lang="scss" scoped>
@import '../utils/cockpit-perf-metric-card-shared.scss';
</style>
