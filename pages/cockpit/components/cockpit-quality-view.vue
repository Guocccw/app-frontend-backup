<template>
  <view class="ck-quality-view">
    <view v-if="pageLoading" class="ck-quality-view__loading">
      <u-loading-icon mode="circle" size="42" />
    </view>

    <template v-else>
      <!-- 今日/昨日/本月：实心蓝选中，对齐质量驾驶舱 UI 稿 -->
      <view class="ck-view-filter-row">
        <cockpit-period-tabs
          variant="solid"
          :active-period="activePeriod"
          @update:active-period="onPeriodChange"
        />
      </view>

      <!-- 进厂 / 生料 / 熟料 / 水泥 / 出厂：点击切换下方详情区 -->
      <quality-process-stage-bar
        v-model:active-key="activeProcessKey"
        :tabs="pageData.processTabs"
      />

      <quality-rate-section
        :cards="pageData.rateCards"
        :active-period="activePeriod"
      />

      <!-- 按工序切换详情：生料/熟料/水泥/出厂专属面板；进厂走指标网格 -->
      <view :key="activeProcessKey" class="ck-quality-view__process-body">
        <quality-raw-meal-panel
          v-if="isRawMealProcess"
          :mill-tabs="pageData.rawMealMillTabs"
          :raw-meal-by-mill="pageData.rawMealByMill"
        />
        <quality-clinker-panel
          v-else-if="isClinkerProcess"
          :clinker-data="pageData.clinkerData"
          :spc-tabs="pageData.clinkerSpcTabs"
        />
        <quality-cement-panel
          v-else-if="isCementProcess"
          :mill-tabs="pageData.cementMillTabs"
          :grade-tabs="pageData.cementGradeTabs"
          :metric-tabs="pageData.cementMetricTabs"
          :spc-tabs="pageData.cementSpcTabs"
          :cement-by-mill="pageData.cementByMill"
        />
        <quality-outgoing-panel
          v-else-if="isOutgoingProcess"
          :grade-tabs="pageData.outgoingGradeTabs"
          :metric-tabs="pageData.outgoingMetricTabs"
          :spc-tabs="pageData.outgoingSpcTabs"
          :outgoing-data="pageData.outgoingData"
        />
        <quality-indicator-panel v-else :items="activeIndicators" />
      </view>
    </template>
  </view>
</template>

<script setup>

import { computed, onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import CockpitPeriodTabs from './cockpit-period-tabs.vue';
import QualityProcessStageBar from './quality/quality-process-stage-bar.vue';
import QualityRateSection from './quality/quality-rate-section.vue';
import QualityIndicatorPanel from './quality/quality-indicator-panel.vue';
import QualityRawMealPanel from './quality/quality-raw-meal-panel.vue';
import QualityClinkerPanel from './quality/quality-clinker-panel.vue';
import QualityCementPanel from './quality/quality-cement-panel.vue';
import QualityOutgoingPanel from './quality/quality-outgoing-panel.vue';
import { applyQualityCockpitLocale } from '@/locale/patches/quality-cockpit.js';
import {
  createEmptyQualityCockpitData,
  loadQualityCockpitPageData,
} from '../utils/cockpit-quality-mock.js';

defineProps({
  activePeriod: {
    type: String,
    default: 'today',
  },
});

const emit = defineEmits(['update:activePeriod']);

const { t, mergeLocaleMessage } = useI18n({ useScope: 'global' });

// JS 词条强制合并，绕过 App 端 cockpit.json 虚拟模块缓存
applyQualityCockpitLocale(mergeLocaleMessage);

const pageLoading = ref(false);
const pageData = ref(createEmptyQualityCockpitData());
/** 默认落在生料，对齐质量驾驶舱 UI 稿主场景 */
const activeProcessKey = ref('rawMeal');

const isRawMealProcess = computed(() => activeProcessKey.value === 'rawMeal');
const isClinkerProcess = computed(() => activeProcessKey.value === 'clinker');
const isCementProcess = computed(() => activeProcessKey.value === 'cement');
const isOutgoingProcess = computed(() => activeProcessKey.value === 'outgoing');

const activeIndicators = computed(() => {
  const map = pageData.value?.indicatorsByProcess || {};
  return map[activeProcessKey.value] || [];
});

const onPeriodChange = key => {
  emit('update:activePeriod', key);
};

/** 首次挂载 onMounted；产线变更由父页 activeViewRef.init 调用 */
async function init(options = {}) {
  pageLoading.value = true;
  try {
    pageData.value = await loadQualityCockpitPageData(options);
    const tabs = pageData.value?.processTabs || [];
    if (!tabs.some(item => item.key === activeProcessKey.value)) {
      activeProcessKey.value = tabs[0]?.key || 'rawMeal';
    }
  } catch (error) {
    console.error('[质量驾驶舱] 加载失败:', error);
    pageData.value = createEmptyQualityCockpitData();
    showNoticeModal({
      title: t('cockpit.qualityLoadFail'),
      icon: 'none',
    });
  } finally {
    pageLoading.value = false;
  }
}

onMounted(() => {
  init();
});

defineExpose({ init });
</script>

<style lang="scss" scoped>
@import '../utils/cockpit-tokens.scss';
@import '../utils/cockpit-view-filter-shared.scss';

.ck-quality-view {
  display: flex;
  flex-direction: column;
  min-height: 0;
  padding-bottom: 24rpx;
  box-sizing: border-box;
}

.ck-quality-view__loading {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 400rpx;
}

.ck-quality-view__process-body {
  display: flex;
  flex-direction: column;
  min-height: 0;
}
</style>
