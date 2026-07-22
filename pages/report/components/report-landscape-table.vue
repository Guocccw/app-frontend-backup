<!--
  横屏宽表：表头 + 首列 sticky，外层由 report-table 控制高度
-->
<script setup>
import { computed } from 'vue';
import {
  buildTableColumnConfig,
  formatCellValue,
  isTotalRow,
} from '../utils/report-table-columns.js';
import { buildTableBodyRows } from '../utils/report-table-body.js';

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

// 嵌套 dataSource 展平；扁平行则原样
const bodyPack = computed(() => buildTableBodyRows(props.dataSource));
const tableRows = computed(() => bodyPack.value.rows);
const hasBodyMerge = computed(() => bodyPack.value.hasBodyMerge);

const getRowKey = (row, index) => row?.[props.rowKey] ?? index;

/** 嵌套 tbody 合并时，后续行跳过 merge 列 td */
const shouldRenderBodyCell = (row, col) => {
  if (hasBodyMerge.value && col.merge && row.__groupRowspan === 0) {
    return false;
  }
  return true;
};

/** 嵌套 tbody 合并时，由 columns 的 merge 决定 rowspan */
const getBodyCellRowspan = (row, col) => {
  if (hasBodyMerge.value && col.merge && row.__groupRowspan > 0) {
    return row.__groupRowspan;
  }
  return undefined;
};
</script>

<template>
  <view class="table-layer">
    <table border="0" cellspacing="0" cellpadding="0" :width="tableConfig.width">
      <thead>
        <tr>
          <!-- :rowspan="col.children ? 1 : 2" -->
         <!-- 存在第二行表头（子表头）时（columns只要有1个children有值），无 children 的顶层列（如「时间」）rowspan=2；有 children 的为 1 -->
           <th
            v-for="(col, index) in columns"
            :key="col.name || col.title || index"
            :rowspan="childCols.length && !col.children ? 2 : 1"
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
        <!-- 第二行表头：渲染各分组 children 展平后的子列标题 -->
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
        <!-- tableRows=>后端嵌套数据展平后的数据 = 列表实际的行数据 -->
        <tr v-for="(data, dataIndex) in tableRows" :key="getRowKey(data, dataIndex)">
          <!-- newCols=>展平后的culmns = table实际的列数 -->
          <template v-for="(col, index) in tableConfig.newCols" :key="col.name">
            <td
              v-if="shouldRenderBodyCell(data, col)"
              :rowspan="getBodyCellRowspan(data, col)"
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
          </template>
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
