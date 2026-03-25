<!-- 治理车辆作业统计 -->
<template>
    <view class="operation-statistics-page">
        <view class="filter-section">
            <uni-datetime-picker
                v-model="queryDateRange"
                type="daterange"
                returnType="timestamp"
                @change="handleDateChange"
            />
        </view>

        <scroll-view class="chart-scroll pb-10" scroll-y enable-back-to-top>
            <!-- 清洁车辆数分组统计 -->
            <view class="chart-wrapper">
                <text class="chart-title title-bar">清洁车辆数分组统计</text>
                <view class="chart-panel">
                    <view v-show="isEmptyVehicleGroup" class="empty-box">
                        <u-empty text="暂无数据" :icon="EMPTY_ICON" />
                    </view>
                    <l-echart
                        v-show="!isEmptyVehicleGroup"
                        ref="chartVehicleGroup"
                        class="chart"
                    />
                </view>
            </view>

            <!-- 清洁车辆作业次数统计 -->
            <view class="chart-wrapper">
                <text class="chart-title title-bar">清洁车辆作业次数统计</text>
                <view class="chart-panel">
                    <view v-show="isEmptyWorkCount" class="empty-box">
                        <u-empty text="暂无数据" :icon="EMPTY_ICON" />
                    </view>
                    <l-echart
                        v-show="!isEmptyWorkCount"
                        ref="chartWorkCount"
                        class="chart"
                    />
                </view>
            </view>

            <!-- 作业次数日均统计 -->
            <view class="chart-wrapper">
                <text class="chart-title title-bar">作业次数日均统计</text>
                <view class="chart-panel">
                    <view v-show="isEmptyDayAvg" class="empty-box">
                        <u-empty text="暂无数据" :icon="EMPTY_ICON" />
                    </view>
                    <l-echart
                        v-show="!isEmptyDayAvg"
                        ref="chartDayAvg"
                        class="chart"
                    />
                </view>
            </view>
        </scroll-view>

        <up-loading-page :loading="loading" />
    </view>
</template>

<script setup>
import { onReady, onUnload } from '@dcloudio/uni-app';
import { ref, nextTick } from 'vue';
import { debounce } from '@/common/utils';

// ==================== 常量 ====================
const EMPTY_ICON =
    'data:image/png;base64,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';
const DAY = 24 * 60 * 60 * 1000;
const DEFAULT_DAYS = 390;
const now = Date.now();

// ==================== 状态 ====================
const loading = ref(false);
const queryDateRange = ref([now - DEFAULT_DAYS * DAY, now]);

// 图表 DOM 引用
const chartVehicleGroup = ref(null);
const chartWorkCount = ref(null);
const chartDayAvg = ref(null);

// 图表实例
let vehicleGroupChart;
let workCountChart;
let dayAvgChart;

// 空状态
const isEmptyVehicleGroup = ref(false);
const isEmptyWorkCount = ref(false);
const isEmptyDayAvg = ref(false);

// ==================== 初始化图表 ====================
async function initCharts() {
    vehicleGroupChart = await chartVehicleGroup.value.init().catch(() => null);
    workCountChart = await chartWorkCount.value.init().catch(() => null);
    dayAvgChart = await chartDayAvg.value.init().catch(() => null);
}

async function fetchChartData(api) {
    try {
        const { data } = await api({
            startTime: queryDateRange.value[0],
            endTime: queryDateRange.value[1],
        });
        return { list: Array.isArray(data) ? data : [] };
    } catch {
        return { list: [] };
    }
}

async function loadData() {
    loading.value = true;
    isEmptyVehicleGroup.value = false;
    isEmptyWorkCount.value = false;
    isEmptyDayAvg.value = false;

    const [vehicleRes, workRes, avgRes] = await Promise.all([
        fetchChartData(uni.$API.lowEmission.getCleanVehicleGroup),
        fetchChartData(uni.$API.lowEmission.getCleanWorkCount),
        fetchChartData(uni.$API.lowEmission.getWorkDayAvgCount),
    ]);

    // 空状态控制
    isEmptyVehicleGroup.value = !vehicleRes.list.length;
    isEmptyWorkCount.value = !workRes.list.length;
    isEmptyDayAvg.value = !avgRes.list.length;
    // 渲染
    vehicleGroupChart?.setOption(
        getWorkCountOptions(vehicleRes.list, '车辆数', 'x'),
        true
    );
    workCountChart?.setOption(
        getWorkCountOptions(workRes.list, '作业次数', 'y'),
        true
    );
    dayAvgChart?.setOption(
        getWorkCountOptions(avgRes.list, '作业次数', 'y'),
        true
    );
    loading.value = false;
}

/** type: 'x' 纵向柱；'y' 横向柱 */
function getWorkCountOptions(data, name, type = 'x') {
    if (!data?.length) {
        return {
            title: {
                text: '暂无数据',
                left: 'center',
                top: 'center',
                textStyle: { fontSize: 16, color: '#999' },
            },
            legend: { show: false },
            xAxis: {
                type: 'category',
                data: [],
                splitLine: { show: false },
            },
            yAxis: { type: 'value', splitLine: { show: false } },
            series: [{ type: 'bar', data: [] }],
        };
    }
    const categories = [];
    const values = [];
    data.forEach(item => {
        categories.push(item.machineryType ?? item.vehicleName ?? '—');
        const n = Number(item.count);
        values.push(Number.isFinite(n) ? n : 0);
    });
    const horizontal = type === 'y';
    const maxRaw = values.length ? Math.max(...values) : 0;
    const ratio = horizontal ? 1.12 : 1.15;
    const valueMax = maxRaw > 0 ? Math.max(Math.ceil(maxRaw * ratio), 1) : 10;

    const labelFmt = v => {
        if (v == null || v === '') return '';
        const n = Number(v);
        if (!Number.isFinite(n)) return '';
        return Number.isInteger(n) ? String(n) : String(Number(n.toFixed(2)));
    };
    const series = {
        name,
        type: 'bar',
        data: values,
        barCategoryGap: '55%',
        barMaxWidth: 28,
        label: {
            show: true,
            position: horizontal ? 'right' : 'top',
            distance: 6,
            color: '#666',
            fontSize: 11,
            formatter: p => labelFmt(p.value),
        },
        itemStyle: {
            color: {
                type: 'linear',
                x: horizontal ? 1 : 0,
                y: 0,
                x2: 0,
                y2: horizontal ? 0 : 1,
                colorStops: [
                    { offset: 0, color: '#246EFF' },
                    { offset: 1, color: '#568fffb0' },
                ],
            },
        },
    };
    const axisInt = { formatter: v => (v % 1 === 0 ? v : '') };
    return {
        tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
        legend: {
            data: [name],
            top: 4,
            left: 'center',
            itemWidth: 14,
            itemHeight: 10,
            textStyle: { color: '#333', fontSize: 12 },
        },
        ...(horizontal
            ? {
                  grid: {
                      left: 88,
                      right: '14%',
                      top: '22%',
                      bottom: '15%',
                  },
                  xAxis: {
                      type: 'value',
                      max: valueMax,
                      axisLabel: axisInt,
                      splitLine: { show: false },
                  },
                  yAxis: {
                      type: 'category',
                      data: categories,
                      splitLine: { show: false },
                  },
              }
            : {
                  grid: {
                      left: '10%',
                      right: '10%',
                      top: '22%',
                      bottom: '15%',
                  },
                  xAxis: {
                      type: 'category',
                      data: categories,
                      splitLine: { show: false },
                  },
                  yAxis: {
                      type: 'value',
                      max: valueMax,
                      axisLabel: axisInt,
                      splitLine: { show: false },
                  },
              }),
        series: [series],
    };
}

// ==================== 日期切换 ====================
const handleDateChange = debounce(() => {
    const [start, end] = queryDateRange.value;
    if (!start || !end || start >= end) {
        uni.$toast('请选择有效的时间范围');
        return;
    }
    loadData();
}, 500);

// ==================== 生命周期 ====================
onReady(async () => {
    await initCharts();
    loadData();
});

onUnload(() => {
    vehicleGroupChart?.dispose();
    workCountChart?.dispose();
    dayAvgChart?.dispose();
});
</script>

<style lang="scss">
page {
    height: 100%;
    overflow: hidden;
}
</style>

<style lang="scss" scoped>
.operation-statistics-page {
    height: 100%;
    display: flex;
    flex-direction: column;
    padding: 0 24rpx;
    background: #f8f8f8;

    .filter-section {
        padding: 24rpx 0;
    }

    .chart-scroll {
        flex: 1;
        height: 0;
    }

    .chart-wrapper {
        margin-bottom: 30rpx;

        .chart-title {
            font-size: 28rpx;
            font-weight: bold;
            margin: 0 0 16rpx;
        }

        .chart-panel {
            background: #fff;
            border-radius: 16rpx;
            box-shadow: 0 4rpx 15rpx rgba(0, 0, 0, 0.08);
            min-height: 480rpx;
            position: relative;
        }

        .empty-box {
            height: 480rpx;
            display: flex;
            align-items: center;
            justify-content: center;
        }

        .chart {
            width: 100%;
            height: 480rpx;
        }
    }
}
</style>

