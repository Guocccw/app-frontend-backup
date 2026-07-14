<template>
  <app-page-shell
    :title="$t('energy.runReportTitle')"
    page-class="app-energy-page running-report-page"
    header-class="app-energy-page__header running-report-page__header"
    nav-tint-color="#2F2F2F"
    nav-title-align="left"
    @back="goBack"
  >
    <template #nav-right>
      <view class="line-selector" @click="openNodeSelector">
        <text class="line-selector__text">{{ currentNodeName || $t('energy.nodeCurrentOrg') }}</text>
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
      :empty-view-text="$t('energy.runReportNoData')"
      @query="queryList"
    >
      <view class="filter-card">
        <view class="filter-row" @click="showRangePanel = true">
          <text class="filter-label">{{ $t('energy.electricityRange') }}</text>
          <text class="filter-value">{{ currentRangeLabel }}</text>
          <text class="filter-arrow">›</text>
        </view>
        <view class="filter-row" @click="showRangePanel = true">
          <text class="filter-label">{{ $t('energy.electricityPlanDate') }}</text>
          <text class="filter-value">{{ planDateText }}</text>
          <text class="filter-arrow">›</text>
        </view>
      </view>

      <view v-if="loadError" class="report-tip">
        <text>{{ $t('energy.peakAvoidDeviceLoadFail') }}</text>
      </view>

      <EnergyRunningReportCard
        v-for="item in reportCards"
        :key="item.id"
        :item="item"
        @click="openReportDetail"
      />

      <view class="safe-area-bottom"></view>
    </z-paging>

    <app-date-range-picker
      v-model:show="showRangePanel"
      :model-value="currentDateRange"
      value-type="date"
      :title="$t('energy.electricityPlanDate')"
      :shortcuts="rangeOptions"
      @confirm="onRangeConfirm"
    />
  </app-page-shell>
</template>

<script setup>
import { useI18n } from 'vue-i18n';
import { computed, ref } from 'vue';
import { userInfoStore } from '@/stores/user.js';
import {
  AppDateRangePicker,
  resolveDateRangeShortcut,
} from '@/components/common/date-picker';
import AppPageShell from '@/components/app-page-shell/app-page-shell.vue';
import zPaging from '@/uni_modules/z-paging/components/z-paging/z-paging.vue';
import EnergyRunningReportCard from './components/EnergyRunningReportCard.vue';
import { buildGaugeOption } from './composables/useEnergyRunningReportCharts.js';
import {
  formatDateDisplay,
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
const currentDateRange = ref(resolveDateRangeShortcut({ preset: 'month' }));
let reportFetchSeq = 0;

const rangeOptions = [
  { key: 'today', label: t('energy.electricityToday'), preset: 'today' },
  { key: 'yesterday', label: t('energy.electricityYesterday'), preset: 'yesterday' },
  { key: 'last7', label: t('energy.rangeLast7Spaced'), preset: 'naturalDays', days: 7 },
  { key: 'last30', label: t('energy.rangeLast30Spaced'), preset: 'naturalDays', days: 30 },
  { key: 'month', label: t('energy.compareDetailThisMonth'), preset: 'month' },
  { key: 'lastMonth', label: t('energy.classLastMonth'), preset: 'lastMonth' },
  { key: 'custom', label: t('energy.electricityCustom'), preset: 'custom' }
];

const currentRangeLabel = computed(() => {
  return rangeOptions.find(item => item.key === currentRangeKey.value)?.label || t('energy.compareDetailThisMonth');
});

const planDateText = computed(() => {
  return `${formatDateDisplay(currentDateRange.value.start)} -${formatDateDisplay(currentDateRange.value.end)}`;
});

const reportCards = computed(() => {
  const rows = reportList.value || [];
  return rows.map(row => {
    const equipment = row.eqtOrAreaDTO?.equipmentDTO || {};
    const name = row.eqtOrAreaDTO?.name || equipment.name || t('energy.peakAvoidDeviceName');
    const stopReport = row.stopReport || {};
    const statusRows = [
      {
        label: t('energy.runReportDetailSystemStop'),
        duration: getFirstValue(stopReport, ['sysStopDuration']),
        rate: getFirstValue(stopReport, ['sysStopRate']),
        color: '#ff5a45'
      },
      {
        label: t('energy.runReportEffective'),
        duration: getFirstValue(stopReport, ['effetcRunDuration', 'effectRunDuration', 'effectiveRunDuration']),
        rate: getFirstValue(stopReport, ['effetcRunRate', 'effectRunRate', 'effectiveRunRate']),
        color: '#35c99a'
      },
      {
        label: t('energy.runReportDetailInvalid'),
        duration: getFirstValue(stopReport, ['ineffetcRunDuration', 'ineffectRunDuration', 'ineffectiveRunDuration']),
        rate: getFirstValue(stopReport, ['ineffetcRunRate', 'ineffectRunRate', 'ineffectiveRunRate']),
        color: '#f5a400'
      }
    ];
    const card = {
      id: row.eqtOrAreaDTO?.id || equipment.id || name,
      type: (row.stopCount || {}).type || row.eqtOrAreaDTO?.type || row.type || 'EQT',
      code: equipment.code || t('energy.peakAvoidDetailDeviceCode'),
      name,
      raw: row,
      stopReport,
      stopCount: row.stopCount || {},
      gaugeLabel: t('energy.peakAvoidDetailRunRate'),
      runRateText: formatPercent(getFirstValue(stopReport, ['runRate'])),
      idlePower: formatPower(getFirstValue(stopReport, ['ineffectiveElectricConsumption'])),
      statusRows: statusRows.map(item => ({
        ...item,
        durationText: formatDuration(item.duration, t),
        rateText: formatPercent(item.rate),
        valueText: `${formatDuration(item.duration, t)}${formatPercent(item.rate)}`
      }))
    };
    return {
      ...card,
      chartOption: buildGaugeOption(card)
    };
  });
});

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
  currentNodeName.value = org.name || t('energy.nodeCurrentOrg');
  currentNodeType.value = org.type;
};

const openNodeSelector = () => {
  const org = getDefaultOrgNode();
  const orgId = org.id || currentNodeDataId.value;
  if (!orgId) {
    uni.showToast({ title: t('common.orgMissing'), icon: 'none' });
    return;
  }
  uni.navigateTo({
    url: `/pages/energy/energy-node-selector?orgId=${encodeURIComponent(orgId)}&orgName=${encodeURIComponent(org.name || currentNodeName.value || '')}&currentNodeId=${encodeURIComponent(currentNodeDataId.value || '')}`
  });
};

const openReportDetail = (item) => {
  if (!item?.id) {
    uni.showToast({ title: t('energy.runReportMissingDevice'), icon: 'none' });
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
  currentNodeName.value = selection.name || t('energy.nodeCurrentOrg');
  currentNodeType.value = selection.type || 'AREA';
  return true;
};

const onRangeConfirm = ({ shortcutKey, startDate, endDate }) => {
  currentRangeKey.value = shortcutKey || 'custom';
  currentDateRange.value = { start: startDate, end: endDate };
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
    uni.showToast({ title: t('common.orgMissing'), icon: 'none' });
    pagingRef.value?.complete(false);
    return;
  }

  const fetchSeq = reportFetchSeq + 1;
  reportFetchSeq = fetchSeq;

  try {
    if (pageNo === 1) {
      uni.showLoading({ title: t('common.loadingMore') });
      loadError.value = false;
    }
    const res = normalizeReportResponse(
      await uni.$API.energy.getShutdownReportStatus(buildReportParams(pageNo))
    );
    if (fetchSeq !== reportFetchSeq) return;
    const data = res?.data || {};
    const list = Array.isArray(data.list) ? data.list : [];
    pagingRef.value?.complete(list);
  } catch (error) {
    console.warn('加载运行报告失败:', error);
    if (fetchSeq !== reportFetchSeq) return;
    if (pageNo === 1) {
      loadError.value = true;
    } else {
      uni.showToast({ title: t('energy.runReportLoadMoreFail'), icon: 'none' });
    }
    pagingRef.value?.complete(false);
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
  padding-bottom: 86rpx;
}

.line-selector {
  display: inline-flex;
  height: 56rpx;
  max-width: 260rpx;
  padding: 0 16rpx 0 20rpx;
  border-radius: 32rpx;
  align-items: center;
  justify-content: space-between;
  gap: 8rpx;
  color: #2F2F2F;
  box-sizing: border-box;
}

.line-selector__text {
  min-width: 0;
  font-size: 26rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.line-selector__arrow {
  font-size: 42rpx;
  line-height: 1;
  opacity: 0.75;
  transform: translateY(-8rpx);
}

.report-scroll {
  height: calc(100vh - 252rpx);
  margin-top: -54rpx;
  box-sizing: border-box;
}

.filter-card {
  margin: 0 22rpx 20rpx;
  padding: 16rpx 0;
  border-radius: 16rpx;
  background: #ffffff;
}

.filter-row {
  min-height: 80rpx;
  padding: 0 52rpx 0 48rpx;
  display: grid;
  grid-template-columns: 180rpx 1fr 28rpx;
  align-items: center;
}

.filter-label {
  font-size: 26rpx;
  color: #666666;
}

.filter-value {
  font-size: 26rpx;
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
