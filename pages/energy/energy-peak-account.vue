<template>
  <view class="page-container">
    <view class="bill-header app-gradient-header">
      <custom-nav-bar title="电费账单" :showBack="true" bgColor="transparent" tintColor="#ffffff" />

      <view class="header-section">
        <view class="line-info" v-if="currentLineName">
          <text class="line-name">{{ currentLineName }}</text>
        </view>
        <view class="time-picker-btn" @click="showDatePicker = true">
          <text class="date-text">{{ currentMonthText }}</text>
          <text class="arrow-icon">▼</text>
        </view>
      </view>
    </view>

    <view class="summary-card">
      <view class="summary-header">
        <view class="summary-col">
          <text class="label">总电量（kWh）</text>
          <text class="value">{{ formatNumber(summaryData.totalKwh) }}</text>
        </view>
        <view class="summary-col">
          <text class="label">总电费（元）</text>
          <text class="value">{{ formatNumber(summaryData.totalExpense) }}</text>
        </view>
      </view>

      <view class="detail-grid">
        <view class="grid-item" v-for="(item, index) in peakValleyList" :key="index">
          <view class="item-header">
            <view :class="['type-badge', item.typeClass]">{{ item.label }}</view>
          </view>
          <view class="item-body">
            <text class="val-num">{{ formatNumber(item.value) }}</text>
            <text class="unit">kWh</text>
          </view>
        </view>
      </view>
    </view>

    <view class="trend-section">
      <view class="section-title">峰谷电费走势</view>

      <view class="chart-box">
        <l-echart ref="trendChartRef"></l-echart>
      </view>

      <view class="data-list">
        <view class="list-item" v-for="(item, index) in dailyList" :key="index">
          <text class="date-label">{{ item.date }}</text>
          <view class="list-right">
            <text class="amount-val">{{ formatNumber(item.amount) }}</text>
            <text :class="['percent-tag', item.trend >= 0 ? 'up' : 'down']">
              {{ item.trend >= 0 ? '+' : '' }}{{ item.trend }}%
            </text>
          </view>
        </view>
      </view>
    </view>

    <u-picker :show="showDatePicker" :columns="dateColumns" @confirm="onDateConfirm" @cancel="showDatePicker = false" />
  </view>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick, computed } from 'vue'
import * as echarts from 'echarts'
import { userInfoStore } from '@/stores/user'

// 获取用户信息
const userStore = userInfoStore()
const orgId = computed(() => userStore.userInfo?.currentOrgId || '')

// 状态控制
const showDatePicker = ref(false)
const currentMonthText = ref('2025年5月')
const trendChartRef = ref(null)

// 当前选择的节点信息（需要从产线选择器获取）
const currentNodeId = ref('')
const currentNodeType = ref('AREA')
const currentLineName = ref('')

// 汇总数据
const summaryData = reactive({
  totalKwh: 0,
  totalExpense: 0
})

// 峰尖谷平列表
const peakValleyList = ref([
  { label: '峰', value: 0, typeClass: 'peak-bg' },
  { label: '谷', value: 0, typeClass: 'valley-bg' },
  { label: '平', value: 0, typeClass: 'flat-bg' },
  { label: '尖', value: 0, typeClass: 'tip-bg' }
])

// 列表数据（电费账单详情）
const dailyList = ref([])

// 日期范围（默认当前月）
const startDate = ref(0)
const endDate = ref(0)

// 日期列（示例）
const dateColumns = reactive([
  ['2024年', '2025年', '2026年'],
  ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
])

// 加载数据
const loadData = async () => {
  if (!currentNodeId.value) {
    console.warn('未选择节点')
    return
  }

  uni.showLoading({ title: '加载中...' })

  try {
    const params = {
      startDate: startDate.value,
      endDate: endDate.value,
      nodeDataId: currentNodeId.value,
      nodeType: currentNodeType.value
    }

    // 并发请求两个接口
    const [electCostRes, electricDetailRes] = await Promise.all([
      uni.$API.energy.getElectricityConsumptionAndCost(params),
      uni.$API.energy.getElectricDetail(params)
    ])

    // 处理峰尖谷平分析数据
    if (electCostRes.data && electCostRes.data.length > 0) {
      const rootNode = electCostRes.data[0]
      const data = rootNode.data || {}

      // 更新汇总数据
      summaryData.totalKwh = data.totalKwh || 0
      summaryData.totalExpense = data.totalExpense || 0

      // 更新峰尖谷平列表
      peakValleyList.value = [
        { label: '峰', value: data.ftotalKwh || 0, typeClass: 'peak-bg' },
        { label: '谷', value: data.gtotalKwh || 0, typeClass: 'valley-bg' },
        { label: '平', value: data.ptotalKwh || 0, typeClass: 'flat-bg' },
        { label: '尖', value: data.jtotalKwh || 0, typeClass: 'tip-bg' }
      ]
    }

    // 处理电费账单详情数据
    if (electricDetailRes.data && electricDetailRes.data.length > 0) {
      // 过滤掉time为null的数据（汇总数据）
      const detailList = electricDetailRes.data.filter(item => item.time)

      dailyList.value = detailList.map((item, index) => {
        const time = new Date(item.time)
        const dateStr = `${time.getMonth() + 1}月${time.getDate()}日`

        // 计算环比（与前一天相比）
        let trend = 0
        if (index < detailList.length - 1) {
          const prevItem = detailList[index + 1]
          if (prevItem.totalExpense && item.totalExpense) {
            trend = (((item.totalExpense - prevItem.totalExpense) / prevItem.totalExpense) * 100).toFixed(2)
          }
        }

        return {
          date: dateStr,
          amount: item.totalExpense || 0,
          trend: parseFloat(trend)
        }
      })
    }

    // 更新图表
    initChart()

    uni.hideLoading()
  } catch (error) {
    uni.hideLoading()
    console.error('加载数据失败:', error)
    uni.showToast({ title: '加载失败', icon: 'none' })
  }
}

// 图表配置
const initChart = () => {
  nextTick(() => {
    if (!trendChartRef.value) return

    trendChartRef.value.init(echarts, chart => {
      // 从列表数据中提取图表数据
      const dates = dailyList.value.map(item => item.date).reverse()
      const amounts = dailyList.value.map(item => item.amount).reverse()

      const option = {
        grid: { top: '15%', left: '12%', right: '5%', bottom: '15%' },
        xAxis: {
          type: 'category',
          data: dates,
          axisLine: { lineStyle: { color: '#EEE' } },
          axisLabel: { color: '#999', fontSize: 10 }
        },
        yAxis: {
          type: 'value',
          splitLine: { lineStyle: { type: 'dashed', color: '#F0F0F0' } },
          axisLabel: { color: '#999', fontSize: 10 }
        },
        series: [{
          data: amounts,
          type: 'line',
          smooth: true,
          symbol: 'none',
          lineStyle: { color: '#3A8DFE', width: 3 },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(58, 141, 254, 0.3)' },
              { offset: 1, color: 'rgba(58, 141, 254, 0)' }
            ])
          }
        }]
      };
      chart.setOption(option);
    });
  });
}

const onDateConfirm = (e) => {
  currentMonthText.value = `${e.value[0]}${e.value[1]}`
  showDatePicker.value = false

  // 根据选择的年月计算时间范围
  const year = parseInt(e.value[0].replace('年', ''))
  const month = parseInt(e.value[1].replace('月', ''))

  const start = new Date(year, month - 1, 1)
  const end = new Date(year, month, 0, 23, 59, 59)

  startDate.value = start.getTime()
  endDate.value = end.getTime()

  // 重新加载数据
  loadData()
}

const formatNumber = (val) => {
  if (!val && val !== 0) return '0.00'
  return Number(val).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

onMounted(() => {
  // 获取路由参数
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const options = currentPage.options || {}

  // 从路由参数获取节点信息
  if (options.nodeId) {
    currentNodeId.value = options.nodeId
  }
  if (options.nodeType) {
    currentNodeType.value = options.nodeType
  }
  if (options.lineName) {
    currentLineName.value = decodeURIComponent(options.lineName)
  }

  // 初始化默认时间为当前月
  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth()

  currentMonthText.value = `${year}年${month + 1}月`

  startDate.value = new Date(year, month, 1).getTime()
  endDate.value = new Date(year, month + 1, 0, 23, 59, 59).getTime()

  // 加载数据（如果有节点ID）
  if (currentNodeId.value) {
    loadData()
  } else {
    uni.showToast({ title: '缺少产线信息', icon: 'none' })
  }
})
</script>

<style scoped lang="scss">
.page-container {
  min-height: 100vh;
  background-color: #F7F8FA;
  padding-bottom: 40rpx;
}

.bill-header {
  padding-bottom: 40rpx;
}

.header-section {
  padding: 24rpx 32rpx;
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.line-info {
  .line-name {
    color: #ffffff;
    font-family: "PingFang SC";
    font-size: 16px;
    font-weight: 500;
    line-height: 24px;
  }
}

/* 时间下拉 */
.time-picker-btn {
  display: flex;
  width: 140px;
  height: 30px;
  padding: 0 10px 0 12px;
  flex-direction: row;
  /* 修正：时间文字与箭头横向排列 */
  align-items: center;
  gap: 10px;
  border-radius: 15px;
  background: #3A8DFE;

  .date-text {
    flex: 1;
    color: #ffffff;
    font-family: "PingFang SC";
    font-size: 14px;
    font-weight: 400;
    line-height: 22px;
  }

  .arrow-icon {
    color: #FFF;
    font-size: 10px;
  }
}

/* 区域一：外框 */
.summary-card {
  display: flex;
  width: 351px;
  min-height: 224px;
  margin: 24rpx auto;
  padding: 16px 12px;
  flex-direction: column;
  align-items: flex-start;
  gap: 16px;
  border-radius: 8px;
  background: var(--app-white-panel-gradient, linear-gradient(180deg, rgba(255, 255, 255, 0.75) 0%, #ffffff 100%));
  box-sizing: border-box;
}

.summary-header {
  display: flex;
  width: 100%;
  justify-content: space-between;
}

.summary-col {
  flex: 1;
  display: flex;
  flex-direction: column;

  .label {
    color: #666666;
    font-family: "PingFang SC";
    font-size: 12px;
    font-weight: 500;
    line-height: 20px;
  }

  .value {
    color: #2F2F2F;
    font-family: "PingFang SC";
    font-size: 16px;
    font-weight: 500;
    line-height: 22px;
  }
}

/* 2行2列网格 */
.detail-grid {
  display: grid;
  width: 100%;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.grid-item {
  display: flex;
  padding: 8px;
  flex-direction: column;
  justify-content: center;
  align-items: flex-start;
  gap: 4px;
  border-radius: 6px;
  border: 0.5px solid rgba(20, 86, 240, 0.08);
  background: var(--app-card-soft-gradient, linear-gradient(180deg, rgba(22, 119, 255, 0.07) 0%, rgba(255, 255, 255, 0.14) 100%));
}

.type-badge {
  display: flex;
  padding: 0 8rpx;
  justify-content: center;
  align-items: center;
  border-radius: 4px;
  font-size: 10px;
  height: 32rpx;

  &.peak-bg {
    background: #FBD4D4;
    color: #E54D4D;
  }

  &.valley-bg {
    background: #D1E9FF;
    color: #1677FF;
  }

  &.flat-bg {
    background: #D2F2E9;
    color: #3DC99C;
  }

  &.tip-bg {
    background: #FFE8D1;
    color: #FF9433;
  }
}

.item-body {
  .val-num {
    color: #2F2F2F;
    font-family: "PingFang SC";
    font-size: 14px;
    font-weight: 500;
    line-height: 22px;
  }

  .unit {
    color: #333333;
    font-family: "PingFang SC";
    font-size: 12px;
    font-weight: 400;
    margin-left: 4rpx;
  }
}

/* 区域二：峰谷电费走势 */
.trend-section {
  width: 351px;
  margin: 0 auto;
  border-radius: 8px;
  background: #FFF;
  padding: 24rpx;
  box-sizing: border-box;
}

.section-title {
  font-size: 14px;
  font-weight: 500;
  color: #2F2F2F;
  margin-bottom: 20rpx;
}

.chart-box {
  width: 100%;
  height: 200px;
}

/* 列表样式 */
.data-list {
  margin-top: 24rpx;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.list-item {
  height: 54px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24rpx;
  border-radius: 8px;
  border: 1px solid #FFF;
  background: #FFF;
  box-shadow: 0 4px 10px 0 rgba(0, 0, 0, 0.04);
}

.date-label {
  flex: 1;
  color: #2F2F2F;
  font-family: "PingFang SC";
  font-size: 12px;
  font-weight: 500;
  line-height: 20px;
}

.list-right {
  display: flex;
  align-items: center;
  gap: 20rpx;

  .amount-val {
    color: #333333;
    font-family: "PingFang SC";
    font-size: 14px;
    font-weight: 500;
  }

  .percent-tag {
    font-family: "PingFang SC";
    font-size: 12px;
    font-weight: 400;
    opacity: 0.9;

    &.down {
      color: #eb5344;
    }

    &.up {
      color: #3DC99C;
    }
  }
}
</style>
