<!--
  原生宽表 Demo 页
  查询：通用时间走 config；供应商/审核状态走 #fields 插槽（可多个）
-->
<template>
  <view class="report-demo-page">
    <report-table :columns="columns" :data-source="tableData" row-key="id">
      <template #name>
        <view class="report-demo-table-name">{{ t('system.reportNativeDemoSubtitle') }}</view>
      </template>
      <template #search>
        <report-search :query="query" :config="searchConfig" @change="onSearchChange">
          <!-- 业务关联性较强的组件我们使用fields插槽 -->
          <template #fields="{ draft, update }">
            <report-filter-input
              :label="t('system.reportSearchSupplier')"
              :model-value="draft.supplierName"
              :placeholder="t('system.reportSearchSupplierPlaceholder')"
              @update:model-value="v => update('supplierName', v)"
            />
            <report-filter-select
              :label="t('system.reportSearchAuditStatus')"
              :model-value="draft.auditStatus"
              :options="auditStatusOptions"
              :placeholder="t('common.all')"
              @update:model-value="v => update('auditStatus', v)"
            />
          </template>
        </report-search>
      </template>
    </report-table>
  </view>
</template>

<script setup>
import { reactive, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import ReportTable from './components/report-table.vue';
import ReportSearch from './components/report-search.vue';
import ReportFilterInput from './components/report-filter-input.vue';
import ReportFilterSelect from './components/report-filter-select.vue';
import { INSPECTION_REPORT_COLUMNS } from './utils/columns-config.js';
import {
  MOCK_DEFAULT_END_DATE,
  MOCK_DEFAULT_START_DATE,
  buildMockInspectionRows,
} from './utils/report-table-mock.js';

const { t } = useI18n();

const columns = INSPECTION_REPORT_COLUMNS;

/** 查询条件：通用时间 + 本页业务字段 */
const query = reactive({
  bizDate: MOCK_DEFAULT_START_DATE,
  startDate: MOCK_DEFAULT_START_DATE,
  endDate: MOCK_DEFAULT_END_DATE,
  supplierName: '',
  auditStatus: '',
});

/** 仅配置通用时间能力；业务字段走 #fields */
const searchConfig = {
  datePicker: { key: 'bizDate', mode: 'day' },
  dateRange: { startKey: 'startDate', endKey: 'endDate' },
};

/** 审核状态下拉选项（演示用） */
const auditStatusOptions = [
  { label: t('common.all'), value: '' },
  { label: t('system.reportSearchAuditPending'), value: '0' },
  { label: t('system.reportSearchAuditApproved'), value: '2' },
];

const tableData = ref(buildMockInspectionRows());

const onSearchChange = nextQuery => {
  console.log('筛选条件选择',nextQuery)
  Object.assign(query, nextQuery);
  reloadTableData();
};

const reloadTableData = () => {
  tableData.value = buildMockInspectionRows();
};
</script>

<style lang="scss" scoped>
.report-demo-page {
  background: #ffffff;
}

.report-demo-table-name {
  color: #333333;
  font-size: 16px;
  font-weight: 700;
}
</style>
