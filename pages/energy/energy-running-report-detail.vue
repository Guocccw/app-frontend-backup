<template>
  <app-page-shell
    :title="pageTitle"
    page-class="app-energy-page running-report-detail-page"
    header-class="app-energy-page__header running-report-detail-page__header"
    nav-tint-color="#2F2F2F"
    @back="goBack"
  >
    <scroll-view class="detail-scroll" scroll-y>
      <view class="summary-card">
        <view v-for="item in summaryRows" :key="item.label" class="summary-row">
          <text class="summary-label">{{ item.label }}</text>
          <text class="summary-value">{{ item.value }}</text>
        </view>
      </view>

      <view class="chart-card">
        <text class="chart-title">{{ $t('energy.runReportDetailInvalid') }}</text>
        <view class="metric-grid">
          <view class="metric-box">
            <text class="metric-label">{{ $t('energy.runReportDetailTotal') }}</text>
            <view class="metric-value">
              <text class="metric-number">{{ invalidCount }}</text>
              <text class="metric-unit">{{ $t('energy.unitTimes') }}</text>
            </view>
          </view>
          <view class="metric-box">
            <text class="metric-label">{{ $t('energy.runReportDetailSum') }}</text>
            <view class="metric-value">
              <text class="metric-number">{{ invalidTotal.hours }}</text>
              <text class="metric-unit">{{ $t('energy.runReportDetailHour') }}</text>
              <text class="metric-number metric-number--minute">{{ invalidTotal.minutes }}</text>
              <text class="metric-unit">{{ $t('energy.unitMinuteShort') }}</text>
            </view>
          </view>
        </view>
        <view v-if="durationData.timeList.length" class="combo-chart">
          <app-echart :option="invalidChartOption"></app-echart>
        </view>
        <view v-else class="empty-chart">{{ $t('energy.runReportDetailNoInvalid') }}</view>
      </view>

      <view class="chart-card">
        <text class="chart-title">{{ $t('energy.runReportDetailSystemStop') }}</text>
        <view class="metric-grid">
          <view class="metric-box">
            <text class="metric-label">{{ $t('energy.runReportDetailTotal') }}</text>
            <view class="metric-value">
              <text class="metric-number">{{ stopReasonCount }}</text>
              <text class="metric-unit">{{ $t('energy.unitTimes') }}</text>
            </view>
          </view>
          <view class="metric-box">
            <text class="metric-label">{{ $t('energy.runReportDetailSum') }}</text>
            <view class="metric-value">
              <text class="metric-number">{{ stopReasonTotal.hours }}</text>
              <text class="metric-unit">{{ $t('energy.runReportDetailHour') }}</text>
              <text class="metric-number metric-number--minute">{{ stopReasonTotal.minutes }}</text>
              <text class="metric-unit">{{ $t('energy.unitMinuteShort') }}</text>
            </view>
          </view>
        </view>
        <view v-if="hasStopReasonData" class="donut-chart">
          <app-echart :option="stopReasonChartOption"></app-echart>
        </view>
        <view v-else class="empty-chart">{{ $t('energy.runReportDetailNoSystemStop') }}</view>
      </view>

      <view class="safe-area-bottom"></view>
    </scroll-view>
  </app-page-shell>
  <custom-global-modal />
</template>

<script setup>

import { useI18n } from 'vue-i18n';

import { computed, ref } from 'vue'
import AppPageShell from '@/components/app-page-shell/app-page-shell.vue'
import AppEchart from '@/components/app-echart/app-echart.vue'
const { t } = useI18n();

const RUNNING_REPORT_DETAIL_KEY = 'energyRunningReportDetail'

const pageParams = ref({
  id: '',
  type: 'EQT',
  code: '',
  name: '',
  startDate: '',
  endDate: ''
})
const detailSnapshot = ref({})
const durationData = ref({
  timeList: [],
  kwhList: [],
  durationList: []
})
const invalidChartOption = ref({})
const stopReasonChartOption = ref({})
const hasReady = ref(false)

const pageTitle = computed(() => {
  const code = pageParams.value.code || detailSnapshot.value.code || t('energy.peakAvoidDetailDeviceCode')
  const name = pageParams.value.name || detailSnapshot.value.name || t('energy.peakAvoidDetailName')
  return `【${code}】 ${name}`
})

const stopCount = computed(() => detailSnapshot.value.stopCount || detailSnapshot.value.raw?.stopCount || {})
const stopReport = computed(() => detailSnapshot.value.stopReport || detailSnapshot.value.raw?.stopReport || {})

const summaryRows = computed(() => [
  {
    label: t('energy.peakAvoidDetailRunDuration'),
    value: formatDurationMs(
      pickFirst(stopCount.value, ['runTime', 'totalRunTime', 'runningTime', 'effectRunTime']) ||
      pickFirst(stopReport.value, ['effetcRunDuration', 'effectRunDuration', 'effectiveRunDuration'])
    )
  },
  { label: t('energy.runReportDetailMax'), value: formatDurationMs(pickFirst(stopCount.value, ['maxRunTime'])) },
  { label: t('energy.runReportDetailMin'), value: formatDurationMs(pickFirst(stopCount.value, ['minRunTime'])) },
  { label: t('energy.classDetailAvg'), value: formatDurationMs(pickFirst(stopCount.value, ['avgRunTime'])) }
])

const normalizedDurationList = computed(() => {
  return (durationData.value.durationList || []).map(value => toFiniteNumber(value))
})

const invalidCount = computed(() => {
  return normalizedDurationList.value.filter(value => value !== null && value > 0).length
})

const invalidTotal = computed(() => {
  const totalMinutes = normalizedDurationList.value.reduce((sum, value) => sum + (value || 0), 0)
  return splitMinutes(totalMinutes)
})

const stopReasonItems = computed(() => [
  {
    name: t('energy.stopProcess'),
    count: toFiniteNumber(pickFirst(stopCount.value, ['technology'])) || 0,
    time: toFiniteNumber(pickFirst(stopCount.value, ['technologyTime'])) || 0,
    color: '#2f62f3'
  },
  {
    name: t('energy.stopMechanical'),
    count: toFiniteNumber(pickFirst(stopCount.value, ['mechanics'])) || 0,
    time: toFiniteNumber(pickFirst(stopCount.value, ['mechanicsTime'])) || 0,
    color: '#35cfe8'
  },
  {
    name: t('energy.stopElectrical'),
    count: toFiniteNumber(pickFirst(stopCount.value, ['electrical'])) || 0,
    time: toFiniteNumber(pickFirst(stopCount.value, ['electricalTime'])) || 0,
    color: '#8a6bd9'
  },
  {
    name: t('energy.stopOtherAbnormal'),
    count: toFiniteNumber(pickFirst(stopCount.value, ['otherStop', 'other', 'notLabel'])) || 0,
    time: toFiniteNumber(pickFirst(stopCount.value, ['otherStopTime', 'otherTime', 'notLabelTime'])) || 0,
    color: '#7adf61'
  }
])

const stopReasonCount = computed(() => {
  return stopReasonItems.value.reduce((sum, item) => sum + item.count, 0)
})

const stopReasonTotal = computed(() => {
  const totalMs = stopReasonItems.value.reduce((sum, item) => sum + item.time, 0)
  return splitMinutes(totalMs / 60000)
})

const hasStopReasonData = computed(() => {
  return stopReasonItems.value.some(item => item.time > 0 || item.count > 0)
})

const goBack = () => {
  uni.navigateBack()
}

const normalizeResponse = res => {
  if (typeof res === 'string') {
    try {
      return JSON.parse(res)
    } catch (error) {
      return null
    }
  }
  return res
}

const decodeParam = value => {
  if (value === undefined || value === null) return ''
  return decodeURIComponent(String(value))
}

const pickFirst = (source, keys) => {
  for (const key of keys) {
    const value = key.split('.').reduce((acc, part) => (acc ? acc[part] : undefined), source)
    if (value !== undefined && value !== null && value !== '') return value
  }
  return null
}

const toFiniteNumber = value => {
  if (value === null || value === undefined || value === '') return null
  const numberValue = Number(value)
  return Number.isFinite(numberValue) ? numberValue : null
}

const splitMinutes = minutes => {
  const totalMinutes = Math.max(0, Math.round(Number(minutes) || 0))
  return {
    hours: Math.floor(totalMinutes / 60),
    minutes: totalMinutes % 60
  }
}

const formatDurationMs = value => {
  const numberValue = toFiniteNumber(value)
  if (numberValue === null) return t('energy.runReportDetailHourMin')
  const time = splitMinutes(numberValue / 60000)
  return t('energy.durationHourMinSpaced', { hours: time.hours, minutes: time.minutes })
}

const formatAxisDate = timestamp => {
  const date = new Date(Number(timestamp))
  if (Number.isNaN(date.getTime())) return ''
  return String(date.getDate()).padStart(2, '0')
}

const buildInvalidChartOption = () => {
  const times = durationData.value.timeList || []
  const durations = durationData.value.durationList || []
  const kwhs = durationData.value.kwhList || []
  const xData = times.map(formatAxisDate)
  const durationHours = times.map((_, index) => {
    const value = toFiniteNumber(durations[index])
    return value === null ? null : Number((value / 60).toFixed(2))
  })
  const kwhValues = times.map((_, index) => {
    const value = toFiniteNumber(kwhs[index])
    return value === null ? null : Number(value.toFixed(2))
  })

  return {
    animation: false,
    grid: {
      left: 6,
      right: 8,
      top: 24,
      bottom: 8,
      containLabel: true
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'line' }
    },
    xAxis: {
      type: 'category',
      data: xData,
      axisLine: { lineStyle: { color: '#d9d9d9' } },
      axisTick: { show: false },
      axisLabel: {
        color: '#8b97a8',
        fontSize: 12
      }
    },
    yAxis: [
      {
        type: 'value',
        min: 0,
        splitNumber: 5,
        axisLabel: {
          color: '#8b97a8',
          fontSize: 12
        },
        splitLine: {
          lineStyle: {
            color: '#d8dee8',
            type: 'dashed'
          }
        }
      },
      {
        type: 'value',
        min: 0,
        axisLabel: { show: false },
        splitLine: { show: false }
      }
    ],
    series: [
      {
        name: t('energy.runReportDetailInvalidDuration'),
        type: 'bar',
        barWidth: 12,
        itemStyle: {
          color: '#5a92f4',
          borderRadius: [4, 4, 0, 0]
        },
        data: durationHours
      },
      {
        name: t('energy.noLoadPower'),
        type: 'line',
        yAxisIndex: 1,
        smooth: true,
        connectNulls: false,
        symbol: 'circle',
        symbolSize: 7,
        itemStyle: {
          color: '#ffa94d',
          borderColor: '#ffffff',
          borderWidth: 2
        },
        lineStyle: {
          color: '#ffa94d',
          width: 2
        },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(255, 169, 77, 0.20)' },
              { offset: 1, color: 'rgba(255, 169, 77, 0.02)' }
            ]
          }
        },
        data: kwhValues
      }
    ]
  }
}

const buildStopReasonChartOption = () => {
  const data = stopReasonItems.value
    .filter(item => item.time > 0 || item.count > 0)
    .map(item => ({
      name: item.name,
      value: item.time || item.count,
      itemStyle: { color: item.color }
    }))

  return {
    animation: false,
    color: stopReasonItems.value.map(item => item.color),
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {d}%'
    },
    series: [
      {
        type: 'pie',
        radius: ['48%', '70%'],
        center: ['50%', '52%'],
        avoidLabelOverlap: true,
        label: {
          show: true,
          formatter: '{d}%',
          color: '#5c6880',
          fontSize: 14
        },
        labelLine: {
          show: true,
          length: 28,
          length2: 34,
          lineStyle: {
            width: 1.5
          }
        },
        data
      }
    ]
  }
}

const renderInvalidChart = () => {
  if (!hasReady.value || !durationData.value.timeList.length) return
  invalidChartOption.value = buildInvalidChartOption()
}

const renderStopReasonChart = () => {
  if (!hasReady.value || !hasStopReasonData.value) return
  stopReasonChartOption.value = buildStopReasonChartOption()
}

const loadDurationData = async () => {
  if (!pageParams.value.id) return
  const startDate = Number(pageParams.value.startDate)
  const endDate = Number(pageParams.value.endDate)
  if (!Number.isFinite(startDate) || !Number.isFinite(endDate) || startDate <= 0 || endDate <= 0) {
    return
  }
  try {
    uni.showLoading({ title: t('common.loadingMore') })
    const res = normalizeResponse(
      await uni.$API.energy.getPowerDuration({
        id: pageParams.value.id,
        type: pageParams.value.type || stopCount.value.type || 'EQT',
        startDate,
        endDate
      })
    )
    const data = res?.data || {}
    durationData.value = {
      timeList: Array.isArray(data.timeList) ? data.timeList : [],
      kwhList: Array.isArray(data.kwhList) ? data.kwhList : [],
      durationList: Array.isArray(data.durationList) ? data.durationList : []
    }
    renderInvalidChart()
  } catch (error) {
    console.warn('加载运行报告详情失败:', error)
    showNoticeModal({ title: t('energy.runReportDetailLoadFail'), icon: 'none' })
    durationData.value = {
      timeList: [],
      kwhList: [],
      durationList: []
    }
  } finally {
    uni.hideLoading()
  }
}

onLoad(options => {
  const snapshot = uni.getStorageSync(RUNNING_REPORT_DETAIL_KEY) || {}
  detailSnapshot.value = snapshot
  pageParams.value = {
    id: decodeParam(options.id || snapshot.id || ''),
    type: decodeParam(options.type || snapshot.type || snapshot.stopCount?.type || 'EQT'),
    code: decodeParam(options.code || snapshot.code || ''),
    name: decodeParam(options.name || snapshot.name || ''),
    startDate: decodeParam(options.startDate || snapshot.startDate || ''),
    endDate: decodeParam(options.endDate || snapshot.endDate || '')
  }
})

onReady(() => {
  hasReady.value = true
  renderStopReasonChart()
  loadDurationData()
})
</script>

<style scoped lang="scss">
:deep(.running-report-detail-page) {
  padding-bottom: 0;
}

:deep(.running-report-detail-page__header) {
  padding-bottom: 164rpx;
}

:deep(.running-report-detail-page__header .nav-center) {
  min-width: 0;
}

:deep(.running-report-detail-page__header .main-title) {
  max-width: 520rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.detail-scroll {
  height: calc(100vh - 252rpx);
  margin-top: -120rpx;
  box-sizing: border-box;
}

.summary-card {
  margin: 0 22rpx 20rpx;
  padding: 20rpx 34rpx;
  border-radius: 16rpx;
  background: #ffffff;
  box-sizing: border-box;
}

.summary-row {
  min-height: 84rpx;
  display: grid;
  grid-template-columns: 210rpx 1fr;
  align-items: center;
}

.summary-label {
  color: #666666;
  font-size: 26rpx;
  line-height: 42rpx;
}

.summary-value {
  color: #333333;
  font-size: 26rpx;
  line-height: 42rpx;
  font-weight: 500;
}

.chart-card {
  margin: 0 22rpx 20rpx;
  padding: 26rpx 24rpx 28rpx;
  border-radius: 16rpx;
  background: #ffffff;
  box-sizing: border-box;
}

.chart-title {
  display: block;
  color: #333333;
  font-size: 28rpx;
  line-height: 42rpx;
  font-weight: 600;
  margin-bottom: 30rpx;
}

.metric-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16rpx;
  margin-bottom: 28rpx;
}

.metric-box {
  min-height: 112rpx;
  padding: 20rpx 16rpx;
  border: 1rpx solid rgba(22, 119, 255, 0.12);
  border-radius: 12rpx;
  background: linear-gradient(180deg, rgba(22, 119, 255, 0.07) 0%, rgba(255, 255, 255, 0.14) 100%);
  box-sizing: border-box;
}

.metric-label {
  display: block;
  color: #333333;
  font-size: 24rpx;
  line-height: 40rpx;
  margin-bottom: 10rpx;
}

.metric-value {
  display: flex;
  align-items: baseline;
  gap: 10rpx;
  min-width: 0;
  white-space: nowrap;
}

.metric-number {
  color: #333333;
  font-size: 30rpx;
  line-height: 44rpx;
  font-weight: 700;
}

.metric-number--minute {
  margin-left: 8rpx;
}

.metric-unit {
  color: #666666;
  font-size: 24rpx;
  line-height: 40rpx;
}

.combo-chart {
  width: 100%;
  height: 300rpx;
}

.donut-chart {
  width: 100%;
  height: 360rpx;
}

.empty-chart {
  height: 240rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #999999;
  font-size: 26rpx;
}

.safe-area-bottom {
  height: calc(24rpx + constant(safe-area-inset-bottom));
  height: calc(24rpx + env(safe-area-inset-bottom));
}
</style>
