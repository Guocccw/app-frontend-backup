<template>
  <view class="ck-energy-core-section">
    <view class="ck-energy-core-section__inner">
      <text class="ck-energy-core-section__title">{{ title }}</text>

      <template v-if="section.layout === 'metricRow3'">
        <cockpit-perf-metric-grid
          :metrics="section.metrics"
          :columns="3"
          compare-direction="column"
        />
        <view v-if="chartLegend" class="ck-energy-core-section__legend">
          <view class="ck-energy-core-section__legend-item">
            <view
              class="ck-energy-core-section__legend-dot ck-energy-core-section__legend-dot--orange"
            />
            <text class="ck-energy-core-section__legend-txt">{{
              $t(chartLegend.legendAKey)
            }}</text>
          </view>
          <view class="ck-energy-core-section__legend-item">
            <view
              class="ck-energy-core-section__legend-dot ck-energy-core-section__legend-dot--blue"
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
        <view v-if="chartLegend" class="ck-energy-core-section__legend">
          <view class="ck-energy-core-section__legend-item">
            <view
              class="ck-energy-core-section__legend-dot ck-energy-core-section__legend-dot--blue"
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
            <app-echart :option="chartOption" />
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
          <view class="ck-energy-gauge-wrap">
            <app-echart :option="chartOption" />
          </view>
          <view class="ck-energy-operation__metrics">
            <cockpit-perf-metric-grid
              :metrics="section.metrics"
              :columns="1"
              direction="column"
            />
          </view>
        </view>
      </template>

      <template v-else>
        <cockpit-perf-metric-grid :metrics="section.metrics" :columns="2" />
        <view v-if="section.chartToggles?.length" class="ck-energy-core-section__toggle">
          <view
            v-for="tab in section.chartToggles"
            :key="tab.key"
            class="ck-energy-core-section__toggle-item"
            :class="{
              'ck-energy-core-section__toggle-item--active':
                activeChartKey === tab.key,
            }"
            @click="onToggleChange(tab.key)"
          >
            <text class="ck-energy-core-section__toggle-txt">{{
              $t(tab.labelKey)
            }}</text>
          </view>
        </view>
        <view v-if="chartLegend?.legendAKey" class="ck-energy-core-section__legend">
          <view class="ck-energy-core-section__legend-item">
            <view
              class="ck-energy-core-section__legend-dot ck-energy-core-section__legend-dot--orange"
            />
            <text class="ck-energy-core-section__legend-txt">{{
              $t(chartLegend.legendAKey)
            }}</text>
          </view>
          <view class="ck-energy-core-section__legend-item">
            <view
              class="ck-energy-core-section__legend-dot ck-energy-core-section__legend-dot--blue"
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
    </view>
  </view>
</template>

<script setup>
import AppEchart from '@/components/app-echart/app-echart.vue';
import CockpitPerfMetricGrid from './cockpit-perf-metric-grid.vue';
import CockpitEnergyCoreCompare from './cockpit-energy-core-compare.vue';

defineProps({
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

const onToggleChange = key => {
  emit('update:activeChartKey', key);
};
</script>

<style lang="scss" scoped>
@import '../utils/cockpit-energy-core-shared.scss';
</style>
