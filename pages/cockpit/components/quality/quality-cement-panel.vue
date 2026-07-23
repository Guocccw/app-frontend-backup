<template>
  <view class="ck-quality-cement">
    <!-- 1# / 2# 磨机：描边选中，对齐 UI 稿 -->
    <view class="ck-quality-cement__mills">
      <cockpit-period-tabs
        variant="process"
        :tabs="millTabs"
        :active-key="activeMillKey"
        @update:active-key="onMillChange"
      />
    </view>

    <!-- 品种 / 类别胶囊：实心蓝选中（P·O 42.5 / 42.5R / 润滑 / 维修） -->
    <view class="ck-quality-cement__grades">
      <cockpit-period-tabs
        variant="solid"
        :tabs="gradeTabs"
        :active-key="activeGradeKey"
        @update:active-key="onGradeChange"
      />
    </view>

    <quality-indicator-panel
      :items="millData.indicators"
      :subtitle="indicatorSubtitle"
      :columns="3"
    />

    <quality-blend-scheme-card
      :blend="millData.blend"
      :subtitle="blendSubtitle"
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
          class="ck-quality-cement__spc-item"
        >
          <text class="ck-quality-cement__spc-label">{{ item.label }}</text>
          <text class="ck-quality-cement__spc-value">{{ item.value }}</text>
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
  QUALITY_CEMENT_BY_MILL,
  QUALITY_CEMENT_GRADE_TABS,
  QUALITY_CEMENT_METRIC_TABS,
  QUALITY_CEMENT_MILL_TABS,
  QUALITY_CEMENT_SPC_TABS,
} from '../../utils/cockpit-quality-mock.js';
import { buildQualitySpcMetaItems } from '../../utils/cockpit-quality-i18n.js';
import {
  cloneChartOption,
  createQualityFcaoTrendOption,
  createQualitySpcOption,
} from '../../composables/use-cockpit-quality-charts.js';

const props = defineProps({
  millTabs: {
    type: Array,
    default: () => QUALITY_CEMENT_MILL_TABS,
  },
  gradeTabs: {
    type: Array,
    default: () => QUALITY_CEMENT_GRADE_TABS,
  },
  metricTabs: {
    type: Array,
    default: () => QUALITY_CEMENT_METRIC_TABS,
  },
  spcTabs: {
    type: Array,
    default: () => QUALITY_CEMENT_SPC_TABS,
  },
  cementByMill: {
    type: Object,
    default: () => QUALITY_CEMENT_BY_MILL,
  },
});

const { t, locale } = useI18n();

const activeMillKey = ref('mill1');
const activeGradeKey = ref('po425');
/** 品质趋势默认「比表」，对齐 UI 稿 */
const activeTrendKey = ref('surfaceArea');
/** SPC 默认「SO₃」，对齐 UI 稿 */
const activeSpcKey = ref('so3');

const millData = computed(() => {
  const map = props.cementByMill || {};
  return (
    map[activeMillKey.value] ||
    map.mill1 || {
      indicators: [],
      blend: { segments: [] },
      trendByMetric: {},
      spcByMetric: {},
    }
  );
});

const indicatorSubtitle = computed(() =>
  t('cockpit.qualityCementIndicatorSubtitle')
);

/** 配比副标题：水泥配比·水泥磨·品种（磨机 Tab 文案与稿面生料磨区分） */
const blendSubtitle = computed(() => {
  const millName = t(
    activeMillKey.value === 'mill2'
      ? 'cockpit.qualityTagCementMill2'
      : 'cockpit.qualityTagCementMill1'
  );
  const gradeTab = (props.gradeTabs || []).find(
    item => item.key === activeGradeKey.value
  );
  const gradeName = gradeTab?.labelKey ? t(gradeTab.labelKey) : '';
  return t('cockpit.qualityCementBlendSubtitle', {
    mill: millName,
    grade: gradeName,
  });
});

const activeTrend = computed(() => {
  const map = millData.value?.trendByMetric || {};
  return map[activeTrendKey.value] || map.surfaceArea || {};
});

const activeSpc = computed(() => {
  const map = millData.value?.spcByMetric || {};
  return map[activeSpcKey.value] || map.so3 || {};
});

const trendOption = ref({});
const spcOption = ref({});

const spcMetaItems = computed(() =>
  buildQualitySpcMetaItems(activeSpc.value, t)
);

/** 磨机 / 指标 Tab / 语言变化后重建图表 */
function refreshCharts() {
  const trend = activeTrend.value || {};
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

const onMillChange = key => {
  activeMillKey.value = key;
};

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
    activeMillKey.value,
    activeGradeKey.value,
    activeTrendKey.value,
    activeSpcKey.value,
    props.cementByMill,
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

.ck-quality-cement {
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.ck-quality-cement__mills {
  padding: 8rpx $cockpitPagePad 0;
  box-sizing: border-box;
}

.ck-quality-cement__grades {
  padding: 16rpx $cockpitPagePad 0;
  box-sizing: border-box;
  overflow-x: auto;
}

.ck-quality-cement__spc-item {
  display: flex;
  flex-direction: row;
  align-items: baseline;
  gap: 8rpx;
  min-width: calc(50% - 12rpx);
}

.ck-quality-cement__spc-label {
  font-size: $app-font-size-sm;
  line-height: 32rpx;
  color: $selectColor;
}

.ck-quality-cement__spc-value {
  font-size: $app-font-size-base;
  line-height: 34rpx;
  font-weight: 600;
  color: $textColor;
}
</style>
