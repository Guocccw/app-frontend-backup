<template>
  <app-page-shell :title="$t('energy.energyEnergyOverview.24913f')" @back="goBack">
    <template #header>
      <energy-filter-bar
        :selector-text="currentLineName"
        :selector-placeholder="$t('energy.selectProductionLine')"
        :date-text="currentDate"
        :tabs="timeTabs"
        :active-tab="activeTab"
        @selector-click="showLinePicker = true"
        @date-click="showDatePicker = true"
        @tab-change="onTimeTabChange"
      />
    </template>

    <!-- 模块一：企业能耗趋势 -->
    <energy-card :title="$t('energy.enterpriseEnergyTrend')" class="trend-card">
      <!-- KPI 数据行 -->
      <view class="kpi-row">
        <view class="kpi-box kpi-box-current">
          <text class="kpi-label">{{ $t('energy.currentPeriod') }}</text>
          <text class="kpi-val kpi-val-current">{{ kpiData.current || '-' }}</text>
        </view>
        <view class="kpi-box kpi-box-compare">
          <text class="kpi-label">{{ $t('energy.previousPeriod') }}</text>
          <view class="val-group">
            <text class="kpi-val">{{ kpiData.previous || '-' }}</text>
            <text :class="['kpi-rate', kpiData.previousRate >= 0 ? 'up' : 'down']">
              {{ kpiData.previousRate >= 0 ? '+' : '' }}{{ kpiData.previousRate || '-' }}%
            </text>
          </view>
        </view>
        <view class="kpi-box kpi-box-compare">
          <text class="kpi-label">{{ $t('energy.samePeriodLastYear') }}</text>
          <view class="val-group">
            <text class="kpi-val">{{ kpiData.yearOneYear || '-' }}</text>
            <text :class="['kpi-rate', kpiData.yearRate >= 0 ? 'up' : 'down']">
              {{ kpiData.yearRate >= 0 ? '+' : '' }}{{ kpiData.yearRate || '-' }}%
            </text>
          </view>
        </view>
      </view>

      <view class="chart-header">
        <text class="chart-title">{{ $t('energy.electricityConsumption') }}</text>
        <view class="chart-tools">
          <view v-for="(medium, idx) in mediumList" :key="idx"
            :class="['tool-icon', currentMediumId === medium.id ? 'active' : '']" @click="onMediumChange(medium)">
            <image :src="getMediumIcon(medium, currentMediumId === medium.id)" class="tool-img" mode="aspectFit" />
          </view>
        </view>
      </view>

      <!-- 图表容器 -->
      <view class="chart-container">
        <l-echart ref="trendChartRef"></l-echart>
      </view>
    </energy-card>

    <!-- 模块二 & 三：企业能源结构与列表 -->
    <energy-card :title="$t('energy.enterpriseEnergyStructure')" class="energy-struct-card">
      <view class="pie-container">
        <l-echart ref="pieChartRef"></l-echart>
      </view>

      <!-- 列表内容 -->
      <view class="list-card" v-for="(item, index) in listData" :key="index">
        <view class="list-header">
          <text class="list-title">{{ item.name }}</text>
          <text class="list-unit">{{ item.unit || $t('energy.unit') }}</text>
        </view>

        <view class="list-rate-row">
          <image
            class="rate-icon"
            :src="item.isUp ? '/static/image/home-energy/energy-trend-up.svg' : '/static/image/home-energy/energy-trend-down.svg'"
            mode="aspectFit"
          />
          <text :class="['rate-val', item.isUp ? 'up' : 'down']">
            {{ item.rate }}%
          </text>
          <text class="rate-label">{{ $t('energy.ringGrowth') }}</text>
        </view>

        <view class="progress-row">
          <text class="progress-label">{{ $t('energy.currentPeriod') }}</text>
          <view class="progress-bg">
            <view class="progress-bar current" :style="{ width: item.currentPercent + '%' }"></view>
          </view>
          <text class="progress-value">{{ item.current }}</text>
        </view>

        <view class="progress-row">
          <text class="progress-label">{{ $t('energy.previousPeriod') }}</text>
          <view class="progress-bg">
            <view class="progress-bar prev" :style="{ width: item.prevPercent + '%' }"></view>
          </view>
          <text class="progress-value">{{ item.prev }}</text>
        </view>
      </view>
    </energy-card>

    <!-- 产线选择器 -->
    <u-picker :show="showLinePicker" :columns="lineColumns" @confirm="onLineConfirm" @cancel="showLinePicker = false" />

    <!-- 日期选择器 -->
    <u-picker :key="pickerKey" :show="showDatePicker" :columns="dateColumns" :defaultIndex="dateDefaultIndex"
      @confirm="onDateConfirm" @cancel="showDatePicker = false" />
  </app-page-shell>
</template>

<script setup>
import { useI18n } from 'vue-i18n';

import { ref, reactive, computed, nextTick } from 'vue'
import * as echarts from 'echarts'
import { userInfoStore } from '@/stores/user'
import AppPageShell from '@/components/app-page-shell/app-page-shell.vue'
import EnergyFilterBar from '@/components/energy-filter-bar/energy-filter-bar.vue'
import EnergyCard from '@/components/energy-card/energy-card.vue'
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
const pickerTypeMap = ['day', 'week', 'month', 'year']

// 日期选择器列数据
const dateColumns = computed(() => {
  const pickerState = buildEnergyDatePickerState(
    pickerTypeMap[activeTab.value],
    new Date(currentDatetime.value || Date.now())
  )
  dateDefaultIndex.value = pickerState.defaultIndex
  return pickerState.columns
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

const mediumIconMap = {
  TECHNOLOGY: 'technology',
  PROCESS: 'technology',
  CRAFT: 'technology',
  ELECTRIC: 'electric',
  ELECTRICITY: 'electric',
  POWER: 'electric',
  WATER: 'water',
  FIRE: 'fire',
  HEAT: 'fire',
  GAS: 'fire'
}

const resolveMediumIconType = (medium = {}) => {
  const candidates = [medium.icon, medium.code, medium.type, medium.name]
    .filter(Boolean)
    .map(item => String(item).trim().toUpperCase())

  const matchedKey = candidates.find(item => mediumIconMap[item])
  if (matchedKey) return mediumIconMap[matchedKey]

  const matchedText = candidates.find(item => (
    item.includes('电') ||
    item.includes('水') ||
    item.includes('火') ||
    item.includes('热') ||
    item.includes('气') ||
    item.includes('工艺')
  ))

  if (matchedText?.includes('水')) return 'water'
  if (matchedText?.includes('火') || matchedText?.includes('热') || matchedText?.includes('气')) return 'fire'
  if (matchedText?.includes('电')) return 'electric'
  return 'technology'
}

// 获取介质图标
const getMediumIcon = (medium, isActive) => {
  const iconType = resolveMediumIconType(medium)
  const activeSuffix = isActive ? '-active' : ''
  return `/static/image/home-energy/energy-medium-${iconType}${activeSuffix}.svg`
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
  currentDate.value = formatEnergyDisplayDate(now.getTime(), pickerTypeMap[activeTab.value])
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

  const currentType = pickerTypeMap[activeTab.value]
  const now = new Date(currentDatetime.value)
  if (isNaN(now.getTime())) {
    console.error('日期对象无效:', now)
    return
  }
  currentDate.value = formatEnergyDisplayDate(now.getTime(), currentType)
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
  const selectedDate = parseEnergyPickerDate(pickerTypeMap[activeTab.value], e.value)
  // 验证日期是否有效
  if (isNaN(selectedDate.getTime())) {
    console.error('日期计算结果无效:', selectedDate)
    uni.showToast({
      title: t('energy.energyEnergyCompare.13a4b3'),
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
  background: var(--app-card-soft-gradient, linear-gradient(180deg, rgba(22, 119, 255, 0.07) 0%, rgba(255, 255, 255, 0.14) 100%));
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
    width: 32rpx;
    height: 32rpx;
    flex: 0 0 32rpx;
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
