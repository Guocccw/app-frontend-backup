<template>
  <view class="cement-report">
    <report-table
      :columns="CEMENT_REPORT_COLUMNS"
      :data-source="dataSource"
      row-key="id"
    >
      <template #name>
        <view class="report-title">水泥工序生产报表</view>
      </template>

      <template #search>
        <report-search :config="CEMENT_SEARCH_CONFIG" @change="onSearchChange" />
      </template>
    </report-table>
  </view>
  <custom-global-modal />
</template>

<script setup>
import { ref } from 'vue';
import ReportTable from './components/report-table.vue';
import ReportSearch from './components/report-search.vue';
import { CEMENT_REPORT_COLUMNS } from './utils/columns-config.js';
import { CEMENT_SEARCH_CONFIG, buildStateFromConfig } from './utils/search-config.js';
import { buildCementMockRows } from './utils/cement-report-mock.js';


const dataSource = ref(buildCementMockRows());
const onSearchChange = () => {};
</script>
