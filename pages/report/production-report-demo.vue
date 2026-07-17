<!--
  原生宽表 Demo 页（类型 A：时间行 + 表头 children）
  查询条件走 #search 插槽，表格能力由 report-table 提供
-->
<template>
  <view class="report-demo-page">
    <report-table ref="reportTableRef" :columns="columns" :data-source="tableData" row-key="id">
      <!-- 报表标题插槽 -->
      <template #name>
        <view class="report-demo-table-name">{{ t('system.reportNativeDemoSubtitle') }}</view>
      </template>
      <!-- 报表标题 -->

      <!-- 报表搜索区插槽 -->
      <template #search>
        <!-- 不同的页面可以传入不同的筛选条件的组件，条件改变监听到的onQueryDateChange统一即可 -->
        <report-date-range-query
          :start-date="query.startDate"
          :end-date="query.endDate"
          @change="onQueryDateChange"
        />
      </template>
      <!-- 报表页搜索区 -->
    </report-table>
  </view>
</template>

<script setup>
import { reactive, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import ReportTable from './components/report-table.vue';
import ReportDateRangeQuery from './components/report-date-range-query.vue';
// mock数据
import {
  MOCK_RAW_MATERIAL_COLUMNS,
  MOCK_DEFAULT_END_DATE,
  MOCK_DEFAULT_START_DATE,
  buildMockRawMaterialRowsByRange,
} from './utils/report-table-mock.js';

const { t } = useI18n();

const reportTableRef = ref(null);
// 自定义列，不同的页面传不同的colmns
const columns = MOCK_RAW_MATERIAL_COLUMNS;

/** 查询条件：后续可扩展 dimension、orgCode 等字段 */
const query = reactive({
  startDate: MOCK_DEFAULT_START_DATE,
  endDate: MOCK_DEFAULT_END_DATE,
});

// 表格数据
const tableData = ref(buildMockRawMaterialRowsByRange(query.startDate, query.endDate));

/** 日期区间变更后重载 mock 数据（接 API 时在页面内请求并更新 tableData） */
const reloadTableData = () => {
  tableData.value = buildMockRawMaterialRowsByRange(query.startDate, query.endDate);
};

// 查询条件改变
const onQueryDateChange = payload => {
  query.startDate = payload.startDate;
  query.endDate = payload.endDate;
  reloadTableData();
};

/** 物理返回键：横屏时先回竖屏 */
function handleReportDemoBackPress() {
  return reportTableRef.value?.handleBackPress?.() ?? false;
}

function restoreReportDemoPortrait() {
  reportTableRef.value?.restorePortrait?.();
}

reportDemoPageApi.handleReportDemoBackPress = handleReportDemoBackPress;
reportDemoPageApi.restoreReportDemoPortrait = restoreReportDemoPortrait;
</script>

<script>
/** script setup 与选项式生命周期作用域隔离，通过桥接对象注册页面回调 */
const reportDemoPageApi = {};

export default {
  onBackPress() {
    return reportDemoPageApi.handleReportDemoBackPress?.() ?? false;
  },
  onUnload() {
    reportDemoPageApi.restoreReportDemoPortrait?.();
  },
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
