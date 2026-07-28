<template>
  <view class="rck-panel">
    <cockpit-section-tabs
      :tabs="sectionTabs"
      :active-key="activeSection"
      @change="onSectionTabClick"
    />

    <view id="ck-anchor-sales" class="rck-section-block">
      <cockpit-sales-chart-card
        title-key="cockpit.clinkerSalesAnalysis"
        :summary="salesSummary"
        :chart-option="clinkerChartOption"
      />
      <cockpit-sales-chart-card
        title-key="cockpit.cementSalesAnalysis"
        :summary="salesSummary"
        :chart-option="cementChartOption"
      />
    </view>

    <view id="ck-anchor-equipment" class="rck-section-block">
      <cockpit-panel-card>
        <template #header>
          <view class="rck-equipment-head">
            <view class="rck-equipment-head-left">
              <text class="rck-equipment-title">{{
                $t('cockpit.equipmentHealth')
              }}</text>
              <text class="rck-equipment-date">{{ equipmentHealth.date }}</text>
            </view>
            <text class="rck-equipment-tip">{{
              $t('cockpit.kilnRunningDays', { days: equipmentHealth.kilnDays })
            }}</text>
          </view>
        </template>
        <view class="rck-equipment-grid">
          <view class="rck-equipment-item">
            <image
              class="rck-equipment-icon-img"
              :src="COCKPIT_ASSETS.normalEquip"
              mode="aspectFit"
            />
            <text class="rck-equipment-label">{{
              $t('cockpit.normalEquipment')
            }}</text>
            <text class="rck-equipment-value">{{
              equipmentHealth.normal
            }}</text>
          </view>
          <view class="rck-equipment-item">
            <image
              class="rck-equipment-icon-img"
              :src="COCKPIT_ASSETS.abnormalEquip"
              mode="aspectFit"
            />
            <text class="rck-equipment-label">{{
              $t('cockpit.abnormalEquipment')
            }}</text>
            <text class="rck-equipment-value">{{
              equipmentHealth.abnormal
            }}</text>
          </view>
          <view class="rck-equipment-item">
            <image
              class="rck-equipment-icon-img"
              :src="COCKPIT_ASSETS.stopEquip"
              mode="aspectFit"
            />
            <text class="rck-equipment-label">{{
              $t('cockpit.stoppedEquipment')
            }}</text>
            <text class="rck-equipment-value">{{
              equipmentHealth.stopped
            }}</text>
          </view>
        </view>
      </cockpit-panel-card>
    </view>

    <view id="ck-anchor-quality" class="rck-section-block">
      <cockpit-panel-card
        title-key="cockpit.qualityAnalysis"
        subtitle-key="cockpit.clinkerPassRate"
      >
        <view class="rck-quality-grid">
          <view
            v-for="(item, index) in qualityDonuts"
            :key="item.key"
            class="rck-quality-item"
          >
            <view class="rck-quality-chart">
              <app-echart :option="qualityChartOptions[index]" />
            </view>
            <text class="rck-quality-label">{{ item.label }}</text>
          </view>
        </view>
      </cockpit-panel-card>

      <cockpit-panel-card title-key="cockpit.envMonitoring">
        <view class="ck-env-metric-grid">
          <view
            v-for="item in envAirMetrics"
            :key="item.key"
            class="ck-env-metric-grid__cell"
          >
            <cockpit-env-metric-card :metric="item" />
          </view>
        </view>
      </cockpit-panel-card>
    </view>

    <view id="ck-anchor-material" class="rck-section-block">
      <cockpit-panel-card title-key="cockpit.rawMaterialInbound">
        <view class="rck-traffic-summary">
          <view class="rck-traffic-summary-item">
            <text class="rck-traffic-summary-label">{{
              $t('cockpit.trafficCumulativeLabel')
            }}</text>
            <view class="rck-traffic-summary-value-wrap">
              <text class="rck-traffic-summary-value">{{
                envTrafficSummary.totalTrips
              }}</text>
              <text class="rck-traffic-summary-unit">{{
                $t('cockpit.trafficTripUnit')
              }}</text>
            </view>
          </view>
          <view class="rck-traffic-summary-item">
            <text class="rck-traffic-summary-label">{{
              $t('cockpit.trafficInPlantLabel')
            }}</text>
            <view class="rck-traffic-summary-value-wrap">
              <text class="rck-traffic-summary-value">{{
                envTrafficSummary.inPlantValue
              }}</text>
              <text class="rck-traffic-summary-unit">{{
                envTrafficSummary.inPlantUnit
              }}</text>
            </view>
          </view>
        </view>
        <view
          v-for="row in envTrafficRank"
          :key="row.key"
          class="rck-traffic-row"
        >
          <view class="rck-traffic-rank">
            <image
              v-if="getOrderIcon(row.key)"
              class="rck-traffic-rank-img"
              :src="getOrderIcon(row.key)"
              mode="aspectFit"
            />
            <text v-else class="rck-traffic-rank-text">{{
              $t('cockpit.trafficTop', { rank: row.key })
            }}</text>
          </view>
          <view class="rck-traffic-row__content">
            <view class="rck-traffic-row__head">
              <text class="rck-traffic-name">{{ row.name }}</text>
              <text class="rck-traffic-value">{{ row.value }}</text>
            </view>
            <view class="rck-traffic-bar-wrap">
              <view
                class="rck-traffic-bar"
                :style="{ width: `${getTrafficBarWidth(row.value)}%` }"
              />
            </view>
          </view>
        </view>
      </cockpit-panel-card>
    </view>
  </view>
</template>

<script setup>
import { ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import AppEchart from '@/components/app-echart/app-echart.vue';
import CockpitSectionTabs from './cockpit-section-tabs.vue';
import CockpitSalesChartCard from './cockpit-sales-chart-card.vue';
import CockpitPanelCard from './cockpit-panel-card.vue';
import CockpitEnvMetricCard from './cockpit-env-metric-card.vue';
import {
  createQualityDonutOption,
  createSalesBarOption,
} from '../composables/use-cockpit-dashboard-charts.js';
import {
  COCKPIT_ASSETS,
  COCKPIT_ORDER_ICONS,
} from '../utils/cockpit-assets.js';
import {
  COCKPIT_SECTION_ANCHORS,
  COCKPIT_SECTION_TABS,
  ENV_AIR_METRICS,
  ENV_TRAFFIC_RANK,
  ENV_TRAFFIC_SUMMARY,
  EQUIPMENT_HEALTH,
  QUALITY_DONUTS,
  SALES_CHART_PRODUCTION,
  SALES_CHART_SALES,
  SALES_SUMMARY,
} from '../utils/cockpit-dashboard-mock.js';
import { getSalesChartMonths } from '../utils/cockpit-locale.js';

const { t } = useI18n();

const emit = defineEmits(['section-anchor']);

const sectionTabs = COCKPIT_SECTION_TABS;
const salesSummary = SALES_SUMMARY;
const equipmentHealth = EQUIPMENT_HEALTH;
const qualityDonuts = QUALITY_DONUTS;
const envAirMetrics = ENV_AIR_METRICS;
const envTrafficSummary = ENV_TRAFFIC_SUMMARY;
const envTrafficRank = ENV_TRAFFIC_RANK;

const activeSection = ref('sales');

const buildBarChartOption = () =>
  createSalesBarOption(
    getSalesChartMonths(t),
    SALES_CHART_PRODUCTION,
    SALES_CHART_SALES,
    {
      production: t('cockpit.legendProduction'),
      sales: t('cockpit.legendSalesVolume'),
    }
  );

const clinkerChartOption = ref(buildBarChartOption());
const cementChartOption = ref(buildBarChartOption());

const refreshSalesCharts = () => {
  const option = buildBarChartOption();
  clinkerChartOption.value = JSON.parse(JSON.stringify(option));
  cementChartOption.value = JSON.parse(JSON.stringify(option));
};

/** 语言切换时重建产销柱图 option（图例/月份轴文案依赖 i18n） */
watch(
  () => t('cockpit.chartMonth1'),
  () => {
    refreshSalesCharts();
  },
  { immediate: false }
);

const qualityChartOptions = ref(
  QUALITY_DONUTS.map(item =>
    JSON.parse(JSON.stringify(createQualityDonutOption(item.percent)))
  )
);

const maxTrafficValue = Math.max(
  ...ENV_TRAFFIC_RANK.map(item => Number(item.value) || 0),
  1
);

/** 进度条按相对最大值换算宽度；下限 8% 避免近零条目几乎不可见 */
const getTrafficBarWidth = value => {
  const num = Number(value) || 0;
  return Math.max(8, Math.round((num / maxTrafficValue) * 100));
};

const getOrderIcon = rank => COCKPIT_ORDER_ICONS[rank] || '';

/** 切换分类 Tab 时同步滚动到对应锚点区块 */
const onSectionTabClick = key => {
  activeSection.value = key;
  emit('section-anchor', COCKPIT_SECTION_ANCHORS[key] || '');
};
</script>

<style lang="scss" scoped>
@import '../utils/cockpit-dashboard-shared.scss';
</style>

