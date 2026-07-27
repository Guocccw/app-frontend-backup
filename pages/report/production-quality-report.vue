<!--
  生产品质报表
  - 筛选：检验日期区间 + 品种
  - 表头：固定列 + 品种对应三级动态列
  - 表尾：空白 rowspan + 标签 colspan + 动态数值区（production-quality-footer）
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
              :model-value="draft.productType || 'clinker'"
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
import ReportTable from './components/report-table.vue';
import ReportSearch from './components/report-search.vue';
import ReportFilterSelect from './components/report-filter-select.vue';
import { buildProductionQualityColumns } from './utils/columns-config.js';
import { buildProductionQualityFooterRows } from './utils/production-quality-footer.js';
import { PRODUCTION_QUALITY_SEARCH_CONFIG } from './utils/search-config.js';
import {
  buildMockProductionQualityRows,
  buildMockProductionQualityFooterStats,
} from './utils/report-table-mock.js';

const { t } = useI18n();

const searchConfig = PRODUCTION_QUALITY_SEARCH_CONFIG;

/** 品种（#fields；正式由接口下发） */
const productOptions = [
  { label: '熟料', value: 'clinker' },
  { label: '水泥', value: 'cement' },
];

const productType = ref('clinker');
const tableData = ref(buildMockProductionQualityRows('clinker'));

const columns = computed(() => buildProductionQualityColumns(productType.value));

const footerRows = computed(() =>
  buildProductionQualityFooterRows(
    buildMockProductionQualityFooterStats(productType.value),
    columns.value
  )
);

const onSearchChange = nextQuery => {
  console.log('筛选条件', nextQuery);
  const type = nextQuery.productType || productType.value;
  productType.value = type;
  tableData.value = buildMockProductionQualityRows(type);
};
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
