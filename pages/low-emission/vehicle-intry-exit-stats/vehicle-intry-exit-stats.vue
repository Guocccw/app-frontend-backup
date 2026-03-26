<!-- 进出厂车辆统计 -->
<template>
    <view class="vehicle-inout-stats-page">
        <view class="filter-section">
            <uni-datetime-picker
                v-model="queryDateRange"
                type="daterange"
                returnType="timestamp"
                @change="handleDateChange"
            />
        </view>
        <scroll-view class="main-scroll pb-10" scroll-y enable-back-to-top>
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
            <view
                v-show="!statsData?.emissionStandardGroupList?.length"
                class="empty-box"
            >
                <u-empty text="暂无数据" :icon="EMPTY_ICON" />
            </view>
            <l-echart
                v-show="statsData?.emissionStandardGroupList?.length > 0"
                ref="chartRef"
                class="chart-container"
            />
            <l-echart
                v-show="statsData?.emissionStandardGroupList?.length > 0"
                ref="pieChartRef"
                class="pie-chart-container"
            />
            <!-- 表格区域 -->
            <view class="table-section">
                <view class="table-wrap">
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

                        <uni-tr
                            v-for="row in tableData"
                            :key="row.id || row.plateId"
                        >
                            <uni-td
                                v-for="col in tableColumns"
                                :key="col.prop"
                                :width="col.pxWidth"
                                :align="col.align || 'left'"
                            >
                                <text class="cell-text">{{
                                    row[col.prop] ?? '—'
                                }}</text>
                            </uni-td>
                        </uni-tr>
                    </uni-table>
                </view>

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
        </scroll-view>
        <up-loading-page :loading="globalLoading" />
    </view>
</template>

<script setup>
import { onReady, onUnload } from '@dcloudio/uni-app';
import { ref, computed, nextTick } from 'vue';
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
const EMPTY_ICON =
    'data:image/png;base64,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';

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
        nextTick(renderChart);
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

<style lang="scss">
page {
    height: 100%;
    overflow: hidden;
}
</style>

<style lang="scss" scoped>
.vehicle-inout-stats-page {
    height: 100%;
    display: flex;
    flex-direction: column;
    padding: 0 24rpx;
    background: #f8f8f8;

    .filter-section {
        padding: 24rpx 0;
        flex-shrink: 0;
    }

    .main-scroll {
        flex: 1;
        height: 0;
    }

    // 统计卡片
    .stats-card-list {
        display: flex;
        padding: 0;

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
    .empty-box {
        height: 480rpx;
        display: flex;
        align-items: center;
        justify-content: center;
    }

    .pie-chart-container {
        height: 480rpx;
    }
    // 表格区域
    .table-section {
        padding: 0 0 30rpx;

        .table-wrap {
            width: calc(100% - 2rpx);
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

