<template>
  <view class="ck-energy-core">
    <cockpit-period-tabs
      variant="process"
      :tabs="processTabs"
      :active-key="activeProcess"
      @update:active-key="onProcessChange"
    />

    <view v-if="showBanner" class="ck-energy-core__banner">
      <view class="ck-energy-core__banner-icon">
        <u-icon name="volume-fill" size="28rpx" :color="bannerIconColor" />
      </view>
      <text class="ck-energy-core__banner-txt">{{ bannerText }}</text>
    </view>

    <cockpit-energy-core-section-host
      v-for="section in sections"
      :key="section.key"
      :title="$t(section.titleKey)"
      :section="section"
      :active-chart-key="sectionToggleMap[section.key]"
      :chart-option="getChartOption(section)"
      @update:active-chart-key="key => onSectionToggleChange(section.key, key)"
    />
  </view>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import CockpitEnergyCoreSectionHost from './cockpit-energy-core-section-host.vue';
import CockpitPeriodTabs from './cockpit-period-tabs.vue';
import {
  ENERGY_PROCESS_TABS,
  getCoreProcessData,
} from '../utils/cockpit-energy-core-mock.js';
import {
  cloneChartOption,
  createDualLineAreaOption,
  createOperationGaugeOption,
  createSingleLineAreaOption,
} from '../composables/use-cockpit-energy-core-charts.js';
import { COCKPIT_CHART_COLORS } from '../utils/cockpit-chart-colors.js';

const { t } = useI18n();

/** u-icon 无法引用 SCSS，色值与 $mainColor / chart-colors.primary 对齐 */
const bannerIconColor = COCKPIT_CHART_COLORS.primary;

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
const showBanner = computed(() => processData.value.showBanner === true);
const safetyDays = computed(() => processData.value.safetyDays || 365);
const bannerText = computed(() =>
  t(processData.value.bannerKey || 'cockpit.energySafetyDays', {
    days: safetyDays.value,
  })
);
const sections = computed(() => processData.value.sections);

const sectionToggleMap = reactive({});
const chartOptionMap = ref({});

const buildChartFromConfig = (chartConfig, section) => {
  // 峰尖谷平环图由 section-host 内部用统计分析 donut 组装，此处不产出 option
  if (
    !chartConfig &&
    section.layout !== 'peakValley' &&
    section.layout !== 'operationGauge'
  ) {
    return null;
  }

  if (section.layout === 'peakValley') {
    return null;
  }

  if (section.layout === 'operationGauge') {
    return createOperationGaugeOption(section.gauge?.percent);
  }

  if (chartConfig.type === 'single') {
    return createSingleLineAreaOption({
      categories: chartConfig.categories,
      series: chartConfig.series,
      legend: chartConfig.legendKey ? t(chartConfig.legendKey) : '',
      yMax: chartConfig.yMax,
      yUnit: chartConfig.yUnit,
    });
  }

  return createDualLineAreaOption({
    categories: chartConfig.categories,
    seriesA: chartConfig.seriesA,
    seriesB: chartConfig.seriesB,
    legendA: chartConfig.legendAKey ? t(chartConfig.legendAKey) : '',
    legendB: chartConfig.legendBKey ? t(chartConfig.legendBKey) : '',
    yMax: chartConfig.yMax,
    yUnit: chartConfig.yUnit,
  });
};

/** 按当前工序区块 + 图表维度 toggle 重建 ECharts option（深拷贝保证 App 端刷新） */
const refreshSectionChart = (section, toggleKey) => {
  let chartConfig = section.chart;

  if (section.layout === 'grid' || !section.layout) {
    chartConfig = section.charts?.[toggleKey];
  }

  if (
    !chartConfig &&
    section.layout !== 'peakValley' &&
    section.layout !== 'operationGauge'
  ) {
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

/** 语言切换时图例/单位文案变化，需整页重建各区块图表 option */
watch(
  () => [
    t('cockpit.peakTotalFee'),
    t('cockpit.energyLegendHourlyRate'),
    t('cockpit.energyLegendPowerConsumption'),
    t('cockpit.energyLegendOutput'),
    t('cockpit.energyLegendSalesVolume'),
  ],
  () => {
    initSectionCharts(processData.value);
  }
);
</script>

<style lang="scss" scoped>
@import '../utils/cockpit-energy-core-shared.scss';
</style>
