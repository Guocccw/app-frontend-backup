<template>
  <app-page-shell
    :title="$t('energy.peakAvoidDetailTable')"
    page-class="app-energy-page peak-avoidance-detail-page"
    header-class="app-energy-page__header peak-avoidance-detail-page__header"
    nav-tint-color="#2F2F2F"
    @back="goBack"
  >
    <template #header>
      <view class="device-title">【{{ detail.code || $t('energy.peakAvoidDetailDeviceCode') }}】 {{ detail.name || $t('energy.peakAvoidDetailName') }}</view>
    </template>

    <scroll-view class="detail-scroll" scroll-y>
      <view class="detail-card">
        <view class="date-row" @click="showDatePicker = true">
          <text>{{ $t('energy.classDetailDate') }}</text>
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

    <app-date-single-picker v-model:show="showDatePicker" :type="pickerType"
      :allowed-types="['day', 'month']" :model-value="selectedDate"
      @confirm="onPeriodConfirm" />
  </app-page-shell>
  <custom-global-modal />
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
const { t } = useI18n();

const DETAIL_KEY = 'energyPeakAvoidanceDetail'
const detail = ref({})
const selectedDate = ref(new Date())
const gran = ref('DAY')
const showDatePicker = ref(false)
const drillingRate = ref(null)

const rate = computed(() => drillingRate.value || detail.value.rate || {})
const dateText = computed(() => {
  const type = gran.value === 'MONTH' ? 'month' : 'day'
  return formatDatePickerDisplay(selectedDate.value, type)
})
const pickerType = computed(() => gran.value === 'MONTH' ? 'month' : 'day')

const summaryRows = computed(() => [
  { label: t('energy.peakAvoidDetailCalDuration'), value: formatDuration(rate.value.calendarDuration) },
  { label: t('energy.peakAvoidDetailRunDuration'), value: formatDuration(rate.value.runningTime) },
  { label: t('energy.peakAvoidDetailRunRate'), value: formatPercent(rate.value.operationRate) },
  { label: t('energy.peakAvoidDetailRate'), value: formatPercent(rate.value.peakAvoidanceRate) },
  { label: t('energy.peakAvoidDetailFlatRate'), value: formatPercent(rate.value.utilizationRate) },
  { label: t('energy.peakAvoidDetailValleyRate'), value: formatPercent(rate.value.grainUtilizationRate) },
])

const detailGroups = computed(() => [
  {
    title: t('energy.peakAvoidDetailSharpPeak'),
    rows: [
      { label: t('energy.peakAvoidDetailCalDuration'), value: formatDuration(rate.value.peakTipCalendarDuration) },
      { label: t('energy.peakAvoidDetailRunDuration'), value: formatDuration(rate.value.peakTipRunningTime) },
      { label: t('energy.peakAvoidDetailDiff'), value: formatDuration(rate.value.peakTipDifference), warn: true },
    ],
  },
  {
    title: t('energy.periodValley'),
    rows: [
      { label: t('energy.peakAvoidDetailCalDuration'), value: formatDuration(rate.value.valleyCalendarDuration) },
      { label: t('energy.peakAvoidDetailRunDuration'), value: formatDuration(rate.value.valleyRunningTime) },
      { label: t('energy.peakAvoidDetailDiff'), value: formatDuration(rate.value.valleyDifference), warn: true },
    ],
  },
  {
    title: t('energy.periodFlat'),
    rows: [
      { label: t('energy.peakAvoidDetailCalDuration'), value: formatDuration(rate.value.levelCalendarDuration) },
      { label: t('energy.peakAvoidDetailRunDuration'), value: formatDuration(rate.value.levelRunningTime) },
      { label: t('energy.peakAvoidDetailDiff'), value: formatDuration(rate.value.levelDifference), warn: true },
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
  if (seconds <= 0) return t('energy.peakAvoidDetailZeroMin')
  const totalMinutes = Math.round(seconds / 60)
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  if (hours > 0) return t('energy.durationHourMin', { hours, minutes })
  return t('energy.durationMinutes', { minutes })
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
  return getPeriodRange(
    selectedDate.value,
    gran.value === 'MONTH' ? 'month' : 'day'
  ).startTimestamp
}

async function loadDrillingRate() {
  if (!detail.value.id) return
  try {
    uni.showLoading({ title: t('common.loadingMore') })
    const res = normalizeResponse(await uni.$API.energy.getPeakAvoidanceDrilling({
      type: detail.value.type || 'EQT',
      id: detail.value.id,
      date: getQueryDate(),
      gran: gran.value,
    }))
    drillingRate.value = res?.data?.current || null
  } catch (error) {
    console.warn('[避峰明细] 加载钻取数据失败:', error)
    showNoticeModal({ title: t('common.loadFailed'), icon: 'none' })
  } finally {
    uni.hideLoading()
  }
}

function onPeriodConfirm({ type, date }) {
  const nextGran = type === 'month' ? 'MONTH' : 'DAY'
  gran.value = nextGran
  selectedDate.value = nextGran === 'MONTH'
    ? new Date(date.getFullYear(), date.getMonth(), 1)
    : new Date(date.getFullYear(), date.getMonth(), date.getDate())
  loadDrillingRate()
}

function goBack() {
  uni.navigateBack()
}

onLoad(() => {
  detail.value = uni.getStorageSync(DETAIL_KEY) || {}
  gran.value = detail.value.gran || 'DAY'
  if (detail.value.date) {
    const date = new Date(Number(detail.value.date))
    if (!Number.isNaN(date.getTime())) {
      selectedDate.value = gran.value === 'MONTH'
        ? new Date(date.getFullYear(), date.getMonth(), 1)
        : new Date(date.getFullYear(), date.getMonth(), date.getDate())
    }
  }
})
</script>

<style scoped lang="scss">
:deep(.peak-avoidance-detail-page) {
  padding-bottom: 0;
}

:deep(.peak-avoidance-detail-page__header) {
  padding-bottom: 160rpx;
}

.device-title {
  margin: 24rpx 24rpx 0;
  padding: 0 24rpx;
  color: #2F2F2F;
  font-family: "PingFang SC", sans-serif;
  font-size: 28rpx;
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
  margin-top: -112rpx;
  box-sizing: border-box;
}

.detail-card {
  margin: 0 22rpx;
  padding: 22rpx 22rpx calc(24rpx + env(safe-area-inset-bottom));
  border-radius: 16rpx;
  background: #ffffff;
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
  font-size: 26rpx;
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
  min-height: 92rpx;
  margin: 0 28rpx;
  border-bottom: 1rpx solid #e5e7eb;
  display: grid;
  grid-template-columns: 210rpx 1fr;
  align-items: center;
  box-sizing: border-box;
}

.data-label {
  color: #666666;
  font-size: 26rpx;
}

.data-value {
  color: #333333;
  font-size: 26rpx;
  text-align: right;
}

.data-value.warn {
  color: #ff9900;
}

.group-block {
  width: 100%;
  padding-top: 0;
}

.group-title {
  height: 74rpx;
  padding: 0 32rpx;
  background: linear-gradient(180deg, #eef5ff 0%, #ffffff 100%);
  color: #555555;
  font-size: 28rpx;
  line-height: 74rpx;
  font-weight: 600;
}

.safe-area-bottom {
  height: calc(24rpx + constant(safe-area-inset-bottom));
  height: calc(24rpx + env(safe-area-inset-bottom));
}
</style>
