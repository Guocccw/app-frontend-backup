<template>
  <view class="ck-env-panel">
    <cockpit-environmental-ai-card
      :title-key="aiDiagnosis.titleKey"
      :content-key="aiDiagnosis.contentKey"
    />

    <view
      v-for="section in sections"
      :key="section.key"
      class="ck-env-panel__section"
    >
      <cockpit-panel-card
        :title-key="section.titleKey"
        variant="plain"
        :block="false"
      >
        <template v-if="section.layout === 'metricRow3'">
          <view class="ck-env-metric-row3">
            <view
              v-for="item in section.metrics"
              :key="item.key"
              class="ck-env-metric-row3__item"
            >
              <text class="ck-env-metric-row3__label">{{
                $t(item.labelKey)
              }}</text>
              <text class="ck-env-metric-row3__value">{{ item.value }}</text>
            </view>
          </view>
        </template>

        <template v-else-if="section.layout === 'statPair'">
          <cockpit-environmental-stat-pair :stat-pairs="section.statPairs" />
        </template>

        <template v-else-if="section.layout === 'envGrid'">
          <view class="ck-env-metric-grid">
            <view
              v-for="item in section.metrics"
              :key="item.key"
              class="ck-env-metric-grid__cell"
            >
              <cockpit-env-metric-card :metric="item" />
            </view>
          </view>
        </template>

        <view
          v-if="section.chart"
          class="ck-env-section__legend ck-env-section__legend--center"
        >
          <view
            v-if="section.chart.legendAKey"
            class="ck-env-section__legend-item"
          >
            <view
              class="ck-env-section__legend-dot ck-env-section__legend-dot--orange ck-env-section__legend-dot--hollow"
            />
            <text class="ck-env-section__legend-txt">{{
              $t(section.chart.legendAKey)
            }}</text>
          </view>
          <view
            v-if="section.chart.legendBKey"
            class="ck-env-section__legend-item"
          >
            <view
              class="ck-env-section__legend-dot ck-env-section__legend-dot--blue ck-env-section__legend-dot--hollow"
            />
            <text class="ck-env-section__legend-txt">{{
              $t(section.chart.legendBKey)
            }}</text>
          </view>
          <view
            v-if="section.chart.legendCKey"
            class="ck-env-section__legend-item"
          >
            <view
              class="ck-env-section__legend-dot ck-env-section__legend-dot--purple ck-env-section__legend-dot--hollow"
            />
            <text class="ck-env-section__legend-txt">{{
              $t(section.chart.legendCKey)
            }}</text>
          </view>
        </view>

        <view v-if="getChartOption(section)" class="ck-env-section__chart">
          <app-echart :option="getChartOption(section)" />
        </view>
      </cockpit-panel-card>
    </view>
  </view>
</template>

<script setup>
import AppEchart from '@/components/app-echart/app-echart.vue';
import CockpitPanelCard from './cockpit-panel-card.vue';
import CockpitEnvMetricCard from './cockpit-env-metric-card.vue';
import CockpitEnvironmentalAiCard from './cockpit-environmental-ai-card.vue';
import CockpitEnvironmentalStatPair from './cockpit-environmental-stat-pair.vue';
import { buildEnvironmentalChartOption } from '../composables/use-cockpit-environmental-charts.js';
import {
  ENVIRONMENTAL_AI_DIAGNOSIS,
  ENVIRONMENTAL_SECTIONS,
} from '../utils/cockpit-environmental-mock.js';

defineProps({
  aiDiagnosis: {
    type: Object,
    default: () => ENVIRONMENTAL_AI_DIAGNOSIS,
  },
  sections: {
    type: Array,
    default: () => ENVIRONMENTAL_SECTIONS,
  },
});

/** 按 section 配置生成 ECharts option，演示数据与 UI 稿一致 */
const getChartOption = section => {
  if (!section?.chart) return null;
  return buildEnvironmentalChartOption(section.chart);
};
</script>

<style lang="scss" scoped>
@import '../utils/cockpit-environmental-shared.scss';
</style>
