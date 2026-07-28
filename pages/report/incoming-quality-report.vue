<!--
  进厂品质报表
  - 样品类型接口：仅下拉选项（含「全部」，默认全部）
  - 列表接口：dynamicColumns + rows + footerStats
  - 表头：本地固定列 + 列表返回的 dynamicColumns
-->
<template>
  <view class="incoming-quality-page">
    <report-table
      :columns="columns"
      :data-source="tableData"
      row-key="id"
      :footer-rows="footerRows"
    >
      <template #name>
        <view class="table-name">{{ t('system.incomingQualityReportTitle') }}</view>
      </template>
      <template #search>
        <report-search :config="searchConfig" @change="onSearchChange">
          <template #fields="{ draft, update }">
            <report-filter-select
              :label="t('system.incomingQualitySampleType')"
              :model-value="draft.sampleType || DEFAULT_SAMPLE_TYPE"
              :options="sampleOptions"
              @update:model-value="v => update('sampleType', v)"
            />
          </template>
        </report-search>
      </template>
    </report-table>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import ReportTable from './components/report-table.vue';
import ReportSearch from './components/report-search.vue';
import ReportFilterSelect from './components/report-filter-select.vue';
import { INCOMING_QUALITY_FIXED_COLUMNS } from './utils/columns-config.js';
import { buildIncomingQualityFooterRows } from './utils/incoming-quality-footer.js';
import {
  INCOMING_QUALITY_SEARCH_CONFIG,
  buildStateFromConfig,
} from './utils/search-config.js';

const { t } = useI18n();

// 搜索条件配置
const searchConfig = INCOMING_QUALITY_SEARCH_CONFIG;
// 全部样品下拉框数据
const sampleOptions = ref([
  { label: '全部', value: 'all' },
]);
// 默认查全部样品 
const DEFAULT_SAMPLE_TYPE = 'all'; 
const sampleType = ref(DEFAULT_SAMPLE_TYPE);

// 表格相关数据 
const dynamicColumns = ref([]); // 列表接口返回的动态列树
const tableData = ref([]); // 表身数据源
const footerStats = ref([]); //表尾数据

// 表头列：计算属性 => 固定列本地写死 + 列表接口 dynamicColumns
const columns = computed(() => [
  ...INCOMING_QUALITY_FIXED_COLUMNS,
  ...(dynamicColumns.value || []),
]);

// 表尾：根据后端接口footerStats计算表尾
const footerRows = computed(() =>
  buildIncomingQualityFooterRows(footerStats.value, columns.value)
);

// 初始化页面，根据默认条件查数据，以及查询样品类型数据
initPage();
async function initPage() {
  await loadSampleTypes();
  await loadReport({
    sampleType: DEFAULT_SAMPLE_TYPE,
    ...buildStateFromConfig(searchConfig),
  });
}

// 拉取列表：dynamicColumns / rows / footerStats //
async function loadReport(query = {}) {
  // 请求参数处理
  const type = query.sampleType || sampleType.value || DEFAULT_SAMPLE_TYPE;
  const startDate = query.startDate || '';
  const endDate = query.endDate || '';
  try {
    const res = await API.report.getIncomingQualityReport({
      sampleType: type,
      startDate,
      endDate,
    });
    const data = res?.data || {};
    sampleType.value = data.sampleType || type;
    // 重新生成动态列 => columns改变
    dynamicColumns.value = Array.isArray(data.dynamicColumns) ? data.dynamicColumns : [];
    // 重新生成数据源
    tableData.value = data.rows || [];
    // 重新生成表尾
    footerStats.value = data.footerStats || [];
  } catch (e) {
    console.error('[incoming-quality] report failed', e);
    uni.showToast({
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
  });
};

// 查询样品类型
async function loadSampleTypes() {
  try {
    const res = await API.report.getIncomingQualitySampleTypes();
    const list = res?.data;
    if (Array.isArray(list) && list.length) {
      sampleOptions.value = list;
    }
  } catch (e) {
    console.error('[incoming-quality] sample-types failed', e);
  }
}

</script>

<style lang="scss" scoped>
.incoming-quality-page {
  background: #ffffff;
}

.table-name {
  color: #333333;
  font-size: 16px;
  font-weight: 700;
}
</style>
