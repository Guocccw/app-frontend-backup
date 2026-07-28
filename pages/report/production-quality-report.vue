<!--
  生产品质报表
  - 品种接口：仅下拉选项（含「全部」，默认全部）
  - 列表接口：dynamicColumns + rows + footerStats
  - 表头：本地固定列 + 列表返回的 dynamicColumns
  - 表尾：本地 buildProductionQualityFooterRows（空白 rowspan + 标签 + 动态值）
-->
<template>
  <view class="production-quality-page">
    <report-table
      :columns="columns"
      :data-source="tableData"
      row-key="id"
      :footer-rows="footerRows"
    >
      <template #name>
        <view class="table-name">{{ t('system.productionQualityReportTitle') }}</view>
      </template>
      <template #search>
        <report-search :config="searchConfig" @change="onSearchChange">
          <template #fields="{ draft, update }">
            <report-filter-select
              :label="t('system.productionQualityProductType')"
              :model-value="draft.productType || DEFAULT_PRODUCT_TYPE"
              :options="productOptions"
              @update:model-value="v => update('productType', v)"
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
import { PRODUCTION_QUALITY_FIXED_COLUMNS } from './utils/columns-config.js';
import { buildProductionQualityFooterRows } from './utils/production-quality-footer.js';
import {
  PRODUCTION_QUALITY_SEARCH_CONFIG,
  buildStateFromConfig,
} from './utils/search-config.js';

const { t } = useI18n();

/** 默认查全部品种 */
const DEFAULT_PRODUCT_TYPE = 'all';

const searchConfig = PRODUCTION_QUALITY_SEARCH_CONFIG;

const productOptions = ref([{ label: '全部', value: 'all' }]);
const productType = ref(DEFAULT_PRODUCT_TYPE);
/** 列表接口返回的动态列树 */
const dynamicColumns = ref([]);
const tableData = ref([]);
const footerStats = ref([]);

/** 表头：固定列本地写死 + 列表接口 dynamicColumns */
const columns = computed(() => [
  ...PRODUCTION_QUALITY_FIXED_COLUMNS,
  ...(dynamicColumns.value || []),
]);

const footerRows = computed(() =>
  buildProductionQualityFooterRows(footerStats.value, columns.value)
);

/** 拉取列表：dynamicColumns / rows / footerStats */
async function loadReport(query = {}) {
  const type = query.productType || productType.value || DEFAULT_PRODUCT_TYPE;
  const startDate = query.startDate || '';
  const endDate = query.endDate || '';

  try {
    const res = await API.report.getProductionQualityReport({
      productType: type,
      startDate,
      endDate,
    });
    const data = res?.data || {};
    productType.value = data.productType || type;
    dynamicColumns.value = Array.isArray(data.dynamicColumns) ? data.dynamicColumns : [];
    tableData.value = data.rows || [];
    footerStats.value = data.footerStats || [];
  } catch (e) {
    console.error('[production-quality] report failed', e);
    uni.showToast({
      title: t('common.apiServerError') || '加载失败',
      icon: 'none',
    });
  }
}

async function loadProductTypes() {
  try {
    const res = await API.report.getProductionQualityProductTypes();
    const list = res?.data;
    if (Array.isArray(list) && list.length) {
      productOptions.value = list;
    }
  } catch (e) {
    console.error('[production-quality] product-types failed', e);
  }
}

const onSearchChange = nextQuery => {
  loadReport({
    productType: nextQuery.productType || productType.value || DEFAULT_PRODUCT_TYPE,
    startDate: nextQuery.startDate,
    endDate: nextQuery.endDate,
  });
};

async function initPage() {
  await loadProductTypes();
  await loadReport({
    productType: DEFAULT_PRODUCT_TYPE,
    ...buildStateFromConfig(searchConfig),
  });
}

initPage();
</script>

<style lang="scss" scoped>
.production-quality-page {
  background: #ffffff;
}

.table-name {
  color: #333333;
  font-size: 16px;
  font-weight: 700;
}
</style>
