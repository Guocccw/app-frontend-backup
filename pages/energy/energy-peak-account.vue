<template>
  <view class="page-container">
    <view class="bill-header app-gradient-header">
      <custom-nav-bar :title="$t('energy.energyEnergyPeakAccount.3e33e1')" :showBack="true" bgColor="transparent" tintColor="#ffffff" />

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

    <view class="page-content">
      <view class="summary-card">
        <view class="summary-header">
          <view class="summary-col">
            <text class="label">{{ $t('energy.energyEnergyPeakAccount.dc58f0') }}</text>
            <text class="value">{{ formatNumber(summaryData.totalKwh) }}</text>
          </view>
          <view class="summary-col">
            <text class="label">{{ $t('energy.energyEnergyPeakAccount.e1eddf') }}</text>
            <text class="value">{{ formatNumber(summaryData.totalExpense) }}</text>
          </view>
        </view>

        <view class="detail-grid">
          <view class="grid-item" v-for="(item, index) in peakValleyList" :key="index">
            <view class="period-content">
              <image class="type-icon" :src="item.icon" mode="aspectFit" />
              <view class="period-values">
                <view class="metric-row">
                  <text class="val-num">{{ formatNumber(item.kwh) }}</text>
                  <text class="unit">kWh</text>
                </view>
                <view class="metric-row">
                  <text class="val-num">{{ formatNumber(item.expense) }}</text>
                  <text class="unit">元</text>
                </view>
              </view>
            </view>
          </view>
        </view>
      </view>

      <view class="trend-section">
        <view class="section-title">{{ $t('energy.energyEnergyPeakAccount.031569') }}</view>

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
    </view>

    <u-picker :show="showDatePicker" :columns="dateColumns" @confirm="onDateConfirm" @cancel="showDatePicker = false" />
  </view>
</template>

<script setup>
import { useI18n } from 'vue-i18n';
import { ref, reactive, nextTick, computed } from 'vue'
import * as echarts from 'echarts'
import { userInfoStore } from '@/stores/user'
const { t } = useI18n();

defineOptions({
  inheritAttrs: false
})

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
  { label: t('energy.periodPeak'), kwh: 0, expense: 0, icon: '/static/image/energy-bill/peak.svg' },
  { label: t('energy.periodTip'), kwh: 0, expense: 0, icon: '/static/image/energy-bill/tip.svg' },
  { label: t('energy.periodValley'), kwh: 0, expense: 0, icon: '/static/image/energy-bill/valley.svg' },
  { label: t('energy.periodFlat'), kwh: 0, expense: 0, icon: '/static/image/energy-bill/flat.svg' }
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

  uni.showLoading({ title: t('energy.energyEnergyCompareDetail.b5d12f') })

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
        { label: t('energy.periodPeak'), kwh: data.ftotalKwh || 0, expense: data.ftotalExpense || 0, icon: '/static/image/energy-bill/peak.svg' },
        { label: t('energy.periodTip'), kwh: data.jtotalKwh || 0, expense: data.jtotalExpense || 0, icon: '/static/image/energy-bill/tip.svg' },
        { label: t('energy.periodValley'), kwh: data.gtotalKwh || 0, expense: data.gtotalExpense || 0, icon: '/static/image/energy-bill/valley.svg' },
        { label: t('energy.periodFlat'), kwh: data.ptotalKwh || 0, expense: data.ptotalExpense || 0, icon: '/static/image/energy-bill/flat.svg' }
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
    uni.showToast({ title: t('energy.energyEnergyCompareDetail.65dc46'), icon: 'none' })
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

// 电费账单依赖路由参数，使用 onLoad 确保参数已就绪。
onLoad(() => {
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
    uni.showToast({ title: t('energy.energyEnergyPeakAccount.8adc0e'), icon: 'none' })
  }
})
</script>

<style scoped lang="scss">
.page-container {
  min-height: 100vh;
  background-color: #F5F7FB;
  padding-bottom: 40rpx;
}

.bill-header {
  width: 100%;
  height: 442rpx;
  padding-bottom: 0;
  background: linear-gradient(180deg, #1677FF 57%, rgba(255, 255, 255, 0) 100%);
  box-sizing: border-box;
}

.header-section {
  padding: 36rpx 48rpx 0;
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.line-info {
  .line-name {
    color: #ffffff;
    font-family: "PingFang SC";
    font-size: 17px;
    font-weight: 500;
    line-height: 25px;
  }
}

/* 时间下拉 */
.time-picker-btn {
  display: flex;
  width: 240rpx;
  height: 60rpx;
  padding: 0 20rpx 0 24rpx;
  flex-direction: row;
  /* 修正：时间文字与箭头横向排列 */
  align-items: center;
  gap: 20rpx;
  border-radius: 30rpx;
  background: rgba(255, 255, 255, 0.18);
  border: 0.5px solid rgba(255, 255, 255, 0.28);

  .date-text {
    flex: 1;
    color: #ffffff;
    font-family: "PingFang SC";
    font-size: 15px;
    font-weight: 400;
    line-height: 24px;
  }

  .arrow-icon {
    color: #FFF;
    font-size: 10px;
  }
}

.page-content {
  margin-top: -148rpx;
  position: relative;
  z-index: 1;
}

/* 区域一：外框 */
.summary-card {
  display: flex;
  width: 702rpx;
  max-width: calc(100vw - 48rpx);
  height: 448rpx;
  margin: 0 auto 24rpx;
  padding: 32rpx 24rpx;
  flex-direction: column;
  align-items: flex-start;
  gap: 22rpx;
  border-radius: 16rpx;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.75) 0%, #FFF 100%);
  box-sizing: border-box;
  box-shadow: 0 20rpx 52rpx rgba(40, 96, 170, 0.06);
}

.summary-header {
  display: flex;
  width: 100%;
  justify-content: space-between;
  padding: 0 18rpx 4rpx;
  box-sizing: border-box;
}

.summary-col {
  flex: 1;
  display: flex;
  flex-direction: column;

  .label {
    align-self: stretch;
    color: #666666;
    font-family: "PingFang SC";
    font-size: 13px;
    font-style: normal;
    font-weight: 500;
    line-height: 21px;
  }

  .value {
    align-self: stretch;
    color: #2F2F2F;
    font-family: "PingFang SC";
    font-size: 18px;
    font-style: normal;
    font-weight: 500;
    line-height: 25px;
  }
}

/* 2行2列网格 */
.detail-grid {
  display: grid;
  width: 100%;
  flex: 1;
  grid-template-columns: repeat(2, 1fr);
  grid-template-rows: repeat(2, 1fr);
  gap: 16rpx;
}

.grid-item {
  display: flex;
  min-height: 0;
  padding: 16rpx 18rpx;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  border-radius: 12rpx;
  border: 0.5px solid rgba(20, 86, 240, 0.08);
  background: linear-gradient(180deg, rgba(22, 119, 255, 0.07) 0%, rgba(255, 255, 255, 0.14) 100%);
  box-sizing: border-box;
}

.period-content {
  display: flex;
  width: 100%;
  align-items: center;
  gap: 18rpx;
}

.type-icon {
  width: 42rpx;
  height: 42rpx;
  flex-shrink: 0;
}

.period-values {
  min-width: 0;
  flex: 1;
}

.metric-row {
  display: flex;
  align-items: baseline;
  min-width: 0;
  line-height: 42rpx;

  .val-num {
    color: #2F2F2F;
    font-family: "PingFang SC";
    font-size: 13px;
    font-weight: 500;
    line-height: 21px;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .unit {
    color: #333333;
    font-family: "PingFang SC";
    font-size: 11px;
    font-weight: 400;
    line-height: 19px;
    margin-left: 4rpx;
    flex-shrink: 0;
  }
}

/* 区域二：峰谷电费走势 */
.trend-section {
  width: 702rpx;
  max-width: calc(100vw - 48rpx);
  margin: 0 auto;
  border-radius: 16rpx;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.94) 0%, #FFF 100%);
  padding: 32rpx 24rpx 28rpx;
  box-sizing: border-box;
  box-shadow: 0 16rpx 48rpx rgba(40, 96, 170, 0.04);
}

.section-title {
  font-size: 15px;
  font-weight: 500;
  color: #2F2F2F;
  margin-bottom: 18rpx;
  line-height: 24px;
}

.chart-box {
  width: 100%;
  height: 408rpx;
  overflow: hidden;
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
  font-size: 13px;
  font-weight: 500;
  line-height: 21px;
}

.list-right {
  display: flex;
  align-items: center;
  gap: 20rpx;

  .amount-val {
    color: #333333;
    font-family: "PingFang SC";
    font-size: 15px;
    font-weight: 500;
  }

  .percent-tag {
    font-family: "PingFang SC";
    font-size: 13px;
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
