<template>
  <app-page-shell :title="$t('energy.energyEnergyOverview.24913f')" page-class="app-energy-page"
    header-class="app-energy-page__header" nav-tint-color="#2F2F2F" nav-title-align="left" @back="goBack">
    <template #nav-right>
      <view class="overview-line-trigger" @tap="showLinePicker = true">
        <text class="overview-line-trigger__text">{{ currentLineName || $t('energy.selectProductionLine') }}</text>
        <image class="overview-line-trigger__arrow" src="/static/image/common/down-arrow@2x.png" mode="aspectFit" />
      </view>
    </template>

    <template #header>
      <energy-filter-bar :show-selector="false" :selector-placeholder="$t('energy.selectProductionLine')"
        :date-text="currentDate" :tabs="timeTabs" :active-tab="activeTab" @selector-click="showLinePicker = true"
        @date-click="showDatePicker = true" @tab-change="onTimeTabChange" />
    </template>

    <!-- 模块一：企业能耗趋势 -->
    <energy-card :title="$t('energy.enterpriseEnergyTrend') + ' (kW·h/t)'" class="trend-card">
      <view class="kpi-row">
        <view class="kpi-box kpi-box-current">
          <text class="kpi-label">{{ $t('energy.currentPeriod') }}</text>
          <text class="kpi-val kpi-val-current">{{ kpiData.current || '-' }}</text>
        </view>
        <view class="kpi-box kpi-box-compare">
          <text class="kpi-label">{{ $t('energy.previousPeriod') }}</text>
          <view class="val-group">
            <text class="kpi-val">{{ kpiData.previous || '-' }}</text>
            <text :class="['kpi-rate', kpiData.previousRate >= 0 ? 'up' : 'down']">
              {{ kpiData.previousRate >= 0 ? '+' : '' }}{{ kpiData.previousRate || '-' }}%
            </text>
          </view>
        </view>
        <view class="kpi-box kpi-box-compare">
          <text class="kpi-label">{{ $t('energy.samePeriodLastYear') }}</text>
          <view class="val-group">
            <text class="kpi-val">{{ kpiData.yearOneYear || '-' }}</text>
            <text :class="['kpi-rate', kpiData.yearRate >= 0 ? 'up' : 'down']">
              {{ kpiData.yearRate >= 0 ? '+' : '' }}{{ kpiData.yearRate || '-' }}%
            </text>
          </view>
        </view>
      </view>

      <view class="chart-header">
        <text class="chart-title">{{ $t('energy.electricityConsumption') }}</text>
        <view class="chart-tools">
          <view v-for="(medium, idx) in mediumList" :key="idx"
            :class="['tool-icon', currentMediumId === medium.id ? 'active' : '']" @click="onMediumChange(medium)">
            <image :src="getMediumIcon(medium, currentMediumId === medium.id)" class="tool-img" mode="aspectFit" />
          </view>
        </view>
      </view>

      <view class="chart-container">
        <l-echart ref="trendChartRef"></l-echart>
      </view>
    </energy-card>

    <!-- 模块二：企业能源结构与列表 -->
    <EnergyOverviewStructureCard ref="structureCardRef" :list-data="listData" />

    <!-- 产线选择器 -->
    <u-picker :show="showLinePicker" :columns="lineColumns" @confirm="onLineConfirm" @cancel="showLinePicker = false" />

    <!-- 日期选择器 -->
    <u-picker :key="pickerKey" :show="showDatePicker" :columns="dateColumns" :defaultIndex="dateDefaultIndex"
      @confirm="onDateConfirm" @cancel="showDatePicker = false" />
  </app-page-shell>
</template>

<script setup>
import { useI18n } from 'vue-i18n';
import { ref, reactive, computed, nextTick, onBeforeUnmount } from 'vue';
import * as echarts from 'echarts';
import { userInfoStore } from '@/stores/user';
import AppPageShell from '@/components/app-page-shell/app-page-shell.vue';
import EnergyFilterBar from './components/EnergyFilterBar.vue';
import EnergyCard from './components/EnergyCard.vue';
import EnergyOverviewStructureCard from './components/EnergyOverviewStructureCard.vue';
import {
  buildEnergyDatePickerState,
  formatEnergyDisplayDate,
  parseEnergyPickerDate
} from '@/utils/energy-date-picker.js';
import { createTrendOption, createPieOption } from './composables/useEnergyOverviewCharts.js';
import { formatAxisLabel, generateXAxisData, getMediumIcon } from './utils/energy-overview.js';

const { t } = useI18n();

const userStore = userInfoStore();
const orgId = computed(() => userStore.userInfo?.currentOrgId || userStore.userInfo?.orgId || userStore.userInfo?.orgUnit?.id || '');

// 产线相关
const lineList = ref([]);
const currentLineName = ref('');
const currentObjId = ref('');
const showLinePicker = ref(false);
const lineColumns = computed(() => [lineList.value.map(item => item.name)]);

// 介质相关
const mediumList = ref([]);
const currentMediumId = ref('');

// 时间相关
const currentDate = ref('');
const timeTabs = ['日', '周', '月', '年'];
const activeTab = ref(0);
const currentDatetime = ref(0);
const sourceSpanCode = ref('DAY');
const showDatePicker = ref(false);
const pickerKey = ref(0);
const dateDefaultIndex = ref([0, 0, 0]);
const pickerTypeMap = ['day', 'week', 'month', 'year'];

const dateColumns = computed(() => {
  const pickerState = buildEnergyDatePickerState(
    pickerTypeMap[activeTab.value],
    new Date(currentDatetime.value || Date.now())
  );
  dateDefaultIndex.value = pickerState.defaultIndex;
  return pickerState.columns;
});

// KPI 与列表
const kpiData = reactive({
  current: 0,
  previous: 0,
  previousRate: 0,
  yearOneYear: 0,
  yearRate: 0
});

const listData = reactive([]);

// 图表
const trendChartRef = ref(null);
const structureCardRef = ref(null);
const trendOption = createTrendOption();
const pieOption = createPieOption();
let trendChart = null;
let isTrendChartIniting = false;

const goBack = () => { uni.navigateBack(); };

// 加载产线列表
const loadLineList = async () => {
  try {
    if (!orgId.value) return;
    const res = await uni.$API.energy.getAllLineAndGyd(orgId.value);
    lineList.value = res.data || [];
    if (lineList.value.length > 0) {
      currentLineName.value = lineList.value[0].name;
      currentObjId.value = lineList.value[0].id;
    }
  } catch (error) {
    console.error('加载产线列表失败:', error);
  }
};

// 加载介质列表
const loadMediumList = async () => {
  try {
    if (!currentObjId.value) return;
    const res = await uni.$API.energy.getMediumByObj(currentObjId.value, 'AREA');
    mediumList.value = res.data || [];
    currentMediumId.value = mediumList.value[0]?.id || '';
  } catch (error) {
    console.error('加载介质列表失败:', error);
  }
};

// 加载能源概览数据
const loadEnergyOverview = async () => {
  try {
    if (!currentMediumId.value || !currentObjId.value || !currentDatetime.value) return;

    const params = {
      datetime: currentDatetime.value,
      mediumId: currentMediumId.value,
      objId: currentObjId.value,
      objType: 'AREA',
      orgId: orgId.value,
      sourceSpanCode: sourceSpanCode.value
    };

    const res = await uni.$API.energy.getEnergyOverview(params);
    const data = res?.data || {};

    kpiData.current = 0;
    kpiData.previous = 0;
    kpiData.previousRate = 0;
    kpiData.yearOneYear = 0;
    kpiData.yearRate = 0;
    if (data.whole && data.whole.total) {
      const total = data.whole.total;
      const current = Number(total.current) || 0;
      const previous = Number(total.previous) || 0;
      const yearOneYear = Number(total.yearOneYear) || 0;
      kpiData.current = Number(current.toFixed(2));
      kpiData.previous = Number(previous.toFixed(2));
      kpiData.yearOneYear = Number(yearOneYear.toFixed(2));
      if (previous !== 0) {
        kpiData.previousRate = Number((((current - previous) / previous) * 100).toFixed(2));
      }
      if (yearOneYear !== 0) {
        kpiData.yearRate = Number((((current - yearOneYear) / yearOneYear) * 100).toFixed(2));
      }
    }

    updateChartData(data);
    updateListAndPie(data.parts);
  } catch (error) {
    console.error('加载能源概览数据失败:', error);
  }
};

// 更新趋势图数据
const updateChartData = (data) => {
  if (data.whole && data.whole.list && data.whole.list.length > 0) {
    trendOption.xAxis.data = data.whole.list.map(item => {
      return formatAxisLabel(new Date(item.gathertime), sourceSpanCode.value);
    });
    trendOption.series[0].data = data.whole.list.map(item =>
      Number((Number(item.value?.current) || 0).toFixed(2))
    );
    trendOption.series[1].data = data.whole.list.map(item =>
      Number((Number(item.value?.previous) || 0).toFixed(2))
    );
  } else {
    trendOption.xAxis.data = generateXAxisData(sourceSpanCode.value);
    trendOption.series[0].data = [];
    trendOption.series[1].data = [];
  }
  refreshTrendChart();
};

// 更新列表与饼图
const updateListAndPie = (parts) => {
  const rows = Array.isArray(parts) ? parts : [];
  listData.splice(0, listData.length, ...rows.map(item => {
    const current = Number(item.partData?.current) || 0;
    const previous = Number(item.partData?.previous) || 0;
    const maxVal = Math.max(current, previous, 1);
    return {
      name: item.partName,
      rate: previous !== 0 ? Number((((current - previous) / previous) * 100).toFixed(2)) : 0,
      isUp: current > previous,
      current: Number(current.toFixed(2)),
      prev: Number(previous.toFixed(2)),
      currentPercent: (current / maxVal * 100).toFixed(0),
      prevPercent: (previous / maxVal * 100).toFixed(0),
      unit: item.unit || ''
    };
  }));

  pieOption.series[0].data = rows.map(item => ({
    value: Number((Number(item.partData?.current) || 0).toFixed(2)),
    name: item.partName
  }));
  structureCardRef.value?.refreshPie(pieOption);
};

const refreshTrendChart = () => {
  nextTick(() => {
    setTimeout(() => {
      if (!trendChartRef.value) return;
      if (trendChart) {
        trendChart.setOption(trendOption, true);
        trendChart.resize();
        return;
      }
      if (isTrendChartIniting) return;
      isTrendChartIniting = true;
      trendChartRef.value.init(echarts, { devicePixelRatio: 1 }, chart => {
        trendChart = chart;
        isTrendChartIniting = false;
        chart.setOption(trendOption, true);
      }).catch(() => {
        isTrendChartIniting = false;
      });
    }, 100);
  });
};

const setDefaultDate = () => {
  const now = new Date();
  currentDatetime.value = now.getTime();
  currentDate.value = formatEnergyDisplayDate(now.getTime(), pickerTypeMap[activeTab.value]);
};

const onTimeTabChange = (index) => {
  activeTab.value = index;
  const spanCodes = ['DAY', 'WEEK', 'MONTH', 'YEAR'];
  sourceSpanCode.value = spanCodes[index];
  pickerKey.value++;
  updateDateDisplay();
  loadEnergyOverview();
};

const updateDateDisplay = () => {
  if (!currentDatetime.value || isNaN(currentDatetime.value)) return;
  currentDate.value = formatEnergyDisplayDate(currentDatetime.value, pickerTypeMap[activeTab.value]);
};

const onLineConfirm = (e) => {
  const selectedLine = lineList.value.find(item => item.name === e.value[0]);
  if (selectedLine) {
    currentLineName.value = selectedLine.name;
    currentObjId.value = selectedLine.id;
    loadMediumList().then(() => { loadEnergyOverview(); });
  }
  showLinePicker.value = false;
};

const onDateConfirm = (e) => {
  const selectedDate = parseEnergyPickerDate(pickerTypeMap[activeTab.value], e.value);
  if (isNaN(selectedDate.getTime())) {
    uni.showToast({ title: t('energy.energyEnergyCompare.13a4b3'), icon: 'none' });
    showDatePicker.value = false;
    return;
  }
  currentDatetime.value = selectedDate.getTime();
  updateDateDisplay();
  showDatePicker.value = false;
  loadEnergyOverview();
};

const onMediumChange = (medium) => {
  currentMediumId.value = medium.id;
  loadEnergyOverview();
};

const initPage = async () => {
  setDefaultDate();
  await loadLineList();
  await loadMediumList();
  await loadEnergyOverview();
};

onReady(() => {
  initPage();
});

onBeforeUnmount(() => {
  trendChart?.dispose?.();
  trendChart = null;
});
</script>

<style scoped lang="scss">
.overview-line-trigger {
  display: flex;
  align-items: center;
  gap: 8rpx;
  height: 64rpx;
  color: #2F2F2F;
  font-size: 30rpx;
}

.overview-line-trigger__text {
  max-width: 220rpx;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.overview-line-trigger__arrow {
  width: 28rpx;
  height: 28rpx;
}

.trend-card {
  margin-top: -30rpx;
  position: relative;
  z-index: 10;
}

.kpi-row {
  display: flex;
  gap: 16rpx;
  margin-bottom: 40rpx;
}

.kpi-box {
  display: flex;
  flex-direction: column;
  padding: 16rpx;
  gap: 8rpx;
  border-radius: 12rpx;
  border: 1rpx solid rgba(20, 86, 240, 0.05);
  background: var(--app-card-soft-gradient, linear-gradient(180deg, rgba(22, 119, 255, 0.07) 0%, rgba(255, 255, 255, 0.14) 100%));
}

.kpi-box-current {
  flex: 0.8;
  padding: 20rpx 16rpx;
  justify-content: center;
  align-items: center;
}

.kpi-box-compare {
  flex: 1.1;
}

.kpi-val-current {
  font-size: 40rpx;
  font-weight: 600;
  color: #1677FF;
}

.kpi-label {
  font-size: 24rpx;
  color: #2F2F2F;
}

.kpi-val {
  font-size: 32rpx;
  font-weight: 500;
  color: #2F2F2F;
}

.val-group {
  display: flex;
  align-items: baseline;
  gap: 8rpx;
}

.kpi-rate {
  font-size: 24rpx;

  &.up {
    color: #FC584E;
  }

  &.down {
    color: #10B981;
  }
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24rpx;
}

.chart-title {
  font-size: 24rpx;
  color: #2F2F2F;
}

.chart-tools {
  display: flex;
  padding: 4rpx;
  background: #F8F8F8;
  border-radius: 18rpx;
}

.tool-icon {
  padding: 4rpx 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 18rpx;

  &.active {
    background: #ffffff;
    box-shadow: none;
  }
}

.tool-img {
  width: 28rpx;
  height: 28rpx;
}

.chart-container {
  height: 400rpx;
}
</style>
