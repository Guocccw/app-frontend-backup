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
});

// 2. computed 计算属性：对原始columns做加工（支持多级表头分组）
//这里的props.columns实际上就是FACTORY_DAILY_COLUMNS的完整数据
const tableConfig = computed(() => buildTableColumnConfig(props.columns));

const childCols = computed(() => tableConfig.value.childCols);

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
  <view class="table-layer">
    <table border="0" cellspacing="0" cellpadding="0" :width="tableConfig.width">
      <thead>


        <tr>
          <!-- 存在子表头时，无 children 的顶层列 rowspan=2 -->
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
        <tr v-for="(data, dataIndex) in tableRows" :key="getRowKey(data, dataIndex)">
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
