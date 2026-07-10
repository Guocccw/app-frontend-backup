<template>
  <cockpit-dashboard-layout
    :title="$t('ehs.cockpit.pageTitle')"
    @back="goBack"
  >
    <view v-if="pageLoading" class="loading-wrap">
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
  </cockpit-dashboard-layout>
</template>

<script setup>
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import CockpitDashboardLayout from '@/pages/device-ledger/components/cockpit-dashboard-layout.vue';
import SafeRiskSummaryCard from './components/safe-risk-summary-card.vue';
import SafeTodayOverviewCard from './components/safe-today-overview-card.vue';
import SafeMonthlyWorkBarCard from './components/safe-monthly-work-bar-card.vue';
import SafeHazardInspectionCard from './components/safe-hazard-inspection-card.vue';
import SafeDangerousWorkCard from './components/safe-dangerous-work-card.vue';
import SafeAlgorithmAlarmCard from './components/safe-algorithm-alarm-card.vue';
import SafeAlarmTrendCard from './components/safe-alarm-trend-card.vue';
import {
  createEmptySafeCockpitData,
  loadSafeCockpitPageData,
} from './utils/safe-cockpit-data.js';

const { t } = useI18n();

const pageLoading = ref(false);
const pageData = ref(createEmptySafeCockpitData());

function goBack() {
  uni.navigateBack({
    fail: () => {
      uni.switchTab({ url: '/pages/home/home' });
    },
  });
}

async function loadPageData() {
  pageLoading.value = true;
  try {
    pageData.value = await loadSafeCockpitPageData();
  } catch (error) {
    console.error('[安全驾驶舱] 加载失败:', error);
    pageData.value = createEmptySafeCockpitData();
    uni.showToast({
      title: t('ehs.cockpit.loadFail'),
      icon: 'none',
    });
  } finally {
    pageLoading.value = false;
  }
}
onLoad(() => {
  loadPageData();
});
</script>

<style lang="scss" scoped>
.loading-wrap {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 400rpx;
}
</style>
