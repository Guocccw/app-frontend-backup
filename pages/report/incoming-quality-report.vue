<!--
  进厂品质报表
  - 筛选：进厂日期区间 + 样品类型
  - 表头：固定列 + 样品类型对应三级品质列
  - 表尾：页面 util 对齐为 footerRows.cells（合计行四个「合计」文案）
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
              :model-value="draft.sampleType || 'coal'"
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
import ReportTable from './components/report-table.vue';
import ReportSearch from './components/report-search.vue';
import ReportFilterSelect from './components/report-filter-select.vue';
import { buildIncomingQualityColumns } from './utils/columns-config.js';
import { buildIncomingQualityFooterRows } from './utils/incoming-quality-footer.js';
import { INCOMING_QUALITY_SEARCH_CONFIG } from './utils/search-config.js';
import {
  buildMockIncomingQualityRows,
  buildMockIncomingQualityFooterStats,
} from './utils/report-table-mock.js';

const { t } = useI18n();

const searchConfig = INCOMING_QUALITY_SEARCH_CONFIG;

/** 样品类型（#fields；正式由接口下发） */
const sampleOptions = [
  { label: '原煤', value: 'coal' },
  { label: '石灰石', value: 'limestone' },
  { label: '石膏', value: 'gypsum' },
];

const sampleType = ref('coal');
const tableData = ref(buildMockIncomingQualityRows('coal'));

const columns = computed(() => buildIncomingQualityColumns(sampleType.value));

const footerRows = computed(() =>
  buildIncomingQualityFooterRows(
    buildMockIncomingQualityFooterStats(tableData.value),
    columns.value
  )
);

const onSearchChange = nextQuery => {
  console.log('筛选条件', nextQuery);
  const type = nextQuery.sampleType || sampleType.value;
  sampleType.value = type;
  tableData.value = buildMockIncomingQualityRows(type);
};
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
