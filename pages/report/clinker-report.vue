<template>
  <view class="clinker-report">
    <report-table 
    :columns="columns" 
    :data-source="dataSource" 
    :row-key="'id'">

      <template #name> 
        <view class="clinker-report-name">熟料工序生产报表</view>
      </template>

      <template #search>
        <report-search :config="searchConfig" @change="onSearchChange">
        </report-search>
      </template>

    </report-table>



  </view>
  <custom-global-modal />
</template>




<script setup>
import { ref } from 'vue';
import ReportTable from './components/report-table.vue';
import ReportSearch from './components/report-search.vue';
import { CLINKER_COLUMNS } from './utils/columns-config.js'; 
import { buildClinkerMockRows } from './utils/clinker-report-mock.js';
import { CLINKER_SEARCH_CONFIG } from './utils/search-config.js';
const columns = CLINKER_COLUMNS;
const searchConfig = CLINKER_SEARCH_CONFIG;
const dataSource = ref(buildClinkerMockRows());

//nextQuery 就是子组件传上来的那包条件，例如：
// {
//   timeGrain: 'day',
//   startDate: '2026-06-01',
//   endDate: '2026-06-22',
//   datePreset: 'month'
// }
// 然后父页面用这包条件重新生成表格数据，赋给 dataSource.value，表格就更新了。
const onSearchChange = nextQuery => {
  dataSource.value = buildClinkerMockRows(nextQuery);
};
</script>
