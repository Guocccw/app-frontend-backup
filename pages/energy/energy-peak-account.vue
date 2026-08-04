<template>
  <app-page-shell
    :title="$t('energy.peakBill')"
    page-class="app-energy-page energy-bill-page"
    header-class="app-energy-page__header energy-bill-page__header"
    nav-tint-color="#2F2F2F"
    nav-title-align="left"
    @back="goBack"
  >
    <template #nav-right>
      <view class="time-picker-btn" @click="showDatePicker = true">
        <text class="date-text">{{ currentMonthText }}</text>
        <text class="arrow-icon">⌄</text>
      </view>
    </template>

    <view class="page-content">
      <view class="summary-card">
        <view class="summary-header">
          <view class="summary-col">
            <image class="summary-icon summary-icon--kwh" src="/static/image/energy-bill/summary-kwh@2x.png" mode="aspectFit" />
            <view class="summary-text">
              <text class="label">{{ $t('energy.peakTotalPower') }}</text>
              <text class="value">{{ formatSummaryNumber(summaryData.totalKwh) }}</text>
            </view>
          </view>
          <view class="summary-col">
            <image class="summary-icon" src="/static/image/energy-bill/summary-cost@2x.png" mode="aspectFit" />
            <view class="summary-text">
              <text class="label">{{ $t('energy.peakTotalCost') }}</text>
              <text class="value">{{ formatSummaryNumber(summaryData.totalExpense) }}</text>
            </view>
          </view>
        </view>

        <view class="detail-grid">
          <view class="grid-item" v-for="(item, index) in peakValleyList" :key="index">
            <text :class="['type-label', `type-label--${item.key}`]">{{ $t(item.labelKey) }}</text>
            <view class="metric-row">
              <text class="val-num">{{ formatNumber(item.kwh) }}</text>
              <text class="unit">kWh</text>
            </view>
            <view class="metric-row">
              <text class="val-num">{{ formatNumber(item.expense) }}</text>
              <text class="unit">{{ $t('energy.unitYuan') }}</text>
            </view>
          </view>
        </view>
      </view>

      <view class="trend-section">
        <view class="section-title">
          <view class="title-bar"></view>
          <text>{{ $t('energy.peakCostTrend') }}</text>
        </view>

        <view class="chart-box">
          <app-echart :option="trendChartOption"></app-echart>
        </view>

        <view class="data-list">
          <view class="list-item" v-for="(item, index) in dailyList" :key="index">
            <image class="list-icon" src="/static/image/energy-bill/list-lightning@2x.png" mode="aspectFit" />
            <view class="list-main">
              <text class="item-title">{{ $t('energy.peakBill') }}</text>
              <text class="date-label">{{ item.date }}</text>
            </view>
            <view class="list-right">
              <text class="amount-val">{{ formatNumber(item.amount) }}{{ $t('energy.unitYuan') }}</text>
              <text :class="['percent-tag', item.trend >= 0 ? 'up' : 'down']">
                {{ item.trend >= 0 ? '+' : '' }}{{ formatTrendNumber(item.trend) }}
              </text>
            </view>
          </view>
        </view>
      </view>
    </view>

    <app-date-single-picker v-model:show="showDatePicker" type="month" :allowed-types="['month']"
      :model-value="currentDatetime" @confirm="onDateConfirm" />
  </app-page-shell>
  <custom-global-modal />
</template>

<script setup>

import { useI18n } from 'vue-i18n';
import { computed, ref, reactive } from 'vue'
import { AppDateSinglePicker, getPeriodRange } from '@/components/common/date-picker'
import AppPageShell from '@/components/app-page-shell/app-page-shell.vue'
import AppEchart from '@/components/app-echart/app-echart.vue'
const { t } = useI18n();

defineOptions({
  inheritAttrs: false
})

const showDatePicker = ref(false)
const currentMonthText = ref('')
const trendChartOption = ref({})
const currentDatetime = ref(Date.now())

const currentNodeId = ref('')
const currentNodeType = ref('AREA')

const summaryData = reactive({
  totalKwh: 0,
  totalExpense: 0
})

const peakValleyList = ref([
  { key: 'peak', labelKey: 'energy.periodPeak', kwh: 0, expense: 0 },
  { key: 'tip', labelKey: 'energy.periodTip', kwh: 0, expense: 0 },
  { key: 'valley', labelKey: 'energy.periodValley', kwh: 0, expense: 0 },
  { key: 'flat', labelKey: 'energy.periodFlat', kwh: 0, expense: 0 }
])

const dailyList = ref([])

const startDate = ref(0)
const endDate = ref(0)

const loadData = async () => {
  if (!currentNodeId.value) {
    console.warn('未选择节点')
    return
  }

  uni.showLoading({ title: t('common.loadingMore') })

  try {
    const params = {
      startDate: startDate.value,
      endDate: endDate.value,
      nodeDataId: currentNodeId.value,
      nodeType: currentNodeType.value
    }

    const [electCostRes, electricDetailRes] = await Promise.all([
      uni.$API.energy.getElectricityConsumptionAndCost(params),
      uni.$API.energy.getElectricDetail(params)
    ])

    if (electCostRes.data && electCostRes.data.length > 0) {
      const rootNode = electCostRes.data[0]
      const data = rootNode.data || {}

      summaryData.totalKwh = data.totalKwh || 0
      summaryData.totalExpense = data.totalExpense || 0

      peakValleyList.value = [
        { key: 'peak', labelKey: 'energy.periodPeak', kwh: data.ftotalKwh || 0, expense: data.ftotalExpense || 0 },
        { key: 'tip', labelKey: 'energy.periodTip', kwh: data.jtotalKwh || 0, expense: data.jtotalExpense || 0 },
        { key: 'valley', labelKey: 'energy.periodValley', kwh: data.gtotalKwh || 0, expense: data.gtotalExpense || 0 },
        { key: 'flat', labelKey: 'energy.periodFlat', kwh: data.ptotalKwh || 0, expense: data.ptotalExpense || 0 }
      ]
    }

    if (electricDetailRes.data && electricDetailRes.data.length > 0) {
      const detailList = electricDetailRes.data.filter(item => item.time)

      dailyList.value = detailList.map((item, index) => {
        const time = new Date(item.time)
        const dateStr = t('energy.dateTextMonthDay', { month: time.getMonth() + 1, day: time.getDate() })

        let trend = 0
        if (index < detailList.length - 1) {
          const prevItem = detailList[index + 1]
          if (prevItem.totalExpense && item.totalExpense) {
            trend = (item.totalExpense - prevItem.totalExpense).toFixed(2)
          }
        }

        return {
          date: dateStr,
          amount: item.totalExpense || 0,
          trend: parseFloat(trend),
          peakExpense: item.ftotalExpense || 0,
          tipExpense: item.jtotalExpense || 0,
          valleyExpense: item.gtotalExpense || 0,
          flatExpense: item.ptotalExpense || 0
        }
      })
    }

    initChart()

    uni.hideLoading()
  } catch (error) {
    uni.hideLoading()
    console.error('加载数据失败:', error)
    showNoticeModal({ title: t('common.loadFailed'), icon: 'none' })
  }
}

const initChart = () => {
  const rows = dailyList.value.slice().reverse()
  const dates = rows.map(item => item.date)

  trendChartOption.value = {
    legend: {
      top: 0,
      right: 0,
      icon: 'circle',
      itemWidth: 8,
      itemHeight: 8,
      textStyle: { color: '#666666', fontSize: 10 }
    },
    grid: { top: 34, left: 6, right: 12, bottom: 28, containLabel: true },
    xAxis: {
      type: 'category',
      data: dates,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { show: true, color: '#8A8F99', fontSize: 10 }
    },
    yAxis: {
      type: 'value',
      name: t('energy.unitYuan'),
      nameTextStyle: { color: '#8A8F99', fontSize: 10, padding: [0, 0, 0, 6] },
      splitLine: { lineStyle: { type: 'dashed', color: '#E8E8E8' } },
      axisLabel: { show: true, color: '#8A8F99', fontSize: 10 }
    },
    series: [
      buildLineSeries(t('energy.periodPeak'), rows.map(item => item.peakExpense), '#287DFF', 'rgba(40, 125, 255, 0.14)'),
      buildLineSeries(t('energy.periodTip'), rows.map(item => item.tipExpense), '#FF7A21', 'rgba(255, 122, 33, 0.12)'),
      buildLineSeries(t('energy.periodValley'), rows.map(item => item.valleyExpense), '#6C6CEA', 'rgba(108, 108, 234, 0.12)'),
      buildLineSeries(t('energy.periodFlat'), rows.map(item => item.flatExpense), '#18C7C7', 'rgba(24, 199, 199, 0.12)')
    ]
  }
}

const buildLineSeries = (name, data, color, areaColor) => ({
  name,
  data,
  type: 'line',
  smooth: true,
  symbol: 'none',
  lineStyle: { color, width: 2 },
  areaStyle: {
    color: {
      type: 'linear',
      x: 0,
      y: 0,
      x2: 0,
      y2: 1,
      colorStops: [
        { offset: 0, color: areaColor },
        { offset: 1, color: 'rgba(255, 255, 255, 0)' }
      ]
    }
  }
})

const formatMonthText = date => t('energy.dateTextYearMonth', { year: date.getFullYear(), month: date.getMonth() + 1 })

const onDateConfirm = ({ date: selectedDate, startTimestamp, endTimestamp }) => {
  showDatePicker.value = false

  if (Number.isNaN(selectedDate.getTime())) {
    showNoticeModal({ title: t('energy.compareInvalidDate'), icon: 'none' })
    return
  }

  currentDatetime.value = selectedDate.getTime()
  currentMonthText.value = formatMonthText(selectedDate)

  startDate.value = startTimestamp
  endDate.value = endTimestamp

  loadData()
}

const formatNumber = (val) => {
  if (!val && val !== 0) return '0.00'
  return Number(val).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

const formatSummaryNumber = val => {
  if (!val && val !== 0) return '0'
  return Number(val).toLocaleString(undefined, { maximumFractionDigits: 0 })
}

const formatTrendNumber = val => {
  if (!val && val !== 0) return '0.00'
  return Math.abs(Number(val)).toFixed(2)
}

const goBack = () => {
  uni.navigateBack()
}

onLoad((options = {}) => {
  if (options.nodeId) {
    currentNodeId.value = options.nodeId
  }
  if (options.nodeType) {
    currentNodeType.value = options.nodeType
  }
  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth()

  const selectedDate = new Date(year, month, 1)
  currentDatetime.value = selectedDate.getTime()
  currentMonthText.value = formatMonthText(selectedDate)

  const range = getPeriodRange(selectedDate, 'month')
  startDate.value = range.startTimestamp
  endDate.value = range.endTimestamp

  if (currentNodeId.value) {
    loadData()
  } else {
    showNoticeModal({ title: t('energy.peakMissingLine'), icon: 'none' })
  }
})
</script>

<style scoped lang="scss">
:deep(.energy-bill-page) {
  padding-bottom: 0;
}

:deep(.energy-bill-page__header) {
  padding-bottom: 72rpx;
}

.time-picker-btn {
  display: flex;
  align-items: center;
  gap: 14rpx;
  height: 64rpx;

  .date-text {
    color: #2F2F2F;
    font-size: 30rpx;
    font-weight: 400;
    line-height: 42rpx;
  }

  .arrow-icon {
    color: #2F2F2F;
    font-size: 40rpx;
    line-height: 40rpx;
    transform: translateY(-6rpx);
  }
}

.page-content {
  position: relative;
  z-index: 1;
  margin-top: -54rpx;
  padding-bottom: calc(24rpx + constant(safe-area-inset-bottom));
  padding-bottom: calc(24rpx + env(safe-area-inset-bottom));
}

.summary-card {
  display: flex;
  flex-direction: column;
  gap: 28rpx;
  margin: 0 22rpx 20rpx;
  padding: 32rpx 26rpx 30rpx;
  border-radius: 16rpx;
  background: #FFFFFF;
  box-sizing: border-box;
}

.summary-header {
  display: flex;
  width: 100%;
  justify-content: space-between;
  gap: 34rpx;
  padding: 0 8rpx;
  box-sizing: border-box;
}

.summary-col {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 22rpx;
  min-width: 0;
}

.summary-icon {
  width: 76rpx;
  height: 76rpx;
  flex-shrink: 0;
}

.summary-icon--kwh {
  width: 72rpx;
  height: 72rpx;
}

.summary-text {
  min-width: 0;
  display: flex;
  flex-direction: column;

  .label {
    color: #666666;
    font-size: 24rpx;
    font-weight: 500;
    line-height: 34rpx;
    white-space: nowrap;
  }

  .value {
    color: #2F2F2F;
    font-size: 32rpx;
    font-weight: 600;
    line-height: 44rpx;
    margin-top: 4rpx;
  }
}

.detail-grid {
  display: grid;
  width: 100%;
  grid-template-columns: repeat(2, 1fr);
  gap: 16rpx 16rpx;
}

.grid-item {
  position: relative;
  display: flex;
  min-height: 112rpx;
  padding: 16rpx 58rpx 16rpx 16rpx;
  flex-direction: column;
  justify-content: space-between;
  align-items: flex-start;
  border-radius: 12rpx;
  border: 1rpx solid rgba(22, 119, 255, 0.12);
  background: linear-gradient(180deg, rgba(22, 119, 255, 0.07) 0%, rgba(255, 255, 255, 0.14) 100%);
  box-sizing: border-box;
}

.type-label {
  position: absolute;
  top: 14rpx;
  right: 16rpx;
  padding: 2rpx 10rpx;
  border-radius: 6rpx;
  font-size: 22rpx;
  font-weight: 500;
  line-height: 32rpx;

  &--peak {
    color: #F26666;
    background: #FBD4D4;
  }

  &--tip {
    color: #FF862C;
    background: #FFE1CB;
  }

  &--valley {
    color: #6C6CEA;
    background: #D6D6F9;
  }

  &--flat {
    color: #598BFC;
    background: #D1E0FF;
  }
}

.metric-row {
  display: flex;
  align-items: baseline;
  width: 100%;
  min-width: 0;
  line-height: 38rpx;

  .val-num {
    color: #2F2F2F;
    font-size: 26rpx;
    font-weight: 500;
    line-height: 36rpx;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .unit {
    color: #555555;
    font-size: 22rpx;
    font-weight: 400;
    line-height: 32rpx;
    margin-left: 8rpx;
    flex-shrink: 0;
  }
}

.trend-section {
  margin: 0 22rpx;
  border-radius: 16rpx;
  background: #FFFFFF;
  padding: 34rpx 26rpx 0;
  box-sizing: border-box;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 14rpx;
  color: #2F2F2F;
  font-size: 28rpx;
  font-weight: 600;
  line-height: 40rpx;
  margin-bottom: 26rpx;
}

.title-bar {
  width: 6rpx;
  height: 28rpx;
  background: #287DFF;
}

.chart-box {
  width: 100%;
  height: 250rpx;
  overflow: hidden;
  padding-bottom: 24rpx;
  border-bottom: 1rpx solid #E8E8E8;
  box-sizing: border-box;
}

.data-list {
  display: flex;
  flex-direction: column;
}

.list-item {
  min-height: 124rpx;
  display: flex;
  align-items: center;
  padding: 22rpx 34rpx 22rpx 28rpx;
  border-bottom: 1rpx solid #F0F0F0;
  box-sizing: border-box;
}

.list-icon {
  width: 38rpx;
  height: 48rpx;
  margin-right: 50rpx;
  flex-shrink: 0;
}

.list-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.item-title {
  color: #2F2F2F;
  font-size: 28rpx;
  font-weight: 500;
  line-height: 40rpx;
}

.date-label {
  color: #999999;
  font-size: 24rpx;
  font-weight: 400;
  line-height: 36rpx;
  margin-top: 10rpx;
}

.list-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8rpx;
  flex-shrink: 0;

  .amount-val {
    color: #2F2F2F;
    font-size: 28rpx;
    font-weight: 400;
    line-height: 42rpx;
  }

  .percent-tag {
    align-self: flex-end;
    font-size: 24rpx;
    font-weight: 400;
    line-height: 36rpx;

    &.down {
      color: #FF5D52;
    }

    &.up {
      color: #14C9C9;
    }
  }
}
</style>
