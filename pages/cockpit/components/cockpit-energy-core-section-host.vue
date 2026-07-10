<template>
  <view class="ck-energy-core-section">
    <cockpit-panel-card
      :title="title"
      :variant="panelVariant"
      :deco="panelDeco"
      :block="false"
    >
      <template v-if="section.layout === 'metricRow3'">
        <cockpit-perf-metric-grid
          :metrics="section.metrics"
          :columns="3"
          compare-direction="column"
        />
        <view
          v-if="chartLegend"
          class="ck-energy-core-section__legend ck-energy-core-section__legend--center"
        >
          <view class="ck-energy-core-section__legend-item">
            <view
              class="ck-energy-core-section__legend-dot ck-energy-core-section__legend-dot--orange ck-energy-core-section__legend-dot--hollow"
            />
            <text class="ck-energy-core-section__legend-txt">{{
              $t(chartLegend.legendAKey)
            }}</text>
          </view>
          <view class="ck-energy-core-section__legend-item">
            <view
              class="ck-energy-core-section__legend-dot ck-energy-core-section__legend-dot--blue ck-energy-core-section__legend-dot--hollow"
            />
            <text class="ck-energy-core-section__legend-txt">{{
              $t(chartLegend.legendBKey)
            }}</text>
          </view>
        </view>
        <view v-if="chartOption" class="ck-energy-core-section__chart">
          <app-echart :option="chartOption" />
        </view>
      </template>

      <template v-else-if="section.layout === 'outputBlock'">
        <view class="ck-energy-output-hero">
          <view class="ck-energy-output-hero__main">
            <text class="ck-energy-output-hero__label">{{
              $t(section.heroMetric.labelKey)
            }}</text>
            <text class="ck-energy-output-hero__value">{{
              section.heroMetric.value
            }}</text>
          </view>
          <cockpit-energy-core-compare :metric="section.heroMetric" />
        </view>
        <view class="ck-energy-output-sub">
          <view
            v-for="item in section.subMetrics"
            :key="item.key"
            class="ck-energy-output-sub__item"
          >
            <text class="ck-energy-output-sub__label">{{
              $t(item.labelKey)
            }}</text>
            <text class="ck-energy-output-sub__value">{{ item.value }}</text>
          </view>
        </view>
        <view
          v-if="chartLegend"
          class="ck-energy-core-section__legend ck-energy-core-section__legend--center"
        >
          <view class="ck-energy-core-section__legend-item">
            <view
              class="ck-energy-core-section__legend-dot ck-energy-core-section__legend-dot--blue ck-energy-core-section__legend-dot--hollow"
            />
            <text class="ck-energy-core-section__legend-txt">{{
              $t(chartLegend.legendKey)
            }}</text>
          </view>
        </view>
        <view v-if="chartOption" class="ck-energy-core-section__chart">
          <app-echart :option="chartOption" />
        </view>
      </template>

      <template v-else-if="section.layout === 'peakValley'">
        <view class="ck-energy-peak">
          <view class="ck-energy-peak__chart">
            <stat-donut-chart
              :segments="peakDonutChartSegments"
              :center-title="$t(section.donut.centerLabelKey)"
              :center-value="section.donut.totalValue"
              size="240rpx"
            />
          </view>
          <view class="ck-energy-peak__legend">
            <view
              v-for="item in section.donut.segments"
              :key="item.key"
              class="ck-energy-peak__legend-item"
            >
              <view
                class="ck-energy-peak__legend-dot"
                :style="{ backgroundColor: item.color }"
              />
              <text class="ck-energy-peak__legend-name">{{
                $t(item.labelKey)
              }}</text>
              <text class="ck-energy-peak__legend-price">{{
                $t('cockpit.peakPriceValue', { price: item.priceValue })
              }}</text>
            </view>
          </view>
        </view>
        <view class="ck-energy-peak-footer">
          <view class="ck-energy-peak-footer__main">
            <text class="ck-energy-peak-footer__label">{{
              $t(section.footerMetric.labelKey)
            }}</text>
            <text class="ck-energy-peak-footer__value">{{
              section.footerMetric.value
            }}</text>
          </view>
          <cockpit-energy-core-compare :metric="section.footerMetric" />
        </view>
      </template>

      <template v-else-if="section.layout === 'operationGauge'">
        <view class="ck-energy-operation">
          <view class="ck-energy-operation__gauge">
            <app-echart
              class="ck-energy-operation__gauge-chart"
              :option="chartOption"
            />
            <view class="ck-energy-operation__gauge-text">
              <text class="ck-energy-operation__gauge-value">{{
                formatGaugePercent(section.gauge?.percent)
              }}</text>
              <text class="ck-energy-operation__gauge-label">{{
                $t(section.gauge?.labelKey || 'cockpit.energyRawMealGaugeLabel')
              }}</text>
            </view>
          </view>
          <cockpit-perf-metric-grid
            :metrics="section.metrics"
            :columns="2"
          />
        </view>
      </template>

      <template v-else>
        <cockpit-perf-metric-grid
          :metrics="section.metrics"
          :columns="section.columns || 2"
          :compare-direction="section.compareDirection || 'row'"
        />
        <cockpit-period-tabs
          v-if="section.chartToggles?.length"
          class="ck-energy-core-section__toggle-wrap"
          variant="segment"
          :tabs="section.chartToggles"
          :active-key="activeChartKey"
          @update:active-key="onToggleChange"
        />
        <view
          v-if="chartLegend?.legendAKey"
          class="ck-energy-core-section__legend ck-energy-core-section__legend--center"
        >
          <view class="ck-energy-core-section__legend-item">
            <view
              class="ck-energy-core-section__legend-dot ck-energy-core-section__legend-dot--orange ck-energy-core-section__legend-dot--hollow"
            />
            <text class="ck-energy-core-section__legend-txt">{{
              $t(chartLegend.legendAKey)
            }}</text>
          </view>
          <view class="ck-energy-core-section__legend-item">
            <view
              class="ck-energy-core-section__legend-dot ck-energy-core-section__legend-dot--blue ck-energy-core-section__legend-dot--hollow"
            />
            <text class="ck-energy-core-section__legend-txt">{{
              $t(chartLegend.legendBKey)
            }}</text>
          </view>
        </view>
        <view v-if="chartOption" class="ck-energy-core-section__chart">
          <app-echart :option="chartOption" />
        </view>
      </template>
    </cockpit-panel-card>
  </view>
</template>

<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import AppEchart from '@/components/app-echart/app-echart.vue';
import StatDonutChart from '@/pages/stat-analysis/components/stat-donut-chart.vue';
import CockpitPanelCard from './cockpit-panel-card.vue';
import CockpitPerfMetricGrid from './cockpit-perf-metric-grid.vue';
import CockpitEnergyCoreCompare from './cockpit-energy-core-compare.vue';
import CockpitPeriodTabs from './cockpit-period-tabs.vue';

const props = defineProps({
  title: {
    type: String,
    default: '',
  },
  section: {
    type: Object,
    required: true,
  },
  activeChartKey: {
    type: String,
    default: '',
  },
  chartLegend: {
    type: Object,
    default: null,
  },
  chartOption: {
    type: Object,
    default: null,
  },
});

const emit = defineEmits(['update:activeChartKey']);

const { t } = useI18n();

/** 峰尖谷平环图：复用统计分析 buildDonutChartOption，扇区顺序与 UI 稿一致 */
const peakDonutChartSegments = computed(() => {
  const donut = props.section.donut;
  if (!donut?.segments?.length) return [];

  const segmentMap = Object.fromEntries(
    donut.segments.map(item => [item.key, item])
  );
  const order =
    donut.chartSegmentOrder || donut.segments.map(item => item.key);

  return order
    .map(key => segmentMap[key])
    .filter(Boolean)
    .map(item => ({
      key: item.key,
      label: t(item.labelKey),
      value: Number(item.value),
      color: item.color,
    }));
});

/** 与 perf-metric-section 一致：gradient + deco 或 plain 白底 */
const panelVariant = computed(() =>
  props.section.shell === 'gradient' ? 'gradient' : 'plain'
);

const panelDeco = computed(() =>
  props.section.showDeco ? 'image' : 'none'
);

/** 运转率百分比展示，与能源运行报告卡片一致 */
const formatGaugePercent = percent => {
  const num = Number(percent);
  if (Number.isNaN(num)) return '--';
  return `${num}%`;
};

const onToggleChange = key => {
  emit('update:activeChartKey', key);
};
</script>

<style lang="scss" scoped>
@import '../utils/cockpit-energy-core-shared.scss';
</style>
