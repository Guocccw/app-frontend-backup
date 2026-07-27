<template>
  <view class="ck-quality-raw-meal">
    <!-- 1# / 2# 生料磨分段切换 -->
    <view class="ck-quality-raw-meal__mills">
      <cockpit-period-tabs
        variant="solid"
        block
        :tabs="millTabs"
        :active-key="activeMillKey"
        @update:active-key="onMillChange"
      />
    </view>

    <quality-indicator-panel :items="millData.indicators" />

    <quality-blend-scheme-card
      :blend="millData.blend"
      :subtitle="blendSubtitle"
    />

    <quality-chart-card
      :title="$t('cockpit.qualityThreeRateTitle')"
      :option="threeRateOption"
    />

    <quality-chart-card
      :title="$t('cockpit.qualityFinenessTitle')"
      :option="finenessOption"
      chart-height="420rpx"
    >
      <template #head-extra>
        <text class="ck-quality-raw-meal__fineness-unit">
          {{ $t('cockpit.qualityFinenessUnit') }}
        </text>
      </template>
    </quality-chart-card>

    <quality-chart-card
      :title="$t('cockpit.qualitySpcProcessTitle')"
      :option="spcOption"
      chart-height="420rpx"
    >
      <template #head-extra>
        <text class="ck-quality-raw-meal__spc-metric">
          {{ $t('cockpit.qualityLegendKh') }}
        </text>
      </template>
      <template #meta>
        <view
          v-for="item in spcMetaItems"
          :key="item.key"
          class="ck-quality-raw-meal__spc-item"
        >
          <text class="ck-quality-raw-meal__spc-label">{{ item.label }}</text>
          <text class="ck-quality-raw-meal__spc-value">{{ item.value }}</text>
        </view>
      </template>
    </quality-chart-card>
  </view>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import CockpitPeriodTabs from '../cockpit-period-tabs.vue';
import QualityIndicatorPanel from './quality-indicator-panel.vue';
import QualityBlendSchemeCard from './quality-blend-scheme-card.vue';
import QualityChartCard from './quality-chart-card.vue';
import {
  QUALITY_RAW_MEAL_BY_MILL,
  QUALITY_RAW_MEAL_MILL_TABS,
} from '../../utils/cockpit-quality-mock.js';
import { buildQualitySpcMetaItems } from '../../utils/cockpit-quality-i18n.js';
import {
  cloneChartOption,
  createQualityFinenessOption,
  createQualitySpcOption,
  createQualityThreeRateOption,
} from '../../composables/use-cockpit-quality-charts.js';

const props = defineProps({
  millTabs: {
    type: Array,
    default: () => QUALITY_RAW_MEAL_MILL_TABS,
  },
  rawMealByMill: {
    type: Object,
    default: () => QUALITY_RAW_MEAL_BY_MILL,
  },
});

const { t, locale } = useI18n();

const activeMillKey = ref('mill1');

const millData = computed(() => {
  const map = props.rawMealByMill || {};
  return (
    map[activeMillKey.value] ||
    map.mill1 || {
      indicators: [],
      blend: { segments: [] },
      threeRate: {},
      fineness: {},
      spc: {},
    }
  );
});

/** 配比卡右侧副标题：生料配比 + 当前磨机名 */
const blendSubtitle = computed(() => {
  const millTab = (props.millTabs || []).find(
    item => item.key === activeMillKey.value
  );
  const millName = millTab?.labelKey ? t(millTab.labelKey) : '';
  return t('cockpit.qualityBlendSubtitle', { mill: millName });
});

const threeRateOption = ref({});
const finenessOption = ref({});
const spcOption = ref({});

const spcMetaItems = computed(() =>
  buildQualitySpcMetaItems(millData.value?.spc, t)
);

/** 磨机切换 / 语言切换后重建图表，保证图例与 App 端刷新 */
function refreshCharts() {
  const data = millData.value;
  const three = data.threeRate || {};
  const fineness = data.fineness || {};
  const spc = data.spc || {};

  threeRateOption.value = cloneChartOption(
    createQualityThreeRateOption({
      categories: three.categories || [],
      sm: three.sm || [],
      kh: three.kh || [],
      im: three.im || [],
      legendSm: t('cockpit.qualityLegendSm'),
      legendKh: t('cockpit.qualityLegendKh'),
      legendIm: t('cockpit.qualityLegendIm'),
      yMin: three.yMin,
      yMax: three.yMax,
    })
  );

  finenessOption.value = cloneChartOption(
    createQualityFinenessOption({
      categories: fineness.categories || [],
      um80: fineness.um80 || [],
      um200: fineness.um200 || [],
      legend80: t('cockpit.qualityLegendUm80'),
      legend200: t('cockpit.qualityLegendUm200'),
      yMin: fineness.yMin,
      yMax: fineness.yMax,
    })
  );

  spcOption.value = cloneChartOption(
    createQualitySpcOption({
      categories: spc.categories || [],
      series: spc.series || [],
      legend: t('cockpit.qualityLegendKh'),
      yMin: spc.yMin,
      yMax: spc.yMax,
    })
  );
}

const onMillChange = key => {
  activeMillKey.value = key;
};

watch(
  () => [activeMillKey.value, props.rawMealByMill, locale.value],
  () => {
    refreshCharts();
  },
  { immediate: true, deep: true }
);
</script>

<style lang="scss" scoped>
@import '../../utils/cockpit-quality-shared.scss';

.ck-quality-raw-meal {
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.ck-quality-raw-meal__mills {
  padding: 8rpx $cockpitPagePad 0;
  box-sizing: border-box;
}

.ck-quality-raw-meal__spc-metric {
  flex-shrink: 0;
  font-size: $app-font-size-sm;
  line-height: 32rpx;
  color: $selectColor;
}

.ck-quality-raw-meal__fineness-unit {
  flex-shrink: 0;
  font-size: $app-font-size-sm;
  line-height: 32rpx;
  color: $selectColor;
}

.ck-quality-raw-meal__spc-item {
  @include quality-spc-meta-item;
}

.ck-quality-raw-meal__spc-label {
  @include quality-spc-meta-label;
}

.ck-quality-raw-meal__spc-value {
  @include quality-spc-meta-value;
}
</style>
