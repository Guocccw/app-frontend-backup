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

        <view v-if="sectionChartOptions[section.key]" class="ck-env-section__chart">
          <app-echart :option="sectionChartOptions[section.key]" />
        </view>
      </cockpit-panel-card>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import AppEchart from '@/components/app-echart/app-echart.vue';
import CockpitPanelCard from './cockpit-panel-card.vue';
import CockpitEnvMetricCard from './cockpit-env-metric-card.vue';
import CockpitEnvironmentalAiCard from './cockpit-environmental-ai-card.vue';
import CockpitEnvironmentalStatPair from './cockpit-environmental-stat-pair.vue';
import { cloneEnvironmentalChartOption } from '../composables/use-cockpit-environmental-charts.js';
import {
  ENVIRONMENTAL_AI_DIAGNOSIS,
  ENVIRONMENTAL_SECTIONS,
} from '../utils/cockpit-environmental-mock.js';

const props = defineProps({
  aiDiagnosis: {
    type: Object,
    default: () => ENVIRONMENTAL_AI_DIAGNOSIS,
  },
  sections: {
    type: Array,
    default: () => ENVIRONMENTAL_SECTIONS,
  },
});

const { t } = useI18n();

/** 图例文案写入 ECharts legend，与生产能源/安全报警趋势一致 */
const sectionChartOptions = computed(() => {
  const map = {};
  (props.sections || []).forEach(section => {
    if (!section?.chart) {
      return;
    }
    map[section.key] = cloneEnvironmentalChartOption(section.chart, t);
  });
  return map;
});
</script>

<style lang="scss" scoped>
@import '../utils/cockpit-environmental-shared.scss';
</style>
