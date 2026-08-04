<template>
  <app-page-shell :title="$t('energy.overviewTitle')" page-class="app-energy-page"
    header-class="app-energy-page__header" nav-tint-color="#2F2F2F" nav-title-align="left" @back="goBack">
    <template #nav-right>
      <custom-scope-trigger
        :text="currentLineName"
        :placeholder="$t('common.selectProductionLine')"
        @click="showLinePicker = true"
      />
    </template>

    <template #header>
      <energy-filter-bar :show-selector="false" :selector-placeholder="$t('energy.selectProductionLine')"
        :date-text="currentDate" :tabs="timeTabs" :active-tab="activeTab" @selector-click="showLinePicker = true"
        @date-click="showDatePicker = true" @tab-change="onTimeTabChange" />
    </template>

    <!-- 模块一：企业能耗趋势 -->
    <energy-card :title="$t('energy.enterpriseEnergyTrend')" class="trend-card">
      <view class="kpi-row">
        <view class="kpi-box">
          <view class="kpi-heading">
            <image
              class="kpi-icon"
              src="/static/image/energy-class/energy-unit.png"
              mode="aspectFit"
            />
            <text class="kpi-label">{{ $t('energy.currentPeriod') }}</text>
          </view>
          <text class="kpi-val">{{ kpiData.current || '-' }}</text>
        </view>
        <view class="kpi-box">
          <view class="kpi-heading">
            <image
              class="kpi-icon"
              src="/static/image/energy-class/energy-unit.png"
              mode="aspectFit"
            />
            <text class="kpi-label">{{ $t('energy.previousPeriod') }}</text>
          </view>
          <view class="val-group">
            <text class="kpi-val">{{ kpiData.previous || '-' }}</text>
            <text :class="['kpi-rate', `is-${previousTrend.tone}`]">
              {{ previousTrend.text }}
            </text>
          </view>
        </view>
        <view class="kpi-box">
          <view class="kpi-heading">
            <image
              class="kpi-icon"
              src="/static/image/energy-class/energy-unit.png"
              mode="aspectFit"
            />
            <text class="kpi-label">{{ $t('energy.samePeriodLastYear') }}</text>
          </view>
          <view class="val-group">
            <text class="kpi-val">{{ kpiData.yearOneYear || '-' }}</text>
            <text :class="['kpi-rate', `is-${yearTrend.tone}`]">
              {{ yearTrend.text }}
            </text>
          </view>
        </view>
      </view>

      <view class="chart-header">
        <text class="chart-title">{{ trendMetricTitle }}</text>
        <view class="chart-tools">
          <view v-for="(medium, idx) in mediumList" :key="idx"
            :class="['tool-icon', currentMediumId === medium.id ? 'active' : '']" @click="onMediumChange(medium)">
            <image :src="getMediumIcon(medium, currentMediumId === medium.id)" class="tool-img" mode="aspectFit" />
          </view>
        </view>
      </view>

      <view class="chart-container">
        <app-echart
          :option="trendChartOption"
          data-cursor
          @chart-data-change="onTrendDataChange"
        ></app-echart>
      </view>
    </energy-card>

    <!-- 模块二：企业能源结构与列表 -->
    <EnergyOverviewStructureCard ref="structureCardRef" :list-data="listData" />

    <!-- 产线选择器 -->
    <custom-scope-picker
      v-model:show="showLinePicker"
      :title="$t('common.selectProductionLine')"
      :options="lineOptions"
      :selected-id="currentObjId"
      :loading="lineLoading"
      :error-text="lineErrorText"
      :search-placeholder="$t('common.searchProductionScope')"
      @confirm="onLineConfirm"
      @retry="loadLineList"
    />

    <!-- 日期选择器 -->
    <app-date-single-picker v-model:show="showDatePicker" :type="pickerTypeMap[activeTab]"
      :allowed-types="[pickerTypeMap[activeTab]]" :model-value="currentDatetime || Date.now()"
      @confirm="onDateConfirm" />
  </app-page-shell>
  <custom-global-modal />
</template>

<script setup>

import { useI18n } from 'vue-i18n';
import { ref, reactive, computed } from 'vue';
import { userInfoStore } from '@/stores/user';
import { AppDateSinglePicker, formatDatePickerDisplay } from '@/components/common/date-picker';
import AppPageShell from '@/components/app-page-shell/app-page-shell.vue';
import AppEchart from '@/components/app-echart/app-echart.vue';
import EnergyFilterBar from './components/EnergyFilterBar.vue';
import EnergyCard from './components/EnergyCard.vue';
import EnergyOverviewStructureCard from './components/EnergyOverviewStructureCard.vue';
import {
  createTrendOption,
  createPieOption,
  ENERGY_LIMIT_ALARM_COLOR,
  ENERGY_TREND_BAR_COLOR
} from './composables/useEnergyOverviewCharts.js';
import {
  calculateEnergyChangeRate,
  formatAxisLabel,
  generateXAxisData,
  getMediumIcon,
  isEnergyValueOutsideLimit,
  normalizeEnergyLimit,
  resolveEnergyTrend
} from './utils/energy-overview.js';
import { normalizeEnergyLineOptions } from './utils/energy-scope-selector.js';

const { t } = useI18n();

const userStore = userInfoStore();
const orgId = computed(() => userStore.userInfo?.currentOrgId || userStore.userInfo?.orgId || userStore.userInfo?.orgUnit?.id || '');

// 产线相关
const lineList = ref([]);
const currentLineName = ref('');
const currentObjId = ref('');
const showLinePicker = ref(false);
const lineLoading = ref(false);
const lineErrorText = ref('');
const lineOptions = computed(() => normalizeEnergyLineOptions(lineList.value));

// 介质相关
const mediumList = ref([]);
const currentMediumId = ref('');

// 时间相关
const currentDate = ref('');
const timeTabs = computed(() => [
  t('energy.overviewTabDay'),
  t('energy.overviewTabWeek'),
  t('energy.overviewTabMonth'),
  t('energy.overviewTabYear')
]);
const activeTab = ref(0);
const currentDatetime = ref(0);
const sourceSpanCode = ref('DAY');
const showDatePicker = ref(false);
const pickerTypeMap = ['day', 'week', 'month', 'year'];

// KPI 与列表
const kpiData = reactive({
  current: 0,
  previous: 0,
  previousRate: null,
  yearOneYear: 0,
  yearRate: null
});

const overviewMetric = reactive({
  name: '',
  unit: '',
  direction: 'BACKWARD'
});

const trendMetricTitle = computed(() => {
  const name = overviewMetric.name || t('energy.electricityConsumption');
  return overviewMetric.unit ? `${name} (${overviewMetric.unit})` : name;
});
const previousTrend = computed(() => resolveEnergyTrend(
  kpiData.previousRate,
  overviewMetric.direction
));
const yearTrend = computed(() => resolveEnergyTrend(
  kpiData.yearRate,
  overviewMetric.direction
));

const listData = reactive([]);

// 图表
const structureCardRef = ref(null);
const trendOption = createTrendOption();
const trendChartOption = ref({});  // 初始为空，不渲染图表，等数据到达后再设置
const trendPointList = ref([]);
const pieOption = createPieOption();

const goBack = () => { uni.navigateBack(); };

// 加载产线列表
const loadLineList = async () => {
  lineLoading.value = true;
  lineErrorText.value = '';
  try {
    if (!orgId.value) return;
    const res = await uni.$API.energy.getAllLineAndGyd(orgId.value);
    lineList.value = res.data || [];
    const firstLine = normalizeEnergyLineOptions(lineList.value)[0];
    if (firstLine) {
      currentLineName.value = firstLine.name;
      currentObjId.value = firstLine.id;
    } else {
      currentLineName.value = '';
      currentObjId.value = '';
    }
  } catch (error) {
    console.error('加载产线列表失败:', error);
    lineList.value = [];
    lineErrorText.value = t('common.loadFailed');
  } finally {
    lineLoading.value = false;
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

const updateKpiData = (values = {}) => {
  const current = Number(values.current) || 0;
  const previous = Number(values.previous) || 0;
  const yearOneYear = Number(values.yearOneYear) || 0;

  kpiData.current = Number(current.toFixed(2));
  kpiData.previous = Number(previous.toFixed(2));
  kpiData.yearOneYear = Number(yearOneYear.toFixed(2));
  kpiData.previousRate = calculateEnergyChangeRate(current, previous);
  kpiData.yearRate = calculateEnergyChangeRate(current, yearOneYear);
};

// 加载能源概况数据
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
    const whole = data.whole || {};

    overviewMetric.name = whole.name || '';
    overviewMetric.unit = whole.unit || '';
    overviewMetric.direction = whole.direction || 'BACKWARD';

    updateKpiData(whole.total);

    updateChartData(data);
    updateListAndPie(data.parts);
  } catch (error) {
    console.error('加载能源概况数据失败:', error);
  }
};

// 更新趋势图数据
const updateChartData = (data) => {
  const whole = data.whole || {};
  const upperLimit = normalizeEnergyLimit(whole.upperLimit);
  const lowerLimit = normalizeEnergyLimit(whole.lowerLimit);
  const trendList = Array.isArray(whole.list) ? whole.list : [];

  trendOption.series[0].markLine.data = [
    ...(upperLimit !== null
      ? [{ yAxis: upperLimit }]
      : []),
    ...(lowerLimit !== null
      ? [{ yAxis: lowerLimit }]
      : [])
  ];

  if (trendList.length > 0) {
    trendPointList.value = trendList.map(item => item.value || {});
    trendOption.xAxis.data = trendList.map((item, index) => {
      const date = new Date(item.gathertime);
      return formatAxisLabel(date, sourceSpanCode.value) || String(index + 1);
    });
    trendOption.series[0].data = trendPointList.value.map(item => {
      const hasValue = item.current !== null
        && item.current !== undefined
        && String(item.current).trim() !== ''
        && Number.isFinite(Number(item.current));
      const value = hasValue ? Number(Number(item.current).toFixed(2)) : 0;
      const isAlarm = hasValue && isEnergyValueOutsideLimit(
        value,
        upperLimit,
        lowerLimit
      );

      return {
        value,
        itemStyle: {
          color: isAlarm ? ENERGY_LIMIT_ALARM_COLOR : ENERGY_TREND_BAR_COLOR,
          borderRadius: [4, 4, 0, 0]
        }
      };
    });
    trendOption.series[1].data = trendPointList.value.map(item =>
      Number((Number(item.previous) || 0).toFixed(2))
    );
  } else {
    trendPointList.value = [];
    trendOption.xAxis.data = generateXAxisData(sourceSpanCode.value, currentDatetime.value);
    trendOption.series[0].data = [];
    trendOption.series[1].data = [];
  }
  refreshTrendChart();
};

// 手指滑动时按横轴索引读取该点数据，直接覆盖顶部 KPI 卡片。
const onTrendDataChange = ({ dataIndex }) => {
  if (!Number.isInteger(dataIndex)) return;
  const pointData = trendPointList.value[dataIndex];
  if (!pointData) return;
  updateKpiData(pointData);
};

// 更新列表与饼图
const updateListAndPie = (parts) => {
  const rows = Array.isArray(parts) ? parts : [];
  listData.splice(0, listData.length, ...rows.map(item => {
    const current = Number(item.partData?.current) || 0;
    const previous = Number(item.partData?.previous) || 0;
    const rate = calculateEnergyChangeRate(current, previous);
    const maxVal = Math.max(current, previous, 1);
    return {
      name: item.partName,
      rate,
      trend: resolveEnergyTrend(rate, item.direction),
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
  // 每次刷新重取一次翻译，保证切换语言后 tooltip 的 本期/上期 同步更新
  trendOption.series[0].name = t('energy.currentPeriod');
  trendOption.series[1].name = t('energy.previousPeriod');
  trendChartOption.value = JSON.parse(JSON.stringify(trendOption));
};

const setDefaultDate = () => {
  const now = new Date();
  currentDatetime.value = now.getTime();
  currentDate.value = formatDatePickerDisplay(
    now,
    pickerTypeMap[activeTab.value],
    pickerTypeMap[activeTab.value] === 'year' ? t('energy.dateFmtYear') : ''
  );
};

const onTimeTabChange = (index) => {
  activeTab.value = index;
  const spanCodes = ['DAY', 'WEEK', 'MONTH', 'YEAR'];
  sourceSpanCode.value = spanCodes[index];
  updateDateDisplay();
  loadEnergyOverview();
};

const updateDateDisplay = () => {
  if (!currentDatetime.value || isNaN(currentDatetime.value)) return;
  currentDate.value = formatDatePickerDisplay(
    currentDatetime.value,
    pickerTypeMap[activeTab.value],
    pickerTypeMap[activeTab.value] === 'year' ? t('energy.dateFmtYear') : ''
  );
};

const onLineConfirm = ({ node }) => {
  currentLineName.value = node.name;
  currentObjId.value = node.id;
  loadMediumList().then(() => { loadEnergyOverview(); });
};

const onDateConfirm = ({ date: selectedDate }) => {
  if (isNaN(selectedDate.getTime())) {
    showNoticeModal({ title: t('energy.compareInvalidDate'), icon: 'none' });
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
</script>

<style scoped lang="scss">
.trend-card {
  margin-top: -30rpx;
  position: relative;
  z-index: 10;
}

.kpi-row {
  display: grid;
  grid-template-columns: 3fr 5fr 5fr;
  gap: $energyOverviewKpiGap;
  margin-bottom: $energyOverviewKpiBottomGap;
}

.kpi-box {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: $energyOverviewKpiHeight;
  justify-content: center;
  padding: $energyOverviewKpiPaddingY $energyOverviewKpiPaddingX;
  gap: $energyOverviewKpiContentGap;
  border: $energyOverviewKpiBorderWidth solid $energyOverviewKpiBorderColor;
  border-radius: $energyOverviewKpiRadius;
  background: $energyOverviewKpiBg;
}

.kpi-heading {
  display: flex;
  align-items: center;
  min-width: 0;
  gap: $energyOverviewKpiIconGap;
}

.kpi-icon {
  flex: 0 0 auto;
  width: $energyOverviewKpiIconSize;
  height: $energyOverviewKpiIconSize;
}

.kpi-label {
  min-width: 0;
  overflow: hidden;
  color: $selectColor;
  font-size: $energyOverviewKpiLabelSize;
  line-height: $energyOverviewKpiLabelLineHeight;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.kpi-val {
  flex: 0 0 auto;
  color: $energyOverviewKpiTextColor;
  font-size: $energyOverviewKpiValueSize;
  font-weight: $energyOverviewKpiValueWeight;
  line-height: $energyOverviewKpiValueLineHeight;
}

.val-group {
  display: flex;
  align-items: baseline;
  min-width: 0;
  gap: $energyOverviewKpiValueGap;
}

.kpi-rate {
  min-width: 0;
  font-size: $energyOverviewKpiRateSize;
  line-height: $energyOverviewKpiValueLineHeight;
  white-space: nowrap;

  &.is-success {
    color: $energyOverviewKpiSuccessColor;
  }

  &.is-danger {
    color: $energyOverviewKpiDangerColor;
  }

  &.is-neutral {
    color: $energyOverviewKpiNeutralColor;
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
