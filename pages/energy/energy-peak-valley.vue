<template>
  <app-page-shell
    :title="$t('energy.energyEnergyPeakValley.7c5881')"
    page-class="app-energy-page"
    header-class="app-energy-page__header"
    nav-tint-color="#2F2F2F"
    nav-title-align="left"
    @back="goBack"
  >
    <template #nav-right>
      <view class="peak-line-trigger" @tap="showLinePicker = true">
        <text class="peak-line-trigger__text">{{ currentLineName || $t('energy.selectProductionLine') }}</text>
        <image class="peak-line-trigger__arrow" src="/static/image/common/down-arrow@2x.png" mode="aspectFit" />
      </view>
    </template>

    <template #header>
      <energy-filter-bar
        :show-selector="false"
        :selector-placeholder="$t('energy.selectProductionLine')"
        :date-text="currentDate"
        :tabs="timeTabs"
        :active-tab="activeTab"
        @selector-click="showLinePicker = true"
        @date-click="showDatePicker = true"
        @tab-change="onTimeTabChange"
      />
    </template>

    <energy-peak-valley-summary-card
      ref="summaryCardRef"
      :elect-cost-data="electCostData"
      :stats-cards="statsCards"
      :format-number="formatNumber"
    />
    <energy-peak-valley-charts-card ref="chartsCardRef" />
    <energy-peak-valley-rank-card
      :price-rank-list="priceRankList"
      :format-number="formatNumber"
    />

    <!-- 产线选择器 -->
    <u-picker
      :show="showLinePicker"
      :columns="lineColumns"
      @confirm="onLineConfirm"
      @cancel="showLinePicker = false"
    />

    <!-- 日期选择器 -->
    <u-picker
      :key="pickerKey"
      :show="showDatePicker"
      :columns="dateColumns"
      :defaultIndex="dateDefaultIndex"
      @confirm="onDateConfirm"
      @cancel="showDatePicker = false"
    />

    <!-- 可拖动的悬浮图片 -->
    <float-image @click="onFloatImageClick" />
  </app-page-shell>
</template>

<script setup>
import { useI18n } from 'vue-i18n';

import { computed, ref } from 'vue';
import { userInfoStore } from '@/stores/user';
import FloatImage from '@/components/float-image/float-image.vue';
import AppPageShell from '@/components/app-page-shell/app-page-shell.vue';
import EnergyFilterBar from './components/EnergyFilterBar.vue';
import EnergyPeakValleyChartsCard from './components/EnergyPeakValleyChartsCard.vue';
import EnergyPeakValleyRankCard from './components/EnergyPeakValleyRankCard.vue';
import EnergyPeakValleySummaryCard from './components/EnergyPeakValleySummaryCard.vue';
import { useEnergyPeakValleyCharts } from './composables/useEnergyPeakValleyCharts.js';
import { useEnergyPeakValleyData } from './composables/useEnergyPeakValleyData.js';
import {
  buildEnergyDatePickerState,
  formatEnergyDisplayDate,
  parseEnergyPickerDate,
} from '@/utils/energy-date-picker.js';
import { formatNumber } from './utils/energy-peak-valley.js';
const { t } = useI18n();

const userStore = userInfoStore();
const orgId = computed(() => userStore.userInfo?.currentOrgId || '');

const showLinePicker = ref(false);
const showDatePicker = ref(false);
const pickerKey = ref(0);
const dateDefaultIndex = ref([0, 0, 0]);
const summaryCardRef = ref(null);
const chartsCardRef = ref(null);
const currentDate = ref('');
const activeTab = ref(0);
const currentDatetime = ref(0);
const sourceSpanCode = ref('DAY');
const timeTabs = ['日', '月'];
const activePickerType = computed(() =>
  activeTab.value === 0 ? 'day' : 'month'
);

// 日期选择器列数据
const dateColumns = computed(() => {
  const pickerState = buildEnergyDatePickerState(
    activePickerType.value,
    new Date(currentDatetime.value || Date.now())
  );
  dateDefaultIndex.value = pickerState.defaultIndex;
  return pickerState.columns;
});

const chartActions = {};
const {
  currentLineName,
  currentObjId,
  lineColumns,
  electCostData,
  electricDetail,
  statsCards,
  priceRankList,
  loadLineList,
  loadData,
  onLineConfirm: confirmLine,
} = useEnergyPeakValleyData({
  t,
  orgId,
  activeTab,
  currentDatetime,
  sourceSpanCode,
  charts: chartActions,
});

const charts = useEnergyPeakValleyCharts({
  electCostData,
  electricDetail,
  sourceSpanCode,
  summaryCardRef,
  chartsCardRef,
});
Object.assign(chartActions, charts);

const goBack = () => {
  uni.navigateBack();
};

// 设置默认日期为今天
const setDefaultDate = () => {
  const now = new Date();
  currentDatetime.value = now.getTime();
  currentDate.value = formatEnergyDisplayDate(
    now.getTime(),
    activePickerType.value
  );
};

// 产线选择确认
const onLineConfirm = e => {
  confirmLine(e);
  showLinePicker.value = false;
};

// 日期选择确认
const onDateConfirm = e => {
  const selectedDate = parseEnergyPickerDate(activePickerType.value, e.value);
  if (isNaN(selectedDate.getTime())) {
    uni.showToast({
      title: t('energy.energyEnergyCompare.13a4b3'),
      icon: 'none',
    });
    showDatePicker.value = false;
    return;
  }

  currentDatetime.value = selectedDate.getTime();
  updateDateDisplay();
  showDatePicker.value = false;
  loadData();
};

// 更新日期显示
const updateDateDisplay = () => {
  if (!currentDatetime.value || isNaN(currentDatetime.value)) return;
  currentDate.value = formatEnergyDisplayDate(
    currentDatetime.value,
    activePickerType.value
  );
};

// 切换时间维度
const onTimeTabChange = index => {
  activeTab.value = index;
  const spanCodes = ['DAY', 'MONTH'];
  sourceSpanCode.value = spanCodes[index];
  pickerKey.value++;
  updateDateDisplay();
  loadData();
};

// 页面初始化
const initPage = async () => {
  await loadLineList();
  setDefaultDate();
  charts.initCharts();
  await loadData();
};

// 悬浮图片点击事件
const onFloatImageClick = () => {
  if (!currentObjId.value) {
    uni.showToast({ title: t('energy.selectProductionLine'), icon: 'none' });
    return;
  }
  uni.navigateTo({
    url: `/pages/energy/energy-peak-account?nodeId=${encodeURIComponent(currentObjId.value)}&nodeType=AREA&lineName=${encodeURIComponent(currentLineName.value)}`,
  });
};

onReady(() => {
  initPage();
});
</script>

<style scoped lang="scss">
.peak-line-trigger {
  display: flex;
  align-items: center;
  gap: 8rpx;
  height: 64rpx;
  color: #2F2F2F;
  font-size: 30rpx;
}

.peak-line-trigger__text {
  max-width: 240rpx;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.peak-line-trigger__arrow {
  width: 28rpx;
  height: 28rpx;
}
</style>
