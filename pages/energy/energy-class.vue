<template>
  <app-page-shell
    :title="$t('energy.energyEnergyClass.0080c5')"
    page-class="app-energy-page energy-class-page"
    header-class="app-energy-page__header energy-class-page__header"
    nav-tint-color="#2F2F2F"
    @back="goBack"
  >
    <template #nav-right>
      <view class="nav-selector" @click="showDeptPicker = true">
        <text class="nav-selector__text">{{ currentDeptName || $t('energy.energyEnergyClass.f7ce74') }}</text>
        <text class="nav-selector__arrow">⌄</text>
      </view>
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

    <energy-card card-class="chart-card">
      <view class="card-title">
        <text>{{ currentProjectName }}</text>
        <text v-if="tableData.length > 1" class="project-indicator">({{ currentProjectIndex + 1 }}/{{ tableData.length }})</text>
      </view>

      <view v-if="tableData.length === 0" class="empty-state">
        <image class="empty-icon" src="/static/image/home/empty.png" mode="aspectFit" />
        <text class="empty-text">{{ $t('energy.energyEnergyClass.6141ee') }}</text>
      </view>

      <view v-else class="chart-wrapper">
        <text v-if="tableData.length > 1" class="nav-arrow left" @click="() => switchProject(-1)">&lt;</text>
        <view class="chart-container">
          <l-echart ref="barChartRef"></l-echart>
        </view>
        <text v-if="tableData.length > 1" class="nav-arrow right" @click="() => switchProject(1)">&gt;</text>
      </view>

      <view v-if="tableData.length > 0" class="btn-group">
        <view :class="['btn-item', dateRangeType === 'lastMonth' ? 'active' : '']"
          @click="onDateRangeChange('lastMonth')">
          {{ $t('energy.energyEnergyClass.0d28d4') }}</view>
        <view :class="['btn-item', dateRangeType === 'month' ? 'active' : '']" @click="onDateRangeChange('month')">
          {{ $t('energy.energyEnergyClass.e7d600') }}</view>
        <view :class="['btn-item', dateRangeType === 'year' ? 'active' : '']" @click="onDateRangeChange('year')">
          {{ $t('energy.energyEnergyClass.e29f12') }}</view>
      </view>
    </energy-card>

    <EnergyClassPodiumCard :ranking-data="rankingData" />
    <EnergyClassTableCard :table-data="tableData" />

    <u-picker :show="showDeptPicker" :columns="deptColumns" @confirm="onDeptConfirm" @cancel="showDeptPicker = false" />
    <u-picker :show="showDatePicker" :columns="dateColumns" @confirm="onDateConfirm" @cancel="showDatePicker = false" />

    <float-image @click="onFloatImageClick" />
  </app-page-shell>
</template>

<script setup>
import { useI18n } from 'vue-i18n';
import { ref, computed, nextTick, onMounted } from 'vue';
import * as echarts from 'echarts';
import { userInfoStore } from '@/stores/user.js';
import FloatImage from '@/components/float-image/float-image.vue';
import AppPageShell from '@/components/app-page-shell/app-page-shell.vue';
import EnergyFilterBar from './components/EnergyFilterBar.vue';
import EnergyCard from './components/EnergyCard.vue';
import EnergyClassPodiumCard from './components/EnergyClassPodiumCard.vue';
import EnergyClassTableCard from './components/EnergyClassTableCard.vue';
import { buildEnergyDatePickerState } from '@/utils/energy-date-picker.js';
import { loadAreaTreeData, fetchTeamPerformance } from './composables/useEnergyClassData.js';

const { t } = useI18n();
const userStore = userInfoStore();

const goBack = () => { uni.navigateBack(); };

const showDeptPicker = ref(false);
const showDatePicker = ref(false);
const currentDeptName = ref('');
const currentDeptId = ref('');
const currentDate = ref('');
const activeTab = ref(1);
const timeTabs = ['日', '月'];
const deptColumns = ref([[]]);
const dateColumns = ref([[], []]);
const areaList = ref([]);
const dateRangeType = ref('month');
const tableData = ref([]);
const currentProjectIndex = ref(0);
const rankingData = ref([]);

const selectedDateInfo = ref({
  year: new Date().getFullYear(),
  month: new Date().getMonth() + 1
});

const currentProjectName = computed(() => {
  if (tableData.value.length > 0) {
    return tableData.value[currentProjectIndex.value]?.project || t('energy.energyEnergyClass.351053');
  }
  return t('energy.energyEnergyClass.351053');
});

const barChartRef = ref(null);
const barOption = {
  grid: { top: '10%', left: '3%', right: '3%', bottom: '10%', containLabel: true },
  xAxis: {
    type: 'category',
    data: [],
    axisLine: { lineStyle: { color: '#EEEEEE' } },
    axisTick: { show: false },
    axisLabel: { color: '#666' }
  },
  yAxis: {
    type: 'value',
    splitLine: { lineStyle: { type: 'dashed' } },
    axisLabel: { show: false }
  },
  series: [{
    data: [],
    type: 'bar',
    barWidth: '30%',
    itemStyle: { color: '#4A90E2', borderRadius: [4, 4, 0, 0] }
  }]
};

const initChart = () => {
  nextTick(() => {
    if (barChartRef.value) {
      barChartRef.value.init(echarts, chart => { chart.setOption(barOption); });
    }
  });
};

const updateChart = (data) => {
  barOption.xAxis.data = data.map(item => item.name);
  barOption.series[0].data = data.map(item => {
    if (item.value === t('energy.energyEnergyClass.43543c') || item.value === null) return 0;
    return Number(item.value) || 0;
  });
  nextTick(() => {
    if (barChartRef.value) {
      barChartRef.value.init(echarts, chart => { chart.setOption(barOption); });
    }
  });
};

const loadAreaTree = async () => {
  try {
    const areas = await loadAreaTreeData();
    if (areas.length > 0) {
      areaList.value = areas;
      deptColumns.value = [areas.map(a => a.name)];
      currentDeptName.value = areas[0].name;
      currentDeptId.value = areas[0].id;
    }
  } catch (error) {
    console.error('[班组绩效] 加载区域设备树失败:', error);
  }
};

const loadTeamPerformance = async () => {
  try {
    const result = await fetchTeamPerformance(
      currentDeptId.value,
      dateRangeType.value,
      selectedDateInfo.value
    );

    if (result.tableData.length > 0) {
      tableData.value = result.tableData;
      currentProjectIndex.value = 0;
      const firstRow = tableData.value[0];
      const headers = Object.keys(firstRow).filter(key => key !== 'project');
      const chartData = headers.map(header => ({ name: header, value: firstRow[header] }));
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

  const { columns } = buildEnergyDatePickerState('month', now);
  dateColumns.value = columns;
};

const onTimeTabChange = (index) => {
  activeTab.value = index;
  updateDateDisplay();
  loadTeamPerformance();
};

const onDeptConfirm = (e) => {
  const selected = areaList.value.find(a => a.name === e.value[0]);
  if (selected) {
    currentDeptName.value = selected.name;
    currentDeptId.value = selected.id;
    showDeptPicker.value = false;
    loadTeamPerformance();
  }
};

const onDateConfirm = (e) => {
  const year = parseInt(e.value[0].replace('年', ''));
  const month = parseInt(e.value[1].replace('月', ''));
  selectedDateInfo.value = { year, month };

  if (activeTab.value === 0) {
    currentDate.value = `${year}-${String(month).padStart(2, '0')}-01`;
  } else {
    currentDate.value = `${year}-${String(month).padStart(2, '0')}`;
  }

  showDatePicker.value = false;
  loadTeamPerformance();
};

const onDateRangeChange = (type) => {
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
    currentDate.value = `${year}年`;
  }

  loadTeamPerformance();
};

const switchProject = (direction) => {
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
  const chartData = headers.map(header => ({ name: header, value: currentProject[header] }));
  updateChart(chartData);
};

const onFloatImageClick = () => {
  uni.navigateTo({
    url: `/pages/energy/energy-class-detail?nodeId=${currentDeptId.value}&nodeType=AREA&lineName=${encodeURIComponent(currentDeptName.value)}`
  });
};

onLoad(() => {
  updateDateDisplay();
  loadAreaTree().then(() => { loadTeamPerformance(); });
});

onMounted(() => {
  initChart();
});
</script>

<style scoped lang="scss">
.energy-class-page {
  padding-bottom: 32rpx;
}

.energy-class-page__header {
  padding-bottom: 92rpx;
}

:deep(.chart-card) {
  margin-top: -54rpx;
  margin-bottom: 20rpx;
  border-radius: 16rpx;
  background: #ffffff;
  position: relative;
  z-index: 2;
}

.nav-selector {
  display: inline-flex;
  align-items: center;
  gap: 8rpx;
  max-width: 260rpx;
  height: 56rpx;
  padding: 0 16rpx 0 20rpx;
  color: #2F2F2F;
  box-sizing: border-box;
}

.nav-selector__text {
  min-width: 0;
  font-size: 26rpx;
  line-height: 36rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.nav-selector__arrow {
  flex: none;
  font-size: 38rpx;
  line-height: 1;
  transform: translateY(-6rpx);
}

.card-title {
  font-size: 28rpx;
  font-weight: 600;
  color: #2F2F2F;
  margin-bottom: 26rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;

  .project-indicator {
    font-size: 24rpx;
    font-weight: 400;
    color: #999;
    margin-left: 16rpx;
  }
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80rpx 0;
  min-height: 300rpx;

  .empty-icon {
    width: 200rpx;
    height: 200rpx;
    margin-bottom: 24rpx;
    opacity: 0.5;
  }

  .empty-text {
    font-size: 26rpx;
    color: #999;
    text-align: center;
  }
}

.chart-wrapper {
  display: flex;
  align-items: center;
  height: 300rpx;
  position: relative;

  .nav-arrow {
    color: #CCC;
    font-size: 48rpx;
    cursor: pointer;
    user-select: none;
    flex-shrink: 0;
    line-height: 1;

    &:active {
      color: #1E81FF;
    }

    &.left {
      order: -1;
    }

    &.right {
      order: 1;
    }
  }

  .chart-container {
    width: calc(100% - 40rpx);
    height: 100%;
    min-width: 0;
  }
}

.btn-group {
  display: flex;
  justify-content: space-around;
  margin-top: 30rpx;

  .btn-item {
    padding: 10rpx 36rpx;
    background: #F5F8FF;
    border-radius: 40rpx;
    font-size: 24rpx;
    color: #666;

    &.active {
      background: #1E81FF;
      color: #FFF;
    }
  }
}
</style>
