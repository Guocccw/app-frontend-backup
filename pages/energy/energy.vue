<template>
  <view class="page-container">
    <!-- 顶部蓝色背景与导航 -->
    <view class="header-bg">
      <view class="nav-bar">
        <text class="icon-back">‹</text>
        <text class="nav-title">能源概览</text>
      </view>

      <!-- 筛选区 -->
      <view class="filter-section">
        <!-- 生产线下拉：靠内容和 padding 撑开，不写死宽 -->
        <view class="line-picker">
          <text>{{ currentLine }}</text>
          <text class="arrow">v</text>
        </view>

        <!-- 时间筛选容器：利用 flex 左右两端对齐 -->
        <view class="time-filter">
          <view class="date-text">
            <text>{{ currentDate }}</text>
            <text class="arrow">▼</text>
          </view>

          <view class="tabs-wrap">
            <view v-for="(tab, index) in timeTabs" :key="index"
              :class="['tab-item', activeTab === index ? 'active' : '']" @click="activeTab = index">
              {{ tab }}
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 模块一：企业能耗趋势 -->
    <view class="card trend-card">
      <view class="card-title">企业能耗趋势</view>

      <!-- KPI 数据行：利用 flex: 1 均分宽度 -->
      <view class="kpi-row">
        <view class="kpi-box">
          <text class="kpi-label">本期</text>
          <text class="kpi-val">58.25</text>
        </view>
        <view class="kpi-box">
          <text class="kpi-label">上期</text>
          <view class="val-group">
            <text class="kpi-val">53.25</text>
            <text class="kpi-rate up">+9.5%</text>
          </view>
        </view>
        <view class="kpi-box">
          <text class="kpi-label">去年同期</text>
          <view class="val-group">
            <text class="kpi-val">53.25</text>
            <text class="kpi-rate up">+7.5%</text>
          </view>
        </view>
      </view>

      <view class="chart-header">
        <text class="chart-title">熟料综合电耗 (单位)</text>
        <view class="chart-tools">
          <view v-for="(icon, idx) in chartIcons" :key="idx" :class="['tool-icon', activeIcon === idx ? 'active' : '']"
            @click="activeIcon = idx">
            <image :src="activeIcon === idx ? icon.active : icon.default" class="tool-img" />
          </view>
        </view>
      </view>

      <!-- 图表容器：ECharts 必须指定高度 -->
      <view class="chart-container">
        <l-echart ref="trendChartRef"></l-echart>
      </view>
    </view>

    <!-- 模块二 & 三：企业能源结构与列表 -->
    <!-- 外层卡片仅给 padding，高度由内容自适应撑开 -->
    <view class="card energy-struct-card">
      <view class="card-title">企业能源结构</view>

      <view class="pie-container">
        <l-echart ref="pieChartRef"></l-echart>
      </view>

      <!-- 列表内容：不再写死 138px，使用 flex-column 和 gap/padding 自然撑开 -->
      <view class="list-card" v-for="(item, index) in listData" :key="index">
        <view class="list-header">
          <text class="list-title">{{ item.name }}</text>
          <text class="list-unit">单位</text>
        </view>

        <view class="list-rate-row">
          <text :class="['rate-icon', item.isUp ? 'up' : 'down']">
            {{ item.isUp ? '↑' : '↓' }}
          </text>
          <text :class="['rate-val', !item.isUp ? 'down' : 'up']">
            {{ item.rate }}%
          </text>
          <text class="rate-label">环比增长</text>
        </view>

        <view class="progress-row">
          <text class="progress-label">本期</text>
          <view class="progress-bg">
            <view class="progress-bar current" :style="{ width: item.currentPercent + '%' }"></view>
          </view>
          <text class="progress-value">{{ item.current }}</text>
        </view>

        <view class="progress-row">
          <text class="progress-label">上期</text>
          <view class="progress-bg">
            <view class="progress-bar prev" :style="{ width: item.prevPercent + '%' }"></view>
          </view>
          <text class="progress-value">{{ item.prev }}</text>
        </view>
      </view>
    </view>

  </view>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import * as echarts from 'echarts'

const currentLine = ref('1号生产线')
const currentDate = ref('2025-05-25')
const timeTabs = ['日', '周', '月', '年']
const activeTab = ref(0)

const chartIcons = reactive([
  { default: '/static/image/home-energy/icon-1.png', active: '/static/image/home-energy/icon-1-active.png' },
  { default: '/static/image/home-energy/icon-2.png', active: '/static/image/home-energy/icon-2-active.png' },
  { default: '/static/image/home-energy/icon-3.png', active: '/static/image/home-energy/icon-3-active.png' }
])
const activeIcon = ref(0)

const listData = reactive([
  { name: '石灰石破损电耗', rate: '58.25', isUp: true, current: 24.5, prev: 24.5, currentPercent: 75, prevPercent: 45 },
  { name: '石灰石破损电耗', rate: '58.25', isUp: true, current: 24.5, prev: 24.5, currentPercent: 75, prevPercent: 45 },
  { name: '石灰石破损电耗', rate: '58.25', isUp: false, current: 24.5, prev: 24.5, currentPercent: 75, prevPercent: 45 }
])

const trendChartRef = ref(null)
const pieChartRef = ref(null)

// --- 图表配置项与初始化 ---
const trendOption = {
  grid: { top: 30, right: 10, bottom: 20, left: 30, containLabel: true },
  xAxis: {
    type: 'category',
    data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
    axisLine: { show: false },
    axisTick: { show: false },
    axisLabel: { color: '#999', fontSize: 10 }
  },
  yAxis: {
    type: 'value',
    splitLine: { lineStyle: { type: 'dashed', color: '#eee' } },
    axisLabel: { color: '#999', fontSize: 10 }
  },
  series: [
    {
      name: '本期',
      type: 'bar',
      barWidth: 8,
      itemStyle: { color: '#3A8DFE', borderRadius: [4, 4, 0, 0] },
      data: [12, 13, 15, 10, 17, 18, 18, 10, 17, 14, 16, 10]
    },
    {
      name: '上期',
      type: 'line',
      smooth: false,
      symbol: 'circle',
      symbolSize: 4,
      itemStyle: { color: '#FFAA33' },
      lineStyle: { width: 2 },
      data: [15, 7, 23, 7, 12, 11, 2, 18, 7, 12, 5, 13]
    }
  ]
}

const pieOption = {
  color: ['#255CF4', '#21CCFF', '#86DF6C', '#249EFF', '#846BCE'],
  series: [
    {
      type: 'pie',
      radius: ['50%', '75%'],
      center: ['50%', '50%'],
      avoidLabelOverlap: true,
      label: {
        show: true,
        formatter: '{d}%',
        color: '#666',
        fontSize: 12
      },
      labelLine: { smooth: 0.2, length: 15, length2: 15, lineStyle: { width: 1 } },
      data: [
        { value: 43, name: '能源A' },
        { value: 24, name: '能源B' },
        { value: 4, name: '能源C' },
        { value: 8, name: '能源D' },
        { value: 21, name: '能源E' }
      ]
    }
  ]
}

const initCharts = () => {
  setTimeout(() => {
    if (trendChartRef.value) {
      trendChartRef.value.init(echarts, chart => {
        chart.setOption(trendOption)
      })
    }
    if (pieChartRef.value) {
      pieChartRef.value.init(echarts, chart => {
        chart.setOption(pieOption)
      })
    }
  }, 200)
}

onMounted(() => {
  initCharts()
})
</script>

<style scoped lang="scss">
/* 全局变量和基础配置 */
.page-container {
  min-height: 100vh;
  background-color: #F5F5F5;
  /* 页面统一背景色 */
  font-family: "PingFang SC", sans-serif;
  padding-bottom: 40rpx;
}

/* 顶部与导航 */
.header-bg {
  background: linear-gradient(180deg, #1E81FF 0%, #3A8DFE 60%, transparent 100%);
  padding-top: var(--status-bar-height, 88rpx);
  /* 适配刘海屏状态栏 */
  padding-bottom: 40rpx;
}

.nav-bar {
  display: flex;
  align-items: center;
  padding: 20rpx 32rpx;
  color: #FFF;

  .icon-back {
    font-size: 48rpx;
    width: 64rpx;
  }

  .nav-title {
    flex: 1;
    text-align: center;
    font-size: 36rpx;
    font-weight: 500;
    margin-right: 64rpx;
    /* 居中占位偏移 */
  }
}

/* 筛选区 */
.filter-section {
  padding: 20rpx 24rpx;
}

/* 去除固定宽高，利用 padding 和行高撑开 */
.line-picker {
  display: inline-flex;
  align-items: center;
  padding: 10rpx 24rpx;
  background: #3A8DFE;
  border-radius: 30rpx;
  color: #FFF;
  font-size: 28rpx;
  margin-bottom: 24rpx;
  gap: 16rpx;

  .arrow {
    font-size: 24rpx;
    transform: scaleX(1.5);
  }
}

/* 时间筛选去掉了写死的 width: 351px，改用 margin 和 flex */
.time-filter {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12rpx 16rpx;
  border-radius: 16rpx;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.75) 0%, #FFF 100%);
}

.date-text {
  display: flex;
  align-items: center;
  gap: 8rpx;
  font-size: 28rpx;
  color: #666;
  padding-left: 12rpx;

  .arrow {
    font-size: 20rpx;
  }
}

.tabs-wrap {
  display: flex;
  align-items: center;
  padding: 4rpx;
  background: #F8F8F8;
  border-radius: 30rpx;
}

.tab-item {
  padding: 8rpx 24rpx;
  border-radius: 40rpx;
  font-size: 28rpx;
  color: #999999;
  transition: all 0.3s;

  &.active {
    background: #FFF;
    color: #1677FF;
    font-weight: 500;
    box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);
  }
}

/* 卡片通用 */
.card {
  margin: 0 24rpx 24rpx;
  background: #FFF;
  border-radius: 16rpx;
  padding: 32rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.02);
}

.card-title {
  font-size: 28rpx;
  font-weight: 500;
  color: #2F2F2F;
  margin-bottom: 32rpx;
}

/* 模块一：能耗趋势 */
.trend-card {
  margin-top: -30rpx;
  /* 向上浮动盖住渐变背景 */
  position: relative;
  z-index: 10;
}

.kpi-row {
  display: flex;
  gap: 16rpx;
  margin-bottom: 40rpx;
}

/* 利用 flex: 1 均分，不写死宽 */
.kpi-box {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 16rpx;
  gap: 8rpx;
  border-radius: 12rpx;
  border: 1rpx solid rgba(20, 86, 240, 0.08);
  background: linear-gradient(180deg, rgba(22, 119, 255, 0.07) 0%, rgba(255, 255, 255, 0.14) 100%);
}

.kpi-label {
  font-size: 24rpx;
  color: #2F2F2F;
}

.kpi-val {
  font-size: 32rpx;
  font-weight: 500;
  color: #2F2F2F;
}

.val-group {
  display: flex;
  align-items: baseline;
  gap: 8rpx;
}

.kpi-rate {
  font-size: 24rpx;

  &.up {
    color: #FC584E;
  }
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24rpx;
}

.chart-title {
  font-size: 24rpx;
  color: #2F2F2F;
}

.chart-tools {
  display: flex;
  padding: 4rpx;
  background: #F8F8F8;
  border-radius: 30rpx;
}

.tool-icon {
  padding: 4rpx 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 30rpx;

  &.active {
    background: #FFF;
    box-shadow: 0 2rpx 6rpx rgba(0, 0, 0, 0.05);
  }
}

.tool-img {
  width: 28rpx;
  height: 28rpx;
}

.chart-container {
  height: 400rpx;
  /* ECharts 图表需要固定高度 */
}

.pie-container {
  height: 440rpx;
  margin-bottom: 40rpx;
}

/* 模块三：列表详情 */
/* 去掉了写死的高度 138px，通过 flex 和 gap 控制间距 */
.list-card {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
  padding: 32rpx;
  border-radius: 16rpx;
  border: 2rpx solid #FFF;
  background: linear-gradient(145deg, #FFFFFF 0%, #F8FAFF 100%);
  box-shadow: 0 8rpx 20rpx 0 rgba(0, 0, 0, 0.04);
  margin-bottom: 24rpx;

  &:last-child {
    margin-bottom: 0;
  }
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;

  .list-title {
    font-size: 28rpx;
    font-weight: 500;
    color: #2F2F2F;
  }

  .list-unit {
    font-size: 24rpx;
    color: #666;
  }
}

.list-rate-row {
  display: flex;
  align-items: center;
  gap: 12rpx;

  .rate-icon {
    font-size: 28rpx;
    font-weight: bold;
  }

  .rate-val {
    font-size: 32rpx;
    font-weight: 500;
  }

  .rate-label {
    font-size: 24rpx;
    color: #666;
  }

  /* 增长与下降颜色控制 */
  .up {
    color: #EB5344;
  }

  .down {
    color: #10B981;
  }
}

.progress-row {
  display: flex;
  align-items: center;
}

.progress-label {
  width: 60rpx;
  font-size: 24rpx;
  color: #2F2F2F;
}

.progress-bg {
  flex: 1;
  /* 自动撑满剩余空间 */
  height: 12rpx;
  background: rgba(0, 0, 0, 0.05);
  border-radius: 8rpx;
  margin: 0 24rpx;
  overflow: hidden;
}

.progress-bar {
  height: 100%;
  border-radius: 8rpx;

  &.current {
    background: #255CF4;
  }

  &.prev {
    background: #38D0D0;
  }
}

.progress-value {
  width: 60rpx;
  font-size: 24rpx;
  color: #666;
  text-align: right;
}
</style>
