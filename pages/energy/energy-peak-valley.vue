<template>
  <app-page-shell :title="$t('energy.energyEnergyPeakValley.7c5881')" @back="goBack">
    <template #header>
      <energy-filter-bar :selector-text="currentLineName" :selector-placeholder="$t('energy.selectProductionLine')" :date-text="currentDate"
        :tabs="timeTabs" :active-tab="activeTab" @selector-click="showLinePicker = true"
        @date-click="showDatePicker = true" @tab-change="onTimeTabChange" />
    </template>

    <!-- 模块一：总电量/总电费环形图 + 统计卡片 -->
    <energy-card card-class="trend-card">
      <!-- 第一排：两个饼图 -->
      <view class="pie-row">
        <view class="pie-wrapper">
          <view class="chart-container pie-container">
            <l-echart ref="kwhPieChartRef"></l-echart>
          </view>
          <view class="pie-center-text">
            <text class="pie-label">{{ $t('energy.energyEnergyPeakValley.e6f63c') }}</text>
            <text class="pie-value">{{ formatNumber(electCostData.totalKwh) }}</text>
            <text class="pie-unit">kWh</text>
          </view>
        </view>
        <view class="pie-wrapper">
          <view class="chart-container pie-container">
            <l-echart ref="costPieChartRef"></l-echart>
          </view>
          <view class="pie-center-text">
            <text class="pie-label">{{ $t('energy.energyEnergyPeakValley.0e0e10') }}</text>
            <text class="pie-value">{{ formatNumber(electCostData.totalExpense) }}</text>
            <text class="pie-unit">元</text>
          </view>
        </view>
      </view>

      <!-- 第二排：2行2列统计卡片 -->
      <energy-stat-grid :items="statsCards" root-class="stats-grid" />
    </energy-card>

    <!-- 模块二：平均电价趋势 + 区域峰谷分析 -->
    <energy-card card-class="charts-card">
      <view class="card-title">{{ $t('energy.energyEnergyPeakValley.20658a') }}</view>
      <view class="chart-container trend-chart-container">
        <l-echart ref="priceTrendChartRef"></l-echart>
      </view>

      <view class="card-title" style="margin-top: 32rpx;">{{ $t('energy.energyEnergyPeakValley.11a85d') }}</view>
      <view class="chart-container bar-chart-container">
        <l-echart ref="areaBarChartRef"></l-echart>
      </view>
    </energy-card>

    <!-- 模块三：区域平均电价排名 -->
    <energy-card card-class="price-rank-card">
      <view class="card-title">{{ $t('energy.energyEnergyElectricityAnalysis.b65bf0') }}</view>
      <view class="rank-list">
        <view class="rank-item" v-for="(item, index) in priceRankList" :key="index">
          <view class="rank-number">{{ index + 1 }}</view>
          <view class="rank-content">
            <view class="rank-header">
              <text class="rank-name">{{ item.name }}</text>
              <view class="rank-value-row">
                <text class="rank-value">{{ formatNumber(item.price) }}</text>
                <text class="rank-unit">元/kWh</text>
              </view>
            </view>
            <view class="rank-progress">
              <view class="rank-progress-bar" :style="{ width: item.percent + '%' }"></view>
            </view>
          </view>
        </view>
      </view>
    </energy-card>

    <!-- 产线选择器 -->
    <u-picker :show="showLinePicker" :columns="lineColumns" @confirm="onLineConfirm" @cancel="showLinePicker = false" />

    <!-- 日期选择器 -->
    <u-picker :key="pickerKey" :show="showDatePicker" :columns="dateColumns" :defaultIndex="dateDefaultIndex"
      @confirm="onDateConfirm" @cancel="showDatePicker = false" />

    <!-- 可拖动的悬浮图片 -->
    <float-image @click="onFloatImageClick" />
  </app-page-shell>
</template>

<script setup>
import { useI18n } from 'vue-i18n';

import { ref, reactive, computed, nextTick } from 'vue'
import * as echarts from 'echarts'
import { userInfoStore } from '@/stores/user'
import FloatImage from '@/components/float-image/float-image.vue'
import AppPageShell from '@/components/app-page-shell/app-page-shell.vue'
import EnergyFilterBar from '@/components/energy-filter-bar/energy-filter-bar.vue'
import EnergyCard from '@/components/energy-card/energy-card.vue'
import EnergyStatGrid from '@/components/energy-stat-grid/energy-stat-grid.vue'
import {
  buildEnergyDatePickerState,
  formatEnergyDisplayDate,
  parseEnergyPickerDate
} from '@/utils/energy-date-picker.js'
const { t } = useI18n();

// 获取用户信息
const userStore = userInfoStore()
const orgId = computed(() => userStore.userInfo?.currentOrgId || '')

// 产线相关
const lineList = ref([])
const currentLineName = ref('')
const currentObjId = ref('')
const showLinePicker = ref(false)
const lineColumns = computed(() => [lineList.value.map(item => item.name)])

// 时间相关 - 仅日/月两个tab
const currentDate = ref('')
const timeTabs = ['日', '月']
const activeTab = ref(0)
const currentDatetime = ref(0)
const sourceSpanCode = ref('DAY')
const showDatePicker = ref(false)
const pickerKey = ref(0)
const dateDefaultIndex = ref([0, 0, 0])
const activePickerType = computed(() => (activeTab.value === 0 ? 'day' : 'month'))

// 日期选择器列数据
const dateColumns = computed(() => {
  const pickerState = buildEnergyDatePickerState(activePickerType.value, new Date(currentDatetime.value || Date.now()))
  dateDefaultIndex.value = pickerState.defaultIndex
  return pickerState.columns
})

// 图表引用
const kwhPieChartRef = ref(null)
const costPieChartRef = ref(null)
const priceTrendChartRef = ref(null)
const areaBarChartRef = ref(null)

// 数据状态
const electCostData = reactive({
  totalKwh: 0,
  totalExpense: 0,
  ftotalKwh: 0, gtotalKwh: 0, ptotalKwh: 0, jtotalKwh: 0,
  ftotalExpense: 0, gtotalExpense: 0, ptotalExpense: 0, jtotalExpense: 0,
  children: []
})

const electricDetail = reactive({ price: 0, targetPrice: 0 })
const statsCards = ref([])
const priceRankList = ref([])

// 图表配置项 - 电量环形图
const kwhPieOption = reactive({
  tooltip: {
    trigger: 'item',
    formatter: '{b}: {c} kWh ({d}%)'
  },
  color: ['#FFC900', '#1B5278', '#007DFF', '#FA5454'],
  series: [
    {
      type: 'pie',
      radius: ['65%', '85%'],
      center: ['50%', '50%'],
      avoidLabelOverlap: false,
      itemStyle: {
        borderRadius: 10
      },
      label: {
        show: true,
        formatter: '{d}%',
        color: '#666',
        fontSize: 10
      },
      labelLine: { show: false },
      data: [
        { value: 0, name: '峰' },
        { value: 0, name: '谷' },
        { value: 0, name: '平' },
        { value: 0, name: '尖' }
      ]
    }
  ]
})

// 图表配置项 - 电费环形图
const costPieOption = reactive({
  tooltip: {
    trigger: 'item',
    formatter: '{b}: {c} 元 ({d}%)'
  },
  color: ['#FFC900', '#1B5278', '#007DFF', '#FA5454'],
  series: [
    {
      type: 'pie',
      radius: ['65%', '85%'],
      center: ['50%', '50%'],
      avoidLabelOverlap: false,
      itemStyle: {
        borderRadius: 10
      },
      label: {
        show: true,
        formatter: '{d}%',
        color: '#666',
        fontSize: 10
      },
      labelLine: { show: false },
      data: [
        { value: 0, name: '峰' },
        { value: 0, name: '谷' },
        { value: 0, name: '平' },
        { value: 0, name: '尖' }
      ]
    }
  ]
})

// 图表配置项 - 电价趋势折线图
const priceTrendOption = reactive({
  tooltip: {
    trigger: 'axis',
    formatter: function (params) {
      if (!params || params.length === 0) return ''
      let result = params[0].axisValue + '\n'
      params.forEach(item => {
        result += item.marker + ' ' + item.seriesName + ': ' + item.value + ' 元/kWh\n'
      })
      return result
    }
  },
  legend: {
    data: ['平均电价', '目标电价'],
    bottom: 0
  },
  grid: {
    top: 20,
    right: 10,
    bottom: 40,
    left: 10,
    containLabel: true
  },
  xAxis: {
    type: 'category',
    data: [],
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
      name: '平均电价',
      type: 'line',
      smooth: true,
      symbol: 'circle',
      symbolSize: 4,
      itemStyle: {
        color: function (params) {
          const targetPrice = electricDetail.targetPrice
          if (targetPrice && params.value) {
            return params.value > targetPrice ? '#FA5454' : '#3DC99C'
          }
          return '#007DFF'
        }
      },
      lineStyle: { width: 2 },
      data: []
    },
    {
      name: '目标电价',
      type: 'line',
      smooth: false,
      symbol: 'none',
      itemStyle: { color: '#FA5454' },
      lineStyle: { type: 'dashed', width: 2 },
      data: []
    }
  ]
})

// 图表配置项 - 区域峰谷分析堆叠柱状图
const areaBarOption = reactive({
  tooltip: {
    trigger: 'axis',
    axisPointer: { type: 'shadow' }
  },
  legend: {
    data: ['峰', '谷', '平', '尖'],
    bottom: 0
  },
  grid: {
    top: 20,
    right: 10,
    bottom: 40,
    left: 10,
    containLabel: true
  },
  xAxis: {
    type: 'category',
    data: [],
    axisLine: { show: false },
    axisTick: { show: false },
    axisLabel: {
      color: '#999',
      fontSize: 10,
      formatter: function (value) {
        return value.length > 4 ? value.substring(0, 4) + '\n' + value.substring(4) : value
      }
    }
  },
  yAxis: {
    type: 'value',
    splitLine: { lineStyle: { type: 'dashed', color: '#eee' } },
    axisLabel: {
      color: '#999',
      fontSize: 10,
      formatter: function (value) {
        if (value >= 1000000) {
          return (value / 1000000).toFixed(1) + 'M'
        } else if (value >= 1000) {
          return (value / 1000).toFixed(1) + 'K'
        }
        return value
      }
    }
  },
  series: [
    {
      name: '峰',
      type: 'bar',
      stack: '峰尖谷平',
      itemStyle: { color: '#FFC900' },
      data: []
    },
    {
      name: '谷',
      type: 'bar',
      stack: '峰尖谷平',
      itemStyle: { color: '#1B5278' },
      data: []
    },
    {
      name: '平',
      type: 'bar',
      stack: '峰尖谷平',
      itemStyle: { color: '#007DFF' },
      data: []
    },
    {
      name: '尖',
      type: 'bar',
      stack: '峰尖谷平',
      itemStyle: { color: '#FA5454' },
      data: []
    }
  ]
})

// 格式化数字（保留2位小数）
const formatNumber = (num) => {
  if (num === null || num === undefined) return '0.00'
  const value = parseFloat(num)
  return isNaN(value) ? '0.00' : value.toFixed(2)
}

// 获取电价趋势样式类
const getPriceTrendClass = () => {
  if (electricDetail.price > electricDetail.targetPrice) return 'trend-up'
  else if (electricDetail.price < electricDetail.targetPrice) return 'trend-down'
  return ''
}

// 获取电价趋势图标
const getPriceTrendIcon = () => {
  if (electricDetail.price > electricDetail.targetPrice) return '↑'
  else if (electricDetail.price < electricDetail.targetPrice) return '↓'
  return ''
}

const goBack = () => {
  uni.navigateBack()
}

// 设置默认日期为今天
const setDefaultDate = () => {
  const now = new Date()
  currentDatetime.value = now.getTime()
  currentDate.value = formatEnergyDisplayDate(now.getTime(), activePickerType.value)
}

// 将 getPowerTree 树结构拍平成 AREA 列表，避免后端返回结构差异直接影响页面选择器
const extractAreaListFromPowerTree = treeData => {
  const rootNodes = Array.isArray(treeData) ? treeData : (treeData ? [treeData] : [])
  const areaList = []
  const fallbackList = []

  const walk = node => {
    if (!node) return
    const id = String(node.id ?? node.data?.id ?? '')
    const name = node.name || node.data?.name || ''
    const type = String(node.type || node.data?.type || '').toUpperCase()

    if (id && name) {
      fallbackList.push({ id, name })
      if (type === 'AREA') {
        areaList.push({ id, name })
      }
    }

    const children = Array.isArray(node.children) ? node.children : []
    children.forEach(walk)
  }

  rootNodes.forEach(walk)
  const rawList = areaList.length ? areaList : fallbackList

  const uniqueMap = new Map()
  rawList.forEach(item => {
    if (!uniqueMap.has(item.id)) {
      uniqueMap.set(item.id, item)
    }
  })

  return Array.from(uniqueMap.values())
}

// 加载产线列表
const loadLineList = async () => {
  if (!orgId.value) {
    uni.showToast({ title: t('energy.energyEnergyElectricityAnalysis.f3e15d'), icon: 'none' })
    return
  }

  try {
    const res = await uni.$API.energy.getPowerTree(orgId.value)
    lineList.value = extractAreaListFromPowerTree(res?.data)
    if (lineList.value.length > 0) {
      currentLineName.value = lineList.value[0].name
      currentObjId.value = lineList.value[0].id
    } else {
      currentLineName.value = ''
      currentObjId.value = ''
      uni.showToast({ title: t('energy.energyEnergyPeakValley.87eafd'), icon: 'none' })
    }
  } catch (error) {
    console.error('加载产线列表失败:', error)
    uni.showToast({ title: t('energy.energyEnergyPeakValley.5660ac'), icon: 'none' })
  }
}

// 产线选择确认
const onLineConfirm = (e) => {
  const selectedLineName = e.value[0]
  const selectedLine = lineList.value.find(item => item.name === selectedLineName)
  if (selectedLine) {
    currentLineName.value = selectedLine.name
    currentObjId.value = selectedLine.id
    loadData()
  }
  showLinePicker.value = false
}

// 日期选择确认
const onDateConfirm = (e) => {
  const selectedDate = parseEnergyPickerDate(activePickerType.value, e.value)
  if (isNaN(selectedDate.getTime())) {
    uni.showToast({ title: t('energy.energyEnergyCompare.13a4b3'), icon: 'none' })
    showDatePicker.value = false
    return
  }

  currentDatetime.value = selectedDate.getTime()
  updateDateDisplay()
  showDatePicker.value = false
  loadData()
}

// 更新日期显示
const updateDateDisplay = () => {
  if (!currentDatetime.value || isNaN(currentDatetime.value)) return
  currentDate.value = formatEnergyDisplayDate(currentDatetime.value, activePickerType.value)
}

// 切换时间维度
const onTimeTabChange = (index) => {
  activeTab.value = index
  const spanCodes = ['DAY', 'MONTH']
  sourceSpanCode.value = spanCodes[index]
  pickerKey.value++
  updateDateDisplay()
  loadData()
}

// 计算时间范围
const calculateTimeRange = () => {
  const now = new Date(currentDatetime.value)
  let startTime, endTime

  if (sourceSpanCode.value === 'DAY') {
    endTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59)
    startTime = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6, 0, 0, 0)
  } else {
    endTime = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59)
    startTime = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0)
  }

  return {
    currentDate: currentDatetime.value,
    startTime: startTime.getTime(),
    endTime: endTime.getTime()
  }
}

// 构建查询参数
const buildQueryParams = () => {
  const timeRange = calculateTimeRange()
  return {
    nodeType: 'AREA',
    nodeDataId: currentObjId.value,
    startDate: timeRange.startTime,
    endDate: timeRange.endTime
  }
}

// 加载所有数据
const loadData = async () => {
  if (!currentObjId.value || !currentDatetime.value) return

  try {
    uni.showLoading({ title: t('energy.energyEnergyCompareDetail.b5d12f') })
    const params = buildQueryParams()

    // 并行请求所有接口
    const [electCostRes, dailyPriceRes, electricDetailRes] = await Promise.all([
      uni.$API.energy.getElectricityConsumptionAndCost(params),
      uni.$API.energy.getDailyPrice(params),
      uni.$API.energy.getElectricDetail(params)
    ])

    // 处理电量电费数据
    if (electCostRes.data && electCostRes.data.length > 0) {
      const rootNode = electCostRes.data[0]
      const data = rootNode.data || {}

      electCostData.totalKwh = data.totalKwh || 0
      electCostData.totalExpense = data.totalExpense || 0
      electCostData.ftotalKwh = data.ftotalKwh || 0
      electCostData.gtotalKwh = data.gtotalKwh || 0
      electCostData.ptotalKwh = data.ptotalKwh || 0
      electCostData.jtotalKwh = data.jtotalKwh || 0
      electCostData.ftotalExpense = data.ftotalExpense || 0
      electCostData.gtotalExpense = data.gtotalExpense || 0
      electCostData.ptotalExpense = data.ptotalExpense || 0
      electCostData.jtotalExpense = data.jtotalExpense || 0
      electCostData.children = rootNode.children || []

      // 更新环形图
      updatePieCharts()
      // 更新堆叠柱状图
      updateAreaBarChart()
      // 更新电价排名
      updatePriceRankList()
      // 更新统计卡片（从根节点数据计算）
      updateStatsCardsFromRoot(data)
    }

    // 处理平均电价趋势
    if (dailyPriceRes.data) {
      updatePriceTrendChart(dailyPriceRes.data)
    }

    // 处理电量电费账单详情
    if (electricDetailRes.data && electricDetailRes.data.length > 0) {
      const detail = electricDetailRes.data[0]
      electricDetail.price = detail.price || 0
      electricDetail.targetPrice = detail.targetPrice || 0
    }

    uni.hideLoading()
  } catch (error) {
    uni.hideLoading()
    console.error('加载数据失败:', error)
    uni.showToast({ title: t('energy.energyEnergyCompareDetail.65dc46'), icon: 'none' })
  }
}

// 更新环形图
const updatePieCharts = () => {
  kwhPieOption.series[0].data = [
    { value: electCostData.ftotalKwh, name: '峰' },
    { value: electCostData.gtotalKwh, name: '谷' },
    { value: electCostData.ptotalKwh, name: '平' },
    { value: electCostData.jtotalKwh, name: '尖' }
  ]

  costPieOption.series[0].data = [
    { value: electCostData.ftotalExpense, name: '峰' },
    { value: electCostData.gtotalExpense, name: '谷' },
    { value: electCostData.ptotalExpense, name: '平' },
    { value: electCostData.jtotalExpense, name: '尖' }
  ]

  refreshPieCharts()
}

// 刷新环形图
const refreshPieCharts = () => {
  nextTick(() => {
    setTimeout(() => {
      if (kwhPieChartRef.value) {
        kwhPieChartRef.value.init(echarts, chart => {
          chart.setOption(kwhPieOption)
        })
      }
      if (costPieChartRef.value) {
        costPieChartRef.value.init(echarts, chart => {
          chart.setOption(costPieOption)
        })
      }
    }, 100)
  })
}

// 更新电价趋势图
const updatePriceTrendChart = (data) => {
  if (!data.axises || !data.values) return

  const xAxisData = data.axises.map(timestamp => {
    const date = new Date(timestamp)
    if (sourceSpanCode.value === 'DAY') {
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      return `${month}/${day}`
    } else {
      return `${date.getDate()}日`
    }
  })

  priceTrendOption.xAxis.data = xAxisData
  priceTrendOption.series[0].data = data.values.map(v => v !== null && v !== undefined ? Number(v.toFixed(4)) : 0)

  // 目标电价线（填充相同值）
  const targetValue = electricDetail.targetPrice || 0
  priceTrendOption.series[1].data = new Array(data.values.length).fill(targetValue)

  refreshPriceTrendChart()
}

// 刷新电价趋势图
const refreshPriceTrendChart = () => {
  nextTick(() => {
    setTimeout(() => {
      if (priceTrendChartRef.value) {
        priceTrendChartRef.value.init(echarts, chart => {
          chart.setOption(priceTrendOption)
        })
      }
    }, 100)
  })
}

// 更新区域堆叠柱状图
const updateAreaBarChart = () => {
  if (!electCostData.children || electCostData.children.length === 0) return

  const areaNames = electCostData.children.map(item => item.name)
  const fData = electCostData.children.map(item => (item.data || {}).ftotalKwh || 0)
  const gData = electCostData.children.map(item => (item.data || {}).gtotalKwh || 0)
  const pData = electCostData.children.map(item => (item.data || {}).ptotalKwh || 0)
  const jData = electCostData.children.map(item => (item.data || {}).jtotalKwh || 0)

  areaBarOption.xAxis.data = areaNames
  areaBarOption.series[0].data = fData
  areaBarOption.series[1].data = gData
  areaBarOption.series[2].data = pData
  areaBarOption.series[3].data = jData

  refreshAreaBarChart()
}

// 刷新区域堆叠柱状图
const refreshAreaBarChart = () => {
  nextTick(() => {
    setTimeout(() => {
      if (areaBarChartRef.value) {
        areaBarChartRef.value.init(echarts, chart => {
          chart.setOption(areaBarOption)
        })
      }
    }, 100)
  })
}

// 更新统计卡片（从根节点数据计算）
const updateStatsCardsFromRoot = (data) => {
  // 由于接口返回的是累计数据，我们需要根据时间维度显示
  // 这里直接使用总数据，实际项目中可能需要额外的接口获取昨日/上月等数据
  if (activeTab.value === 0) {
    // 日维度：显示总电量电费（作为示例）
    statsCards.value = [
      { label: t('energy.energyEnergyPeakValley.e6f63c'), value: formatNumber(data.totalKwh || 0), unit: 'kWh' },
      { label: t('energy.energyEnergyPeakValley.0e0e10'), value: formatNumber(data.totalExpense || 0), unit: '元' },
      { label: t('energy.energyEnergyPeakValley.c452d9'), value: formatNumber(data.ftotalKwh || 0), unit: 'kWh' },
      { label: t('energy.energyEnergyPeakValley.63c5d1'), value: formatNumber(data.ftotalExpense || 0), unit: '元' }
    ]
  } else {
    // 月维度：显示总电量电费（作为示例）
    statsCards.value = [
      { label: t('energy.energyEnergyPeakValley.e6f63c'), value: formatNumber(data.totalKwh || 0), unit: 'kWh' },
      { label: t('energy.energyEnergyPeakValley.0e0e10'), value: formatNumber(data.totalExpense || 0), unit: '元' },
      { label: t('energy.energyEnergyPeakValley.ef683b'), value: formatNumber(data.gtotalKwh || 0), unit: 'kWh' },
      { label: t('energy.energyEnergyPeakValley.e72d34'), value: formatNumber(data.gtotalExpense || 0), unit: '元' }
    ]
  }
}

// 更新统计卡片（保留旧版本以防需要）
const updateStatsCards = (data) => {
  if (activeTab.value === 0) {
    // 日维度：昨日电量/电费、本月电量/电费
    statsCards.value = [
      { label: t('energy.energyEnergyPeakValley.766757'), value: formatNumber(data.yesterdayKwh || 0), unit: 'kWh' },
      { label: t('energy.energyEnergyPeakValley.f669dd'), value: formatNumber(data.monthKwh || 0), unit: 'kWh' },
      { label: t('energy.energyEnergyPeakValley.0ee29c'), value: formatNumber(data.yesterdayExpense || 0), unit: '元' },
      { label: t('energy.energyEnergyPeakValley.9994bf'), value: formatNumber(data.monthExpense || 0), unit: '元' }
    ]
  } else {
    // 月维度：上月电量/电费、本年电量/电费（上下结构）
    statsCards.value = [
      { label: t('energy.energyEnergyPeakValley.c4bfb9'), value: formatNumber(data.lastMonthKwh || 0), unit: 'kWh' },
      { label: t('energy.energyEnergyPeakValley.ed8e56'), value: formatNumber(data.yearKwh || 0), unit: 'kWh' },
      { label: t('energy.energyEnergyPeakValley.32e8a2'), value: formatNumber(data.lastMonthExpense || 0), unit: '元' },
      { label: t('energy.energyEnergyPeakValley.ced2f9'), value: formatNumber(data.yearExpense || 0), unit: '元' }
    ]
  }
}

// 更新电价排名列表
const updatePriceRankList = () => {
  if (!electCostData.children || electCostData.children.length === 0) {
    priceRankList.value = []
    return
  }

  // 计算各区域平均电价并按升序排列（过滤掉电量为0的数据）
  const rankData = electCostData.children
    .map(item => {
      const kwh = (item.data || {}).totalKwh || 0
      const expense = (item.data || {}).totalExpense || 0
      const price = kwh > 0 ? expense / kwh : 0
      return {
        name: item.name,
        price: price,
        kwh: kwh
      }
    })
    .filter(item => item.kwh > 0) // 过滤掉电量为0的区域
    .sort((a, b) => a.price - b.price)

  // 计算百分比（基于最大值）
  const maxPrice = Math.max(...rankData.map(item => item.price), 1)
  rankData.forEach(item => {
    item.percent = (item.price / maxPrice * 100).toFixed(0)
  })

  priceRankList.value = rankData
}

// 初始化图表
const initCharts = () => {
  nextTick(() => {
    setTimeout(() => {
      if (kwhPieChartRef.value) {
        kwhPieChartRef.value.init(echarts, chart => {
          chart.setOption(kwhPieOption)
        })
      }
      if (costPieChartRef.value) {
        costPieChartRef.value.init(echarts, chart => {
          chart.setOption(costPieOption)
        })
      }
      if (priceTrendChartRef.value) {
        priceTrendChartRef.value.init(echarts, chart => {
          chart.setOption(priceTrendOption)
        })
      }
      if (areaBarChartRef.value) {
        areaBarChartRef.value.init(echarts, chart => {
          chart.setOption(areaBarOption)
        })
      }
    }, 300)
  })
}

// 页面初始化
const initPage = async () => {
  await loadLineList()
  setDefaultDate()
  initCharts()
  await loadData()
}

// 悬浮图片点击事件
const onFloatImageClick = () => {
  // 跳转到详情页，传递产线信息
  uni.navigateTo({
    url: `/pages/energy/energy-peak-account?nodeId=${currentObjId.value}&nodeType=AREA&lineName=${encodeURIComponent(currentLineName.value)}`
  })
}

onReady(() => {
  initPage()
})
</script>

<style scoped lang="scss">
/* 全局变量和基础配置 */
.page-container {
  min-height: 100vh;
background-color: #F5F5F5;
  font-family: "PingFang SC", sans-serif;
  padding-bottom: 40rpx;
}

/* 顶部与导航 */
.header-bg {
  padding-top: var(--status-bar-height, 88rpx);
  padding-bottom: 40rpx;
}

/* 筛选区 */
.filter-section {
  padding: 20rpx 24rpx;
}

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

.time-filter {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12rpx 16rpx;
  border-radius: 16rpx;
  background: var(--app-white-panel-gradient, linear-gradient(180deg, rgba(255, 255, 255, 0.75) 0%, #ffffff 100%));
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
  display: flex;
  justify-content: space-between;
  align-items: center;
}

/* 模块一：环形图 + 统计卡片 */
.trend-card {
  margin-top: -30rpx;
  position: relative;
  z-index: 10;
}

.pie-row {
  display: flex;
  gap: 24rpx;
  margin-bottom: 32rpx;
}

.pie-wrapper {
  flex: 1;
  position: relative;
}

.pie-container {
  height: 360rpx;
}

.pie-center-text {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  pointer-events: none;
}

.pie-label {
  font-size: 22rpx;
  color: #999;
  margin-bottom: 8rpx;
}

.pie-value {
  font-size: 32rpx;
  font-weight: 600;
  color: #2F2F2F;
}

.pie-unit {
  font-size: 20rpx;
  color: #999;
  margin-top: 4rpx;
}

/* 统计卡片 - 2行2列 */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24rpx;
}

.stat-item {
  height: 144rpx;
  align-self: stretch;
  border-radius: 16rpx;
  border: 2rpx solid #FFF;
  background: #FFF;
  box-shadow: 0 8rpx 20rpx 0 rgba(0, 0, 0, 0.04);
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 24rpx 28rpx;
}

.stat-label {
  color: #2F2F2F;
  font-family: "YouSheBiaoTiHei";
  font-size: 28rpx;
  font-style: normal;
  font-weight: 400;
  line-height: 40rpx;
  margin-bottom: 8rpx;
}

.stat-value-row {
  display: flex;
  align-items: baseline;
  gap: 8rpx;
}

.stat-value {
  color: #2F2F2F;
  font-family: "PingFang SC";
  font-size: 24rpx;
  font-style: normal;
  font-weight: 500;
  line-height: 40rpx;
}

.stat-unit {
  color: #999;
  font-size: 20rpx;
}

/* 模块三：电价趋势 */
.price-indicator {
  display: flex;
  align-items: center;
  gap: 8rpx;
  font-size: 22rpx;
}

.indicator-icon {
  font-size: 28rpx;
  font-weight: bold;

  &.trend-up {
    color: #FA5454;
  }

  &.trend-down {
    color: #3DC99C;
  }
}

.indicator-text {
  color: #666;
}

.trend-chart-container {
  height: 400rpx;
}

/* 模块四：区域分析 */
.bar-chart-container {
  height: 480rpx;
}

/* 模块五：电价排名 */
.rank-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  width: 100%;
}

.rank-item {
  display: flex;
  align-items: center;
  gap: 32rpx;
  width: 100%;
  min-height: 158rpx;
  padding: 32rpx;
  box-sizing: border-box;
  border-radius: 16rpx;
  background-image: url('/static/image/home-energy/energy-peak-valley-stats-bg.png');
  background-repeat: no-repeat;
  background-position: center;
  background-size: 100% 100%;

  &:last-child {
    border-bottom: none;
  }
}

.rank-number {
  width: 40rpx;
  height: 40rpx;
  display: flex;
  justify-content: center;
  align-items: center;
  flex-shrink: 0;
  border-radius: 8rpx;
  background: #D1E0FF;
  color: #2F2F2F;
  font-family: "YouSheBiaoTiHei";
  font-size: 28rpx;
  font-style: normal;
  font-weight: 400;
  line-height: 40rpx;
}

.rank-content {
  flex: 1;
  min-width: 0;
}

.rank-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 14rpx;
}

.rank-name {
  color: #2F2F2F;
  font-family: "PingFang SC";
  font-size: 24rpx;
  font-style: normal;
  font-weight: 500;
  line-height: 40rpx;
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.rank-value-row {
  display: flex;
  align-items: baseline;
  gap: 8rpx;
  flex-shrink: 0;
}

.rank-value {
  font-size: 28rpx;
  font-weight: 600;
  color: #255CF4;
}

.rank-unit {
  font-size: 20rpx;
  color: #999;
}

.rank-progress {
  height: 12rpx;
  width: 100%;
  background: rgba(37, 92, 244, 0.08);
  border-radius: 8rpx;
  overflow: hidden;
}

.rank-progress-bar {
  height: 100%;
  background: #255CF4;
  border-radius: 8rpx;
  transition: width 0.3s ease;
}

/* 图表容器 */
.chart-container {
  width: 100%;
}
</style>
