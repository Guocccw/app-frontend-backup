<template>
  <view class="page-container">
    <view class="header-bg app-gradient-header">
      <custom-nav-bar :title="$t('energy.energyEnergyCompareDetail.84f08b')" :showBack="true" bgColor="transparent" tintColor="#ffffff" @back="goBack" />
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
            <text class="label">{{ $t('energy.energyEnergyCompareDetail.6dd637') }}</text>
            <text class="value">{{ formatValue(tableData.thisMonth) }}</text>
          </view>
          <view class="data-row">
            <text class="label">{{ $t('energy.energyEnergyCompareDetail.43da8e') }}</text>
            <text class="value">{{ formatValue(tableData.thisYear) }}</text>
          </view>
          <view class="data-row">
            <text class="label">{{ $t('energy.energyEnergyClass.0d28d4') }}</text>
            <text class="value">{{ formatValue(tableData.lastMonth) }}</text>
          </view>
          <view class="data-row">
            <text class="label">{{ $t('energy.samePeriodLastYear') }}</text>
            <text class="value">{{ formatValue(tableData.stly) }}</text>
          </view>

          <view class="data-row">
            <text class="label">{{ $t('energy.energyEnergyCompareDetail.8e3b6c') }}</text>
            <view class="trend-value" :class="getTrendClass(tableData.qoq, tableData.calcType)">
              <image v-if="getTrendIcon(tableData.qoq)" class="trend-icon" :src="getTrendIcon(tableData.qoq)"
                mode="aspectFit" />
              <text>{{ formatPercent(tableData.qoq) }}</text>
            </view>
          </view>
          <view class="data-row">
            <text class="label">{{ $t('energy.energyEnergyCompareDetail.3625c1') }}</text>
            <view class="trend-value" :class="getTrendClass(tableData.yoy, tableData.calcType)">
              <image v-if="getTrendIcon(tableData.yoy)" class="trend-icon" :src="getTrendIcon(tableData.yoy)"
                mode="aspectFit" />
              <text>{{ formatPercent(tableData.yoy) }}</text>
            </view>
          </view>
        </view>
      </view>

      <view class="chart-card">
        <text class="chart-title">{{ $t('energy.energyEnergyCompareDetail.49fe5d') }}</text>
        <view class="chart-box">
          <l-echart ref="dailyChartRef"></l-echart>
        </view>
      </view>

      <view class="chart-card">
        <text class="chart-title">{{ $t('energy.energyEnergyCompareDetail.e67810') }}</text>
        <view class="chart-box">
          <l-echart ref="monthlyChartRef"></l-echart>
        </view>
      </view>

    </view>

  </view>
</template>

<script setup>
import { useI18n } from 'vue-i18n';

import { ref, nextTick } from 'vue'
import * as echarts from 'echarts'
const { t } = useI18n();

// 页面参数
const kpiId = ref('')
const queryTime = ref('')
const kpiName = ref('原料破碎电耗') // 默认或由上个页面传入
const unit = ref('单位')
const pageContext = ref('1#生产线 / 2025年6月')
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
const dailyChartRef = ref(null)
const monthlyChartRef = ref(null)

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

// 获取趋势颜色类名
const getTrendClass = (val, calcType) => {
  if (val === null || val === undefined || parseFloat(val) === 0) return ''
  const num = parseFloat(val)
  // BACKWARD (反向指标，越小越好，例如电耗): 增加为红(警告)，减少为绿(良好)
  // FORWARD (正向指标，越大越好，例如产量): 增加为绿(良好)，减少为红(警告)
  if (calcType === 'BACKWARD') {
    return num > 0 ? 'is-danger' : 'is-success'
  } else {
    return num > 0 ? 'is-success' : 'is-danger'
  }
}

const getTrendIcon = (val) => {
  if (val === null || val === undefined) return ''
  const num = parseFloat(val)
  if (isNaN(num) || num === 0) return ''
  return num > 0
    ? '/static/image/home-energy/energy-trend-up.svg'
    : '/static/image/home-energy/energy-trend-down.svg'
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
    uni.showLoading({ title: t('energy.energyEnergyCompareDetail.b5d12f') })
    const res = await uni.$API.energy.getKpiDrilling({
      id: kpiId.value,
      time: queryTime.value || new Date().getTime()
    })

    if (res.data) {
      // 1. 处理表格数据
      if (res.data.table && res.data.table.length > 0) {
        tableData.value = res.data.table[0]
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
    uni.showToast({ title: t('energy.energyEnergyCompareDetail.65dc46'), icon: 'none' })
  }
}

// 渲染日对标趋势图
const renderDailyChart = (xData, yData) => {
  nextTick(() => {
    setTimeout(() => {
      if (dailyChartRef.value) {
        const option = {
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

        dailyChartRef.value.init(echarts, chart => {
          chart.setOption(option)
        })
      }
    }, 100)
  })
}

// 渲染月对标趋势图
const renderMonthlyChart = (xData, yData) => {
  nextTick(() => {
    setTimeout(() => {
      if (monthlyChartRef.value) {
        const option = {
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

        monthlyChartRef.value.init(echarts, chart => {
          chart.setOption(option)
        })
      }
    }, 100)
  })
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
    }

    &.is-danger {
      color: #FC584E;
    }

    &.is-success {
      color: #10B981;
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
