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
          <view class="date-pill__arrow" aria-hidden="true">
            <u-icon name="arrow-down" size="24rpx" color="#2F2F2F" />
          </view>
        </view>
        <view class="detail-link" @click="openAvoidanceDetail">{{ $t('energy.peakAvoidDeviceDetail') }}</view>
      </view>
    </template>

    <scroll-view class="device-scroll" scroll-y>
      <view v-if="loadError" class="state-text">{{ $t('energy.peakAvoidDeviceLoadFail') }}</view>

      <view class="metric-card">
        <view class="metric-grid">
          <view v-for="item in metricCards" :key="item.key" class="metric-item">
            <view class="metric-head">
              <text>{{ item.label }}</text>
              <text>{{ item.value }}</text>
            </view>
            <view class="metric-body">
              <view class="sparkline-wrap">
                <app-echart class="sparkline" :option="item.option"></app-echart>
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
        <view class="chart-title">{{ $t('energy.peakAvoidDeviceTrend') }}</view>
        <view v-if="hasTrendData" class="trend-chart">
          <app-echart :option="runningChartOption"></app-echart>
        </view>
        <view v-else class="empty-chart">{{ $t('energy.peakAvoidDeviceNoTrend') }}</view>
      </view>

      <view class="chart-card">
        <view class="chart-title">{{ $t('energy.peakAvoidDevicePerfTrend') }}</view>
        <view v-if="hasTrendData" class="trend-chart">
          <app-echart :option="performanceChartOption"></app-echart>
        </view>
        <view v-else class="empty-chart">{{ $t('energy.peakAvoidDeviceNoTrend') }}</view>
      </view>

      <view class="safe-area-bottom"></view>
    </scroll-view>

    <app-date-single-picker v-model:show="showDatePicker" :type="pickerType"
      :allowed-types="['month', 'year']" :model-value="selectedDate"
      @confirm="onPeriodConfirm" />
  </app-page-shell>
</template>

<script setup>
import { useI18n } from 'vue-i18n';

import { computed, ref } from 'vue'
import {
  AppDateSinglePicker,
  formatDatePickerDisplay,
  getPeriodRange,
} from '@/components/common/date-picker'
import AppPageShell from '@/components/app-page-shell/app-page-shell.vue'
import AppEchart from '@/components/app-echart/app-echart.vue'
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
const runningChartOption = ref({})
const performanceChartOption = ref({})

const pageTitle = computed(() => `【${baseDetail.value.code || t('energy.peakAvoidDetailDeviceCode')}】 ${baseDetail.value.name || t('energy.peakAvoidDetailName')}`)
const dateText = computed(() => {
  const type = gran.value === 'YEAR' ? 'year' : 'month'
  return formatDatePickerDisplay(selectedDate.value, type, type === 'year' ? t('energy.dateFmtYear') : '')
})
const pickerType = computed(() => gran.value === 'YEAR' ? 'year' : 'month')
const compareLabel = computed(() => gran.value === 'YEAR' ? t('energy.vsLastYear') : t('energy.vsLastMonth'))
const current = computed(() => drillingData.value.current || baseDetail.value.rate || {})
const qoq = computed(() => drillingData.value.qoq || {})
const trendList = computed(() => Array.isArray(drillingData.value.list) ? drillingData.value.list : [])
const trendTimes = computed(() => Array.isArray(drillingData.value.time) ? drillingData.value.time : [])
const hasTrendData = computed(() => trendList.value.some(item => item && Object.values(item).some(value => value !== null && value !== undefined)))

const metricDefs = [
  { key: 'operationRate', label: t('energy.peakAvoidDetailRunRate'), type: 'positive' },
  { key: 'peakAvoidanceRate', label: t('energy.peakAvoidDetailRate'), type: 'negative' },
  { key: 'utilizationRate', label: t('energy.peakAvoidDetailFlatRate'), type: 'positive' },
  { key: 'grainUtilizationRate', label: t('energy.peakAvoidDetailValleyRate'), type: 'positive' },
]

const metricCards = computed(() => metricDefs.map(def => {
  const compare = qoq.value?.[def.key]
  const trend = getTrend(compare, def.type)
  const item = {
    ...def,
    value: formatPercent(current.value?.[def.key]),
    compareText: formatCompare(compare),
    trendClass: trend.className,
    arrow: trend.arrow,
    data: trendList.value.map(item => toNumber(item?.[def.key])),
  }
  return {
    ...item,
    option: buildSparkOption(item),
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
  if (num === 0) return t('energy.peakAvoidDeviceStable')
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
  return getPeriodRange(
    selectedDate.value,
    gran.value === 'YEAR' ? 'year' : 'month'
  ).startTimestamp
}

function buildParams() {
  return {
    type: baseDetail.value.type || 'EQT',
    id: baseDetail.value.id,
    date: getQueryDate(),
    gran: gran.value,
  }
}

function axisLabels() {
  return trendTimes.value.map(time => {
    const date = new Date(Number(time))
    if (Number.isNaN(date.getTime())) return ''
    if (gran.value === 'YEAR') return t('energy.axisMonthLabel', { month: date.getMonth() + 1 })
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
      { name: t('energy.periodPeak'), type: 'bar', stack: 'period', barWidth: 18, itemStyle: { color: '#ff8a00' }, data: trendList.value.map(item => formatDuration(item?.peakRunningTime)) },
      { name: t('energy.periodTip'), type: 'bar', stack: 'period', itemStyle: { color: '#f45b64' }, data: trendList.value.map(item => formatDuration(item?.tipRunningTime)) },
      { name: t('energy.periodValley'), type: 'bar', stack: 'period', itemStyle: { color: '#1c78ff' }, data: trendList.value.map(item => formatDuration(item?.valleyRunningTime)) },
      { name: t('energy.periodFlat'), type: 'bar', stack: 'period', itemStyle: { color: '#30c6c9' }, data: trendList.value.map(item => formatDuration(item?.levelRunningTime)) },
      { name: t('energy.peakAvoidDetailRunRate'), type: 'line', smooth: true, symbolSize: 5, itemStyle: { color: '#ff9f43' }, lineStyle: { color: '#ff9f43' }, data: trendList.value.map(item => toNumber(item?.operationRate)) },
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
      { name: t('energy.peakAvoidDetailRunRate'), type: 'line', smooth: true, itemStyle: { color: '#ff6b6b' }, lineStyle: { color: '#ff6b6b' }, data: trendList.value.map(item => toNumber(item?.operationRate)) },
      { name: t('energy.peakAvoidDetailRate'), type: 'line', smooth: true, itemStyle: { color: '#ff9f43' }, lineStyle: { color: '#ff9f43' }, data: trendList.value.map(item => toNumber(item?.peakAvoidanceRate)) },
      { name: t('energy.peakAvoidDetailFlatRate'), type: 'line', smooth: true, itemStyle: { color: '#2f7cff' }, lineStyle: { color: '#2f7cff' }, data: trendList.value.map(item => toNumber(item?.utilizationRate)) },
    ],
  }
}

function renderCharts() {
  if (!hasReady.value) return
  runningChartOption.value = hasTrendData.value ? buildRunningChartOption() : {}
  performanceChartOption.value = hasTrendData.value ? buildPerformanceChartOption() : {}
}

async function loadData() {
  if (!baseDetail.value.id) return
  loadError.value = false
  try {
    uni.showLoading({ title: t('common.loadingMore') })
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

function onPeriodConfirm({ type, date }) {
  const nextGran = type === 'year' ? 'YEAR' : 'MONTH'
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
      ? t('energy.dateTextYear', { year: selectedDate.value.getFullYear() })
      : t('energy.dateTextYearMonth', { year: selectedDate.value.getFullYear(), month: selectedDate.value.getMonth() + 1 }),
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
  padding-bottom: 126rpx;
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
  font-size: 26rpx;
}

.date-pill__arrow {
  width: 28rpx;
  height: 28rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  flex: none;
}

.detail-link {
  color: #1677FF;
  font-size: 26rpx;
}

.device-scroll {
  height: calc(100vh - 252rpx);
  margin-top: -80rpx;
}

.metric-card,
.chart-card {
  margin: 0 22rpx 20rpx;
  border-radius: 16rpx;
  background: #ffffff;
  box-sizing: border-box;
}

.metric-card {
  padding: 24rpx;
}

.metric-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 22rpx;
}

.metric-item {
  min-height: 150rpx;
  padding: 18rpx;
  border: 1rpx solid rgba(22, 119, 255, 0.12);
  border-radius: 12rpx;
  background: linear-gradient(180deg, rgba(22, 119, 255, 0.07) 0%, rgba(255, 255, 255, 0.14) 100%);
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
  padding: 26rpx 24rpx 24rpx;
}

.chart-title {
  color: #333333;
  font-size: 28rpx;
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
