<!--
  原生宽表 Demo 页
  查询条件走 #search 插槽，表格能力由 report-table 提供
-->
<template>
  <view class="report-demo-page">
    <report-table :columns="columns" :data-source="tableData" row-key="id">
      <template #name>
        <view class="report-demo-table-name">{{ t('system.reportNativeDemoSubtitle') }}</view>
      </template>
      <template #search>
        <report-date-range-query
          :start-date="query.startDate"
          :end-date="query.endDate"
          @change="onQueryDateChange"
        />
      </template>
    </report-table>
  </view>
</template>

<script setup>
import { reactive, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import ReportTable from './components/report-table.vue';
import ReportDateRangeQuery from './components/report-date-range-query.vue';
// INSPECTION_REPORT_COLUMNS + buildMockInspectionRows：合并 thead + 合并 tbody 表样

import { INSPECTION_REPORT_COLUMNS } from './utils/columns-config.js';
import {
  MOCK_DEFAULT_END_DATE,
  MOCK_DEFAULT_START_DATE,
  buildMockInspectionRows,
} from './utils/report-table-mock.js';

const { t } = useI18n();

const columns = INSPECTION_REPORT_COLUMNS;

/** 查询条件：后续可扩展 dimension、orgCode 等字段 */
const query = reactive({
  startDate: MOCK_DEFAULT_START_DATE,
  endDate: MOCK_DEFAULT_END_DATE,
});

const tableData = ref(buildMockInspectionRows());

const onQueryDateChange = payload => {
  query.startDate = payload.startDate;
  query.endDate = payload.endDate;
  reloadTableData();
};

/** 日期区间变更后重载 mock 数据（接 API 时在页面内请求并更新 tableData） */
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
