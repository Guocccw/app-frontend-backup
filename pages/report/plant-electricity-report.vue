<!--
  全厂综合用电统计报表
  - 筛选：仅查询时间区间
  - 列表接口：rows + footerStats
  - 表头：本地固定 7 列（无动态列）
-->
<template>
  <view class="plant-electricity-page">
    <report-table
      :columns="columns"
      :data-source="tableData"
      row-key="id"
      :footer-rows="footerRows"
    >
      <template #name>
        <view class="table-name">{{ t('system.plantElectricityReportTitle') }}</view>
      </template>
      <template #search>
        <report-search :config="searchConfig" @change="onSearchChange" />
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
import { PLANT_ELECTRICITY_COLUMNS } from './utils/columns-config.js';
import { buildPlantElectricityFooterRows } from './utils/plant-electricity-footer.js';
import {
  PLANT_ELECTRICITY_SEARCH_CONFIG,
  buildStateFromConfig,
} from './utils/search-config.js';

const { t } = useI18n();

// 搜索条件配置
const searchConfig = PLANT_ELECTRICITY_SEARCH_CONFIG;

// 表格相关数据
const tableData = ref([]); // 表身数据源
const footerStats = ref([]); // 表尾数据

// 表头列：本地固定列（无动态列）
const columns = PLANT_ELECTRICITY_COLUMNS;

// 表尾：根据后端接口 footerStats 计算表尾
const footerRows = computed(() => buildPlantElectricityFooterRows(footerStats.value));

// 初始化页面，根据默认条件查数据
initPage();
async function initPage() {
  await loadReport({
    ...buildStateFromConfig(searchConfig),
  });
}

// 拉取列表：rows / footerStats
async function loadReport(query = {}) {
  // 请求参数处理
  const startDate = query.startDate || '';
  const endDate = query.endDate || '';
  try {
    const res = await API.report.getPlantElectricityReport({
      startDate,
      endDate,
    });
    const data = res?.data || {};
    // 重新生成数据源
    tableData.value = data.rows || [];
    // 重新生成表尾
    footerStats.value = data.footerStats || [];
  } catch (e) {
    console.error('[plant-electricity] report failed', e);
    showNoticeModal({
      title: t('common.apiServerError') || '加载失败',
      icon: 'none',
    });
  }
}

// 筛选条件改变 => 重新查询报表接口
const onSearchChange = nextQuery => {
  loadReport({
    startDate: nextQuery.startDate,
    endDate: nextQuery.endDate,
  });
};
</script>

<style lang="scss" scoped>
.plant-electricity-page {
  background: #ffffff;
}

.table-name {
  color: #333333;
  font-size: 16px;
  font-weight: 700;
}
</style>
