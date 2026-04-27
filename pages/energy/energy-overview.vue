<template>
  <view class="page-container">
    <!-- 顶部蓝色背景与导航 -->
    <view class="header-bg">
      <view class="nav-bar">
        <text class="icon-back" @click="goBack">‹</text>
        <text class="nav-title">能源概览</text>
      </view>

      <!-- 筛选区 -->
      <view class="filter-section">
        <!-- 生产线下拉 -->
        <view class="line-picker" @click="showLinePicker = true">
          <text>{{ currentLineName || '请选择产线' }}</text>
          <text class="arrow">v</text>
        </view>

        <!-- 时间筛选容器 -->
        <view class="time-filter">
          <view class="date-text" @click="showDatePicker = true">
            <text>{{ currentDate }}</text>
            <text class="arrow">▼</text>
          </view>

          <view class="tabs-wrap">
            <view v-for="(tab, index) in timeTabs" :key="index"
              :class="['tab-item', activeTab === index ? 'active' : '']" @click="onTimeTabChange(index)">
              {{ tab }}
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 模块一：企业能耗趋势 -->
    <view class="card trend-card">
      <view class="card-title">企业能耗趋势</view>

      <!-- KPI 数据行 -->
      <view class="kpi-row">
        <view class="kpi-box kpi-box-current">
          <text class="kpi-label">本期</text>
          <text class="kpi-val kpi-val-current">{{ kpiData.current || '-' }}</text>
        </view>
        <view class="kpi-box kpi-box-compare">
          <text class="kpi-label">上期</text>
          <view class="val-group">
            <text class="kpi-val">{{ kpiData.previous || '-' }}</text>
            <text :class="['kpi-rate', kpiData.previousRate >= 0 ? 'up' : 'down']">
              {{ kpiData.previousRate >= 0 ? '+' : '' }}{{ kpiData.previousRate || '-' }}%
            </text>
          </view>
        </view>
        <view class="kpi-box kpi-box-compare">
          <text class="kpi-label">去年同期</text>
          <view class="val-group">
            <text class="kpi-val">{{ kpiData.yearOneYear || '-' }}</text>
            <text :class="['kpi-rate', kpiData.yearRate >= 0 ? 'up' : 'down']">
              {{ kpiData.yearRate >= 0 ? '+' : '' }}{{ kpiData.yearRate || '-' }}%
            </text>
          </view>
        </view>
      </view>

      <view class="chart-header">
        <text class="chart-title">熟料综合电耗 (单位)</text>
        <view class="chart-tools">
          <view v-for="(medium, idx) in mediumList" :key="idx"
            :class="['tool-icon', currentMediumId === medium.id ? 'active' : '']" @click="onMediumChange(medium)">
            <image :src="getMediumIcon(medium.icon)" class="tool-img" />
          </view>
        </view>
      </view>

      <!-- 图表容器 -->
      <view class="chart-container">
        <l-echart ref="trendChartRef"></l-echart>
      </view>
    </view>

    <!-- 模块二 & 三：企业能源结构与列表 -->
    <view class="card energy-struct-card">
      <view class="card-title">企业能源结构</view>

      <view class="pie-container">
        <l-echart ref="pieChartRef"></l-echart>
      </view>

      <!-- 列表内容 -->
      <view class="list-card" v-for="(item, index) in listData" :key="index">
        <view class="list-header">
          <text class="list-title">{{ item.name }}</text>
          <text class="list-unit">{{ item.unit || '单位' }}</text>
        </view>

        <view class="list-rate-row">
          <text :class="['rate-icon', item.isUp ? 'up' : 'down']">
            {{ item.isUp ? '↑' : '↓' }}
          </text>
          <text :class="['rate-val', item.isUp ? 'up' : 'down']">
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

    <!-- 产线选择器 -->
    <u-picker :show="showLinePicker" :columns="lineColumns" @confirm="onLineConfirm" @cancel="showLinePicker = false" />

    <!-- 日期选择器 -->
    <u-picker :key="pickerKey" :show="showDatePicker" :columns="dateColumns" :defaultIndex="dateDefaultIndex"
      @confirm="onDateConfirm" @cancel="showDatePicker = false" />
  </view>
</template>

<script setup>
import { ref, reactive, computed, nextTick } from 'vue'
import { onReady } from '@dcloudio/uni-app'
import * as echarts from 'echarts'
import { userInfoStore } from '@/stores/user'

// 获取用户信息
const userStore = userInfoStore()
const orgId = computed(() => userStore.userInfo?.currentOrgId || '')

// 产线相关
const lineList = ref([])
const currentLineName = ref('')
const currentObjId = ref('')
const showLinePicker = ref(false)
const lineColumns = computed(() => [lineList.value.map(item => item.name)])

// 介质相关
const mediumList = ref([])
const currentMediumId = ref('')

// 时间相关
const currentDate = ref('')
const timeTabs = ['日', '周', '月', '年']
const activeTab = ref(0)
const currentDatetime = ref(0)
const sourceSpanCode = ref('DAY')
const showDatePicker = ref(false)
const pickerKey = ref(0) // 用于强制重新渲染 u-picker 组件
const dateDefaultIndex = ref([0, 0, 0]) // 日期选择器默认选中索引

// 日期选择器列数据
const dateColumns = computed(() => {
  const now = new Date()
  const currentYear = now.getFullYear()

  // 生成年份选项(最近5年,最近的在前)
  const years = Array.from({ length: 5 }, (_, i) => `${currentYear - i}年`)

  if (activeTab.value === 0) {
    // 日:年-月-日
    const months = Array.from({ length: 12 }, (_, i) => `${i + 1}月`)
    const days = Array.from({ length: 31 }, (_, i) => `${i + 1}日`)
    // 设置默认索引为当前日期(0=今年, 0=1月, 0=1日)
    dateDefaultIndex.value = [0, now.getMonth(), now.getDate() - 1]
    return [years, months, days]
  } else if (activeTab.value === 1) {
    // 周:年-周
    const weeks = Array.from({ length: 52 }, (_, i) => `第${i + 1}周`)
    // 设置默认索引(0=今年, 0=第1周)
    dateDefaultIndex.value = [0, 0]
    return [years, weeks]
  } else if (activeTab.value === 2) {
    // 月:年-月
    const months = Array.from({ length: 12 }, (_, i) => `${i + 1}月`)
    // 设置默认索引(0=今年, 0=1月)
    dateDefaultIndex.value = [0, now.getMonth()]
    return [years, months]
  } else {
    // 年:年(最近10年,最近的在前)
    const yearRange = Array.from({ length: 10 }, (_, i) => `${currentYear - i}年`)
    // 设置默认索引(0=今年)
    dateDefaultIndex.value = [0]
    return [yearRange]
  }
})

// 数据相关
const kpiData = reactive({
  current: 0,
  previous: 0,
  previousRate: 0,
  yearOneYear: 0,
  yearRate: 0
})

const listData = reactive([])

const trendChartRef = ref(null)
const pieChartRef = ref(null)

// 图表配置项
const trendOption = reactive({
  tooltip: {
    trigger: 'axis',
    axisPointer: {
      type: 'line',
      lineStyle: {
        color: '#3A8DFE',
        width: 2,
        type: 'dashed'
      }
    },
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    textStyle: {
      color: '#fff',
      fontSize: 12
    },
    padding: [8, 12],
    formatter: function (params) {
      if (!params || params.length === 0) return ''
      let result = params[0].axisValue + '\n'
      params.forEach(item => {
        result += item.marker + ' ' + item.seriesName + ': ' + item.value + '\n'
      })
      return result
    }
  },
  grid: { top: 30, right: 0, bottom: 20, left: 10, containLabel: true },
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
      name: '本期',
      type: 'bar',
      barWidth: 8,
      itemStyle: { color: '#3A8DFE', borderRadius: [4, 4, 0, 0] },
      data: []
    },
    {
      name: '上期',
      type: 'line',
      smooth: false,
      symbol: 'circle',
      symbolSize: 4,
      itemStyle: { color: '#FFAA33' },
      lineStyle: { width: 2 },
      data: []
    }
  ]
})

const pieOption = reactive({
  tooltip: {
    trigger: 'item',
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    textStyle: {
      color: '#fff',
      fontSize: 12
    },
    padding: [8, 12],
    formatter: '{a}\n{b}: {c} ({d}%)'
  },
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
      data: []
    }
  ]
})

// 获取介质图标
const getMediumIcon = (icon) => {
  const iconMap = {
    'TECHNOLOGY': '/static/image/home-energy/icon-1-active.png',
    'WATER': '/static/image/home-energy/icon-2-active.png',
    'FIRE': '/static/image/home-energy/icon-3-active.png'
  }
  return iconMap[icon] || '/static/image/home-energy/icon-1-active.png'
}

// 返回上一页
const goBack = () => {
  uni.navigateBack()
}

// 加载产线列表
const loadLineList = async () => {
  try {
    const res = await uni.$API.energy.getAllLineAndGyd(orgId.value)
    lineList.value = res.data || []
    if (lineList.value.length > 0) {
      currentLineName.value = lineList.value[0].name
      currentObjId.value = lineList.value[0].id
    }
  } catch (error) {
    console.error('加载产线列表失败:', error)
  }
}

// 加载介质列表
const loadMediumList = async () => {
  try {
    if (!currentObjId.value) return
    const res = await uni.$API.energy.getMediumByObj(currentObjId.value, 'AREA')
    mediumList.value = res.data || []
    if (mediumList.value.length > 0) {
      currentMediumId.value = mediumList.value[0].id
    }
  } catch (error) {
    console.error('加载介质列表失败:', error)
  }
}

// 加载能源概览数据
const loadEnergyOverview = async () => {
  try {
    if (!currentMediumId.value || !currentObjId.value || !currentDatetime.value) return

    const params = {
      datetime: currentDatetime.value,
      mediumId: currentMediumId.value,
      objId: currentObjId.value,
      objType: 'AREA',
      orgId: orgId.value,
      sourceSpanCode: sourceSpanCode.value
    }

    const res = await uni.$API.energy.getEnergyOverview(params)
    const data = res.data

    console.log('=== 能源概览数据 ===')
    console.log('当前选择的产线:', currentLineName.value, currentObjId.value)
    console.log('当前选择的介质:', mediumList.value.find(m => m.id === currentMediumId.value)?.name, currentMediumId.value)
    console.log('完整返回数据:', data)
    console.log('whole.total:', data.whole?.total)

    // 更新 KPI 数据
    if (data.whole && data.whole.total) {
      const total = data.whole.total
      kpiData.current = total.current !== null && total.current !== undefined
        ? Number(total.current.toFixed(2))
        : 0
      kpiData.previous = total.previous !== null && total.previous !== undefined
        ? Number(total.previous.toFixed(2))
        : 0
      kpiData.yearOneYear = total.yearOneYear !== null && total.yearOneYear !== undefined
        ? Number(total.yearOneYear.toFixed(2))
        : 0

      // 计算环比
      if (total.previous && total.previous !== 0) {
        kpiData.previousRate = Number((((total.current - total.previous) / total.previous) * 100).toFixed(2))
      }
      if (total.yearOneYear && total.yearOneYear !== 0) {
        kpiData.yearRate = Number((((total.current - total.yearOneYear) / total.yearOneYear) * 100).toFixed(2))
      }
    }

    // 更新图表数据
    updateChartData(data)

    // 更新列表数据
    if (data.parts && data.parts.length > 0) {
      listData.splice(0, listData.length, ...data.parts.map(item => {
        const current = item.partData?.current !== null && item.partData?.current !== undefined
          ? Number(item.partData.current.toFixed(2))
          : 0
        const previous = item.partData?.previous !== null && item.partData?.previous !== undefined
          ? Number(item.partData.previous.toFixed(2))
          : 0
        const maxVal = Math.max(current, previous, 1)

        return {
          name: item.partName,
          rate: previous !== 0
            ? Number((((current - previous) / previous) * 100).toFixed(2))
            : 0,
          isUp: current > previous,
          current: current,
          prev: previous,
          currentPercent: (current / maxVal * 100).toFixed(0),
          prevPercent: (previous / maxVal * 100).toFixed(0),
          unit: item.unit || ''
        }
      }))
    }

    // 更新饼图数据
    updatePieChart(data.parts)

  } catch (error) {
    console.error('加载能源概览数据失败:', error)
  }
}

// 更新图表数据
const updateChartData = (data) => {
  // 从接口返回的时间序列数据中提取
  if (data.whole && data.whole.list && data.whole.list.length > 0) {
    // 提取时间轴数据
    const xAxisData = data.whole.list.map(item => {
      const date = new Date(item.gathertime)
      return formatAxisLabel(date, sourceSpanCode.value)
    })
    trendOption.xAxis.data = xAxisData

    // 提取本期数据（保留2位小数）
    trendOption.series[0].data = data.whole.list.map(item =>
      item.value.current !== null && item.value.current !== undefined
        ? Number(item.value.current.toFixed(2))
        : 0
    )

    // 提取上期数据（保留2位小数）
    trendOption.series[1].data = data.whole.list.map(item =>
      item.value.previous !== null && item.value.previous !== undefined
        ? Number(item.value.previous.toFixed(2))
        : 0
    )
  } else {
    // 如果没有时间序列数据，使用空数组
    const xAxisData = generateXAxisData(sourceSpanCode.value)
    trendOption.xAxis.data = xAxisData
    trendOption.series[0].data = []
    trendOption.series[1].data = []
  }

  // 刷新图表
  refreshTrendChart()
}

// 格式化坐标轴标签
const formatAxisLabel = (date, spanCode) => {
  switch (spanCode) {
    case 'DAY':
      return `${date.getHours()}:00`
    case 'WEEK':
      const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
      return weekdays[date.getDay()]
    case 'MONTH':
      return `${date.getDate()}日`
    case 'YEAR':
      return `${date.getMonth() + 1}月`
    default:
      return ''
  }
}

// 生成 x 轴数据
const generateXAxisData = (spanCode) => {
  switch (spanCode) {
    case 'DAY':
      return Array.from({ length: 24 }, (_, i) => `${i}:00`)
    case 'WEEK':
      return ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
    case 'MONTH':
      return Array.from({ length: 30 }, (_, i) => `${i + 1}日`)
    case 'YEAR':
      return ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
    default:
      return []
  }
}

// 更新饼图
const updatePieChart = (parts) => {
  if (!parts || parts.length === 0) return

  pieOption.series[0].data = parts.map(item => ({
    value: item.partData?.current !== null && item.partData?.current !== undefined
      ? Number(item.partData.current.toFixed(2))
      : 0,
    name: item.partName
  }))

  refreshPieChart()
}

// 刷新趋势图表
const refreshTrendChart = () => {
  nextTick(() => {
    setTimeout(() => {
      if (trendChartRef.value) {
        trendChartRef.value.init(echarts, chart => {
          chart.setOption(trendOption)
        })
      }
    }, 100)
  })
}

// 刷新饼图
const refreshPieChart = () => {
  nextTick(() => {
    setTimeout(() => {
      if (pieChartRef.value) {
        pieChartRef.value.init(echarts, chart => {
          chart.setOption(pieOption)
        })
      }
    }, 100)
  })
}

// 初始化图表
const initCharts = () => {
  nextTick(() => {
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
    }, 300)
  })
}

// 设置默认日期为今天
const setDefaultDate = () => {
  const now = new Date()
  currentDatetime.value = now.getTime()

  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  currentDate.value = `${year}-${month}-${day}`
}

// 切换时间维度
const onTimeTabChange = (index) => {
  activeTab.value = index
  const spanCodes = ['DAY', 'WEEK', 'MONTH', 'YEAR']
  sourceSpanCode.value = spanCodes[index]

  // 强制重新渲染 u-picker 组件,清除旧的选择状态
  pickerKey.value++

  // 更新日期显示
  updateDateDisplay()

  // 重新加载数据
  loadEnergyOverview()
}

// 更新日期显示
const updateDateDisplay = () => {
  // 验证 currentDatetime 是否有效
  if (!currentDatetime.value || isNaN(currentDatetime.value)) {
    console.error('currentDatetime 无效:', currentDatetime.value)
    return
  }

  const now = new Date(currentDatetime.value)

  // 验证日期对象是否有效
  if (isNaN(now.getTime())) {
    console.error('日期对象无效:', now)
    return
  }

  const year = now.getFullYear()

  if (activeTab.value === 0) {
    // 日
    const month = String(now.getMonth() + 1).padStart(2, '0')
    const day = String(now.getDate()).padStart(2, '0')
    currentDate.value = `${year}-${month}-${day}`
  } else if (activeTab.value === 1) {
    // 周
    const month = String(now.getMonth() + 1).padStart(2, '0')
    const day = String(now.getDate()).padStart(2, '0')
    currentDate.value = `${year}-${month}-${day}`
  } else if (activeTab.value === 2) {
    // 月
    const month = String(now.getMonth() + 1).padStart(2, '0')
    currentDate.value = `${year}-${month}`
  } else {
    // 年
    currentDate.value = `${year}年`
  }
}

// 产线选择确认
const onLineConfirm = (e) => {
  const selectedLineName = e.value[0]
  const selectedLine = lineList.value.find(item => item.name === selectedLineName)

  if (selectedLine) {
    currentLineName.value = selectedLine.name
    currentObjId.value = selectedLine.id

    // 重新加载介质和概览数据
    loadMediumList().then(() => {
      loadEnergyOverview()
    })
  }

  showLinePicker.value = false
}

// 日期选择确认
const onDateConfirm = (e) => {
  console.log('日期选择器返回数据:', e)

  // 安全获取选中的值 (u-picker 可能返回一维或二维数组)
  const getSelectedValue = (index) => {
    if (Array.isArray(e.value)) {
      // 如果是二维数组 [[值1], [值2]]
      if (Array.isArray(e.value[index])) {
        return e.value[index][0]
      }
      // 如果是一维数组 [值1, 值2]
      return e.value[index]
    }
    return null
  }

  let selectedDate = new Date()

  if (activeTab.value === 0) {
    // 日:年-月-日 (格式: "2024年", "1月", "1日")
    const yearStr = getSelectedValue(0)
    const monthStr = getSelectedValue(1)
    const dayStr = getSelectedValue(2)

    if (!yearStr || !monthStr || !dayStr) {
      console.error('日期选择数据不完整:', e.value)
      uni.showToast({ title: '日期选择无效', icon: 'none' })
      showDatePicker.value = false
      return
    }

    const year = parseInt(yearStr.replace('年', ''))
    const month = parseInt(monthStr.replace('月', '')) - 1
    const day = parseInt(dayStr.replace('日', ''))
    selectedDate = new Date(year, month, day)
  } else if (activeTab.value === 1) {
    // 周:年-第几周 (格式: "2024年", "第1周")
    const yearStr = getSelectedValue(0)
    const weekStr = getSelectedValue(1)

    if (!yearStr || !weekStr) {
      console.error('周选择数据不完整:', e.value)
      uni.showToast({ title: '日期选择无效', icon: 'none' })
      showDatePicker.value = false
      return
    }

    const year = parseInt(yearStr.replace('年', ''))
    const week = parseInt(weekStr.replace('第', '').replace('周', ''))
    // 计算该周周一的日期
    const firstDayOfYear = new Date(year, 0, 1)
    const daysOffset = (week - 1) * 7 - firstDayOfYear.getDay() + 1
    selectedDate = new Date(year, 0, 1 + daysOffset)
  } else if (activeTab.value === 2) {
    // 月:年-月 (格式: "2024年", "1月")
    const yearStr = getSelectedValue(0)
    const monthStr = getSelectedValue(1)

    if (!yearStr || !monthStr) {
      console.error('月份选择数据不完整:', e.value)
      uni.showToast({ title: '日期选择无效', icon: 'none' })
      showDatePicker.value = false
      return
    }

    const year = parseInt(yearStr.replace('年', ''))
    const month = parseInt(monthStr.replace('月', '')) - 1
    selectedDate = new Date(year, month, 1)
  } else {
    // 年 (格式: "2024年")
    const yearStr = getSelectedValue(0)

    if (!yearStr) {
      console.error('年份选择数据不完整:', e.value)
      uni.showToast({ title: '日期选择无效', icon: 'none' })
      showDatePicker.value = false
      return
    }

    const year = parseInt(yearStr.replace('年', ''))
    selectedDate = new Date(year, 0, 1)
  }

  // 验证日期是否有效
  if (isNaN(selectedDate.getTime())) {
    console.error('日期计算结果无效:', selectedDate)
    uni.showToast({
      title: '日期选择无效',
      icon: 'none'
    })
    showDatePicker.value = false
    return
  }

  currentDatetime.value = selectedDate.getTime()
  updateDateDisplay()
  showDatePicker.value = false

  // 重新加载数据
  loadEnergyOverview()
}

// 切换介质
const onMediumChange = (medium) => {
  currentMediumId.value = medium.id
  loadEnergyOverview()
}

// 页面初始化
const initPage = async () => {
  // 1. 加载产线列表
  await loadLineList()

  // 2. 加载介质列表
  await loadMediumList()

  // 3. 设置默认日期
  setDefaultDate()

  // 4. 初始化图表
  initCharts()

  // 5. 加载能源概览数据
  await loadEnergyOverview()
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
  display: flex;
  flex-direction: column;
  padding: 16rpx;
  gap: 8rpx;
  border-radius: 12rpx;
  border: 1rpx solid rgba(20, 86, 240, 0.08);
  background: linear-gradient(180deg, rgba(22, 119, 255, 0.07) 0%, rgba(255, 255, 255, 0.14) 100%);
}

/* 本期数据块 - 更紧凑，不包含环比 */
.kpi-box-current {
  flex: 0.8;
  padding: 20rpx 16rpx;
  justify-content: center;
  align-items: center;
}

/* 对比数据块（上期、去年同期）- 包含环比 */
.kpi-box-compare {
  flex: 1.1;
}

.kpi-val-current {
  font-size: 36rpx;
  font-weight: 600;
  color: #1677FF;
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

  &.down {
    color: #10B981;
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
  width: 95rpx;
  font-size: 22rpx;
  color: #666;
  text-align: right;
}
</style>
