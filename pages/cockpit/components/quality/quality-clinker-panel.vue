<template>
  <view class="ck-quality-clinker">
    <quality-indicator-panel
      :items="clinkerData.indicators"
      :subtitle="indicatorSubtitle"
    />

    <quality-chart-card
      :title="$t('cockpit.qualityThreeRateTrend')"
      :option="threeRateOption"
    />

    <quality-chart-card
      :title="$t('cockpit.qualityFcaoTrendTitle')"
      :subtitle="$t('cockpit.qualityFcaoTrendSubtitle')"
      :option="fcaoOption"
    />

    <quality-chart-card
      :title="$t('cockpit.qualitySpcProcessTitle')"
      :option="spcOption"
    >
      <template #head-extra>
        <cockpit-period-tabs
          variant="solid"
          :tabs="spcTabs"
          :active-key="activeSpcKey"
          @update:active-key="onSpcChange"
        />
      </template>
      <template #meta>
        <view
          v-for="item in spcMetaItems"
          :key="item.key"
          class="ck-quality-clinker__spc-item"
        >
          <text class="ck-quality-clinker__spc-label">{{ item.label }}</text>
          <text class="ck-quality-clinker__spc-value">{{ item.value }}</text>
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
import QualityChartCard from './quality-chart-card.vue';
import {
  QUALITY_CLINKER_DATA,
  QUALITY_CLINKER_SPC_TABS,
} from '../../utils/cockpit-quality-mock.js';
import { buildQualitySpcMetaItems } from '../../utils/cockpit-quality-i18n.js';
import {
  cloneChartOption,
  createQualityFcaoTrendOption,
  createQualitySpcOption,
  createQualityThreeRateOption,
} from '../../composables/use-cockpit-quality-charts.js';

const props = defineProps({
  clinkerData: {
    type: Object,
    default: () => QUALITY_CLINKER_DATA,
  },
  spcTabs: {
    type: Array,
    default: () => QUALITY_CLINKER_SPC_TABS,
  },
});

const { t, locale } = useI18n();

const activeSpcKey = ref('fcao');

const indicatorSubtitle = computed(() => {
  const key = props.clinkerData?.indicatorSubtitleKey;
  return key ? t(key) : '';
});

const activeSpc = computed(() => {
  const map = props.clinkerData?.spcByMetric || {};
  return map[activeSpcKey.value] || map.fcao || {};
});

const threeRateOption = ref({});
const fcaoOption = ref({});
const spcOption = ref({});

const spcMetaItems = computed(() =>
  buildQualitySpcMetaItems(activeSpc.value, t)
);

/** 熟料三率值 / f-CaO / SPC；语言或 SPC Tab 变化时重建 */
function refreshCharts() {
  const data = props.clinkerData || {};
  const three = data.threeRate || {};
  const fcao = data.fcaoTrend || {};
  const spc = activeSpc.value || {};
  const spcLegendKey =
    activeSpcKey.value === 'kh'
      ? 'cockpit.qualityLegendKh'
      : 'cockpit.qualityLegendFcao';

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

  fcaoOption.value = cloneChartOption(
    createQualityFcaoTrendOption({
      categories: fcao.categories || [],
      series: fcao.series || [],
      legend: t('cockpit.qualityLegendFcao'),
      yMin: fcao.yMin,
      yMax: fcao.yMax,
    })
  );

  spcOption.value = cloneChartOption(
    createQualitySpcOption({
      categories: spc.categories || [],
      series: spc.series || [],
      legend: t(spcLegendKey),
      uclValue: spc.uclValue,
      lclValue: spc.lclValue,
      yMin: spc.yMin,
      yMax: spc.yMax,
      lineTone: spc.lineColor === 'purple' ? 'purple' : 'blue',
    })
  );
}

const onSpcChange = key => {
  activeSpcKey.value = key;
};

watch(
  () => [activeSpcKey.value, props.clinkerData, locale.value],
  () => {
    refreshCharts();
  },
  { immediate: true, deep: true }
);
</script>

<style lang="scss" scoped>
@import '../../utils/cockpit-tokens.scss';

.ck-quality-clinker {
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.ck-quality-clinker__spc-item {
  display: flex;
  flex-direction: row;
  align-items: baseline;
  gap: 8rpx;
  min-width: calc(50% - 12rpx);
}

.ck-quality-clinker__spc-label {
  font-size: $app-font-size-sm;
  line-height: 32rpx;
  color: $selectColor;
}

.ck-quality-clinker__spc-value {
  font-size: $app-font-size-base;
  line-height: 34rpx;
  font-weight: 600;
  color: $textColor;
}
</style>
