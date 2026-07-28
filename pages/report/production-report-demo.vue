<!--
  原生宽表 Demo 页
  查询：只传 searchConfig（含 grain / dateRange / presets）
-->
<template>
  <view class="report-demo-page">
    <report-table :columns="columns" :data-source="tableData" row-key="id">
      <template #name>
        <view class="report-demo-table-name">{{ t('system.reportNativeDemoSubtitle') }}</view>
      </template>
      <template #search>
        <report-search :config="searchConfig" @change="onSearchChange">
          <!-- 业务关联性较强的组件我们使用fields插槽 -->
          <!-- <template #fields="{ draft, update }">
            <report-filter-input
              :label="t('system.reportSearchSupplier')"
              :model-value="draft.supplierName || ''"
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
          </template> -->
        </report-search>
      </template>
    </report-table>
  </view>
</template>

<script setup>
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import ReportTable from './components/report-table.vue';
import ReportSearch from './components/report-search.vue';
import { INSPECTION_REPORT_COLUMNS } from './utils/columns-config.js';
import { INSPECTION_REPORT_SEARCH_CONFIG } from './utils/search-config.js';
import { buildMockInspectionRows } from './utils/report-table-mock.js';

const { t } = useI18n();

const columns = INSPECTION_REPORT_COLUMNS; // 行配置，表头直接拿配置
const searchConfig = INSPECTION_REPORT_SEARCH_CONFIG; // 搜索条件配置

const tableData = ref(buildMockInspectionRows());

// // 正式页用 nextQuery 请求列表；Demo 仅刷新 mock
const onSearchChange = nextQuery => {
  // 正式页用 nextQuery 请求列表；Demo 仅刷新 mock
  console.log('筛选条件', nextQuery);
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
