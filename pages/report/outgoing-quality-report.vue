<!--
  出场品质报表
  - 样品类型接口：仅下拉选项（含「全部」，默认全部）
  - 筛选：样品类型 → 审核状态
  - 列表接口：dynamicColumns + rows + footerStats
  - 表头：本地固定列 + 列表返回的 dynamicColumns
-->
<template>
  <view class="outgoing-quality-page">
    <report-table
      :columns="columns"
      :data-source="tableData"
      row-key="id"
      :footer-rows="footerRows"
    >
      <template #name>
        <view class="table-name">{{ t('system.outgoingQualityReportTitle') }}</view>
      </template>
      <template #search>
        <report-search :config="searchConfig" @change="onSearchChange">
          <template #fields="{ draft, update }">
            <report-filter-select
              :label="t('system.outgoingQualitySampleType')"
              :model-value="draft.sampleType || DEFAULT_SAMPLE_TYPE"
              :options="sampleOptions"
              @update:model-value="v => update('sampleType', v)"
            />
            <report-filter-select
              :label="t('system.reportSearchAuditStatus')"
              :model-value="draft.auditStatus ?? ''"
              :options="auditStatusOptions"
              @update:model-value="v => update('auditStatus', v)"
            />
          </template>
        </report-search>
      </template>
    </report-table>
  </view>
  <custom-global-modal />
</template>

<script setup>

import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import ReportTable from './components/report-table.vue';
import ReportSearch from './components/report-search.vue';
import ReportFilterSelect from './components/report-filter-select.vue';
import { OUTGOING_QUALITY_FIXED_COLUMNS } from './utils/columns-config.js';
import { buildOutgoingQualityFooterRows } from './utils/outgoing-quality-footer.js';
import {
  OUTGOING_QUALITY_SEARCH_CONFIG,
  buildStateFromConfig,
} from './utils/search-config.js';

const { t } = useI18n();

// 搜索条件配置
const searchConfig = OUTGOING_QUALITY_SEARCH_CONFIG;
// 全部样品下拉框数据
const sampleOptions = ref([
  { label: '全部', value: 'all' },
]);
// 默认查全部样品
const DEFAULT_SAMPLE_TYPE = 'all';
const sampleType = ref(DEFAULT_SAMPLE_TYPE);

// 审核状态：全部（空串）/ 已审核 / 未审核
const auditStatusOptions = [
  { label: t('common.all'), value: '' },
  { label: t('system.incomingQualityAuditApproved'), value: 'approved' },
  { label: t('system.incomingQualityAuditUnaudited'), value: 'unaudited' },
];

// 表格相关数据
const dynamicColumns = ref([]); // 列表接口返回的动态列树
const tableData = ref([]); // 表身数据源
const footerStats = ref([]); // 表尾数据

// 表头列：计算属性 => 固定列本地写死 + 列表接口 dynamicColumns
const columns = computed(() => [
  ...OUTGOING_QUALITY_FIXED_COLUMNS,
  ...(dynamicColumns.value || []),
]);

// 表尾：根据后端接口 footerStats 计算表尾
const footerRows = computed(() =>
  buildOutgoingQualityFooterRows(footerStats.value, columns.value)
);

// 初始化页面，根据默认条件查数据，以及查询样品类型数据
initPage();
async function initPage() {
  await loadSampleTypes();
  await loadReport({
    sampleType: DEFAULT_SAMPLE_TYPE,
    auditStatus: '',
    ...buildStateFromConfig(searchConfig),
  });
}

// 拉取列表：dynamicColumns / rows / footerStats
async function loadReport(query = {}) {
  // 请求参数处理
  const type = query.sampleType || sampleType.value || DEFAULT_SAMPLE_TYPE;
  const startDate = query.startDate || '';
  const endDate = query.endDate || '';
  const auditStatus = query.auditStatus ?? '';
  try {
    const res = await API.report.getOutgoingQualityReport({
      sampleType: type,
      startDate,
      endDate,
      auditStatus,
    });
    const data = res?.data || {};
    sampleType.value = data.sampleType || type;
    // 重新生成动态列 => columns 改变
    dynamicColumns.value = Array.isArray(data.dynamicColumns) ? data.dynamicColumns : [];
    // 重新生成数据源
    tableData.value = data.rows || [];
    // 重新生成表尾
    footerStats.value = data.footerStats || [];
  } catch (e) {
    console.error('[outgoing-quality] report failed', e);
    showNoticeModal({
      title: t('common.apiServerError') || '加载失败',
      icon: 'none',
    });
  }
}

// 筛选条件改变 => 重新查询报表接口
const onSearchChange = nextQuery => {
  loadReport({
    sampleType: nextQuery.sampleType || sampleType.value || DEFAULT_SAMPLE_TYPE,
    startDate: nextQuery.startDate,
    endDate: nextQuery.endDate,
    auditStatus: nextQuery.auditStatus ?? '',
  });
};

// 查询样品类型
async function loadSampleTypes() {
  try {
    const res = await API.report.getOutgoingQualitySampleTypes();
    const list = res?.data;
    if (Array.isArray(list) && list.length) {
      sampleOptions.value = list;
    }
  } catch (e) {
    console.error('[outgoing-quality] sample-types failed', e);
  }
}
</script>

<style lang="scss" scoped>
.outgoing-quality-page {
  background: #ffffff;
}

.table-name {
  color: #333333;
  font-size: 16px;
  font-weight: 700;
}
</style>
