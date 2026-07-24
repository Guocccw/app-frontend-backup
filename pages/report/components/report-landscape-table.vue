<!--
  横屏宽表：表头 + 首列 sticky，外层由 report-table 控制高度
-->
<script setup>
import { computed, reactive, watch } from 'vue';
import {
  buildTableColumnConfig,
  formatCellValue,
  isTotalRow,
} from '../utils/report-table-columns.js';

const props = defineProps({
  // 列配置
  columns: {
    type: Array,
    default: () => [],
  },
  // 表格数据源
  dataSource: {
    type: Array,
    default: () => [],
  },
  // 行 :key，刷新列表更稳
  rowKey: {
    type: String,
    default: 'id',
  },
  // 边框 + 横屏 padding
  isIos: {
    type: Boolean,
    default: false,
  },
});

const tableConfig = computed(() => buildTableColumnConfig(props.columns));

const childCols = computed(() => tableConfig.value.childCols);

const state = reactive({
  tableData: props.dataSource,
});

watch(
  () => props.dataSource,
  () => {
    state.tableData = props.dataSource;
  }
);

const getRowKey = (row, index) => row?.[props.rowKey] ?? index;
</script>

<template>
  <view class="table-layer">
    <table border="0" cellspacing="0" cellpadding="0" :width="tableConfig.width">
      <thead>
        <tr>
          <th
            v-for="(col, index) in columns"
            :key="col.name || col.title || index"
            :rowspan="col.children ? 1 : 2"
            :colspan="col.children ? col.children.length : 1" 
            :width="col.width"
            :align="col.align || 'right'"
            :class="{
              'first-col': index === 0,
              'android-border': !isIos,
              'ios-border': isIos,
            }"
          >
            {{ col.title }}
          </th>
        </tr>
        <tr v-if="childCols.length">
          <th
            v-for="col in childCols"
            :key="col.name"
            :width="col.width"
            :align="col.align || 'right'"
            :class="{
              'android-border': !isIos,
              'ios-border': isIos,
            }"
          >
            {{ col.title }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(data, dataIndex) in state.tableData" :key="getRowKey(data, dataIndex)">
          <td
            v-for="(col, index) in tableConfig.newCols"
            :key="col.name"
            :width="col.width"
            :align="col.align || 'right'"
            :class="{
              'first-col': index === 0,
              'android-border': !isIos,
              'ios-border': isIos,
              isTotal: isTotalRow(data),
            }"
          >
            {{ formatCellValue(data, col) }}
          </td>
        </tr>
      </tbody>
    </table>
  </view>
</template>

<style lang="scss" scoped>
.table-layer {
  height: 100%;
  width: calc(100% - 2px);
  overflow: auto;
  padding-bottom: 10px;

  .android-border {
    border: none;
    outline: 0.5px solid #e6e6e6;
  }

  .ios-border {
    border: none;
    outline: 1px solid #e6e6e6;
    position: relative;
  }

  .isTotal {
    background-color: #fdf1f0;
  }

  table {
    border: 1px solid #e6e6e6;
    border-collapse: separate;
  }

  table thead {
    position: sticky;
    top: 1px;
    z-index: 100;
  }

  thead,
  th {
    background-color: #f5f7fa;
    font-size: 13px;
    padding: 6px 8px 5px;
    color: #333333;
    font-weight: 400;
    white-space: pre-wrap;
  }

  td {
    background-color: #ffffff;
    font-size: 13px;
    color: #333333;
    font-weight: 400;
    padding: 6px 8px 5px;
  }

  .first-col {
    position: sticky;
    top: 1px;
    left: 1px;
    z-index: 99;
  }
}

.table-layer::-webkit-scrollbar {
  display: none;
}
</style>
