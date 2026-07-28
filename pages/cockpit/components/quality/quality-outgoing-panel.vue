<template>
  <view class="ck-quality-outgoing">
    <!-- 品种 / 类别胶囊：P·O 42.5 / 42.5R / 调湿 / 维修 -->
    <view class="ck-quality-outgoing__grades">
      <cockpit-period-tabs
        variant="solid"
        :tabs="gradeTabs"
        :active-key="activeGradeKey"
        @update:active-key="onGradeChange"
      />
    </view>

    <quality-indicator-panel
      :items="outgoingData.indicators"
      :subtitle="indicatorSubtitle"
      :columns="2"
    />

    <quality-chart-card
      :title="$t('cockpit.qualityCementTrendTitle')"
      :option="trendOption"
    >
      <template #head-extra>
        <cockpit-period-tabs
          variant="solid"
          :tabs="metricTabs"
          :active-key="activeTrendKey"
          @update:active-key="onTrendChange"
        />
      </template>
    </quality-chart-card>

    <quality-chart-card
      :title="$t('cockpit.qualityStrength28dTitle')"
      :subtitle="$t('cockpit.qualityStrength28dSubtitle')"
      :option="strengthOption"
    />

    <quality-chart-card
      :title="$t('cockpit.qualitySettingTimeTitle')"
      :subtitle="$t('cockpit.qualitySettingTimeSubtitle')"
      :option="settingOption"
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
          class="ck-quality-outgoing__spc-item"
        >
          <text class="ck-quality-outgoing__spc-label">{{ item.label }}</text>
          <text class="ck-quality-outgoing__spc-value">{{ item.value }}</text>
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
  QUALITY_OUTGOING_DATA,
  QUALITY_OUTGOING_GRADE_TABS,
  QUALITY_OUTGOING_METRIC_TABS,
  QUALITY_OUTGOING_SPC_TABS,
} from '../../utils/cockpit-quality-mock.js';
import { buildQualitySpcMetaItems } from '../../utils/cockpit-quality-i18n.js';
import {
  cloneChartOption,
  createQualityFcaoTrendOption,
  createQualitySettingTimeOption,
  createQualitySpcOption,
} from '../../composables/use-cockpit-quality-charts.js';

const props = defineProps({
  gradeTabs: {
    type: Array,
    default: () => QUALITY_OUTGOING_GRADE_TABS,
  },
  metricTabs: {
    type: Array,
    default: () => QUALITY_OUTGOING_METRIC_TABS,
  },
  spcTabs: {
    type: Array,
    default: () => QUALITY_OUTGOING_SPC_TABS,
  },
  outgoingData: {
    type: Object,
    default: () => QUALITY_OUTGOING_DATA,
  },
});

const { t, locale } = useI18n();

const activeGradeKey = ref('po425');
/** 品质趋势默认「比表」，对齐 UI 稿 */
const activeTrendKey = ref('surfaceArea');
/** SPC 默认「SO₃」，对齐 UI 稿 */
const activeSpcKey = ref('so3');

const outgoingData = computed(() => props.outgoingData || QUALITY_OUTGOING_DATA);

const indicatorSubtitle = computed(() => {
  const key = outgoingData.value?.indicatorSubtitleKey;
  return key ? t(key) : t('cockpit.qualityOutgoingIndicatorSubtitle');
});

const activeTrend = computed(() => {
  const map = outgoingData.value?.trendByMetric || {};
  return map[activeTrendKey.value] || map.surfaceArea || {};
});

const activeSpc = computed(() => {
  const map = outgoingData.value?.spcByMetric || {};
  return map[activeSpcKey.value] || map.so3 || {};
});

const trendOption = ref({});
const strengthOption = ref({});
const settingOption = ref({});
const spcOption = ref({});

const spcMetaItems = computed(() =>
  buildQualitySpcMetaItems(activeSpc.value, t)
);

/** 品种 / 指标 Tab / 语言变化后重建图表 */
function refreshCharts() {
  const data = outgoingData.value || {};
  const trend = activeTrend.value || {};
  const strength = data.strength28d || {};
  const setting = data.settingTime || {};
  const spc = activeSpc.value || {};
  const trendLegendKey =
    activeTrendKey.value === 'so3'
      ? 'cockpit.qualityLegendSo3'
      : 'cockpit.qualityLegendSurfaceArea';
  const spcLegendKey =
    activeSpcKey.value === 'surfaceArea'
      ? 'cockpit.qualityLegendSurfaceArea'
      : 'cockpit.qualityLegendSo3';

  trendOption.value = cloneChartOption(
    createQualityFcaoTrendOption({
      categories: trend.categories || [],
      series: trend.series || [],
      legend: t(trendLegendKey),
      yMin: trend.yMin,
      yMax: trend.yMax,
      lineTone: 'blue',
    })
  );

  strengthOption.value = cloneChartOption(
    createQualityFcaoTrendOption({
      categories: strength.categories || [],
      series: strength.series || [],
      legend: t('cockpit.qualityLegendStrength28d'),
      yMin: strength.yMin,
      yMax: strength.yMax,
      lineTone: 'purple',
    })
  );

  settingOption.value = cloneChartOption(
    createQualitySettingTimeOption({
      categories: setting.categories || [],
      initialSet: setting.initialSet || [],
      finalSet: setting.finalSet || [],
      legendInitial: t('cockpit.qualityLegendInitialSet'),
      legendFinal: t('cockpit.qualityLegendFinalSet'),
      yMin: setting.yMin,
      yMax: setting.yMax,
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

const onGradeChange = key => {
  activeGradeKey.value = key;
};

const onTrendChange = key => {
  activeTrendKey.value = key;
};

const onSpcChange = key => {
  activeSpcKey.value = key;
};

watch(
  () => [
    activeGradeKey.value,
    activeTrendKey.value,
    activeSpcKey.value,
    props.outgoingData,
    locale.value,
  ],
  () => {
    refreshCharts();
  },
  { immediate: true, deep: true }
);
</script>

<style lang="scss" scoped>
@import '../../utils/cockpit-tokens.scss';

.ck-quality-outgoing {
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.ck-quality-outgoing__grades {
  padding: 8rpx $cockpitPagePad 0;
  box-sizing: border-box;
  overflow-x: auto;
}

.ck-quality-outgoing__spc-item {
  display: flex;
  flex-direction: row;
  align-items: baseline;
  gap: 8rpx;
  min-width: calc(50% - 12rpx);
}

.ck-quality-outgoing__spc-label {
  font-size: $app-font-size-sm;
  line-height: 32rpx;
  color: $selectColor;
}

.ck-quality-outgoing__spc-value {
  font-size: $app-font-size-base;
  line-height: 34rpx;
  font-weight: 600;
  color: $textColor;
}
</style>
