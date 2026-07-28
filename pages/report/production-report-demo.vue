<!--
  全厂综合用电统计报表（原原生报表 Demo）
  - 筛选：仅查询时间区间
  - 表头：本地固定 7 列（无动态列）
  - 表体：单位分组 merge；组内「合计」为表体行
  - 表尾：总计占单位 1 列 + 中间四列「/」+ 两列电量（后端算好）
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

const columns = PLANT_ELECTRICITY_COLUMNS;
const searchConfig = PLANT_ELECTRICITY_SEARCH_CONFIG;

const tableData = ref([]);
const footerStats = ref([]);

const footerRows = computed(() => buildPlantElectricityFooterRows(footerStats.value));

async function loadReport(query = {}) {
  const startDate = query.startDate || '';
  const endDate = query.endDate || '';

  try {
    const res = await API.report.getPlantElectricityReport({
      startDate,
      endDate,
    });
    const data = res?.data || {};
    tableData.value = data.rows || [];
    footerStats.value = data.footerStats || [];
  } catch (e) {
    console.error('[plant-electricity] report failed', e);
    uni.showToast({
      title: t('common.apiServerError') || '加载失败',
      icon: 'none',
    });
  }
}

// // 正式页用 nextQuery 请求列表；Demo 仅刷新 mock
const onSearchChange = nextQuery => {
  loadReport({
    startDate: nextQuery.startDate,
    endDate: nextQuery.endDate,
  });
};

loadReport(buildStateFromConfig(searchConfig));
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
