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
import {
  createEmptySafeCockpitData,
  loadSafeCockpitPageData,
} from '../utils/safe-cockpit-data.js';

const { t } = useI18n();

const pageLoading = ref(false);
const pageData = ref(createEmptySafeCockpitData());

async function loadPageData() {
  pageLoading.value = true;
  try {
    pageData.value = await loadSafeCockpitPageData();
  } catch (error) {
    console.error('[安全驾驶舱] 加载失败:', error);
    pageData.value = createEmptySafeCockpitData();
    uni.showToast({
      title: t('cockpit.safetyLoadFail'),
      icon: 'none',
    });
  } finally {
    pageLoading.value = false;
  }
}

onMounted(() => {
  loadPageData();
});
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
