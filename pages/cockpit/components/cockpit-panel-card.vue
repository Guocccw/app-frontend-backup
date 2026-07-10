<template>
  <view
    class="ck-panel-card"
    :class="[
      `ck-panel-card--${variant}`,
      { 'ck-panel-card--block': block },
    ]"
  >
    <view
      v-if="variant === 'gradient' && deco !== 'none'"
      class="ck-panel-card__deco-wrap"
      :class="{ 'ck-panel-card__deco-wrap--chart': deco === 'chart' }"
      aria-hidden="true"
    >
      <image
        v-if="deco === 'image'"
        class="ck-panel-card__deco"
        :src="decoImage"
        mode="widthFix"
      />
      <view v-else-if="deco === 'chart'" class="ck-panel-card__chart-deco">
        <view class="ck-panel-card__chart-grid" />
        <view class="ck-panel-card__chart-line" />
      </view>
      <view
        class="ck-panel-card__deco-fade"
        :class="{ 'ck-panel-card__deco-fade--chart': deco === 'chart' }"
      />
    </view>

    <view class="ck-panel-card__inner">
      <slot name="header">
        <view
          v-if="hasDefaultHeader"
          class="ck-panel-card__head"
          :class="{ 'ck-panel-card__head--compact': variant === 'gradient' }"
        >
          <view class="ck-panel-card__titles">
            <text class="ck-panel-card__title">{{ displayTitle }}</text>
            <text v-if="displaySubtitle" class="ck-panel-card__subtitle">{{
              displaySubtitle
            }}</text>
          </view>
          <slot name="header-extra" />
        </view>
      </slot>

      <view v-if="$slots.subheader" class="ck-panel-card__subheader">
        <slot name="subheader" />
      </view>

      <view class="ck-panel-card__body">
        <slot />
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, useSlots } from 'vue';
import { useI18n } from 'vue-i18n';
import { COCKPIT_ASSETS } from '../utils/cockpit-assets.js';

const props = defineProps({
  /** 直接传入标题 */
  title: {
    type: String,
    default: '',
  },
  /** i18n 标题键，title 为空时使用 */
  titleKey: {
    type: String,
    default: '',
  },
  /** 副标题（如质量分析-熟料合格率） */
  subtitle: {
    type: String,
    default: '',
  },
  /** i18n 副标题键 */
  subtitleKey: {
    type: String,
    default: '',
  },
  /** plain 白底卡片 | gradient 浅蓝渐变卡片 */
  variant: {
    type: String,
    default: 'plain',
  },
  /** 渐变卡片右上角装饰：none | image 切图 | chart 折线网格 */
  deco: {
    type: String,
    default: 'none',
  },
  decoImage: {
    type: String,
    default: COCKPIT_ASSETS.metricDeco,
  },
  /** 是否保留卡片块级下边距 */
  block: {
    type: Boolean,
    default: true,
  },
});

const { t } = useI18n();
const slots = useSlots();

const displayTitle = computed(() => {
  if (props.title) return props.title;
  const key = String(props.titleKey || '').trim();
  return key ? t(key) : '';
});

const displaySubtitle = computed(() => {
  if (props.subtitle) return props.subtitle;
  const key = String(props.subtitleKey || '').trim();
  return key ? t(key) : '';
});

/** 未自定义 header 插槽且存在标题时展示默认标题行 */
const hasDefaultHeader = computed(
  () => !!(displayTitle.value || displaySubtitle.value || slots['header-extra'])
);
</script>

<style lang="scss" scoped>
@import '../utils/cockpit-panel-shared.scss';
</style>
