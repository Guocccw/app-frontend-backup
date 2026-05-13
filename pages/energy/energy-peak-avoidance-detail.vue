<template>
  <energy-page-shell title="避峰明细表" page-class="peak-avoidance-detail-page"
    header-class="peak-avoidance-detail-page__header" @back="goBack">
    <template #header>
      <view class="device-title">【{{ detail.code || '设备编码' }}】 {{ detail.name || '名称' }}</view>
    </template>

    <scroll-view class="detail-scroll" scroll-y>
      <view class="detail-card">
        <view class="date-row" @click="showDatePicker = true">
          <text>日期</text>
          <text>{{ dateText || '--' }}</text>
          <text class="date-arrow">›</text>
        </view>

        <view class="detail-content">
          <view v-for="row in summaryRows" :key="row.label" class="data-row">
            <text class="data-label">{{ row.label }}</text>
            <text class="data-value">{{ row.value }}</text>
          </view>

          <view v-for="group in detailGroups" :key="group.title" class="group-block">
            <view class="group-title">{{ group.title }}</view>
            <view v-for="row in group.rows" :key="group.title + row.label" class="data-row">
              <text class="data-label">{{ row.label }}</text>
              <text class="data-value" :class="{ warn: row.warn }">{{ row.value }}</text>
            </view>
          </view>
        </view>
      </view>

      <view class="safe-area-bottom"></view>
    </scroll-view>

    <energy-period-picker v-model:show="showDatePicker" :gran="gran" :value="selectedDate"
      @confirm="onPeriodConfirm" />
  </energy-page-shell>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import EnergyPageShell from '@/components/energy-page-shell/energy-page-shell.vue'
import EnergyPeriodPicker from '@/components/energy-period-picker/energy-period-picker.vue'
import { formatEnergyDisplayDate } from '@/utils/energy-date-picker.js'

const DETAIL_KEY = 'energyPeakAvoidanceDetail'
const detail = ref({})
const selectedDate = ref(new Date())
const gran = ref('MONTH')
const showDatePicker = ref(false)
const drillingRate = ref(null)

const rate = computed(() => drillingRate.value || detail.value.rate || {})
const dateText = computed(() => formatEnergyDisplayDate(selectedDate.value.getTime(), gran.value === 'YEAR' ? 'year' : 'month'))

const summaryRows = computed(() => [
  { label: '日历时长', value: formatDuration(rate.value.calendarDuration) },
  { label: '运行时长', value: formatDuration(rate.value.runningTime) },
  { label: '运转率', value: formatPercent(rate.value.operationRate) },
  { label: '避峰率', value: formatPercent(rate.value.peakAvoidanceRate) },
  { label: '用平率', value: formatPercent(rate.value.utilizationRate) },
  { label: '用谷率', value: formatPercent(rate.value.grainUtilizationRate) },
])

const detailGroups = computed(() => [
  {
    title: '峰尖',
    rows: [
      { label: '日历时长', value: formatDuration(rate.value.peakTipCalendarDuration) },
      { label: '运行时长', value: formatDuration(rate.value.peakTipRunningTime) },
      { label: '差值', value: formatDuration(rate.value.peakTipDifference), warn: true },
    ],
  },
  {
    title: '谷',
    rows: [
      { label: '日历时长', value: formatDuration(rate.value.valleyCalendarDuration) },
      { label: '运行时长', value: formatDuration(rate.value.valleyRunningTime) },
      { label: '差值', value: formatDuration(rate.value.valleyDifference), warn: true },
    ],
  },
  {
    title: '平',
    rows: [
      { label: '日历时长', value: formatDuration(rate.value.levelCalendarDuration) },
      { label: '运行时长', value: formatDuration(rate.value.levelRunningTime) },
      { label: '差值', value: formatDuration(rate.value.levelDifference), warn: true },
    ],
  },
])

function formatNumber(value, digits = 1) {
  const num = Number(value)
  if (!Number.isFinite(num)) return '--'
  return num.toFixed(digits).replace(/\.?0+$/, '')
}

function formatPercent(value) {
  if (value === null || value === undefined || value === '') return '--'
  return `${formatNumber(value)}%`
}

function formatDuration(value) {
  const seconds = Number(value)
  if (!Number.isFinite(seconds)) return '--'
  if (seconds <= 0) return '0分钟'
  const totalMinutes = Math.round(seconds / 60)
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  if (hours > 0) return `${hours}小时${minutes}分钟`
  return `${minutes}分钟`
}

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

function getQueryDate() {
  if (gran.value === 'YEAR') {
    return new Date(selectedDate.value.getFullYear(), 0, 1, 0, 0, 0, 0).getTime()
  }
  return new Date(selectedDate.value.getFullYear(), selectedDate.value.getMonth(), 1, 0, 0, 0, 0).getTime()
}

async function loadDrillingRate() {
  if (!detail.value.id) return
  try {
    uni.showLoading({ title: '加载中...' })
    const res = normalizeResponse(await uni.$API.energy.getPeakAvoidanceDrilling({
      type: detail.value.type || 'EQT',
      id: detail.value.id,
      date: getQueryDate(),
      gran: gran.value,
    }))
    drillingRate.value = res?.data?.current || null
  } catch (error) {
    console.warn('[避峰明细] 加载钻取数据失败:', error)
    uni.showToast({ title: '加载失败', icon: 'none' })
  } finally {
    uni.hideLoading()
  }
}

function onPeriodConfirm({ gran: nextGran, date }) {
  gran.value = nextGran
  selectedDate.value = nextGran === 'YEAR'
    ? new Date(date.getFullYear(), 0, 1)
    : new Date(date.getFullYear(), date.getMonth(), 1)
  loadDrillingRate()
}

function goBack() {
  uni.navigateBack()
}

onLoad(() => {
  detail.value = uni.getStorageSync(DETAIL_KEY) || {}
  gran.value = detail.value.gran || 'MONTH'
  if (detail.value.date) {
    const date = new Date(Number(detail.value.date))
    if (!Number.isNaN(date.getTime())) {
      selectedDate.value = gran.value === 'YEAR'
        ? new Date(date.getFullYear(), 0, 1)
        : new Date(date.getFullYear(), date.getMonth(), 1)
    }
  }
})
</script>

<style scoped lang="scss">
:deep(.peak-avoidance-detail-page) {
  background: #f2f2f2;
  padding-bottom: 0;
}

:deep(.peak-avoidance-detail-page__header) {
  padding-bottom: 178rpx;
}

.device-title {
  margin: 24rpx 24rpx 0;
  padding: 0 24rpx;
  color: #ffffff;
  font-family: "PingFang SC", sans-serif;
  font-size: 32rpx;
  font-style: normal;
  font-weight: 500;
  line-height: 44rpx;
  opacity: 0.9;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  box-sizing: border-box;
}

.detail-scroll {
  height: calc(100vh - 252rpx);
  margin-top: -128rpx;
  box-sizing: border-box;
}

.detail-card {
  margin: 0 24rpx;
  padding: 24rpx 24rpx calc(24rpx + env(safe-area-inset-bottom));
  border-radius: 16rpx;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.2) 0%, #ffffff 100%);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 24rpx;
  box-sizing: border-box;
}

.date-row {
  width: 100%;
  min-height: 86rpx;
  padding: 8rpx 16rpx;
  border-radius: 16rpx;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.75) 0%, #ffffff 100%);
  display: grid;
  grid-template-columns: 1fr auto 28rpx;
  align-items: center;
  column-gap: 16rpx;
  color: #333333;
  font-size: 28rpx;
  box-sizing: border-box;
}

.date-arrow {
  color: #9aa3af;
  font-size: 46rpx;
  line-height: 1;
}

.detail-content {
  width: 100%;
  background: #ffffff;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  box-sizing: border-box;
}

.data-row {
  width: calc(100% - 64rpx);
  min-height: 100rpx;
  margin: 0 32rpx;
  border-bottom: 1rpx solid #e5e7eb;
  display: grid;
  grid-template-columns: 210rpx 1fr;
  align-items: center;
  box-sizing: border-box;
}

.data-label {
  color: #666666;
  font-size: 30rpx;
}

.data-value {
  color: #333333;
  font-size: 30rpx;
}

.data-value.warn {
  color: #ff9900;
}

.group-block {
  width: 100%;
  padding-top: 0;
}

.group-title {
  height: 78rpx;
  padding: 0 32rpx;
  background: linear-gradient(180deg, #eef5ff 0%, #ffffff 100%);
  color: #555555;
  font-size: 30rpx;
  line-height: 78rpx;
  font-weight: 600;
}

.safe-area-bottom {
  height: calc(24rpx + constant(safe-area-inset-bottom));
  height: calc(24rpx + env(safe-area-inset-bottom));
}
</style>
