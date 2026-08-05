<template>
  <view class="detail-page">
    <custom-nav-bar :title="pageTitle" bg-color="#f5f7fb" @back="goBack" />

    <scroll-view class="detail-scroll" scroll-y>
      <view class="query-trigger-card" @click="openQueryPage">
        <view class="query-trigger-main">
          <text class="query-trigger-title">{{ pageTitle }}</text>
          <text class="query-trigger-subtitle">
            {{ activePeriodLabel }} · {{ startDateText }} - {{ endDateText }} · {{ activeGranLabel }}
          </text>
        </view>
        <view class="query-trigger-btn">{{ t('system.productionPanelQueryButton') }}</view>
      </view>

      <view class="chart-head-strip">
        <text class="chart-head-strip__title">{{ t('system.productionPanelChartTitle') }}</text>
        <text class="chart-head-strip__hint">{{ menuCode || '--' }}</text>
      </view>

      <view v-if="pageLoading" class="state-wrap">
        <u-loading-icon mode="circle" size="40"></u-loading-icon>
      </view>

      <view v-else-if="errorMessage" class="state-wrap">
        <u-empty mode="list" :text="errorMessage" margin-top="80"></u-empty>
      </view>

      <view v-else-if="!chartCards.length" class="state-wrap">
        <u-empty mode="list" :text="t('system.productionPanelNoChartData')" margin-top="80"></u-empty>
      </view>

      <view v-else class="chart-list">
        <production-panel-detail-chart-card
          v-for="card in chartCards"
          :key="card.key"
          :ref="el => setChartRef(el, card.key)"
          :card="card"
        />
      </view>

      <view class="safe-area-bottom"></view>
    </scroll-view>
  </view>
  <custom-global-modal />
</template>

<script setup>
import { useI18n } from 'vue-i18n';
import { useProductionPanelDetail } from './composables/useProductionPanelDetail.js';
import ProductionPanelDetailChartCard from './components/ProductionPanelDetailChartCard.vue';

const { t } = useI18n();

const {
  pageLoading,
  errorMessage,
  menuInfo,
  chartCards,
  hasReady,
  activePeriodKey,
  pageTitle,
  menuCode,
  startDateText,
  endDateText,
  activeGranLabel,
  activePeriodLabel,
  setChartRef,
  loadChartData,
  openQueryPage,
  handleQueryPageShow,
  decodeParam,
  readStoragePayload,
  clearStoragePayload,
  normalizeMenuPayload,
  getRangeByPeriod,
  startDate,
  endDate,
} = useProductionPanelDetail();

function goBack() {
  uni.navigateBack();
}

onLoad(options => {
  const menuKey = decodeParam(options?.menuKey || '');
  const storedMenu = normalizeMenuPayload(readStoragePayload(menuKey));
  const fallbackMenuCode = decodeParam(options?.menuCode || '');
  menuInfo.value = {
    ...storedMenu,
    menuCode: storedMenu.menuCode || storedMenu.menuNo || fallbackMenuCode,
  };
  if (menuKey) {
    clearStoragePayload(menuKey);
  }
  const defaultRange = getRangeByPeriod(activePeriodKey.value);
  startDate.value = defaultRange.start;
  endDate.value = defaultRange.end;
});

onReady(() => {
  hasReady.value = true;
  loadChartData();
});

onShow(() => {
  handleQueryPageShow();
});
</script>

<style lang="scss" scoped>
.detail-page {
  min-height: 100vh;
  background: #f5f7fb;
  display: flex;
  flex-direction: column;
}

.detail-scroll {
  flex: 1;
  height: 0;
}

.query-trigger-card {
  margin: 12px 12px 16px;
  padding: 14px;
  border-radius: 8px;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.query-trigger-main {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.query-trigger-title {
  color: #121e34;
  font-size: 18px;
  line-height: 26px;
  font-weight: 600;
}

.query-trigger-subtitle {
  color: #7d8bbb;
  font-size: 13px;
  line-height: 20px;
}

.query-trigger-btn {
  padding: 0 14px;
  min-height: 34px;
  border-radius: 999px;
  background: #edf5ff;
  color: #1778fd;
  font-size: 13px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.chart-head-strip {
  margin: 0 12px 12px;
  padding: 0 2px;
  display: flex;
  align-items: baseline;
  justify-content: space-between;
}

.chart-head-strip__title {
  color: #121e34;
  font-size: 15px;
  line-height: 22px;
  font-weight: 600;
}

.chart-head-strip__hint {
  color: #7d8bbb;
  font-size: 12px;
  line-height: 18px;
}

.state-wrap {
  padding: 24px 12px 0;
}

.chart-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 0 12px;
}

.safe-area-bottom {
  height: calc(24px + env(safe-area-inset-bottom));
}
</style>
