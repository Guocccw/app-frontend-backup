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
      <custom-scope-trigger
        :text="currentNodeName"
        :placeholder="$t('common.selectProductionScope')"
        @click="openNodeSelector"
      />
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
          <u-icon class="filter-arrow" name="arrow-right" size="36rpx" />
        </view>
        <view class="filter-row" @click="showRangePanel = true">
          <text class="filter-label">{{
            $t('energy.electricityPlanDate')
          }}</text>
          <text class="filter-value">{{ planDateText }}</text>
          <u-icon class="filter-arrow" name="arrow-right" size="36rpx" />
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

    <custom-scope-picker
      v-model:show="showNodePicker"
      :title="$t('common.selectProductionScope')"
      :options="scopeOptions"
      :selected-id="currentNodeDataId"
      :loading="treeLoading"
      :error-text="treeErrorText"
      search-mode="always"
      @retry="loadScopeTree"
      @confirm="onScopeConfirm"
    />
  </app-page-shell>
  <custom-global-modal />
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
import { normalizeEnergyTreeOptions } from './utils/energy-scope-selector.js';
import {
  formatDateDisplay,
  getFirstValue,
  formatPercent,
  formatPower,
  formatDuration,
} from './utils/energy-running-report.js';

const { t } = useI18n();

const RUNNING_REPORT_DETAIL_KEY = 'energyRunningReportDetail';
const REPORT_PAGE_SIZE = 10;

const userStore = userInfoStore();
const showRangePanel = ref(false);
const showNodePicker = ref(false);
const currentNodeName = ref('');
const currentNodeDataId = ref('');
const currentNodeType = ref('ORG');
const treeRoot = ref(null);
const treeLoading = ref(false);
const treeErrorText = ref('');
const reportList = ref([]);
const pagingRef = ref(null);
const loadError = ref(false);
const currentRangeKey = ref('month');
const currentDateRange = ref(resolveDateRangeShortcut({ preset: 'month' }));
let reportFetchSeq = 0;

const rangeOptions = [
  { key: 'today', label: t('energy.electricityToday'), preset: 'today' },
  {
    key: 'yesterday',
    label: t('energy.electricityYesterday'),
    preset: 'yesterday',
  },
  {
    key: 'last7',
    label: t('energy.rangeLast7Spaced'),
    preset: 'naturalDays',
    days: 7,
  },
  {
    key: 'last30',
    label: t('energy.rangeLast30Spaced'),
    preset: 'naturalDays',
    days: 30,
  },
  { key: 'month', label: t('energy.compareDetailThisMonth'), preset: 'month' },
  { key: 'lastMonth', label: t('energy.classLastMonth'), preset: 'lastMonth' },
  { key: 'custom', label: t('energy.electricityCustom'), preset: 'custom' },
];

const currentRangeLabel = computed(() => {
  return (
    rangeOptions.find(item => item.key === currentRangeKey.value)?.label ||
    t('energy.compareDetailThisMonth')
  );
});

const scopeOptions = computed(() =>
  normalizeEnergyTreeOptions(treeRoot.value, {
    fallbackName: currentNodeName.value || t('energy.nodeCurrentOrg'),
    selectableMode: 'all',
    includeRoot: true,
  })
);

const planDateText = computed(() => {
  return `${formatDateDisplay(currentDateRange.value.start)} – ${formatDateDisplay(currentDateRange.value.end)}`;
});

const reportCards = computed(() => {
  const rows = reportList.value || [];
  return rows.map(row => {
    const equipment = row.eqtOrAreaDTO?.equipmentDTO || {};
    const name =
      row.eqtOrAreaDTO?.name ||
      equipment.name ||
      t('energy.peakAvoidDeviceName');
    const stopReport = row.stopReport || {};
    const statusRows = [
      {
        label: t('energy.runReportDetailSystemStop'),
        duration: getFirstValue(stopReport, ['sysStopDuration']),
        rate: getFirstValue(stopReport, ['sysStopRate']),
        tone: 'system-stop',
      },
      {
        label: t('energy.runReportEffective'),
        duration: getFirstValue(stopReport, [
          'effetcRunDuration',
          'effectRunDuration',
          'effectiveRunDuration',
        ]),
        rate: getFirstValue(stopReport, [
          'effetcRunRate',
          'effectRunRate',
          'effectiveRunRate',
        ]),
        tone: 'effective',
      },
      {
        label: t('energy.runReportDetailInvalid'),
        duration: getFirstValue(stopReport, [
          'ineffetcRunDuration',
          'ineffectRunDuration',
          'ineffectiveRunDuration',
        ]),
        rate: getFirstValue(stopReport, [
          'ineffetcRunRate',
          'ineffectRunRate',
          'ineffectiveRunRate',
        ]),
        tone: 'invalid',
      },
    ];
    const card = {
      id: row.eqtOrAreaDTO?.id || equipment.id || name,
      type:
        (row.stopCount || {}).type ||
        row.eqtOrAreaDTO?.type ||
        row.type ||
        'EQT',
      code: equipment.code || t('energy.peakAvoidDetailDeviceCode'),
      name,
      raw: row,
      stopReport,
      stopCount: row.stopCount || {},
      gaugeLabel: t('energy.peakAvoidDetailRunRate'),
      runRateText: formatPercent(getFirstValue(stopReport, ['runRate'])),
      idlePower: formatPower(
        getFirstValue(stopReport, ['ineffectiveElectricConsumption'])
      ),
      statusRows: statusRows.map(item => ({
        ...item,
        durationText: formatDuration(item.duration, t),
        rateText: formatPercent(item.rate),
        valueText: `${formatDuration(item.duration, t)} ${formatPercent(item.rate)}`,
      })),
    };
    return {
      ...card,
      chartOption: buildGaugeOption(card),
    };
  });
});

const buildReportParams = pageNo => ({
  startTime: currentDateRange.value.start.getTime(),
  endTime: currentDateRange.value.end.getTime(),
  nodeDataId: currentNodeDataId.value,
  nodeType: currentNodeType.value || 'ORG',
  pageNo,
  pageSize: REPORT_PAGE_SIZE,
});

const pickFirst = (source, keys) => {
  for (const key of keys) {
    const value = key
      .split('.')
      .reduce((acc, part) => (acc ? acc[part] : undefined), source);
    if (value !== undefined && value !== null && value !== '') return value;
  }
  return '';
};

const getDefaultOrgNode = () => {
  const info = userStore.userInfo || {};
  return {
    id: pickFirst(info, [
      'currentOrgId',
      'orgId',
      'orgUnit.id',
      'orgUnit.orgId',
    ]),
    name: pickFirst(info, [
      'currentOrgName',
      'orgName',
      'orgUnit.orgName',
      'orgUnit.name',
    ]),
    type: 'ORG',
  };
};

const ensureDefaultNode = () => {
  if (currentNodeDataId.value) return;
  const org = getDefaultOrgNode();
  currentNodeDataId.value = org.id;
  currentNodeName.value = org.name || t('energy.nodeCurrentOrg');
  currentNodeType.value = org.type;
};

const buildFallbackRoot = () => {
  const org = getDefaultOrgNode();
  return {
    id: String(org.id || currentNodeDataId.value || ''),
    name: org.name || currentNodeName.value || t('energy.nodeCurrentOrg'),
    type: 'ORG',
    root: true,
    children: [],
  };
};

const loadScopeTree = async () => {
  const org = getDefaultOrgNode();
  const targetOrgId = org.id || currentNodeDataId.value;
  if (!targetOrgId) {
    showNoticeModal({ title: t('common.orgMissing'), icon: 'none' });
    return;
  }
  treeLoading.value = true;
  treeErrorText.value = '';
  try {
    const res = await uni.$API.shiftHandover.getShiftTree(targetOrgId);
    treeRoot.value = res?.data || buildFallbackRoot();
  } catch (error) {
    console.error('[运行报表] 加载生产范围失败:', error);
    treeRoot.value = buildFallbackRoot();
    treeErrorText.value = t('energy.nodeRangeLoadFail');
  } finally {
    treeLoading.value = false;
  }
};

const openNodeSelector = async () => {
  ensureDefaultNode();
  if (!currentNodeDataId.value) {
    showNoticeModal({ title: t('common.orgMissing'), icon: 'none' });
    return;
  }
  showNodePicker.value = true;
  if (!treeRoot.value && !treeLoading.value) await loadScopeTree();
};

const onScopeConfirm = ({ node }) => {
  currentNodeDataId.value = String(node.id);
  currentNodeName.value = node.name || t('energy.nodeCurrentOrg');
  currentNodeType.value = node.type || (node.root ? 'ORG' : 'AREA');
  reloadReportList();
};

const openReportDetail = item => {
  if (!item?.id) {
    showNoticeModal({ title: t('energy.runReportMissingDevice'), icon: 'none' });
    return;
  }
  const payload = {
    ...item,
    startDate: currentDateRange.value.start.getTime(),
    endDate: currentDateRange.value.end.getTime(),
  };
  uni.setStorageSync(RUNNING_REPORT_DETAIL_KEY, payload);
  uni.navigateTo({
    url: `/pages/energy/energy-running-report-detail?id=${encodeURIComponent(item.id)}&type=${encodeURIComponent(item.type || 'EQT')}&code=${encodeURIComponent(item.code || '')}&name=${encodeURIComponent(item.name || '')}&startDate=${payload.startDate}&endDate=${payload.endDate}`,
  });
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
    try {
      return JSON.parse(res);
    } catch (error) {
      return null;
    }
  }
  return res;
};

const queryList = async pageNo => {
  ensureDefaultNode();
  if (!currentNodeDataId.value) {
    showNoticeModal({ title: t('common.orgMissing'), icon: 'none' });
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
      showNoticeModal({ title: t('energy.runReportLoadMoreFail'), icon: 'none' });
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
  reloadReportList();
});
</script>

<style scoped lang="scss">
:deep(.running-report-page) {
  padding-bottom: 0;
}

:deep(.running-report-page__header) {
  padding-bottom: $runningReportHeaderBottomSpace;
}

.report-scroll {
  height: calc(100vh - #{$runningReportScrollReservedSpace});
  margin-top: $runningReportScrollOverlap;
  box-sizing: border-box;
}

.filter-card {
  margin: 0 $runningReportPageGap $runningReportSectionGap;
  padding: $runningReportFilterPaddingY 0;
  border-radius: $runningReportFilterRadius;
  background: $runningReportFilterBg;
}

.filter-row {
  min-height: $runningReportFilterRowHeight;
  padding: 0 $runningReportFilterPaddingRight 0 $runningReportFilterPaddingLeft;
  display: grid;
  grid-template-columns: $runningReportFilterLabelColumn 1fr $runningReportFilterArrowSize;
  align-items: center;
}

.filter-label {
  color: $runningReportSecondaryTextColor;
  font-size: $runningReportFilterTextSize;
  line-height: $runningReportFilterLineHeight;
}

.filter-value {
  min-width: 0;
  color: $runningReportTextColor;
  font-size: $runningReportFilterValueSize;
  line-height: $runningReportFilterLineHeight;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.filter-arrow {
  justify-self: end;
  color: $runningReportMutedTextColor;
}

.report-tip {
  margin: $runningReportTipTopOffset $runningReportPageGap
    $runningReportSectionGap;
  padding: $runningReportTipPaddingY $runningReportTipPaddingX;
  border-radius: $runningReportTipRadius;
  background: $runningReportWarningBg;
  color: $runningReportWarningTextColor;
  font-size: $runningReportTipTextSize;
  line-height: $runningReportTipLineHeight;
}

.safe-area-bottom {
  height: calc(
    #{$runningReportSafeBottomSpace} + constant(safe-area-inset-bottom)
  );
  height: calc(#{$runningReportSafeBottomSpace} + env(safe-area-inset-bottom));
}
</style>
