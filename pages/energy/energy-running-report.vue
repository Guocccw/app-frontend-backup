<template>
  <app-page-shell
    :title="$t('energy.energyEnergyRunningReport.eea309')"
    page-class="app-energy-page running-report-page"
    header-class="app-energy-page__header running-report-page__header"
    nav-tint-color="#2F2F2F"
    @back="goBack"
  >
    <template #header>
      <view class="line-selector" @click="openNodeSelector">
        <text class="line-selector__text">{{ currentNodeName || $t('energy.energyEnergyNodeSelector.0763f1') }}</text>
        <text class="line-selector__arrow">⌄</text>
      </view>
    </template>

    <z-paging
      ref="pagingRef"
      v-model="reportList"
      class="report-scroll"
      :fixed="false"
      :auto="false"
      :default-page-size="REPORT_PAGE_SIZE"
      :empty-view-text="$t('energy.energyEnergyRunningReport.288e45')"
      @query="queryList"
    >
      <view class="filter-card">
        <view class="filter-row" @click="showRangePanel = true">
          <text class="filter-label">{{ $t('energy.energyEnergyElectricityAnalysis.db5b61') }}</text>
          <text class="filter-value">{{ currentRangeLabel }}</text>
          <text class="filter-arrow">›</text>
        </view>
        <view class="filter-row" @click="showRangePanel = true">
          <text class="filter-label">{{ $t('energy.energyEnergyElectricityAnalysis.76975a') }}</text>
          <text class="filter-value">{{ planDateText }}</text>
          <text class="filter-arrow">›</text>
        </view>
      </view>

      <view v-if="loadError" class="report-tip">
        <text>{{ $t('energy.energyEnergyPeakAvoidanceDevice.5f17ef') }}</text>
      </view>

      <EnergyRunningReportCard
        v-for="item in reportCards"
        :key="item.id"
        :item="item"
        @click="openReportDetail"
        @bind-chart="setGaugeChartRef"
      />

      <view class="safe-area-bottom"></view>
    </z-paging>

    <EnergyRunningReportRangePanel
      :show="showRangePanel"
      :current-range-key="currentRangeKey"
      :current-start="formatDateInput(currentDateRange.start)"
      :current-end="formatDateInput(currentDateRange.end)"
      @close="showRangePanel = false"
      @confirm="onRangeConfirm"
    />
  </app-page-shell>
</template>

<script setup>
import { useI18n } from 'vue-i18n';
import { computed, ref } from 'vue';
import { userInfoStore } from '@/stores/user.js';
import AppPageShell from '@/components/app-page-shell/app-page-shell.vue';
import zPaging from '@/uni_modules/z-paging/components/z-paging/z-paging.vue';
import EnergyRunningReportCard from './components/EnergyRunningReportCard.vue';
import EnergyRunningReportRangePanel from './components/EnergyRunningReportRangePanel.vue';
import { refreshGaugeCharts } from './composables/useEnergyRunningReportCharts.js';
import {
  createRangeByKey, formatDateInput, formatDateDisplay,
  getFirstValue, formatPercent, formatPower, formatDuration
} from './utils/energy-running-report.js';

const { t } = useI18n();

const ENERGY_NODE_SELECTION_KEY = 'energyNodeSelection';
const RUNNING_REPORT_DETAIL_KEY = 'energyRunningReportDetail';
const REPORT_PAGE_SIZE = 10;

const userStore = userInfoStore();
const showRangePanel = ref(false);
const currentNodeName = ref('');
const currentNodeDataId = ref('');
const currentNodeType = ref('ORG');
const reportList = ref([]);
const pagingRef = ref(null);
const loadError = ref(false);
const hasReady = ref(false);
const currentRangeKey = ref('month');
const currentDateRange = ref(createRangeByKey('month'));
const gaugeChartRefs = new Map();
let reportFetchSeq = 0;

const rangeOptions = [
  { key: 'today', label: t('energy.energyEnergyElectricityAnalysis.a65f1f') },
  { key: 'yesterday', label: t('energy.energyEnergyElectricityAnalysis.67da23') },
  { key: 'last7', label: t('energy.rangeLast7Spaced') },
  { key: 'last30', label: t('energy.rangeLast30Spaced') },
  { key: 'month', label: t('energy.energyEnergyCompareDetail.6dd637') },
  { key: 'lastMonth', label: t('energy.energyEnergyClass.0d28d4') },
  { key: 'custom', label: t('energy.energyEnergyElectricityAnalysis.c65a8e') }
];

const currentRangeLabel = computed(() => {
  return rangeOptions.find(item => item.key === currentRangeKey.value)?.label || t('energy.energyEnergyCompareDetail.6dd637');
});

const planDateText = computed(() => {
  return `${formatDateDisplay(currentDateRange.value.start)} -${formatDateDisplay(currentDateRange.value.end)}`;
});

// 将接口返回的报告数据转为卡片展示格式
const reportCards = computed(() => {
  const rows = reportList.value || [];
  return rows.map(row => {
    const equipment = row.eqtOrAreaDTO?.equipmentDTO || {};
    const name = row.eqtOrAreaDTO?.name || equipment.name || t('energy.energyEnergyPeakAvoidance.dc6842');
    const stopReport = row.stopReport || {};
    const statusRows = [
      {
        label: t('energy.energyEnergyRunningReportDetail.1dd413'),
        duration: getFirstValue(stopReport, ['sysStopDuration']),
        rate: getFirstValue(stopReport, ['sysStopRate']),
        color: '#ff5a45'
      },
      {
        label: t('energy.energyEnergyRunningReport.34a3f9'),
        duration: getFirstValue(stopReport, ['effetcRunDuration', 'effectRunDuration', 'effectiveRunDuration']),
        rate: getFirstValue(stopReport, ['effetcRunRate', 'effectRunRate', 'effectiveRunRate']),
        color: '#35c99a'
      },
      {
        label: t('energy.energyEnergyRunningReportDetail.618991'),
        duration: getFirstValue(stopReport, ['ineffetcRunDuration', 'ineffectRunDuration', 'ineffectiveRunDuration']),
        rate: getFirstValue(stopReport, ['ineffetcRunRate', 'ineffectRunRate', 'ineffectiveRunRate']),
        color: '#f5a400'
      }
    ];
    return {
      id: row.eqtOrAreaDTO?.id || equipment.id || name,
      type: (row.stopCount || {}).type || row.eqtOrAreaDTO?.type || row.type || 'EQT',
      code: equipment.code || t('energy.energyEnergyPeakAvoidanceDetail.c27616'),
      name,
      raw: row,
      stopReport,
      stopCount: row.stopCount || {},
      runRateText: formatPercent(getFirstValue(stopReport, ['runRate'])),
      idlePower: formatPower(getFirstValue(stopReport, ['ineffectiveElectricConsumption'])),
      statusRows: statusRows.map(item => ({
        ...item,
        durationText: formatDuration(item.duration, t),
        rateText: formatPercent(item.rate),
        valueText: `${formatDuration(item.duration, t)}${formatPercent(item.rate)}`
      }))
    };
  });
});

const setGaugeChartRef = (el, id) => {
  if (!el || id === undefined || id === null) return;
  gaugeChartRefs.set(String(id), el);
};

const buildReportParams = pageNo => ({
  startTime: currentDateRange.value.start.getTime(),
  endTime: currentDateRange.value.end.getTime(),
  nodeDataId: currentNodeDataId.value,
  nodeType: currentNodeType.value || 'ORG',
  pageNo,
  pageSize: REPORT_PAGE_SIZE
});

const pickFirst = (source, keys) => {
  for (const key of keys) {
    const value = key.split('.').reduce((acc, part) => (acc ? acc[part] : undefined), source);
    if (value !== undefined && value !== null && value !== '') return value;
  }
  return '';
};

const getDefaultOrgNode = () => {
  const info = userStore.userInfo || {};
  return {
    id: pickFirst(info, ['currentOrgId', 'orgId', 'orgUnit.id', 'orgUnit.orgId']),
    name: pickFirst(info, ['currentOrgName', 'orgName', 'orgUnit.orgName', 'orgUnit.name']),
    type: 'ORG'
  };
};

const ensureDefaultNode = () => {
  if (currentNodeDataId.value) return;
  const org = getDefaultOrgNode();
  currentNodeDataId.value = org.id;
  currentNodeName.value = org.name || t('energy.energyEnergyNodeSelector.0763f1');
  currentNodeType.value = org.type;
};

const openNodeSelector = () => {
  const org = getDefaultOrgNode();
  const orgId = org.id || currentNodeDataId.value;
  if (!orgId) {
    uni.showToast({ title: t('energy.energyEnergyElectricityAnalysis.f3e15d'), icon: 'none' });
    return;
  }
  uni.navigateTo({
    url: `/pages/energy/energy-node-selector?orgId=${encodeURIComponent(orgId)}&orgName=${encodeURIComponent(org.name || currentNodeName.value || '')}&currentNodeId=${encodeURIComponent(currentNodeDataId.value || '')}`
  });
};

const openReportDetail = (item) => {
  if (!item?.id) {
    uni.showToast({ title: t('energy.energyEnergyRunningReport.0d820a'), icon: 'none' });
    return;
  }
  const payload = {
    ...item,
    startDate: currentDateRange.value.start.getTime(),
    endDate: currentDateRange.value.end.getTime()
  };
  uni.setStorageSync(RUNNING_REPORT_DETAIL_KEY, payload);
  uni.navigateTo({
    url: `/pages/energy/energy-running-report-detail?id=${encodeURIComponent(item.id)}&type=${encodeURIComponent(item.type || 'EQT')}&code=${encodeURIComponent(item.code || '')}&name=${encodeURIComponent(item.name || '')}&startDate=${payload.startDate}&endDate=${payload.endDate}`
  });
};

const consumeNodeSelection = () => {
  const selection = uni.getStorageSync(ENERGY_NODE_SELECTION_KEY);
  if (!selection || !selection.id) return false;
  uni.removeStorageSync(ENERGY_NODE_SELECTION_KEY);
  currentNodeDataId.value = String(selection.id);
  currentNodeName.value = selection.name || t('energy.energyEnergyNodeSelector.0763f1');
  currentNodeType.value = selection.type || 'AREA';
  return true;
};

const onRangeConfirm = ({ rangeKey, start, end }) => {
  currentRangeKey.value = rangeKey;
  currentDateRange.value = { start, end };
  showRangePanel.value = false;
  reloadReportList();
};

const reloadReportList = () => {
  reportFetchSeq += 1;
  pagingRef.value?.reload();
};

const normalizeReportResponse = res => {
  if (typeof res === 'string') {
    try { return JSON.parse(res); } catch (error) { return null; }
  }
  return res;
};

const queryList = async pageNo => {
  ensureDefaultNode();
  if (!currentNodeDataId.value) {
    uni.showToast({ title: t('energy.energyEnergyElectricityAnalysis.f3e15d'), icon: 'none' });
    pagingRef.value?.complete(false);
    return;
  }

  const fetchSeq = reportFetchSeq + 1;
  reportFetchSeq = fetchSeq;

  try {
    if (pageNo === 1) {
      uni.showLoading({ title: t('energy.energyEnergyCompareDetail.b5d12f') });
      loadError.value = false;
    }
    const res = normalizeReportResponse(
      await uni.$API.energy.getShutdownReportStatus(buildReportParams(pageNo))
    );
    if (fetchSeq !== reportFetchSeq) return;
    const data = res?.data || {};
    const list = Array.isArray(data.list) ? data.list : [];
    pagingRef.value?.complete(list);
    refreshGaugeCharts(reportCards.value, gaugeChartRefs, t);
  } catch (error) {
    console.warn('加载运行报告失败:', error);
    if (fetchSeq !== reportFetchSeq) return;
    if (pageNo === 1) {
      loadError.value = true;
    } else {
      uni.showToast({ title: t('energy.energyEnergyRunningReport.b23412'), icon: 'none' });
    }
    pagingRef.value?.complete(false);
    refreshGaugeCharts(reportCards.value, gaugeChartRefs, t);
  } finally {
    if (pageNo === 1 && fetchSeq === reportFetchSeq) {
      uni.hideLoading();
    }
  }
};

const goBack = () => {
  uni.navigateBack();
};

onReady(() => {
  ensureDefaultNode();
  hasReady.value = true;
  reloadReportList();
});

onShow(() => {
  if (consumeNodeSelection() && hasReady.value) {
    reloadReportList();
  }
});
</script>

<style scoped lang="scss">
:deep(.running-report-page) {
  padding-bottom: 0;
}

:deep(.running-report-page__header) {
  padding-bottom: 146rpx;
}

.line-selector {
  display: inline-flex;
  height: 60rpx;
  margin: 28rpx 0 0 28rpx;
  padding: 0 26rpx;
  border-radius: 32rpx;
  background: rgba(255, 255, 255, 0.85);
  border: 1rpx solid rgba(22, 119, 255, 0.2);
  align-items: center;
  justify-content: space-between;
  color: #2F2F2F;
  box-sizing: border-box;
}

.line-selector__text {
  font-size: 30rpx;
}

.line-selector__arrow {
  font-size: 42rpx;
  line-height: 1;
  opacity: 0.75;
  transform: translateY(-8rpx);
}

.report-scroll {
  height: calc(100vh - 252rpx);
  margin-top: -128rpx;
  box-sizing: border-box;
}

.filter-card {
  margin: 0 24rpx 32rpx;
  padding: 16rpx 0;
  border-radius: 16rpx;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.78) 0%, #ffffff 100%);
}

.filter-row {
  min-height: 80rpx;
  padding: 0 52rpx 0 48rpx;
  display: grid;
  grid-template-columns: 180rpx 1fr 28rpx;
  align-items: center;
}

.filter-label {
  font-size: 28rpx;
  color: #666666;
}

.filter-value {
  font-size: 30rpx;
  color: #333333;
}

.filter-arrow {
  font-size: 58rpx;
  line-height: 1;
  color: #999999;
  font-weight: 200;
}

.report-tip {
  margin: -12rpx 24rpx 20rpx;
  padding: 16rpx 24rpx;
  border-radius: 10rpx;
  background: #fff7e6;
  color: #d48806;
  font-size: 24rpx;
  line-height: 34rpx;
}

.safe-area-bottom {
  height: calc(24rpx + constant(safe-area-inset-bottom));
  height: calc(24rpx + env(safe-area-inset-bottom));
}
</style>
