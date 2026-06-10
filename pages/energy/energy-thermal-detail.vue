<template>
  <app-page-shell :title="$t('energy.energyEnergyThermalDetail.75a8dc')" page-class="thermal-detail-page" header-class="thermal-detail-header" @back="goBack">
    <view class="detail-content">
      <view class="top-card">
        <view class="info-row">
          <text class="label">{{ $t('energy.energyEnergyThermalDetail.b16185') }}</text>
          <text class="value">{{ clinker }}</text>
          <text class="unit">t/h</text>
        </view>
        <view class="info-row">
          <text class="label">{{ $t('energy.energyEnergyThermalAnalysis.9afeda') }}</text>
          <text class="value">{{ displayTime }}</text>
          <text class="unit"></text>
        </view>
      </view>

      <view class="section-card">
        <view class="section-title">
          <text>{{ $t('energy.energyEnergyRunningReportDetail.ebcd27') }}</text>
          <text>{{ totalLength }}</text>
        </view>
        <view class="info-row">
          <text class="label">{{ $t('energy.energyEnergyThermalDetail.6772cb') }}</text>
          <text class="value">{{ totalHeat }}</text>
          <text class="unit">KJ/h</text>
        </view>
        <view class="info-row">
          <text class="label">{{ $t('energy.energyEnergyThermalDetail.379df5') }}</text>
          <text class="value">{{ sanreTon }}</text>
          <text class="unit">KJ/kg</text>
        </view>
      </view>

      <view v-for="segment in segments" :key="segment.name" class="section-card">
        <view class="section-title">
          <text>{{ segment.name }}</text>
          <text>{{ segment.length }}</text>
        </view>
        <view class="info-row">
          <text class="label">{{ $t('energy.energyEnergyThermalDetail.3d0b91') }}</text>
          <text class="value">{{ segment.temperature }}</text>
          <text class="unit">℃</text>
        </view>
        <view class="info-row">
          <text class="label">{{ $t('energy.energyEnergyThermalDetail.6772cb') }}</text>
          <text class="value">{{ segment.heat }}</text>
          <text class="unit">KJ/h</text>
        </view>
      </view>
      <view v-if="!segments.length" class="empty-state">{{ $t('energy.energyEnergyThermalDetail.be9d23') }}</view>
    </view>
  </app-page-shell>
</template>

<script setup>
import { useI18n } from 'vue-i18n';

import { computed, ref } from 'vue'
import AppPageShell from '@/components/app-page-shell/app-page-shell.vue'
const { t } = useI18n();

const routeTime = ref('')
const clinker = ref('--')
const sanreTon = ref('--')
const configName = ref('1#回转窑')
const totalHeat = ref('--')
const rowData = ref({})
const configData = ref({})

const segments = ref([])

const formatValue = value => {
  if (value === null || value === undefined || value === '') return '--'
  if (value === '--') return '--'
  const num = Number(value)
  if (Number.isNaN(num)) return String(value)
  return Math.abs(num) >= 1000 ? num.toFixed(2) : String(Number(num.toFixed(2)))
}

const formatLength = value => {
  if (value === null || value === undefined || value === '') return '--'
  const num = Number(value)
  if (Number.isNaN(num)) return `${value}m`
  return `${Number(num.toFixed(2))}m`
}

const totalLength = computed(() => {
  const detailList = Array.isArray(configData.value?.detailDTOS)
    ? configData.value.detailDTOS
    : []
  const sum = detailList.reduce((total, item) => {
    const length = Number(item?.length)
    return Number.isFinite(length) ? total + length : total
  }, 0)
  return sum > 0 ? formatLength(sum) : '--'
})

const buildSegments = () => {
  const details = Array.isArray(configData.value?.detailDTOS)
    ? [...configData.value.detailDTOS]
    : []
  details.sort((a, b) => Number(a?.sortOrder || 0) - Number(b?.sortOrder || 0))

  if (!details.length) {
    segments.value = []
    return
  }

  segments.value = details.map((item, index) => ({
    name: item?.name || `${index + 1}段`,
    length: formatLength(item?.length),
    temperature: formatValue(rowData.value[`wendu_${index}`]),
    heat: formatValue(rowData.value[`sanre_${index}`])
  }))
}

const applyPayload = payload => {
  if (!payload || typeof payload !== 'object') return
  rowData.value = payload.row || {}
  configData.value = payload.config || {}
  configName.value = payload.configName || configData.value?.name || configName.value
  routeTime.value = rowData.value.time || routeTime.value
  clinker.value = formatValue(rowData.value.clinker ?? clinker.value)
  sanreTon.value = formatValue(rowData.value.sanre_ton ?? sanreTon.value)
  totalHeat.value = formatValue(rowData.value.sanre_all ?? totalHeat.value)
  buildSegments()
}

const displayTime = computed(() => {
  if (!routeTime.value) return '--'
  if (/^\d{2}-\d{2}$/.test(routeTime.value)) return `2025-${routeTime.value}  16：00`
  return `${routeTime.value}  16：00`
})

const goBack = () => {
  uni.navigateBack()
}

onLoad(options => {
  if (options.time) routeTime.value = decodeURIComponent(options.time)
  if (options.clinker) clinker.value = decodeURIComponent(options.clinker)
  if (options.sanreTon) sanreTon.value = decodeURIComponent(options.sanreTon)
  if (options.configName) configName.value = decodeURIComponent(options.configName)
  buildSegments()

  if (options.payloadKey) {
    const payloadKey = decodeURIComponent(options.payloadKey)
    const payload = uni.getStorageSync(payloadKey)
    if (payload) {
      applyPayload(payload)
      uni.removeStorageSync(payloadKey)
    }
  }

  if (typeof getOpenerEventChannel === 'function') {
    const eventChannel = getOpenerEventChannel()
    eventChannel?.on?.('thermalDetailPayload', applyPayload)
  }
})
</script>

<style scoped lang="scss">
.thermal-detail-page {
  background: #F5F5F5;
}

:deep(.thermal-detail-header) {
  min-height: 442rpx;
  padding-bottom: 0;
  background: linear-gradient(180deg, #1677FF 57%, rgba(255, 255, 255, 0) 100%);
  box-sizing: border-box;
}

.detail-content {
  margin-top: -320rpx;
  padding: 0 24rpx 40rpx;
  position: relative;
  z-index: 2;
}

.top-card,
.section-card {
  overflow: hidden;
  border-radius: 8rpx;
  background: #FFFFFF;
}

.top-card {
  margin-bottom: 32rpx;
}

.section-card {
  margin-bottom: 0;
}

.section-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 88rpx;
  padding: 0 32rpx;
  background: linear-gradient(180deg, #E4EDFF 0%, rgba(255, 255, 255, 0) 100%);
  color: #333333;
  font-size: 28rpx;
  font-weight: 500;
  box-sizing: border-box;
}

.info-row {
  display: grid;
  grid-template-columns: 190rpx minmax(0, 1fr) 96rpx;
  align-items: center;
  min-height: 100rpx;
  padding: 0 32rpx;
  border-bottom: 1rpx solid #EEEEEE;
  box-sizing: border-box;
}

.label {
  color: #4E5969;
  font-size: 28rpx;
}

.value {
  min-width: 0;
  color: #3D3D3D;
  font-size: 28rpx;
}

.unit {
  color: #B5B5B5;
  font-size: 24rpx;
  text-align: right;
}

.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 160rpx;
  border-radius: 8rpx;
  background: #FFFFFF;
  color: #9AA4B2;
  font-size: 26rpx;
}
</style>
