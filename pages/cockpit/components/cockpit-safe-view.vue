<template>
  <view class="ck-safe-view">
    <view v-if="pageLoading" class="ck-safe-view__loading">
      <u-loading-icon mode="circle" size="42" />
    </view>

    <template v-else>
      <safe-risk-summary-card :summary="pageData.riskSummary" />
      <safe-today-overview-card :data="pageData.todayOverview" />
      <safe-monthly-work-bar-card :items="pageData.monthlyWorkStat" />
      <safe-hazard-inspection-card :data="pageData.hazardInspection" />
      <safe-dangerous-work-card :data="pageData.dangerousWork" />
      <safe-algorithm-alarm-card :items="pageData.algorithmAlarms" />
      <safe-alarm-trend-card :data="pageData.alarmTrend24h" />
    </template>
  </view>
</template>

<script setup>

import { onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import SafeRiskSummaryCard from './safe/safe-risk-summary-card.vue';
import SafeTodayOverviewCard from './safe/safe-today-overview-card.vue';
import SafeMonthlyWorkBarCard from './safe/safe-monthly-work-bar-card.vue';
import SafeHazardInspectionCard from './safe/safe-hazard-inspection-card.vue';
import SafeDangerousWorkCard from './safe/safe-dangerous-work-card.vue';
import SafeAlgorithmAlarmCard from './safe/safe-algorithm-alarm-card.vue';
import SafeAlarmTrendCard from './safe/safe-alarm-trend-card.vue';
import { COCKPIT_DEFAULT_DATE } from '../utils/cockpit-date.js';
import {
  createEmptySafeCockpitData,
  loadSafeCockpitPageData,
} from '../utils/safe-cockpit-data.js';

const props = defineProps({
  /** 与 header 日期同步，供 onMounted 首次加载使用 */
  selectedDate: {
    type: String,
    default: COCKPIT_DEFAULT_DATE,
  },
});

const { t } = useI18n();

const pageLoading = ref(false);
const pageData = ref(createEmptySafeCockpitData());

/** 首次挂载走 onMounted；产线/日期变更由父页 activeViewRef.init 调用 */
async function init(options = {}) {
  const selectedDate = options.selectedDate || props.selectedDate;
  pageLoading.value = true;
  try {
    pageData.value = await loadSafeCockpitPageData({ selectedDate });
  } catch (error) {
    console.error('[安全驾驶舱] 加载失败:', error);
    pageData.value = createEmptySafeCockpitData();
    showNoticeModal({
      title: t('cockpit.safetyLoadFail'),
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
.ck-safe-view {
  display: flex;
  flex-direction: column;
  min-height: 0;
  padding: 0 24rpx 32rpx;
  box-sizing: border-box;
}

.ck-safe-view__loading {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 400rpx;
}
</style>
