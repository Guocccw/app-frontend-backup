<template>
  <view class="raw-material-report">
    <report-table :columns="columns" :data-source="dataSource" :row-key="'id'" >
  
    <!-- 标题 -->
    <template #name>
      <view class="report-title">生料工序生产报表</view>
    </template>

    <template #search>
      <report-search :config="searchConfig" @change="onSearchChange" />
    </template>

    </report-table>
  </view>
  <custom-global-modal />
</template>


<script setup>
import { ref } from 'vue';
 import ReportTable from './components/report-table.vue';
 import ReportSearch from './components/report-search.vue';
 import { RAW_MATERIAL_COLUMNS } from './utils/columns-config.js';
 import { buildRawMaterialMockRows } from './utils/raw-material-report-mock.js';
 import { RAW_MATERIAL_SEARCH_CONFIG } from './utils/search-config.js'; 
 
 const columns = RAW_MATERIAL_COLUMNS;
 const searchConfig = RAW_MATERIAL_SEARCH_CONFIG;
 const dataSource = ref(buildRawMaterialMockRows());

 // nextQuery 就是子组件传过来最终筛选条件
 const onSearchChange = nextQuery => {
  dataSource.value = buildRawMaterialMockRows(nextQuery);
};

</script>
