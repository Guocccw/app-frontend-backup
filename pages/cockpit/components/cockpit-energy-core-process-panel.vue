<template>
  <view class="ck-energy-core">
    <view class="ck-energy-core__process-tabs">
      <view
        v-for="tab in processTabs"
        :key="tab.key"
        class="ck-energy-core__process-tab"
        :class="{
          'ck-energy-core__process-tab--active': activeProcess === tab.key,
        }"
        @click="onProcessChange(tab.key)"
      >
        <text class="ck-energy-core__process-tab-txt">{{
          $t(tab.labelKey)
        }}</text>
      </view>
    </view>

    <view v-if="showBanner" class="ck-energy-core__banner">
      <view class="ck-energy-core__banner-icon">
        <u-icon name="volume-fill" size="28rpx" color="#006fff" />
      </view>
      <text class="ck-energy-core__banner-txt">{{
        $t('cockpit.energySafetyDays', { days: safetyDays })
      }}</text>
    </view>

    <cockpit-energy-core-section-host
      v-for="section in sections"
      :key="section.key"
      :title="$t(section.titleKey)"
      :section="section"
      :active-chart-key="sectionToggleMap[section.key]"
      :chart-legend="getChartLegend(section)"
      :chart-option="getChartOption(section)"
      @update:active-chart-key="key => onSectionToggleChange(section.key, key)"
    />
  </view>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import CockpitEnergyCoreSectionHost from './cockpit-energy-core-section-host.vue';
import {
  ENERGY_PROCESS_TABS,
  getCoreProcessData,
} from '../utils/cockpit-energy-core-mock.js';
import {
  cloneChartOption,
  createDualLineAreaOption,
  createOperationGaugeOption,
  createPeakValleyDonutOption,
  createSingleLineAreaOption,
} from '../composables/use-cockpit-energy-core-charts.js';

const { t } = useI18n();

const props = defineProps({
  processKey: {
    type: String,
    default: 'rawMeal',
  },
});

const emit = defineEmits(['update:processKey']);

const processTabs = ENERGY_PROCESS_TABS;
const activeProcess = computed({
  get: () => props.processKey,
  set: val => emit('update:processKey', val),
});

const processData = computed(() => getCoreProcessData(activeProcess.value));
const showBanner = computed(() => processData.value.showBanner !== false);
const safetyDays = computed(() => processData.value.safetyDays || 365);
const sections = computed(() => processData.value.sections);

const sectionToggleMap = reactive({});
const chartOptionMap = ref({});

const buildChartFromConfig = (chartConfig, section) => {
  if (!chartConfig && section.layout !== 'peakValley' && section.layout !== 'operationGauge') {
    return null;
  }

  if (section.layout === 'peakValley') {
    return createPeakValleyDonutOption({
      totalValue: section.donut.totalValue,
      centerLabel: t(section.donut.centerLabelKey || 'cockpit.peakTotalFee'),
      segments: section.donut.segments.map(item => ({
        name: item.key,
        value: item.value,
        color: item.color,
      })),
    });
  }

  if (section.layout === 'operationGauge') {
    return createOperationGaugeOption(
      section.gauge?.percent,
      t(section.gauge?.labelKey || 'cockpit.energyRawMealGaugeLabel')
    );
  }

  if (chartConfig.type === 'single') {
    return createSingleLineAreaOption({
      categories: chartConfig.categories,
      series: chartConfig.series,
      yMax: chartConfig.yMax,
      yUnit: chartConfig.yUnit,
    });
  }

  return createDualLineAreaOption({
    categories: chartConfig.categories,
    seriesA: chartConfig.seriesA,
    seriesB: chartConfig.seriesB,
    yMax: chartConfig.yMax,
    yUnit: chartConfig.yUnit,
  });
};

const refreshSectionChart = (section, toggleKey) => {
  let chartConfig = section.chart;

  if (section.layout === 'grid' || !section.layout) {
    chartConfig = section.charts?.[toggleKey];
  }

  if (!chartConfig && section.layout !== 'peakValley' && section.layout !== 'operationGauge') {
    chartOptionMap.value[section.key] = null;
    return;
  }

  chartOptionMap.value[section.key] = cloneChartOption(
    buildChartFromConfig(chartConfig, section)
  );
};

const initSectionCharts = data => {
  (data.sections || []).forEach(section => {
    const defaultKey =
      section.chartToggles?.[0]?.key ||
      Object.keys(section.charts || {})[0] ||
      'default';
    sectionToggleMap[section.key] = defaultKey;
    refreshSectionChart(section, defaultKey);
  });
};

const getChartLegend = section => {
  if (section.layout === 'metricRow3' || section.layout === 'outputBlock') {
    const chart = section.chart;
    if (!chart) return null;
    if (chart.type === 'single') {
      return { legendKey: chart.legendKey };
    }
    return { legendAKey: chart.legendAKey, legendBKey: chart.legendBKey };
  }

  if (section.layout === 'grid' || !section.layout) {
    const toggleKey = sectionToggleMap[section.key];
    return section.charts?.[toggleKey] || null;
  }

  return null;
};

const getChartOption = section => chartOptionMap.value[section.key] || null;

const onProcessChange = key => {
  activeProcess.value = key;
};

const onSectionToggleChange = (sectionKey, toggleKey) => {
  sectionToggleMap[sectionKey] = toggleKey;
  const section = sections.value.find(item => item.key === sectionKey);
  if (section) {
    refreshSectionChart(section, toggleKey);
  }
};

watch(
  processData,
  data => {
    initSectionCharts(data);
  },
  { immediate: true }
);

watch(
  () => t('cockpit.peakTotalFee'),
  () => {
    initSectionCharts(processData.value);
  }
);
</script>

<style lang="scss" scoped>
@import '../utils/cockpit-energy-core-shared.scss';
</style>
