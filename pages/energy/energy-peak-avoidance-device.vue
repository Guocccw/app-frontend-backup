<template>
  <app-page-shell
    :title="pageTitle"
    page-class="app-energy-page peak-device-page"
    header-class="app-energy-page__header peak-device-page__header"
    nav-tint-color="#2F2F2F"
    @back="goBack"
  >
    <template #header>
      <view class="header-row">
        <view class="date-pill" @click="showDatePicker = true">
          <text>{{ dateText }}</text>
          <text class="date-pill__arrow">⌄</text>
        </view>
        <view class="detail-link" @click="openAvoidanceDetail">{{ $t('energy.energyEnergyPeakAvoidanceDevice.a345ac') }}</view>
      </view>
    </template>

    <scroll-view class="device-scroll" scroll-y>
      <view v-if="loadError" class="state-text">{{ $t('energy.energyEnergyPeakAvoidanceDevice.5f17ef') }}</view>

      <view class="metric-card">
        <view class="metric-grid">
          <view v-for="item in metricCards" :key="item.key" class="metric-item">
            <view class="metric-head">
              <text>{{ item.label }}</text>
              <text>{{ item.value }}</text>
            </view>
            <view class="metric-body">
              <view class="sparkline-wrap">
                <l-echart class="sparkline" :ref="el => setSparkRef(el, item.key)"></l-echart>
              </view>
              <view class="compare">
                <text class="compare-label">{{ compareLabel }}</text>
                <view class="compare-value" :class="item.trendClass">
                  <text v-if="item.arrow" class="compare-arrow">{{ item.arrow }}</text>
                  <text>{{ item.compareText }}</text>
                </view>
              </view>
            </view>
          </view>
        </view>
      </view>

      <view class="chart-card">
        <view class="chart-title">{{ $t('energy.energyEnergyPeakAvoidanceDevice.bcdb75') }}</view>
        <view v-if="hasTrendData" class="trend-chart">
          <l-echart ref="runningChartRef"></l-echart>
        </view>
        <view v-else class="empty-chart">{{ $t('energy.energyEnergyPeakAvoidanceDevice.97d06f') }}</view>
      </view>

      <view class="chart-card">
        <view class="chart-title">{{ $t('energy.energyEnergyPeakAvoidanceDevice.e87ab4') }}</view>
        <view v-if="hasTrendData" class="trend-chart">
          <l-echart ref="performanceChartRef"></l-echart>
        </view>
        <view v-else class="empty-chart">{{ $t('energy.energyEnergyPeakAvoidanceDevice.97d06f') }}</view>
      </view>

      <view class="safe-area-bottom"></view>
    </scroll-view>

    <energy-period-picker v-model:show="showDatePicker" :gran="gran" :value="selectedDate"
      @confirm="onPeriodConfirm" />
  </app-page-shell>
</template>

<script setup>
import { useI18n } from 'vue-i18n';

import { computed, nextTick, ref } from 'vue'
import * as echarts from 'echarts'
import AppPageShell from '@/components/app-page-shell/app-page-shell.vue'
import EnergyPeriodPicker from './components/EnergyPeriodPicker.vue';
import { formatEnergyDisplayDate } from '@/utils/energy-date-picker.js'
const { t } = useI18n();

const DEVICE_DETAIL_KEY = 'energyPeakAvoidanceDeviceDetail'
const DETAIL_KEY = 'energyPeakAvoidanceDetail'

const baseDetail = ref({})
const drillingData = ref({})
const selectedDate = ref(new Date())
const gran = ref('MONTH')
const loadError = ref(false)
const showDatePicker = ref(false)
const hasReady = ref(false)
const sparkRefs = new Map()
const runningChartRef = ref(null)
const performanceChartRef = ref(null)

const pageTitle = computed(() => `【${baseDetail.value.code || t('energy.energyEnergyPeakAvoidanceDetail.c27616')}】 ${baseDetail.value.name || t('energy.energyEnergyPeakAvoidanceDetail.d47985')}`)
const dateText = computed(() => formatEnergyDisplayDate(selectedDate.value.getTime(), gran.value === 'YEAR' ? 'year' : 'month'))
const compareLabel = computed(() => gran.value === 'YEAR' ? '较上年' : '较上月')
const current = computed(() => drillingData.value.current || baseDetail.value.rate || {})
const qoq = computed(() => drillingData.value.qoq || {})
const trendList = computed(() => Array.isArray(drillingData.value.list) ? drillingData.value.list : [])
const trendTimes = computed(() => Array.isArray(drillingData.value.time) ? drillingData.value.time : [])
const hasTrendData = computed(() => trendList.value.some(item => item && Object.values(item).some(value => value !== null && value !== undefined)))

const metricDefs = [
  { key: 'operationRate', label: t('energy.energyEnergyPeakAvoidanceDetail.dc0517'), type: 'positive' },
  { key: 'peakAvoidanceRate', label: t('energy.energyEnergyPeakAvoidanceDetail.0e6b1b'), type: 'negative' },
  { key: 'utilizationRate', label: t('energy.energyEnergyPeakAvoidanceDetail.f8d69e'), type: 'positive' },
  { key: 'grainUtilizationRate', label: t('energy.energyEnergyPeakAvoidanceDetail.b3ff49'), type: 'positive' },
]

const metricCards = computed(() => metricDefs.map(def => {
  const compare = qoq.value?.[def.key]
  const trend = getTrend(compare, def.type)
  return {
    ...def,
    value: formatPercent(current.value?.[def.key]),
    compareText: formatCompare(compare),
    trendClass: trend.className,
    arrow: trend.arrow,
    data: trendList.value.map(item => toNumber(item?.[def.key])),
  }
}))

function normalizeResponse(res) {
  if (typeof res === 'string') {
    try {
      return JSON.parse(res)
    } catch (error) {
      return null
    }
  }
  return res
}

function toNumber(value) {
  const num = Number(value)
  return Number.isFinite(num) ? num : null
}

function formatNumber(value, digits = 1) {
  const num = Number(value)
  if (!Number.isFinite(num)) return '--'
  return num.toFixed(digits).replace(/\.?0+$/, '')
}

function formatPercent(value) {
  if (value === null || value === undefined || value === '') return '--'
  return `${formatNumber(value)}%`
}

function formatCompare(value) {
  const num = Number(value)
  if (!Number.isFinite(num)) return '--'
  if (num === 0) return t('energy.energyEnergyPeakAvoidanceDevice.23ea96')
  return `${Math.abs(num).toFixed(1).replace(/\.?0+$/, '')}%`
}

function getTrend(value, type) {
  const num = Number(value)
  if (!Number.isFinite(num) || num === 0) {
    return { className: num === 0 ? 'flat' : 'none', arrow: '' }
  }
  const better = type === 'negative' ? num < 0 : num > 0
  return {
    className: better ? 'up' : 'down',
    arrow: num > 0 ? '↑' : '↓',
  }
}

function formatDuration(value) {
  const seconds = Number(value)
  if (!Number.isFinite(seconds) || seconds <= 0) return 0
  return Number((seconds / 3600).toFixed(2))
}

function getQueryDate() {
  if (gran.value === 'YEAR') {
    return new Date(selectedDate.value.getFullYear(), 0, 1, 0, 0, 0, 0).getTime()
  }
  return new Date(selectedDate.value.getFullYear(), selectedDate.value.getMonth(), 1, 0, 0, 0, 0).getTime()
}

function buildParams() {
  return {
    type: baseDetail.value.type || 'EQT',
    id: baseDetail.value.id,
    date: getQueryDate(),
    gran: gran.value,
  }
}

function setSparkRef(el, key) {
  if (!el) return
  sparkRefs.set(key, el)
}

function axisLabels() {
  return trendTimes.value.map(time => {
    const date = new Date(Number(time))
    if (Number.isNaN(date.getTime())) return ''
    if (gran.value === 'YEAR') return `${date.getMonth() + 1}月`
    return `${date.getMonth() + 1}-${String(date.getDate()).padStart(2, '0')}`
  })
}

function buildSparkOption(item) {
  const color = item.key === 'peakAvoidanceRate' ? '#ff6b6b' : '#39d69b'
  return {
    animation: false,
    grid: { left: 0, right: 0, top: 4, bottom: 2 },
    xAxis: { type: 'category', show: false, data: axisLabels() },
    yAxis: { type: 'value', show: false },
    series: [{
      type: 'line',
      smooth: true,
      symbol: 'circle',
      symbolSize: 4,
      lineStyle: { color, width: 1.5 },
      itemStyle: { color },
      areaStyle: {
        color: {
          type: 'linear',
          x: 0,
          y: 0,
          x2: 0,
          y2: 1,
          colorStops: [
            { offset: 0, color: `${color}55` },
            { offset: 1, color: `${color}05` },
          ],
        },
      },
      data: item.data,
    }],
  }
}

function buildRunningChartOption() {
  const labels = axisLabels()
  return {
    animation: false,
    grid: { left: 6, right: 8, top: 20, bottom: 8, containLabel: true },
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: labels, axisTick: { show: false }, axisLabel: { color: '#8792a2', fontSize: 11 } },
    yAxis: { type: 'value', min: 0, splitLine: { lineStyle: { color: '#d8dee8', type: 'dashed' } }, axisLabel: { color: '#8792a2', fontSize: 11 } },
    series: [
      { name: '峰', type: 'bar', stack: 'period', barWidth: 18, itemStyle: { color: '#ff8a00' }, data: trendList.value.map(item => formatDuration(item?.peakRunningTime)) },
      { name: '尖', type: 'bar', stack: 'period', itemStyle: { color: '#f45b64' }, data: trendList.value.map(item => formatDuration(item?.tipRunningTime)) },
      { name: '谷', type: 'bar', stack: 'period', itemStyle: { color: '#1c78ff' }, data: trendList.value.map(item => formatDuration(item?.valleyRunningTime)) },
      { name: '平', type: 'bar', stack: 'period', itemStyle: { color: '#30c6c9' }, data: trendList.value.map(item => formatDuration(item?.levelRunningTime)) },
      { name: '运转率', type: 'line', smooth: true, symbolSize: 5, itemStyle: { color: '#ff9f43' }, lineStyle: { color: '#ff9f43' }, data: trendList.value.map(item => toNumber(item?.operationRate)) },
    ],
  }
}

function buildPerformanceChartOption() {
  const labels = axisLabels()
  return {
    animation: false,
    grid: { left: 6, right: 8, top: 20, bottom: 8, containLabel: true },
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: labels, axisTick: { show: false }, axisLabel: { color: '#8792a2', fontSize: 11 } },
    yAxis: { type: 'value', min: 0, splitLine: { lineStyle: { color: '#d8dee8', type: 'dashed' } }, axisLabel: { color: '#8792a2', fontSize: 11 } },
    series: [
      { name: '运转率', type: 'line', smooth: true, itemStyle: { color: '#ff6b6b' }, lineStyle: { color: '#ff6b6b' }, data: trendList.value.map(item => toNumber(item?.operationRate)) },
      { name: '避峰率', type: 'line', smooth: true, itemStyle: { color: '#ff9f43' }, lineStyle: { color: '#ff9f43' }, data: trendList.value.map(item => toNumber(item?.peakAvoidanceRate)) },
      { name: '用平率', type: 'line', smooth: true, itemStyle: { color: '#2f7cff' }, lineStyle: { color: '#2f7cff' }, data: trendList.value.map(item => toNumber(item?.utilizationRate)) },
    ],
  }
}

function renderCharts() {
  if (!hasReady.value) return
  nextTick(() => {
    setTimeout(() => {
      metricCards.value.forEach(item => {
        const ref = sparkRefs.get(item.key)
        if (ref) {
          ref.init(echarts, chart => chart.setOption(buildSparkOption(item), true))
        }
      })
      if (runningChartRef.value && hasTrendData.value) {
        runningChartRef.value.init(echarts, chart => chart.setOption(buildRunningChartOption(), true))
      }
      if (performanceChartRef.value && hasTrendData.value) {
        performanceChartRef.value.init(echarts, chart => chart.setOption(buildPerformanceChartOption(), true))
      }
    }, 100)
  })
}

async function loadData() {
  if (!baseDetail.value.id) return
  loadError.value = false
  try {
    uni.showLoading({ title: t('energy.energyEnergyCompareDetail.b5d12f') })
    const res = normalizeResponse(await uni.$API.energy.getPeakAvoidanceDrilling(buildParams()))
    drillingData.value = res?.data || {}
    renderCharts()
  } catch (error) {
    console.warn('[避峰设备详情] 加载失败:', error)
    loadError.value = true
    drillingData.value = {}
    renderCharts()
  } finally {
    uni.hideLoading()
  }
}

function onPeriodConfirm({ gran: nextGran, date }) {
  gran.value = nextGran
  selectedDate.value = nextGran === 'YEAR'
    ? new Date(date.getFullYear(), 0, 1)
    : new Date(date.getFullYear(), date.getMonth(), 1)
  loadData()
}

function openAvoidanceDetail() {
  const payload = {
    ...baseDetail.value,
    rate: current.value,
    date: getQueryDate(),
    gran: gran.value,
    dateText: gran.value === 'YEAR'
      ? `${selectedDate.value.getFullYear()}年`
      : `${selectedDate.value.getFullYear()}年${selectedDate.value.getMonth() + 1}月`,
  }
  uni.setStorageSync(DETAIL_KEY, payload)
  uni.navigateTo({
    url: `/pages/energy/energy-peak-avoidance-detail?id=${encodeURIComponent(baseDetail.value.id || '')}`,
  })
}

function goBack() {
  uni.navigateBack()
}

onLoad(() => {
  const snapshot = uni.getStorageSync(DEVICE_DETAIL_KEY) || {}
  baseDetail.value = snapshot
  gran.value = snapshot.gran || 'MONTH'
  if (snapshot.date) {
    const date = new Date(Number(snapshot.date))
    if (!Number.isNaN(date.getTime())) {
      selectedDate.value = date
    }
  }
})

onReady(() => {
  hasReady.value = true
  loadData()
})
</script>

<style scoped lang="scss">
:deep(.peak-device-page) {
  padding-bottom: 0;
}

:deep(.peak-device-page__header) {
  padding-bottom: 138rpx;
}

:deep(.peak-device-page__header .main-title) {
  max-width: 430rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.header-row {
  height: 64rpx;
  margin: 24rpx 28rpx 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.date-pill {
  height: 58rpx;
  padding: 0 24rpx;
  border-radius: 30rpx;
  background: rgba(255, 255, 255, 0.85);
  border: 1rpx solid rgba(22, 119, 255, 0.2);
  color: #2F2F2F;
  display: flex;
  align-items: center;
  gap: 32rpx;
  font-size: 28rpx;
}

.date-pill__arrow {
  font-size: 34rpx;
  transform: translateY(-4rpx);
}

.detail-link {
  color: #1677FF;
  font-size: 28rpx;
}

.device-scroll {
  height: calc(100vh - 252rpx);
  margin-top: -88rpx;
}

.metric-card,
.chart-card {
  margin: 0 24rpx 32rpx;
  border-radius: 14rpx;
  background: #ffffff;
  box-sizing: border-box;
}

.metric-card {
  padding: 28rpx 24rpx;
}

.metric-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 22rpx;
}

.metric-item {
  min-height: 168rpx;
  padding: 18rpx;
  border: 1rpx solid #edf1f7;
  border-radius: 8rpx;
  background: linear-gradient(180deg, #ffffff 0%, #fbfcff 100%);
  box-shadow: 0 8rpx 18rpx rgba(0, 0, 0, 0.05);
  box-sizing: border-box;
}

.metric-head {
  display: flex;
  justify-content: space-between;
  color: #333333;
  font-size: 24rpx;
  line-height: 34rpx;
}

.metric-body {
  margin-top: 16rpx;
  display: grid;
  grid-template-columns: 1fr 94rpx;
  gap: 12rpx;
  align-items: end;
}

.sparkline-wrap {
  height: 72rpx;
}

.sparkline {
  width: 100%;
  height: 72rpx;
}

.compare {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4rpx;
}

.compare-label {
  color: #999999;
  font-size: 22rpx;
}

.compare-value {
  display: flex;
  align-items: center;
  gap: 4rpx;
  font-size: 26rpx;
  line-height: 34rpx;
}

.compare-value.up {
  color: #18a957;
}

.compare-value.down {
  color: #e53935;
}

.compare-value.flat {
  color: #1677ff;
}

.compare-value.none {
  color: #999999;
}

.compare-arrow {
  font-size: 28rpx;
  font-weight: 700;
}

.chart-card {
  padding: 28rpx 24rpx 24rpx;
}

.chart-title {
  color: #333333;
  font-size: 30rpx;
  line-height: 42rpx;
  font-weight: 600;
  margin-bottom: 20rpx;
}

.trend-chart {
  height: 280rpx;
}

.empty-chart,
.state-text {
  height: 220rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #98a2b3;
  font-size: 26rpx;
}

.safe-area-bottom {
  height: calc(24rpx + constant(safe-area-inset-bottom));
  height: calc(24rpx + env(safe-area-inset-bottom));
}
</style>
