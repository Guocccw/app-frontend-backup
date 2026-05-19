<template>
  <view class="electricity-page">
    <view class="electricity-header app-gradient-header">
      <custom-nav-bar
        title="电量分析"
        :showBack="true"
        bgColor="transparent"
        tintColor="#ffffff"
      >
        <template #right>
          <view class="scope-trigger" @tap="openNodeSelector">
            <text class="scope-trigger__text">{{ scopeText }}</text>
            <uni-icons type="down" size="14" color="#ffffff" />
          </view>
        </template>
      </custom-nav-bar>

      <view class="filter-panel">
        <view class="filter-row" @tap="openFilterPage">
          <text class="filter-label">范围</text>
          <view class="filter-value">
            <text>{{ rangeLabel }}</text>
            <uni-icons type="right" size="16" color="#9aa6b2" />
          </view>
        </view>
        <view class="filter-row" @tap="openFilterPage">
          <text class="filter-label">粒度</text>
          <view class="filter-value">
            <text>{{ granLabel }}</text>
            <uni-icons type="right" size="16" color="#9aa6b2" />
          </view>
        </view>
        <view class="filter-row" @tap="openFilterPage">
          <text class="filter-label">计划日期</text>
          <view class="filter-value">
            <text>{{ dateRangeText }}</text>
            <uni-icons type="right" size="16" color="#9aa6b2" />
          </view>
        </view>
      </view>
    </view>

    <energy-card title="电能消耗趋势" card-class="trend-card">
      <view class="chart-box trend-chart">
        <l-echart ref="trendChartRef"></l-echart>
      </view>

      <view class="stats-grid">
        <view v-for="item in statsCards" :key="item.label" class="stats-card">
          <text class="stats-label">{{ item.label }}</text>
          <view class="stats-value-row">
            <text class="stats-value">{{ item.value }}</text>
            <text v-if="item.unit" class="stats-unit">{{ item.unit }}</text>
          </view>
        </view>
      </view>
    </energy-card>

    <energy-card title="区域平均电价排名" card-class="rank-card">
      <view v-if="rankList.length" class="donut-wrap">
        <view class="chart-box donut-chart">
          <l-echart ref="donutChartRef"></l-echart>
        </view>
      </view>
      <view v-else class="empty-state">暂无排名数据</view>

      <view class="rank-list">
        <view v-for="(item, index) in rankList" :key="item.key" class="rank-item">
          <text class="rank-index">{{ index + 1 }}</text>
          <text class="rank-name">{{ item.name }}</text>
          <text class="rank-value">{{ formatCompactNumber(item.value) }}</text>
        </view>
      </view>
    </energy-card>

    <u-popup :show="showNodeSelector" mode="bottom" round="20" @close="showNodeSelector = false">
      <view class="node-popup">
        <view class="node-popup__header">
          <text class="node-popup__title">选择范围</text>
          <uni-icons type="closeempty" size="22" color="#333333" @tap="showNodeSelector = false" />
        </view>

        <view class="node-breadcrumb">
          <text class="node-crumb" :class="{ active: !nodePath.length }" @tap="resetNodePath">全部</text>
          <text
            v-for="(item, index) in nodePath"
            :key="item.id"
            class="node-crumb"
            @tap="backToNodeLevel(index)"
          >
            / {{ item.name }}
          </text>
        </view>

        <view v-if="currentPickerNode" class="node-current">
          <view class="node-current__main">
            <text class="node-current__name">{{ currentPickerNode.name }}</text>
            <text class="node-current__type">{{ formatNodeType(currentPickerNode.type) }}</text>
          </view>
          <view class="node-select-btn" @tap="selectNode(currentPickerNode)">选择</view>
        </view>

        <scroll-view scroll-y class="node-list">
          <view v-if="treeLoading" class="node-empty">加载中...</view>
          <view v-else-if="!currentPickerChildren.length" class="node-empty">暂无下级节点</view>
          <view v-for="node in currentPickerChildren" :key="node.id" class="node-row">
            <view class="node-row__main" @tap="enterNode(node)">
              <text class="node-row__name">{{ node.name }}</text>
              <text class="node-row__meta">{{ formatNodeType(node.type) }}</text>
            </view>
            <view class="node-row__actions">
              <view class="node-select-btn small" @tap.stop="selectNode(node)">选择</view>
              <uni-icons
                v-if="node.children.length"
                type="right"
                size="18"
                color="#98a2b3"
                @tap="enterNode(node)"
              />
            </view>
          </view>
        </scroll-view>
      </view>
    </u-popup>
  </view>
</template>

<script setup>
import { computed, nextTick, reactive, ref } from 'vue'
import { onReady, onShow } from '@dcloudio/uni-app'
import * as echarts from 'echarts'
import { userInfoStore } from '@/stores/user'
import EnergyCard from '@/components/energy-card/energy-card.vue'

const userStore = userInfoStore()
const orgId = computed(() => userStore.userInfo?.currentOrgId || userStore.userInfo?.orgUnit?.id || '')
const orgName = computed(() => userStore.userInfo?.orgUnit?.name || userStore.userInfo?.currentOrgName || '全厂')

const periodOptions = [
  { value: 'today', label: '今天' },
  { value: 'yesterday', label: '昨天' },
  { value: 'last7', label: '近7天' },
  { value: 'last30', label: '近30天' },
  { value: 'month', label: '本月' },
  { value: 'lastMonth', label: '上月' },
  { value: 'custom', label: '自定义' }
]

const granOptions = [
  { value: 'HOUR', label: '时' },
  { value: 'SHIFT', label: '班' },
  { value: 'DAY', label: '日' },
  { value: 'WEEK', label: '周' },
  { value: 'MONTH', label: '月' },
  { value: 'QUARTER', label: '季度' },
  { value: 'YEAR', label: '年' }
]

const trendChartRef = ref(null)
const donutChartRef = ref(null)
const showNodeSelector = ref(false)
const treeLoading = ref(false)
const treeRoot = ref(null)
const nodePath = ref([])
const currentNode = ref(null)
const periodKey = ref('month')
const gran = ref('DAY')
const startDate = ref(0)
const endDate = ref(0)
const pendingFilterStateKey = ref('')
const analysisData = reactive({
  electricitySum: 0,
  totalPowerRate: 0,
  avgPowerRate: 0,
  powerRateChange: []
})
const drillingData = reactive({
  times: [],
  electricTrendDataList: []
})

const rangeLabel = computed(() => {
  return periodOptions.find(item => item.value === periodKey.value)?.label || '自定义'
})

const granLabel = computed(() => {
  return granOptions.find(item => item.value === gran.value)?.label || gran.value
})

const scopeText = computed(() => {
  const node = currentNode.value
  if (!node || node.type === 'ORG') return '全厂'
  return node.name.length > 6 ? `${node.name.slice(0, 6)}...` : node.name
})

const currentPickerNode = computed(() => {
  if (!treeRoot.value) return null
  if (!nodePath.value.length) return treeRoot.value
  return nodePath.value[nodePath.value.length - 1]
})

const currentPickerChildren = computed(() => currentPickerNode.value?.children || [])

const dateRangeText = computed(() => {
  if (!startDate.value || !endDate.value) return ''
  return `${formatShortDate(startDate.value)} - ${formatShortDate(endDate.value)}`
})

const statsCards = computed(() => {
  const trendRows = drillingData.electricTrendDataList || []
  const maxKwh = trendRows.length ? Math.max(...trendRows.map(item => Number(item.maxKwh) || 0)) : 0
  const minKwh = trendRows.length ? Math.min(...trendRows.map(item => Number(item.minKwh) || 0)) : 0
  const avgKwh = trendRows.length
    ? trendRows.reduce((sum, item) => sum + (Number(item.avgKwh) || 0), 0) / trendRows.length
    : analysisData.avgPowerRate

  return [
    { label: '总计电量', value: formatNumber(analysisData.electricitySum), unit: 'kWh' },
    { label: '平均电量', value: formatNumber(avgKwh), unit: 'kWh' },
    { label: '最大电量', value: formatNumber(maxKwh), unit: 'kWh' },
    { label: '最小电量', value: formatNumber(minKwh), unit: 'kWh' }
  ]
})

const rankList = computed(() => {
  return (drillingData.electricTrendDataList || [])
    .map((item, index) => ({
      key: item.tagId || `${item.nodeCode || item.name}-${index}`,
      name: item.name || item.nodeCode || '未命名',
      value: Number(item.totalKwh) || 0
    }))
    .filter(item => item.value > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, 6)
})

const formatShortDate = timestamp => {
  const date = new Date(timestamp)
  return `${date.getFullYear()}.${date.getMonth() + 1}.${date.getDate()}`
}

const startOfDay = date => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()
const endOfDay = date => new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999).getTime()

const setPresetRange = key => {
  const now = new Date()
  if (key === 'today') {
    startDate.value = startOfDay(now)
    endDate.value = endOfDay(now)
    return
  }
  if (key === 'yesterday') {
    const prev = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1)
    startDate.value = startOfDay(prev)
    endDate.value = endOfDay(prev)
    return
  }
  if (key === 'last7') {
    startDate.value = startOfDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6))
    endDate.value = endOfDay(now)
    return
  }
  if (key === 'last30') {
    startDate.value = startOfDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 29))
    endDate.value = endOfDay(now)
    return
  }
  if (key === 'lastMonth') {
    const prevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    startDate.value = startOfDay(new Date(prevMonth.getFullYear(), prevMonth.getMonth(), 1))
    endDate.value = endOfDay(new Date(prevMonth.getFullYear(), prevMonth.getMonth() + 1, 0))
    return
  }
  startDate.value = startOfDay(new Date(now.getFullYear(), now.getMonth(), 1))
  endDate.value = endOfDay(now)
}

const normalizeTreeNode = node => {
  if (!node) return null
  const id = String(node.id ?? node.data?.id ?? '')
  return {
    id,
    name: node.name || node.data?.name || orgName.value || '全厂',
    type: node.type || node.data?.type || 'AREA',
    data: node.data || {},
    root: Boolean(node.root),
    children: Array.isArray(node.children) ? node.children.map(normalizeTreeNode).filter(Boolean) : []
  }
}

const buildFallbackRoot = () => ({
  id: String(orgId.value || ''),
  name: orgName.value || '全厂',
  type: 'ORG',
  data: {},
  root: true,
  children: []
})

const loadElecTree = async () => {
  if (!orgId.value) {
    uni.showToast({ title: '未获取到组织信息', icon: 'none' })
    return
  }
  treeLoading.value = true
  try {
    const res = await uni.$API.energy.getElecTree(orgId.value)
    const firstRoot = Array.isArray(res?.data) ? res.data[0] : res?.data
    treeRoot.value = normalizeTreeNode(firstRoot) || buildFallbackRoot()
    currentNode.value = treeRoot.value
  } catch (error) {
    console.error('[电量分析] 获取电力设备树失败:', error)
    treeRoot.value = buildFallbackRoot()
    currentNode.value = treeRoot.value
    uni.showToast({ title: '范围加载失败', icon: 'none' })
  } finally {
    treeLoading.value = false
  }
}

const buildParams = () => ({
  nodeType: currentNode.value?.type || 'ORG',
  nodeDataId: String(currentNode.value?.id || orgId.value || ''),
  gran: gran.value,
  startDate: startDate.value,
  endDate: endDate.value
})

const loadData = async () => {
  if (!currentNode.value?.id || !startDate.value || !endDate.value) return
  try {
    uni.showLoading({ title: '加载中...' })
    const params = buildParams()
    const [analysisRes, drillingRes] = await Promise.all([
      uni.$API.energy.getElectricityAnalysis(params),
      uni.$API.energy.getAnalysisDrilling(params)
    ])

    const summary = analysisRes?.data || {}
    analysisData.electricitySum = Number(summary.electricitySum) || 0
    analysisData.totalPowerRate = Number(summary.totalPowerRate) || 0
    analysisData.avgPowerRate = Number(summary.avgPowerRate) || 0
    analysisData.powerRateChange = Array.isArray(summary.powerRateChange) ? summary.powerRateChange : []

    const drilling = drillingRes?.data || {}
    drillingData.times = Array.isArray(drilling.times) ? drilling.times : []
    drillingData.electricTrendDataList = Array.isArray(drilling.electricTrendDataList)
      ? drilling.electricTrendDataList
      : []

    refreshCharts()
  } catch (error) {
    console.error('[电量分析] 加载分析数据失败:', error)
    uni.showToast({ title: '加载失败', icon: 'none' })
  } finally {
    uni.hideLoading()
  }
}

const buildAxisLabels = times => {
  return times.map(time => {
    const date = new Date(time)
    return `${date.getMonth() + 1}/${date.getDate()}`
  })
}

const buildTrendOption = () => {
  const mainPoints = analysisData.powerRateChange || []
  const times = drillingData.times.length ? drillingData.times : mainPoints.map(item => item.time)
  const labels = buildAxisLabels(times)
  const childSeries = (drillingData.electricTrendDataList || []).slice(0, 3).map((item, index) => {
    const color = ['#3a8dfe', '#2fc7d3', '#7b61ff'][index]
    return {
      name: item.name || `区域${index + 1}`,
      type: 'line',
      smooth: true,
      symbol: 'circle',
      symbolSize: 5,
      lineStyle: { width: 2, color },
      itemStyle: { color },
      data: (item.dwhDataList || []).map(point => Number(point.deviation) || 0)
    }
  })

  return {
    color: ['#ff9f43', '#3a8dfe', '#2fc7d3', '#7b61ff'],
    tooltip: { trigger: 'axis' },
    legend: {
      top: 0,
      right: 0,
      itemWidth: 12,
      itemHeight: 8,
      textStyle: { color: '#6b7785', fontSize: 10 }
    },
    grid: [
      { top: 34, left: 2, right: 12, height: 108, containLabel: true },
      { top: 176, left: 2, right: 12, height: 108, containLabel: true }
    ],
    xAxis: [
      {
        type: 'category',
        gridIndex: 0,
        boundaryGap: false,
        data: labels,
        axisTick: { show: false },
        axisLine: { lineStyle: { color: '#e8edf3' } },
        axisLabel: { color: '#8a97a6', fontSize: 10 }
      },
      {
        type: 'category',
        gridIndex: 1,
        boundaryGap: false,
        data: labels,
        axisTick: { show: false },
        axisLine: { lineStyle: { color: '#e8edf3' } },
        axisLabel: { color: '#8a97a6', fontSize: 10 }
      }
    ],
    yAxis: [
      {
        type: 'value',
        gridIndex: 0,
        axisLabel: { color: '#8a97a6', fontSize: 10 },
        splitLine: { lineStyle: { type: 'dashed', color: '#e6ebf1' } }
      },
      {
        type: 'value',
        gridIndex: 1,
        axisLabel: { color: '#8a97a6', fontSize: 10 },
        inverse: true,
        splitLine: { lineStyle: { type: 'dashed', color: '#e6ebf1' } }
      }
    ],
    series: [
      {
        name: '功率偏差',
        type: 'line',
        smooth: true,
        xAxisIndex: 0,
        yAxisIndex: 0,
        symbol: 'circle',
        symbolSize: 5,
        lineStyle: { width: 2, color: '#ff9f43' },
        itemStyle: { color: '#ff9f43' },
        data: mainPoints.map(item => Number(item.deviation) || 0)
      },
      ...childSeries.map(series => ({ ...series, xAxisIndex: 1, yAxisIndex: 1 }))
    ]
  }
}

const buildDonutOption = () => ({
  color: ['#2f8cff', '#2fc7d3', '#7b61ff', '#5fd36a', '#4169e1', '#ffb155'],
  tooltip: {
    trigger: 'item',
    formatter: '{b}: {c} kWh ({d}%)'
  },
  series: [
    {
      type: 'pie',
      radius: ['52%', '72%'],
      center: ['50%', '48%'],
      avoidLabelOverlap: true,
      label: {
        formatter: '{d}%',
        color: '#526174',
        fontSize: 11
      },
      labelLine: {
        length: 18,
        length2: 22
      },
      data: rankList.value.map(item => ({
        name: item.name,
        value: Number(item.value.toFixed(2))
      }))
    }
  ]
})

const refreshCharts = () => {
  nextTick(() => {
    setTimeout(() => {
      if (trendChartRef.value) {
        trendChartRef.value.init(echarts, chart => {
          chart.setOption(buildTrendOption(), true)
        })
      }
      if (donutChartRef.value && rankList.value.length) {
        donutChartRef.value.init(echarts, chart => {
          chart.setOption(buildDonutOption(), true)
        })
      }
    }, 80)
  })
}

const openNodeSelector = async () => {
  if (!treeRoot.value) {
    await loadElecTree()
  }
  showNodeSelector.value = true
}

const openFilterPage = () => {
  const stateKey = `electricityAnalysisFilter_${Date.now()}`
  pendingFilterStateKey.value = stateKey
  uni.setStorageSync(stateKey, {
    periodKey: periodKey.value,
    gran: gran.value,
    startDate: startDate.value,
    endDate: endDate.value
  })
  uni.navigateTo({
    url: `/pages/production/production-panel-query?stateKey=${encodeURIComponent(stateKey)}&title=${encodeURIComponent('筛选')}&periodLabel=${encodeURIComponent('时间')}&rangeLabel=${encodeURIComponent('时间区间')}`,
    success: res => {
      res.eventChannel.on('confirm', payload => {
        applyFilterResult(payload)
        clearStoredFilterResult(stateKey)
      })
    }
  })
}

const readStoredFilterResult = key => {
  if (!key) return null
  try {
    return uni.getStorageSync(`${key}:result`) || null
  } catch (e) {
    return null
  }
}

const clearStoredFilterResult = key => {
  if (!key) return
  try {
    uni.removeStorageSync(`${key}:result`)
  } catch (e) {
    // ignore
  }
}

const applyFilterResult = payload => {
  if (!payload) return
  periodKey.value = payload?.periodKey || 'custom'
  gran.value = payload?.gran || 'DAY'
  startDate.value = Number(payload?.startDate) || startDate.value
  endDate.value = Number(payload?.endDate) || endDate.value
  loadData()
}

const resetNodePath = () => {
  nodePath.value = []
}

const backToNodeLevel = index => {
  nodePath.value = nodePath.value.slice(0, index + 1)
}

const enterNode = node => {
  if (node.children.length) {
    nodePath.value = [...nodePath.value, node]
  }
}

const selectNode = node => {
  if (!node?.id) return
  currentNode.value = node
  showNodeSelector.value = false
  loadData()
}

const formatNodeType = type => {
  const map = { ORG: '组织', AREA: '区域', EQT: '设备' }
  return map[type] || type || '节点'
}

const formatNumber = value => {
  const number = Number(value)
  if (!Number.isFinite(number)) return '0.00'
  return number.toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
}

const formatCompactNumber = value => {
  const number = Number(value)
  if (!Number.isFinite(number)) return '0'
  if (number >= 10000) return `${(number / 10000).toFixed(2)}万`
  return number.toFixed(0)
}

const initPage = async () => {
  setPresetRange(periodKey.value)
  await loadElecTree()
  await loadData()
}

onReady(() => {
  initPage()
})

onShow(() => {
  const key = pendingFilterStateKey.value
  const payload = readStoredFilterResult(key)
  if (!payload) return
  clearStoredFilterResult(key)
  applyFilterResult(payload)
})
</script>

<style scoped lang="scss">
.electricity-page {
  min-height: 100vh;
  padding-bottom: 40rpx;
  background: #f5f5f5;
  color: #202733;
  font-family: "PingFang SC", sans-serif;
}

.electricity-header {
  padding-bottom: 28rpx;
}

.scope-trigger {
  height: 52rpx;
  display: flex;
  align-items: center;
  gap: 4rpx;
  color: #ffffff;
  font-size: 26rpx;
}

.scope-trigger__text {
  max-width: 140rpx;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.filter-panel {
  margin: 0 24rpx;
  padding: 6rpx 0;
  border-radius: 14rpx;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.84) 0%, #ffffff 100%);
  box-shadow: 0 12rpx 28rpx rgba(25, 93, 172, 0.08);
}

.filter-row {
  height: 92rpx;
  padding: 0 28rpx 0 50rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-sizing: border-box;
}

.filter-label {
  width: 190rpx;
  color: #6b7785;
  font-size: 26rpx;
}

.filter-value {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
  color: #2f3947;
  font-size: 26rpx;
}

.trend-card,
.rank-card {
  margin-top: 0;
}

.chart-box {
  width: 100%;
}

.trend-chart {
  height: 560rpx;
}

.stats-grid {
  margin-top: 20rpx;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16rpx;
}

.stats-card {
  min-height: 104rpx;
  padding: 20rpx 18rpx;
  border: 1rpx solid #e7edf6;
  border-radius: 10rpx;
  background: linear-gradient(135deg, #f7fbff 0%, #ffffff 100%);
  box-sizing: border-box;
}

.stats-label {
  display: block;
  color: #526174;
  font-size: 24rpx;
  line-height: 34rpx;
}

.stats-value-row {
  margin-top: 8rpx;
  display: flex;
  align-items: baseline;
  gap: 6rpx;
}

.stats-value {
  color: #253041;
  font-size: 32rpx;
  line-height: 40rpx;
  font-weight: 600;
}

.stats-unit {
  color: #8a97a6;
  font-size: 20rpx;
}

.donut-wrap {
  height: 310rpx;
}

.donut-chart {
  height: 310rpx;
}

.rank-list {
  display: flex;
  flex-direction: column;
  gap: 18rpx;
}

.rank-item {
  height: 88rpx;
  padding: 0 28rpx;
  display: flex;
  align-items: center;
  gap: 28rpx;
  border-radius: 10rpx;
  background: linear-gradient(135deg, #eef5ff 0%, #ffffff 100%);
  box-sizing: border-box;
}

.rank-index {
  width: 28rpx;
  color: #253041;
  font-size: 26rpx;
}

.rank-name {
  flex: 1;
  min-width: 0;
  color: #253041;
  font-size: 26rpx;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.rank-value {
  color: #253041;
  font-size: 28rpx;
  font-weight: 600;
}

.empty-state {
  height: 180rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #98a2b3;
  font-size: 26rpx;
}

.node-popup {
  height: 74vh;
  background: #f6f7f9;
  border-radius: 20rpx 20rpx 0 0;
  overflow: hidden;
}

.node-popup__header {
  height: 104rpx;
  padding: 0 28rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #ffffff;
  box-sizing: border-box;
}

.node-popup__title {
  color: #202733;
  font-size: 32rpx;
  font-weight: 600;
}

.node-breadcrumb {
  margin: 18rpx 24rpx 0;
  padding: 22rpx 24rpx;
  border-radius: 12rpx;
  background: #ffffff;
  color: #667085;
  font-size: 24rpx;
  display: flex;
  flex-wrap: wrap;
  gap: 8rpx;
}

.node-crumb.active {
  color: #1677ff;
}

.node-current {
  margin: 18rpx 24rpx 0;
  padding: 22rpx 24rpx;
  border-radius: 12rpx;
  background: #ffffff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20rpx;
}

.node-current__main,
.node-row__main {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}

.node-current__name,
.node-row__name {
  color: #202733;
  font-size: 28rpx;
  font-weight: 600;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.node-current__type,
.node-row__meta {
  color: #8a94a6;
  font-size: 22rpx;
}

.node-list {
  height: calc(74vh - 310rpx);
  margin-top: 18rpx;
  padding: 0 24rpx 28rpx;
  box-sizing: border-box;
}

.node-row {
  min-height: 104rpx;
  margin-bottom: 14rpx;
  padding: 20rpx 24rpx;
  border-radius: 12rpx;
  background: #ffffff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20rpx;
  box-sizing: border-box;
}

.node-row__main {
  flex: 1;
}

.node-row__actions {
  flex: none;
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.node-select-btn {
  min-width: 96rpx;
  height: 52rpx;
  padding: 0 18rpx;
  border-radius: 26rpx;
  background: #1677ff;
  color: #ffffff;
  font-size: 24rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.node-select-btn.small {
  min-width: 84rpx;
  height: 46rpx;
  border-radius: 23rpx;
  background: #e8f3ff;
  color: #1677ff;
}

.node-empty {
  padding: 100rpx 24rpx;
  text-align: center;
  color: #98a2b3;
  font-size: 26rpx;
}
</style>
