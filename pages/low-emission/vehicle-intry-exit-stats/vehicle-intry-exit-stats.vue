<!-- 进出厂车辆统计 -->
<template>
  <view class="vehicle-inout-stats-page">
    <!-- 日期筛选 -->
    <view class="filter-section">
      <uni-datetime-picker
        v-model="queryDateRange"
        type="daterange"
        returnType="timestamp"
        @change="handleDateChange"
      />
    </view>
    <!-- 统计卡片 -->
    <view class="stats-card-list">
      <view
        class="stats-card-item"
        v-for="item in STATS_CONFIG"
        :key="item.key"
      >
        <view class="stats-card-label">{{ item.label }}</view>
        <view class="stats-card-value">
          {{ statsData?.[item.key] ?? '--' }}
        </view>
      </view>
    </view>

    <!-- 图表 -->
    <l-echart ref="chartRef" class="chart-container" />
    <l-echart ref="pieChartRef" class="pie-chart-container" />
    <!-- 表格区域 -->
    <view class="table-section">
      <scroll-view scroll-y class="table-scroll-box">
        <uni-table
          border
          stripe
          emptyText="暂无进出厂记录"
          :loading="tableLoading"
        >
          <uni-tr>
            <uni-th
              v-for="col in tableColumns"
              :key="col.prop"
              :width="`${col.widthRpx}rpx`"
              :align="col.align || 'center'"
            >
              {{ col.label }}
            </uni-th>
          </uni-tr>

          <uni-tr v-for="row in tableData" :key="row.id || row.plateId">
            <uni-td
              v-for="col in tableColumns"
              :key="col.prop"
              :width="col.pxWidth"
              :align="col.align || 'left'"
            >
              <text class="cell-text">{{ row[col.prop] ?? '—' }}</text>
            </uni-td>
          </uni-tr>
        </uni-table>
      </scroll-view>

      <up-pagination
        :current-page="pageNo"
        :total="total"
        :page-size="pageSize"
        layout="prev, pager, next, total"
        :hide-on-single-page="false"
        class="pagination"
        @current-change="handlePageChange"
        @size-change="handlePageChange"
      />
    </view>

    <!-- 全局加载 -->
    <up-loading-page :loading="globalLoading" />
  </view>
</template>

<script setup>
import { onReady, onUnload } from '@dcloudio/uni-app';
import { ref, computed } from 'vue';
import { formatDateToMinutes, debounce } from '@/common/utils';

const STATS_CONFIG = [
  { label: '日累计运输车次', key: 'totalVehicleTimes' },
  { label: '日累计车辆数量', key: 'totalVehicleNum' },
];
const TABLE_COLUMNS = [
  { label: '进出厂时间', prop: '_passTime', widthRpx: 300, align: 'left' },
  { label: '车牌号码', prop: 'plateId', widthRpx: 200, align: 'center' },
  {
    label: '排放阶段',
    prop: 'emissionStandard',
    widthRpx: 150,
    align: 'center',
  },
];
const CHART_COLORS = ['#246EFF', '#2CD9C5', '#505372'];

// 动态计算：默认近3个月（今天往前推90天）
const now = Date.now();
const threeMonthsAgo = now - 180 * 24 * 60 * 60 * 1000;
const DEFAULT_DATE_RANGE = [threeMonthsAgo, now];

const globalLoading = ref(false);
const tableLoading = ref(false);
const queryDateRange = ref([...DEFAULT_DATE_RANGE]);

// 图表
const chartRef = ref(null);
let chartInstance = null;

const pieChartRef = ref(null);
let pieChartInstance = null;
// 数据
const statsData = ref(null);
const tableData = ref([]);
const pageNo = ref(1);
const pageSize = ref(10);
const total = ref(0);

const systemInfo = uni.getSystemInfoSync();
const screenWidth = systemInfo.screenWidth;

const tableColumns = computed(() => {
  return TABLE_COLUMNS.map(col => ({
    ...col,
    pxWidth: Math.round((col.widthRpx * screenWidth) / 750) + 'px',
  }));
});

function parsePageResponse(res) {
  if (Array.isArray(res)) return { rows: res, total: res.length };
  const { data = [], pageable } = res;
  const total = pageable ? pageable.totalElements : data.length;
  return { rows: data, total: Number(total) || 0 };
}

async function loadStatsAndChart() {
  try {
    const params = {
      startTime: queryDateRange.value[0],
      endTime: queryDateRange.value[1],
    };
    const res = await uni.$API.lowEmission.getGroupForAccessControl(params);
    statsData.value = res?.data ?? res;
    renderChart();
  } catch (err) {
    statsData.value = null;
    uni.$toast('图表数据加载失败');
  }
}

async function loadTableData() {
  try {
    tableLoading.value = true;
    const params = {
      startTime: queryDateRange.value[0],
      endTime: queryDateRange.value[1],
      page: {
        page: pageNo.value - 1,
        size: pageSize.value,
        orders: [{ direction: 'DESC', property: 'passTime' }],
      },
    };
    const res = await uni.$API.lowEmission.getAccessControllist(params);
    const { rows, total: t } = parsePageResponse(res);
    total.value = t;
    tableData.value = rows.map(item => ({
      ...item,
      _passTime: formatDateToMinutes(item.passTime),
    }));
  } catch (err) {
    tableData.value = [];
    total.value = 0;
    uni.$toast('表格数据加载失败');
  } finally {
    tableLoading.value = false;
  }
}

function renderChart() {
  if (!chartRef.value) return;
  if (!statsData.value) {
    chartInstance?.setOption({});
    pieChartInstance?.setOption({});
    return;
  }
  chartRef.value.init(null, chart => {
    chartInstance = chart;
    chart.setOption(getChartOptions());
  });
  pieChartRef.value.init(null, chart => {
    pieChartInstance = chart;
    chart.setOption(getPieChartOptions());
  });
}

function getChartOptions() {
  const list = statsData.value.emissionStandardGroupList || [];
  const x = [];
  const times = [];
  const nums = [];

  list.forEach(item => {
    x.push(item.emissionStandard);
    times.push(item.vehicleTimes);
    nums.push(item.vehicleNum);
  });

  return {
    color: CHART_COLORS,
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow',
      },
      confine: true,
    },
    grid: { top: '12%', bottom: 0 },
    legend: { data: ['运输车次', '车辆数量'], top: 0 },
    xAxis: { data: x, boundaryGap: true },
    yAxis: [
      {
        type: 'value',
        name: '运输车次',
        axisLine: { show: true, lineStyle: { color: CHART_COLORS[0] } },
        splitLine: {
          lineStyle: {
            color: [CHART_COLORS[0]], // 分割线的颜色
            width: 1,
            type: 'dotted',
            opacity: 0.2,
          },
        },
        axisLabel: { color: CHART_COLORS[0] },
      },
      {
        type: 'value',
        name: '车辆数量',
        position: 'right',
        axisLine: { show: true, lineStyle: { color: CHART_COLORS[1] } },
        splitLine: {
          lineStyle: {
            color: [CHART_COLORS[1]], // 分割线的颜色
            width: 1,
            type: 'dotted',
            opacity: 0.2,
          },
        },
        axisLabel: { color: CHART_COLORS[1] },
      },
    ],
    series: [
      {
        name: '运输车次',
        type: 'bar',
        itemStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: '#246EFF' },
              { offset: 1, color: '#568fffb0' },
            ],
          },
        },
        label: { show: true, position: 'top', color: '#fff' },
        data: times,
      },
      {
        name: '车辆数量',
        type: 'bar',
        yAxisIndex: 1,
        itemStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: '#2CD9C5' },
              { offset: 1, color: '#2CD9C599' },
            ],
          },
        },
        label: { show: true, position: 'top', color: '#fff' },
        data: nums,
      },
    ],
  };
}
function getPieChartOptions() {
  const list = statsData.value.emissionStandardGroupList || [];
  let data = list.map(item => {
    return { value: item.vehicleTimes, name: item.emissionStandard };
  });
  const colors = [
    '#FF6BA8',
    '#3F4CFF',
    '#48E3FF',
    '#FCBB59',
    '#8CBEFF',
    '#FF9595',
    '#A0FFC1',
  ];
  return {
    color: colors,
    title: {
      text: '运输车次比例图',
      left: 'center',
      textStyle: {
        fontWeight: 600,
        fontSize: 16,
      },
    },
    tooltip: {
      trigger: 'item',
      formatter: '{b} : {c} ({d}%)',
    },
    legend: {
      show: false,
    },
    xAxis: {
      show: false,
    },
    series: [
      {
        type: 'pie',
        radius: '60%',
        center: ['50%', '60%'],
        data: data,
      },
    ],
  };
}
const handleDateChange = debounce(() => {
  if (!queryDateRange.value?.every(Boolean)) return;
  pageNo.value = 1;
  fetchData();
}, 500);

async function fetchData() {
  globalLoading.value = true;
  await Promise.all([loadStatsAndChart(), loadTableData()]).finally(() => {
    globalLoading.value = false;
  });
}

function handlePageChange(val) {
  pageNo.value = val;
  loadTableData();
}

onReady(() => {
  fetchData();
});

onUnload(() => {
  chartInstance?.dispose();
  pieChartInstance?.dispose();
});
</script>

<style lang="scss" scoped>
.vehicle-inout-stats-page {
  // 筛选栏
  .filter-section {
    padding: 24rpx;
  }

  // 统计卡片
  .stats-card-list {
    display: flex;
    padding: 0 24rpx;

    .stats-card-item {
      flex: 1;
      height: 160rpx;
      padding-left: 120rpx;
      box-sizing: border-box;
      background: #ffffff;
      box-shadow: 0 4px 15px 0 #0000001f;

      .stats-card-label {
        font-size: 24rpx;
        font-weight: bold;
        color: #606266;
        margin-top: 24rpx;
      }

      .stats-card-value {
        font-size: 50rpx;
        color: #2cd9c5;
        font-weight: bold;
        margin-top: 18rpx;
      }
      &:not(:last-child) {
        margin-right: 24rpx;
      }
    }
  }

  // 图表
  .chart-container {
    height: 480rpx;
    margin: 24rpx 0;
  }
  .pie-chart-container {
    height: 480rpx;
  }
  // 表格区域
  .table-section {
    padding: 0 24rpx 30rpx;

    .table-scroll-box {
      max-height: 560rpx;

      :deep(.uni-scroll-view) {
        padding-right: 2rpx;
      }
    }

    .pagination {
      display: flex;
      justify-content: center;
      font-size: 26rpx;
      margin: 24rpx 0;
    }
  }

  // 单元格文本
  .cell-text {
    font-size: 26rpx;
    line-height: 1.35;
    word-break: break-all;
    white-space: normal;
  }
}
</style>

