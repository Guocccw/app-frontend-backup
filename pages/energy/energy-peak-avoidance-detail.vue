<template>
  <app-page-shell
    :title="$t('energy.energyEnergyPeakAvoidanceDetail.06098d')"
    page-class="app-energy-page peak-avoidance-detail-page"
    header-class="app-energy-page__header peak-avoidance-detail-page__header"
    nav-tint-color="#2F2F2F"
    @back="goBack"
  >
    <template #header>
      <view class="device-title">【{{ detail.code || $t('energy.energyEnergyPeakAvoidanceDetail.c27616') }}】 {{ detail.name || $t('energy.energyEnergyPeakAvoidanceDetail.d47985') }}</view>
    </template>

    <scroll-view class="detail-scroll" scroll-y>
      <view class="detail-card">
        <view class="date-row" @click="showDatePicker = true">
          <text>{{ $t('energy.energyEnergyClassDetail.0691df') }}</text>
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
  </app-page-shell>
</template>

<script setup>
import { useI18n } from 'vue-i18n';

import { computed, ref } from 'vue'
import AppPageShell from '@/components/app-page-shell/app-page-shell.vue'
import EnergyPeriodPicker from './components/EnergyPeriodPicker.vue';
import { formatEnergyDisplayDate } from '@/utils/energy-date-picker.js'
const { t } = useI18n();

const DETAIL_KEY = 'energyPeakAvoidanceDetail'
const detail = ref({})
const selectedDate = ref(new Date())
const gran = ref('MONTH')
const showDatePicker = ref(false)
const drillingRate = ref(null)

const rate = computed(() => drillingRate.value || detail.value.rate || {})
const dateText = computed(() => formatEnergyDisplayDate(selectedDate.value.getTime(), gran.value === 'YEAR' ? 'year' : 'month'))

const summaryRows = computed(() => [
  { label: t('energy.energyEnergyPeakAvoidanceDetail.82e65d'), value: formatDuration(rate.value.calendarDuration) },
  { label: t('energy.energyEnergyPeakAvoidanceDetail.93edbb'), value: formatDuration(rate.value.runningTime) },
  { label: t('energy.energyEnergyPeakAvoidanceDetail.dc0517'), value: formatPercent(rate.value.operationRate) },
  { label: t('energy.energyEnergyPeakAvoidanceDetail.0e6b1b'), value: formatPercent(rate.value.peakAvoidanceRate) },
  { label: t('energy.energyEnergyPeakAvoidanceDetail.f8d69e'), value: formatPercent(rate.value.utilizationRate) },
  { label: t('energy.energyEnergyPeakAvoidanceDetail.b3ff49'), value: formatPercent(rate.value.grainUtilizationRate) },
])

const detailGroups = computed(() => [
  {
    title: t('energy.energyEnergyPeakAvoidanceDetail.fb31a8'),
    rows: [
      { label: t('energy.energyEnergyPeakAvoidanceDetail.82e65d'), value: formatDuration(rate.value.peakTipCalendarDuration) },
      { label: t('energy.energyEnergyPeakAvoidanceDetail.93edbb'), value: formatDuration(rate.value.peakTipRunningTime) },
      { label: t('energy.energyEnergyPeakAvoidanceDetail.498393'), value: formatDuration(rate.value.peakTipDifference), warn: true },
    ],
  },
  {
    title: '谷',
    rows: [
      { label: t('energy.energyEnergyPeakAvoidanceDetail.82e65d'), value: formatDuration(rate.value.valleyCalendarDuration) },
      { label: t('energy.energyEnergyPeakAvoidanceDetail.93edbb'), value: formatDuration(rate.value.valleyRunningTime) },
      { label: t('energy.energyEnergyPeakAvoidanceDetail.498393'), value: formatDuration(rate.value.valleyDifference), warn: true },
    ],
  },
  {
    title: '平',
    rows: [
      { label: t('energy.energyEnergyPeakAvoidanceDetail.82e65d'), value: formatDuration(rate.value.levelCalendarDuration) },
      { label: t('energy.energyEnergyPeakAvoidanceDetail.93edbb'), value: formatDuration(rate.value.levelRunningTime) },
      { label: t('energy.energyEnergyPeakAvoidanceDetail.498393'), value: formatDuration(rate.value.levelDifference), warn: true },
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
  if (seconds <= 0) return t('energy.energyEnergyPeakAvoidanceDetail.1cda98')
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
    uni.showLoading({ title: t('energy.energyEnergyCompareDetail.b5d12f') })
    const res = normalizeResponse(await uni.$API.energy.getPeakAvoidanceDrilling({
      type: detail.value.type || 'EQT',
      id: detail.value.id,
      date: getQueryDate(),
      gran: gran.value,
    }))
    drillingRate.value = res?.data?.current || null
  } catch (error) {
    console.warn('[避峰明细] 加载钻取数据失败:', error)
    uni.showToast({ title: t('energy.energyEnergyCompareDetail.65dc46'), icon: 'none' })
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
  padding-bottom: 0;
}

:deep(.peak-avoidance-detail-page__header) {
  padding-bottom: 178rpx;
}

.device-title {
  margin: 24rpx 24rpx 0;
  padding: 0 24rpx;
  color: #2F2F2F;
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
