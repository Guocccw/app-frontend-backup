<template>
  <app-page-shell
    :title="$t('energy.classPerformanceTitle')"
    page-class="app-energy-page energy-class-page"
    header-class="app-energy-page__header energy-class-page__header"
    nav-tint-color="#2F2F2F"
    nav-title-align="left"
    @back="goBack"
  >
    <template #nav-right>
      <custom-scope-trigger
        :text="currentScopeName"
        :placeholder="$t('common.selectProductionScope')"
        @click="showScopePicker = true"
      />
    </template>

    <template #header>
      <energy-filter-bar
        :show-selector="false"
        :date-text="currentDate"
        :tabs="timeTabs"
        :active-tab="activeTab"
        time-variant="solid"
        :date-emphasis="true"
        @date-click="showDatePicker = true"
        @tab-change="onTimeTabChange"
      />
    </template>

    <energy-card card-class="performance-card">
      <view class="chart-section">
        <view class="card-title">
          <text>{{ currentProjectName }}</text>
          <text v-if="tableData.length > 1" class="project-indicator">
            {{ currentProjectIndex + 1 }}/{{ tableData.length }}
          </text>
        </view>

        <view v-if="tableData.length === 0" class="chart-empty-state">
          <text class="empty-text">{{ $t('energy.classNoData') }}</text>
        </view>

        <view v-else class="chart-wrapper">
          <text
            v-if="tableData.length > 1"
            class="nav-arrow left"
            @click="() => switchProject(-1)"
            >&lt;</text
          >
          <view class="chart-container">
            <app-echart :option="barChartOption"></app-echart>
          </view>
          <text
            v-if="tableData.length > 1"
            class="nav-arrow right"
            @click="() => switchProject(1)"
            >&gt;</text
          >
        </view>
      </view>

      <view class="ranking-title">{{ $t('energy.classRankingTitle') }}</view>

      <view class="btn-group">
        <view
          :class="['btn-item', dateRangeType === 'lastMonth' ? 'active' : '']"
          @click="onDateRangeChange('lastMonth')"
        >
          {{ $t('energy.classLastMonth') }}</view
        >
        <view
          :class="['btn-item', dateRangeType === 'month' ? 'active' : '']"
          @click="onDateRangeChange('month')"
        >
          {{ $t('energy.classMonthData') }}</view
        >
        <view
          :class="['btn-item', dateRangeType === 'year' ? 'active' : '']"
          @click="onDateRangeChange('year')"
        >
          {{ $t('energy.classYearData') }}</view
        >
      </view>

      <EnergyClassPodiumCard :ranking-data="rankingData" />
      <EnergyClassTableCard :table-data="tableData" />
    </energy-card>

    <custom-scope-picker
      v-model:show="showScopePicker"
      :title="$t('common.selectProductionScope')"
      :options="scopeOptions"
      :selected-id="currentScopeId"
      :loading="scopeLoading"
      :error-text="scopeErrorText"
      :search-placeholder="$t('common.searchProductionScope')"
      @confirm="onScopeConfirm"
      @retry="loadAreaTree"
    />
    <app-date-single-picker
      v-model:show="showDatePicker"
      type="month"
      :allowed-types="['month']"
      :model-value="pickerDate"
      @confirm="onDateConfirm"
    />

    <float-image @click="onFloatImageClick" />
  </app-page-shell>
  <custom-global-modal />
</template>

<script setup>

import { useI18n } from 'vue-i18n';
import { ref, computed } from 'vue';
import { userInfoStore } from '@/stores/user.js';
import {
  AppDateSinglePicker,
  formatDateValue,
} from '@/components/common/date-picker';
import FloatImage from '@/components/float-image/float-image.vue';
import AppPageShell from '@/components/app-page-shell/app-page-shell.vue';
import AppEchart from '@/components/app-echart/app-echart.vue';
import EnergyFilterBar from './components/EnergyFilterBar.vue';
import EnergyCard from './components/EnergyCard.vue';
import EnergyClassPodiumCard from './components/EnergyClassPodiumCard.vue';
import EnergyClassTableCard from './components/EnergyClassTableCard.vue';
import {
  loadAreaTreeData,
  fetchTeamPerformance,
} from './composables/useEnergyClassData.js';
import { normalizeEnergyLineOptions } from './utils/energy-scope-selector.js';

const { t } = useI18n();
const userStore = userInfoStore();

const goBack = () => {
  uni.navigateBack();
};

const showScopePicker = ref(false);
const showDatePicker = ref(false);
const currentScopeName = ref('');
const currentScopeId = ref('');
const scopeLoading = ref(false);
const scopeErrorText = ref('');
const currentDate = ref('');
const activeTab = ref(1);
const timeTabs = computed(() => [
  t('energy.classTabDay'),
  t('energy.classTabMonth'),
]);
const areaList = ref([]);
const scopeOptions = computed(() => normalizeEnergyLineOptions(areaList.value));
const dateRangeType = ref('month');
const tableData = ref([]);
const currentProjectIndex = ref(0);
const rankingData = ref([]);

const selectedDateInfo = ref({
  year: new Date().getFullYear(),
  month: new Date().getMonth() + 1,
});
const pickerDate = computed(
  () =>
    new Date(selectedDateInfo.value.year, selectedDateInfo.value.month - 1, 1)
);

const currentProjectName = computed(() => {
  if (tableData.value.length > 0) {
    return (
      tableData.value[currentProjectIndex.value]?.project ||
      t('energy.classAssessProject')
    );
  }
  return t('energy.classAssessProject');
});

const barOption = {
  grid: { top: 20, left: 4, right: 4, bottom: 0, containLabel: true },
  xAxis: {
    type: 'category',
    data: [],
    axisLine: { lineStyle: { color: '#D3D3D3' } },
    axisTick: { show: false },
    axisLabel: {
      color: '#8993A2',
      fontSize: 12,
      margin: 8,
    },
  },
  yAxis: {
    type: 'value',
    splitNumber: 5,
    axisLine: { show: false },
    axisTick: { show: false },
    splitLine: {
      lineStyle: {
        color: '#D5DAE2',
        type: 'dashed',
      },
    },
    axisLabel: {
      color: '#8993A2',
      fontSize: 12,
    },
  },
  series: [
    {
      data: [],
      type: 'bar',
      barWidth: 12,
      itemStyle: {
        color: {
          type: 'linear',
          x: 0,
          y: 0,
          x2: 0,
          y2: 1,
          colorStops: [
            { offset: 0, color: '#4E7FF5' },
            { offset: 1, color: '#4BA7F5' },
          ],
        },
      },
    },
  ],
};
const barChartOption = ref(barOption);

const updateChart = data => {
  barOption.xAxis.data = data.map(item => item.name);
  barOption.series[0].data = data.map(item => {
    if (item.value === t('energy.classNotStarted') || item.value === null)
      return 0;
    return Number(item.value) || 0;
  });
  barChartOption.value = JSON.parse(JSON.stringify(barOption));
};

const loadAreaTree = async () => {
  scopeLoading.value = true;
  scopeErrorText.value = '';
  try {
    const areas = await loadAreaTreeData();
    areaList.value = areas;
    const firstScope = normalizeEnergyLineOptions(areas)[0];
    if (firstScope) {
      currentScopeName.value = firstScope.name;
      currentScopeId.value = firstScope.id;
    } else {
      currentScopeName.value = '';
      currentScopeId.value = '';
    }
  } catch (error) {
    console.error('[班组绩效] 加载区域设备树失败:', error);
    areaList.value = [];
    scopeErrorText.value = t('common.loadFailed');
  } finally {
    scopeLoading.value = false;
  }
};

const loadTeamPerformance = async () => {
  try {
    const result = await fetchTeamPerformance(
      currentScopeId.value,
      dateRangeType.value,
      selectedDateInfo.value
    );

    if (result.tableData.length > 0) {
      tableData.value = result.tableData;
      currentProjectIndex.value = 0;
      const firstRow = tableData.value[0];
      const headers = Object.keys(firstRow).filter(key => key !== 'project');
      const chartData = headers.map(header => ({
        name: header,
        value: firstRow[header],
      }));
      updateChart(chartData);
    }

    if (result.rankingData.length > 0) {
      rankingData.value = result.rankingData;
    }
  } catch (error) {
    console.error('[班组绩效] 加载班组绩效数据失败:', error);
  }
};

const updateDateDisplay = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  selectedDateInfo.value = { year, month };

  if (activeTab.value === 0) {
    currentDate.value = `${year}-${String(month).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  } else {
    currentDate.value = `${year}-${String(month).padStart(2, '0')}`;
  }
};

const onTimeTabChange = index => {
  activeTab.value = index;
  updateDateDisplay();
  loadTeamPerformance();
};

const onScopeConfirm = ({ node }) => {
  currentScopeName.value = node.name;
  currentScopeId.value = node.id;
  loadTeamPerformance();
};

const onDateConfirm = ({ date }) => {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  selectedDateInfo.value = { year, month };

  currentDate.value = formatDateValue(
    date,
    activeTab.value === 0 ? 'YYYY-MM-01' : 'YYYY-MM'
  );

  showDatePicker.value = false;
  loadTeamPerformance();
};

const onDateRangeChange = type => {
  dateRangeType.value = type;
  const { year, month } = selectedDateInfo.value;

  if (type === 'lastMonth') {
    const lastMonth = month - 1;
    const lastMonthYear = lastMonth === 0 ? year - 1 : year;
    const lastMonthValue = lastMonth === 0 ? 12 : lastMonth;
    currentDate.value = `${lastMonthYear}-${String(lastMonthValue).padStart(2, '0')}`;
  } else if (type === 'month') {
    currentDate.value = `${year}-${String(month).padStart(2, '0')}`;
  } else if (type === 'year') {
    currentDate.value = t('energy.dateTextYear', { year });
  }

  loadTeamPerformance();
};

const switchProject = direction => {
  if (tableData.value.length <= 1) return;
  currentProjectIndex.value += direction;
  if (currentProjectIndex.value < 0) {
    currentProjectIndex.value = tableData.value.length - 1;
  } else if (currentProjectIndex.value >= tableData.value.length) {
    currentProjectIndex.value = 0;
  }
  updateCurrentProjectChart();
};

const updateCurrentProjectChart = () => {
  const currentProject = tableData.value[currentProjectIndex.value];
  if (!currentProject) return;
  const headers = Object.keys(currentProject).filter(key => key !== 'project');
  const chartData = headers.map(header => ({
    name: header,
    value: currentProject[header],
  }));
  updateChart(chartData);
};

const onFloatImageClick = () => {
  showNoticeModal({
    title: t('energy.classFanRuanPending'),
    icon: 'none',
  });
};

onLoad(() => {
  updateDateDisplay();
  loadAreaTree().then(() => {
    loadTeamPerformance();
  });
});
</script>

<style scoped lang="scss">
.energy-class-page {
  padding-bottom: 40rpx;
}

:deep(.energy-class-page__header) {
  padding-bottom: 12rpx;
}

:deep(.performance-card) {
  min-height: 1280rpx;
  margin-bottom: 0;
  padding: 24rpx 24rpx 40rpx;
  border-radius: 16rpx;
  background: #ffffff;
  box-sizing: border-box;
  position: relative;
  z-index: 2;
}

.chart-section {
  min-width: 0;
}

.card-title {
  min-height: 40rpx;
  font-size: 30rpx;
  line-height: 40rpx;
  font-weight: 600;
  color: #333333;
  display: flex;
  align-items: center;
  justify-content: space-between;

  .project-indicator {
    font-size: 24rpx;
    font-weight: 400;
    color: #8993a2;
    margin-left: 16rpx;
  }
}

.chart-empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 280rpx;

  .empty-text {
    font-size: 24rpx;
    line-height: 36rpx;
    color: #999999;
    text-align: center;
  }
}

.chart-wrapper {
  display: flex;
  align-items: center;
  height: 280rpx;
  position: relative;

  .nav-arrow {
    color: #ccc;
    font-size: 40rpx;
    cursor: pointer;
    user-select: none;
    flex-shrink: 0;
    line-height: 1;

    &:active {
      color: #1e81ff;
    }

    &.left {
      order: -1;
    }

    &.right {
      order: 1;
    }
  }

  .chart-container {
    width: 100%;
    height: 100%;
    min-width: 0;
  }
}

.ranking-title {
  margin-top: 24rpx;
  color: #333333;
  font-size: 30rpx;
  font-weight: 600;
  line-height: 40rpx;
}

.btn-group {
  display: flex;
  gap: 24rpx;
  margin-top: 24rpx;

  .btn-item {
    display: flex;
    flex: 1;
    align-items: center;
    justify-content: center;
    min-width: 0;
    height: 56rpx;
    padding: 0 16rpx;
    background: #f7f7f7;
    border-radius: 28rpx;
    box-sizing: border-box;
    color: #333333;
    font-size: 28rpx;
    font-weight: 500;
    line-height: 40rpx;

    &.active {
      background: #1677ff;
      color: #ffffff;
    }
  }
}
</style>
