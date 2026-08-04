<template>
  <view class="page-container">
    <view class="header-bg app-gradient-header">
      <custom-nav-bar :title="$t('energy.compareDetailAnalysis')" :showBack="true" bgColor="transparent" tintColor="#ffffff" @back="goBack" />
    </view>
    <view class="content-wrapper">
      <view class="detail-wrapper">
        <view class="sub-header">
          <text>{{ pageContext }}</text>
        </view>
        <view class="detail-card-inner">
          <view class="detail-header">
            <text class="title">{{ kpiName }}</text>
            <text class="unit">{{ unit }}</text>
          </view>

          <view class="data-row">
            <text class="label">{{ $t('energy.compareDetailThisMonth') }}</text>
            <text class="value">{{ formatValue(tableData.thisMonth) }}</text>
          </view>
          <view class="data-row">
            <text class="label">{{ $t('energy.compareDetailThisYear') }}</text>
            <text class="value">{{ formatValue(tableData.thisYear) }}</text>
          </view>
          <view class="data-row">
            <text class="label">{{ $t('energy.classLastMonth') }}</text>
            <text class="value">{{ formatValue(tableData.lastMonth) }}</text>
          </view>
          <view class="data-row">
            <text class="label">{{ $t('energy.samePeriodLastYear') }}</text>
            <text class="value">{{ formatValue(tableData.stly) }}</text>
          </view>

          <view class="data-row">
            <text class="label">{{ $t('energy.compareDetailMom') }}</text>
            <view class="trend-value" :class="getTrendClass(tableData.qoq, tableData.calcType)">
              <view v-if="getTrendIcon(tableData.qoq)" class="trend-icon"
                :class="getTrendIcon(tableData.qoq)"></view>
              <text>{{ formatPercent(tableData.qoq) }}</text>
            </view>
          </view>
          <view class="data-row">
            <text class="label">{{ $t('energy.compareDetailYoy') }}</text>
            <view class="trend-value" :class="getTrendClass(tableData.yoy, tableData.calcType)">
              <view v-if="getTrendIcon(tableData.yoy)" class="trend-icon"
                :class="getTrendIcon(tableData.yoy)"></view>
              <text>{{ formatPercent(tableData.yoy) }}</text>
            </view>
          </view>
        </view>
      </view>

      <view class="chart-card">
        <text class="chart-title">{{ $t('energy.compareDetailDayTrend') }}</text>
        <view class="chart-box">
          <app-echart :option="dailyChartOption"></app-echart>
        </view>
      </view>

      <view class="chart-card">
        <text class="chart-title">{{ $t('energy.compareDetailMonthTrend') }}</text>
        <view class="chart-box">
          <app-echart :option="monthlyChartOption"></app-echart>
        </view>
      </view>

    </view>

  </view>
  <custom-global-modal />
</template>

<script setup>

import { useI18n } from 'vue-i18n';

import { ref } from 'vue'
import AppEchart from '@/components/app-echart/app-echart.vue'
const { t } = useI18n();

// 页面参数
const kpiId = ref('')
const queryTime = ref('')
const kpiName = ref(t('energy.compareDefaultKpi')) // 默认或由上个页面传入
const unit = ref(t('energy.unit'))
const pageContext = ref(t('energy.compareDefaultContext'))
// 数据存储
const tableData = ref({
  thisMonth: null,
  lastMonth: null,
  thisYear: null,
  stly: null,
  qoq: null,
  yoy: null,
  calcType: 'BACKWARD'
})

// 图表实例引用
const dailyChartOption = ref({})
const monthlyChartOption = ref({})

// 返回上一页
const goBack = () => {
  uni.navigateBack()
}

// 接收路由参数
onLoad((options) => {
  if (options.id) kpiId.value = options.id
  if (options.time) queryTime.value = options.time
  if (options.kpiName) kpiName.value = decodeURIComponent(options.kpiName)
  if (options.unit) unit.value = decodeURIComponent(options.unit)
  if (options.context) pageContext.value = decodeURIComponent(options.context)
})

// 格式化数值 (保留两位小数)
const formatValue = (val) => {
  if (val === null || val === undefined) return '-'
  const num = parseFloat(val)
  return isNaN(num) ? '-' : num.toFixed(2)
}

// 格式化百分比
const formatPercent = (val) => {
  if (val === null || val === undefined) return '-'
  const num = parseFloat(val)
  return isNaN(num) ? '-' : `${(num > 0 ? '+' : '')}${num.toFixed(2)}%`
}

// 获取趋势颜色/符号类名（与 web 端保持一致）：
// 值为 0 / null / undefined -> 无（默认色）
// FORWARD 且值 > 0（上升） -> rate-up          绿色 #3dc99c
// FORWARD 且值 < 0（下降） -> rate-down        红色 #fa5454
// BACKWARD 且值 > 0（上升） -> rate-up-reverse 红色 #fa5454
// BACKWARD 且值 < 0（下降） -> rate-down-reverse 绿色 #3dc99c
const getTrendClass = (val, calcType) => {
  if (val === null || val === undefined || parseFloat(val) === 0) return ''
  const num = parseFloat(val)
  if (calcType === 'BACKWARD') {
    return num > 0 ? 'rate-up-reverse' : 'rate-down-reverse'
  }
  return num > 0 ? 'rate-up' : 'rate-down'
}

// 符号方向：始终跟随数值本身的升/降（上升为 up，下降为 down），
// 颜色由 calcType 决定（见 getTrendClass）。与 web 端一致。
const getTrendIcon = (val) => {
  if (val === null || val === undefined) return ''
  const num = parseFloat(val)
  if (isNaN(num) || num === 0) return ''
  return num > 0 ? 'trend-up' : 'trend-down'
}

// 格式化时间戳为图表 X 轴 (日用 dd, 月用 MM)
const formatAxisTime = (timestamp, type = 'day') => {
  const date = new Date(timestamp)
  if (type === 'day') {
    return String(date.getDate()).padStart(2, '0')
  }
  return String(date.getMonth() + 1).padStart(2, '0')
}

// 加载数据
const loadData = async () => {
  try {
    uni.showLoading({ title: t('common.loadingMore') })
    const res = await uni.$API.energy.getKpiDrilling({
      id: kpiId.value,
      time: queryTime.value || new Date().getTime()
    })

    if (res.data) {
      // 1. 处理表格数据
    if (res.data.table && res.data.table.length > 0) {
      const row = res.data.table[0]
      // calcType 来自接口每行数据 t.calcType，用于区分 FORWARD/BACKWARD；
      // 兼容部分接口以 calcTypeEnum 命名的情况
      tableData.value = {
        ...row,
        calcType: row.calcType ?? row.calcTypeEnum ?? 'BACKWARD'
      }
      // 更新单位信息
      if (tableData.value.unit) {
        unit.value = tableData.value.unit
      }
    }

      // 2. 渲染日趋势图
      if (res.data.day) {
        const xData = res.data.day.time.map(t => formatAxisTime(t, 'day'))
        const yData = res.data.day.data.length ? res.data.day.data[0].value.map(v => v ? parseFloat(v).toFixed(2) : 0) : []
        renderDailyChart(xData, yData)
      }

      // 3. 渲染月趋势图
      if (res.data.month) {
        const xData = res.data.month.time.map(t => formatAxisTime(t, 'month'))
        const yData = res.data.month.data.length ? res.data.month.data[0].value.map(v => v ? parseFloat(v).toFixed(2) : 0) : []
        renderMonthlyChart(xData, yData)
      }
    }
    uni.hideLoading()
  } catch (error) {
    uni.hideLoading()
    console.error('加载详情数据失败:', error)
    showNoticeModal({ title: t('common.loadFailed'), icon: 'none' })
  }
}

// 渲染日对标趋势图
const renderDailyChart = (xData, yData) => {
  dailyChartOption.value = {
          grid: {
            left: '0%',
            right: '2%',
            top: '15%',
            bottom: '5%',
            containLabel: true
          },
          tooltip: {
            trigger: 'axis',
            axisPointer: { type: 'shadow' }
          },
          xAxis: {
            type: 'category',
            data: xData,
            axisLine: { show: false },
            axisTick: { show: false },
            axisLabel: {
              color: '#999',
              fontSize: 12
            }
          },
          yAxis: {
            type: 'value',
            splitLine: {
              lineStyle: {
                type: 'dashed',
                color: '#EEEEEE'
              }
            },
            axisLabel: {
              color: '#999',
              fontSize: 12
            }
          },
          series: [
            {
              type: 'bar',
              barWidth: '8px',
              itemStyle: {
                color: '#3A8DFE',
                borderRadius: [4, 4, 0, 0]
              },
              data: yData
            }
          ]
        }
}

// 渲染月对标趋势图
const renderMonthlyChart = (xData, yData) => {
  monthlyChartOption.value = {
          grid: {
            left: '0%',
            right: '2%',
            top: '15%',
            bottom: '5%',
            containLabel: true
          },
          tooltip: {
            trigger: 'axis',
            axisPointer: { type: 'shadow' }
          },
          xAxis: {
            type: 'category',
            data: xData,
            axisLine: { show: false },
            axisTick: { show: false },
            axisLabel: {
              color: '#999',
              fontSize: 12
            }
          },
          yAxis: {
            type: 'value',
            splitLine: {
              lineStyle: {
                type: 'dashed',
                color: '#EEEEEE'
              }
            },
            axisLabel: {
              color: '#999',
              fontSize: 12
            }
          },
          series: [
            {
              type: 'bar',
              barWidth: '8px',
              itemStyle: {
                color: '#3A8DFE',
                borderRadius: [4, 4, 0, 0]
              },
              data: yData
            }
          ]
        }
}

onReady(() => {
  loadData()
})
</script>

<style scoped lang="scss">
.page-container {
  min-height: 100vh;
background-color: #F5F5F5;
  font-family: "PingFang SC", sans-serif;
  padding-bottom: 40rpx;
}

.header-bg {
  padding-bottom: 40rpx;
  height: 340rpx;
}

.content-wrapper {
  padding: 0 10rpx;
  position: relative;
  top: -280rpx;
  height: calc(100vh - 280rpx);
}

.sub-header {
  padding: 10rpx 20rpx 24rpx;
  color: #FFFFFF;
  font-size: 32rpx;
  font-weight: 500;
  opacity: 0.9;
}

/* 详情卡片容器 (外层渐变) */
.detail-wrapper {
  margin: 0 16rpx 16rpx;
  padding: 24rpx;
  border-radius: 16rpx;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.2) 0%, #FFF 100%);
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);
}

/* 详情卡片内部 (内层渐变) */
.detail-card-inner {
  display: flex;
  flex-direction: column;
  padding: 24rpx 24rpx 0 24rpx;
  border-radius: 12rpx;
  background: var(--app-white-panel-gradient, linear-gradient(180deg, rgba(255, 255, 255, 0.75) 0%, #ffffff 100%));
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32rpx;
  font-family: 'PingFang SC', sans-serif;

  .title {
    color: #2f2f2f;
    font-size: 28rpx;
    font-weight: 500;
    opacity: 0.9;
  }

  .unit {
    color: #999;
    font-size: 24rpx;
  }
}

.data-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24rpx;

  .label {
    width: 180rpx;
    color: #666666;
    font-size: 28rpx;
    font-weight: 400;
  }

  .value {
    flex: 1;
    color: #333333;
    font-size: 28rpx;
    font-weight: 400;
  }

  .trend-value {
    flex: 1;
    display: flex;
    align-items: center;
    gap: 8rpx;
    font-size: 28rpx;
    color: #333;

    .trend-icon {
      width: 28rpx;
      height: 28rpx;
      flex: 0 0 28rpx;
      background-color: currentColor;
      -webkit-mask-repeat: no-repeat;
      mask-repeat: no-repeat;
      -webkit-mask-position: center;
      mask-position: center;
      -webkit-mask-size: contain;
      mask-size: contain;

      &.trend-up {
        -webkit-mask-image: url('/static/image/home-energy/energy-trend-up.svg');
        mask-image: url('/static/image/home-energy/energy-trend-up.svg');
      }

      &.trend-down {
        -webkit-mask-image: url('/static/image/home-energy/energy-trend-down.svg');
        mask-image: url('/static/image/home-energy/energy-trend-down.svg');
      }
    }

    &.rate-up {
      color: #3dc99c;
    }

    &.rate-down {
      color: #fa5454;
    }

    &.rate-up-reverse {
      color: #fa5454;
    }

    &.rate-down-reverse {
      color: #3dc99c;
    }
  }
}

/* 图表卡片 */
.chart-card {
  margin: 0 24rpx 24rpx;
  padding: 32rpx;
  border-radius: 16rpx;
  background: #FFF;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.02);

  .chart-title {
    display: block;
    color: #2f2f2f;
    font-size: 28rpx;
    font-weight: 500;
    margin-bottom: 24rpx;
    opacity: 0.9;
  }

  .chart-box {
    width: 100%;
    height: 350rpx;
    /* 大约 176px 高度 */
  }
}
</style>
