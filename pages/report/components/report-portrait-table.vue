<!--
  竖屏宽表：首列 sticky，表头 sticky 暂不开启（与智脑 portrait-table 一致）
-->
<script setup>
import { computed } from 'vue';
import {
  buildTableColumnConfig,
  formatCellValue,
  isTotalRow,
} from '../utils/report-table-columns.js';
import { buildTableBodyRows } from '../utils/report-table-body.js';

//用来接收上层传下来的数据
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
  // 表尾行：页面 util 对齐后的 [{ key, cells:[{ text, colspan?, rowspan?, align? }] }]
  footerRows: {
    type: Array,
    default: () => [],
  },
});

// 2. computed 计算属性：对原始columns做加工（支持多级表头分组）
//这里的props.columns实际上就是FACTORY_DAILY_COLUMNS的完整数据
const tableConfig = computed(() => buildTableColumnConfig(props.columns));

// 嵌套 dataSource 展平；扁平行则原样
//rops.dataSource 拿到的是factory-daily-report.vue → tableData = ref(buildFactoryDailyMockRows(日期))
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
  <view class="table-layer" :class="{ 'is-ios': isIos }">
    <table border="0" cellspacing="0" cellpadding="0" :width="tableConfig.width">
      <thead>
        <!-- headerRows：按 children 深度生成的多级表头（含 rowspan/colspan） -->
        <tr v-for="(row, rowIndex) in tableConfig.headerRows" :key="rowIndex">
          <th
            v-for="(cell, cellIndex) in row"
            :key="cell.name || `${rowIndex}-${cellIndex}`"
            :rowspan="cell.rowspan"
            :colspan="cell.colspan"
            :width="cell.width"
            :align="cell.align || 'right'"
            :class="{
              'first-col': rowIndex === 0 && cellIndex === 0,
              'android-border': !isIos,
              'ios-border': isIos,
            }"
          >
            {{ cell.title }}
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
        <!-- 表尾：页面已对齐的 cells；勿加 first-col sticky，避免 colspan 被撑满 -->
        <tr v-for="(row, rowIndex) in footerRows" :key="row.key || rowIndex">
          <td
            v-for="(cell, cellIndex) in row.cells || []"
            :key="`${row.key || rowIndex}-${cellIndex}`"
            :colspan="cell.colspan || 1"
            :rowspan="cell.rowspan || 1"
            :align="cell.align || 'right'"
            :class="{
              'android-border': !isIos,
              'ios-border': isIos,
              isTotal: true,
            }"
          >
            {{ cell.text }}
          </td>
        </tr>
      </tbody>
    </table>
  </view>
</template>

<style lang="scss" scoped>
.table-layer {
  overflow: auto;
  max-height: calc(100vh - 120px);
  background: #ffffff;
  padding-bottom: calc(env(safe-area-inset-bottom) + 10px);

  .android-border {
    border: none;
    outline: 0.5px solid #e6e6e6;
  }

  .ios-border {
    border: none;
    outline: 1px solid #e6e6e6;
    transform: scale(0.5px);
    transform-origin: 0 0;
    position: relative;
  }

  .isTotal {
    background-color: #fdf1f0;
  }

  table {
    border: 1px solid #e6e6e6;
    border-collapse: separate;
  }

  // 竖屏暂不固定表头，与智脑 portrait-table 一致，后续再验证开启
  // table thead {
  //   position: sticky;
  //   top: 1px;
  //   z-index: 100;
  // }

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
