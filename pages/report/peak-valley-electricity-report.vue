<!--
  峰尖谷平用电统计报表
  - 筛选：仅查询时间区间（暂无默认起止）
  - 列表接口：rows + footerStats（无 dynamicColumns）
  - 表头：本地固定列（单位 / 项目名称 + 尖峰谷平指标树）
  - 表尾：前端写死布局；合计数值由后端算好，无值显示 /
-->
<template>
  <view class="peak-valley-electricity-page">
    <report-table
      :columns="columns"
      :data-source="tableData"
      row-key="id"
      :footer-rows="footerRows"
    >
      <template #name>
        <view class="table-name">{{ t('system.peakValleyElectricityReportTitle') }}</view>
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
import { PEAK_VALLEY_ELECTRICITY_COLUMNS } from './utils/columns-config.js';
import { buildPeakValleyElectricityFooterRows } from './utils/peak-valley-electricity-footer.js';
import {
  PEAK_VALLEY_ELECTRICITY_SEARCH_CONFIG,
  buildStateFromConfig,
} from './utils/search-config.js';

const { t } = useI18n();

// 搜索条件配置
const searchConfig = PEAK_VALLEY_ELECTRICITY_SEARCH_CONFIG;

// 表格相关数据
const tableData = ref([]); // 表身数据源
const footerStats = ref([]); // 表尾数据

// 表头列：本地固定列（无动态列）
const columns = PEAK_VALLEY_ELECTRICITY_COLUMNS;

// 表尾：布局本地写死，数值取 footerStats
const footerRows = computed(() =>
  buildPeakValleyElectricityFooterRows(footerStats.value)
);

// 初始化页面，按当前筛选条件查数据（默认起止为空）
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
    const res = await API.report.getPeakValleyElectricityReport({
      startDate,
      endDate,
    });
    const data = res?.data || {};
    // 重新生成数据源
    tableData.value = data.rows || [];
    // 重新生成表尾
    footerStats.value = data.footerStats || [];
  } catch (e) {
    console.error('[peak-valley-electricity] report failed', e);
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
.peak-valley-electricity-page {
  background: #ffffff;
}

.table-name {
  color: #333333;
  font-size: 16px;
  font-weight: 700;
}
</style>
