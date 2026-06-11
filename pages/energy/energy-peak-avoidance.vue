<template>
  <app-page-shell
    :title="$t('energy.energyEnergyPeakAvoidance.91ca15')"
    page-class="app-energy-page peak-avoidance-page"
    header-class="app-energy-page__header peak-avoidance-page__header"
    nav-tint-color="#2F2F2F"
    @back="goBack"
  >
    <template #header>
      <view class="area-pill" @click="showNodePanel = true">
        <text class="area-pill__text">{{ currentNode.name || $t('energy.energyEnergyElectricityAnalysis.e81c98') }}</text>
        <text class="area-pill__arrow">⌄</text>
      </view>
    </template>

    <view class="filter-bar">
      <view class="month-select" @click="showDatePicker = true">
        <text>{{ dateText }}</text>
        <text class="month-select__arrow">⌄</text>
      </view>
      <view class="unit-switch">
        <view class="unit-switch__item" :class="{ active: dateType === 'MONTH' }" @click="changeDateType('MONTH')">月</view>
        <view class="unit-switch__item" :class="{ active: dateType === 'YEAR' }" @click="changeDateType('YEAR')">年</view>
      </view>
    </view>

    <scroll-view class="avoidance-scroll" scroll-y>
      <view v-if="loadError" class="state-text">{{ $t('energy.energyEnergyPeakAvoidanceDevice.5f17ef') }}</view>
      <view v-else-if="!loading && cards.length === 0" class="empty-wrap">
        <u-empty mode="list" :text="$t('energy.energyEnergyPeakAvoidance.ec8273')" margin-top="80"></u-empty>
      </view>

      <view v-for="item in cards" :key="item.nodeKey" class="avoidance-card" @click="openDeviceDetail(item)">
        <view class="card-title">
          <text>【{{ item.code || $t('energy.energyEnergyPeakAvoidanceDetail.c27616') }}】</text>
          <text>{{ item.name || $t('energy.energyEnergyPeakAvoidance.dc6842') }}</text>
        </view>
        <view class="duration-row">
          <text>{{ $t('energy.runningDuration', { duration: formatDuration(item.rate.runningTime) }) }}</text>
          <view class="rate-badge" @click.stop="openAvoidanceDetail(item)">
            <text>{{ $t('energy.energyEnergyPeakAvoidanceDetail.0e6b1b') }}</text>
            <text>{{ formatPercent(item.rate.peakAvoidanceRate) }}</text>
          </view>
        </view>

        <view class="stack-bar">
          <view v-for="part in item.parts" :key="part.key" class="stack-segment"
            :style="{ width: `${part.ratio}%`, backgroundColor: part.color }"></view>
        </view>

        <view class="period-grid">
          <view v-for="part in item.parts" :key="part.key + '-cell'" class="period-cell">
            <text class="period-tag" :style="{ color: part.color, backgroundColor: part.bg }">{{ part.label }}</text>
            <text class="period-text">{{ formatDuration(part.value) }}({{ part.displayRatio }}%)</text>
          </view>
        </view>
      </view>

      <view class="safe-area-bottom"></view>
    </scroll-view>

    <u-picker :key="pickerKey" :show="showDatePicker" :columns="dateColumns" :defaultIndex="dateDefaultIndex"
      @confirm="onDateConfirm" @cancel="showDatePicker = false" />

    <view v-if="showNodePanel" class="node-mask" @click="showNodePanel = false">
      <view class="node-panel" @click.stop>
        <view class="node-panel__header">
          <text @click="showNodePanel = false">{{ $t('energy.energyEnergyPeakAvoidance.e59f6e') }}</text>
          <text class="node-panel__title">{{ $t('energy.energyEnergyElectricityAnalysis.bedee8') }}</text>
          <text></text>
        </view>
        <scroll-view scroll-y class="node-list">
          <view v-if="nodeLoading" class="state-text">{{ $t('energy.energyEnergyCompareDetail.b5d12f') }}</view>
          <view v-for="node in nodeOptions" :key="node.id" class="node-row" @click="selectNode(node)">
            <text class="node-name">{{ node.name }}</text>
            <text class="node-type">{{ node.type }}</text>
          </view>
        </scroll-view>
      </view>
    </view>
  </app-page-shell>
</template>

<script setup>
import { useI18n } from 'vue-i18n';

import { computed, ref } from 'vue'
import { userInfoStore } from '@/stores/user.js'
import AppPageShell from '@/components/app-page-shell/app-page-shell.vue'
import {
  buildEnergyDatePickerState,
  formatEnergyDisplayDate,
  parseEnergyPickerDate,
} from '@/utils/energy-date-picker.js'
const { t } = useI18n();

const DETAIL_KEY = 'energyPeakAvoidanceDetail'
const DEVICE_DETAIL_KEY = 'energyPeakAvoidanceDeviceDetail'

const userStore = userInfoStore()
const loading = ref(false)
const loadError = ref(false)
const showDatePicker = ref(false)
const showNodePanel = ref(false)
const nodeLoading = ref(false)
const selectedDate = ref(new Date())
const dateType = ref('MONTH')
const currentNode = ref({ id: '', name: '全厂', type: 'AREA' })
const treeData = ref([])
const nodeOptions = ref([])

const dateText = computed(() => formatEnergyDisplayDate(selectedDate.value.getTime(), dateType.value === 'YEAR' ? 'year' : 'month'))
const pickerType = computed(() => dateType.value === 'YEAR' ? 'year' : 'month')
const pickerState = computed(() => buildEnergyDatePickerState(pickerType.value, selectedDate.value))
const dateColumns = computed(() => pickerState.value.columns)
const dateDefaultIndex = computed(() => pickerState.value.defaultIndex)
const pickerKey = computed(() => `${dateType.value}-${selectedDate.value.getTime()}`)

const cards = computed(() => {
  const all = []
  const walk = nodes => {
(nodes || []).forEach(node => {
      const rate = node?.data?.peakAvoidanceRate
      if (rate && (node.type === 'EQT' || !node.children?.length)) {
        all.push(normalizeCard(node))
      }
      walk(node.children)
    })
  }
  walk(treeData.value)
  return all
})

function normalizeCard(node) {
  const rate = node.data?.peakAvoidanceRate || {}
  const obj = node.data?.obj || {}
  const total = Number(rate.runningTime) > 0 ? Number(rate.runningTime) : 0
  const parts = [
    makePart('peak', '峰', rate.peakRunningTime, total, '#FA5C5C', '#ffdada'),
    makePart('tip', '尖', rate.tipRunningTime, total, '#FF9F43', '#ffe5cc'),
    makePart('valley', '谷', rate.valleyRunningTime, total, '#6E63E6', '#ece9ff'),
    makePart('level', '平', rate.levelRunningTime, total, '#5A86F7', '#e4edff'),
  ]
  return {
    id: String(node.id || obj.id || ''),
    nodeKey: node.data?.nodeKey || `${node.type}_${node.id}`,
    type: node.type || 'EQT',
    code: obj.code || '',
    name: obj.name || node.name || '',
    rate,
    raw: node,
    parts,
  }
}

function makePart(key, label, value, total, color, bg) {
  const num = Number(value) || 0
  const ratio = total > 0 ? num / total * 100 : 0
  return {
    key,
    label,
    value: num,
    ratio: Math.max(ratio, num > 0 ? 3 : 0),
    displayRatio: formatNumber(ratio),
    color,
    bg,
  }
}

function formatNumber(value, digits = 0) {
  const num = Number(value)
  if (!Number.isFinite(num)) return '0'
  return num.toFixed(digits).replace(/\.?0+$/, '')
}

function formatPercent(value) {
  if (value === null || value === undefined || value === '') return '--'
  return `${formatNumber(value, 1)}%`
}

function formatDuration(value) {
  const seconds = Number(value)
  if (!Number.isFinite(seconds) || seconds <= 0) return t('energy.energyEnergyPeakAvoidanceDetail.1cda98')
  const totalMinutes = Math.round(seconds / 60)
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  if (hours > 0) return `${hours}小时${minutes}分钟`
  return `${minutes}分钟`
}

function pickFirst(source, keys) {
  for (const key of keys) {
    const value = key.split('.').reduce((acc, part) => (acc ? acc[part] : undefined), source)
    if (value !== undefined && value !== null && value !== '') return value
  }
  return ''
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

function getOrgId() {
  const info = userStore.userInfo || {}
  return pickFirst(info, ['currentOrgId', 'orgId', 'orgUnit.id', 'orgUnit.orgId'])
}

function monthRange(date) {
  const start = new Date(date.getFullYear(), date.getMonth(), 1, 0, 0, 0, 0)
  const end = new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59, 999)
  return { startDate: start.getTime(), endDate: end.getTime() }
}

function yearRange(date) {
  const start = new Date(date.getFullYear(), 0, 1, 0, 0, 0, 0)
  const end = new Date(date.getFullYear(), 11, 31, 23, 59, 59, 999)
  return { startDate: start.getTime(), endDate: end.getTime() }
}

function buildParams() {
  const range = dateType.value === 'YEAR' ? yearRange(selectedDate.value) : monthRange(selectedDate.value)
  return {
    nodeType: currentNode.value.type || 'AREA',
    nodeDataId: currentNode.value.id,
    ...range,
  }
}

function getQueryDate() {
  const date = selectedDate.value
  if (dateType.value === 'YEAR') {
    return new Date(date.getFullYear(), 0, 1, 0, 0, 0, 0).getTime()
  }
  return new Date(date.getFullYear(), date.getMonth(), 1, 0, 0, 0, 0).getTime()
}

function buildDetailPayload(item) {
  return {
    ...item,
    date: getQueryDate(),
    gran: dateType.value,
    dateText: dateType.value === 'YEAR'
      ? `${selectedDate.value.getFullYear()}年`
      : `${selectedDate.value.getFullYear()}年${selectedDate.value.getMonth() + 1}月`,
  }
}

async function loadNodeOptions() {
  const orgId = getOrgId()
  if (!orgId) return
  nodeLoading.value = true
  try {
    const res = normalizeResponse(await uni.$API.energy.getAllLineAndGyd(orgId))
    const list = Array.isArray(res?.data) ? res.data : []
    const normalized = list.map(item => ({
      id: String(item.id ?? item.objId ?? ''),
      name: item.name || item.objName || t('energy.energyEnergyElectricityAnalysis.27f5a7'),
      type: item.type || item.objType || 'AREA',
    })).filter(item => item.id)
    nodeOptions.value = normalized
    if (!currentNode.value.id && normalized.length) {
      currentNode.value = normalized[0]
    }
  } catch (error) {
    console.warn('[避峰管理] 加载范围失败:', error)
  } finally {
    nodeLoading.value = false
  }
}

async function loadData() {
  if (!currentNode.value.id) {
    await loadNodeOptions()
  }
  if (!currentNode.value.id) {
    uni.showToast({ title: t('energy.energyEnergyPeakAvoidance.66f682'), icon: 'none' })
    return
  }
  loading.value = true
  loadError.value = false
  try {
    uni.showLoading({ title: t('energy.energyEnergyCompareDetail.b5d12f') })
    const res = normalizeResponse(await uni.$API.energy.getPeakAvoidanceRate(buildParams()))
    treeData.value = Array.isArray(res?.data) ? res.data : []
  } catch (error) {
    console.warn('[避峰管理] 加载避峰数据失败:', error)
    loadError.value = true
    treeData.value = []
  } finally {
    loading.value = false
    uni.hideLoading()
  }
}

function selectNode(node) {
  currentNode.value = node
  showNodePanel.value = false
  loadData()
}

function changeDateType(type) {
  if (dateType.value === type) return
  dateType.value = type
  loadData()
}

function onDateConfirm(e) {
  const date = parseEnergyPickerDate(pickerType.value, e.value)
  if (!Number.isNaN(date.getTime())) {
    selectedDate.value = date
    loadData()
  }
  showDatePicker.value = false
}

function openAvoidanceDetail(item) {
  uni.setStorageSync(DETAIL_KEY, buildDetailPayload(item))
  uni.navigateTo({
    url: `/pages/energy/energy-peak-avoidance-detail?id=${encodeURIComponent(item.id)}`
  })
}

function openDeviceDetail(item) {
  uni.setStorageSync(DEVICE_DETAIL_KEY, buildDetailPayload(item))
  uni.navigateTo({
    url: `/pages/energy/energy-peak-avoidance-device?id=${encodeURIComponent(item.id)}`
  })
}

function goBack() {
  uni.navigateBack()
}

onReady(async () => {
  await loadNodeOptions()
  loadData()
})
</script>

<style scoped lang="scss">
:deep(.peak-avoidance-page) {
  padding-bottom: 0;
}

:deep(.peak-avoidance-page__header) {
  padding-bottom: 118rpx;
}

.area-pill {
  display: inline-flex;
  align-items: center;
  gap: 36rpx;
  max-width: 280rpx;
  height: 58rpx;
  margin: 24rpx 0 0 28rpx;
  padding: 0 24rpx;
  border-radius: 30rpx;
  background: rgba(255, 255, 255, 0.85);
  border: 1rpx solid rgba(22, 119, 255, 0.2);
  color: #2F2F2F;
  box-sizing: border-box;
}

.area-pill__text {
  min-width: 0;
  font-size: 28rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.area-pill__arrow {
  flex: none;
  font-size: 34rpx;
  transform: translateY(-4rpx);
}

.filter-bar {
  height: 84rpx;
  margin: -74rpx 24rpx 32rpx;
  padding: 0 12rpx 0 64rpx;
  border-radius: 12rpx;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.82) 0%, #ffffff 100%);
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-sizing: border-box;
  position: relative;
  z-index: 2;
}

.month-select {
  display: flex;
  align-items: center;
  gap: 32rpx;
  color: #666666;
  font-size: 28rpx;
}

.month-select__arrow {
  color: #7d8796;
  transform: translateY(-4rpx);
}

.unit-switch {
  width: 174rpx;
  height: 60rpx;
  padding: 4rpx;
  border-radius: 32rpx;
  background: #f4f4f4;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  box-sizing: border-box;
}

.unit-switch__item {
  border-radius: 28rpx;
  color: #9aa3af;
  font-size: 28rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.unit-switch__item.active {
  background: #ffffff;
  color: #1677ff;
  font-weight: 600;
}

.avoidance-scroll {
  height: calc(100vh - 236rpx);
}

.avoidance-card {
  margin: 0 24rpx 32rpx;
  padding: 28rpx 24rpx 26rpx;
  border-radius: 14rpx;
  background: #ffffff;
  box-sizing: border-box;
}

.card-title {
  display: flex;
  align-items: center;
  gap: 8rpx;
  color: #333333;
  font-size: 28rpx;
  line-height: 40rpx;
  font-weight: 600;
}

.duration-row {
  margin-top: 34rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20rpx;
  color: #666666;
  font-size: 26rpx;
}

.rate-badge {
  flex: none;
  min-width: 178rpx;
  height: 48rpx;
  padding: 0 16rpx;
  border: 1rpx solid #d7e4f5;
  background: #f6fbff;
  color: #586270;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-sizing: border-box;
}

.stack-bar {
  height: 44rpx;
  margin-top: 18rpx;
  border-radius: 8rpx;
  overflow: hidden;
  display: flex;
  background: #edf2f7;
}

.stack-segment {
  height: 100%;
}

.period-grid {
  margin-top: 22rpx;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24rpx;
}

.period-cell {
  height: 70rpx;
  padding: 0 14rpx;
  border: 1rpx solid #e4edf8;
  border-radius: 8rpx;
  background: linear-gradient(180deg, #f9fcff 0%, #ffffff 100%);
  display: flex;
  align-items: center;
  gap: 22rpx;
  box-sizing: border-box;
}

.period-tag {
  flex: none;
  width: 38rpx;
  height: 38rpx;
  border-radius: 8rpx;
  font-size: 22rpx;
  line-height: 38rpx;
  text-align: center;
  font-weight: 600;
}

.period-text {
  min-width: 0;
  color: #333333;
  font-size: 24rpx;
  white-space: nowrap;
}

.state-text {
  padding: 80rpx 24rpx;
  color: #98a2b3;
  text-align: center;
  font-size: 28rpx;
}

.empty-wrap {
  padding-top: 80rpx;
}

.safe-area-bottom {
  height: calc(24rpx + constant(safe-area-inset-bottom));
  height: calc(24rpx + env(safe-area-inset-bottom));
}

.node-mask {
  position: fixed;
  inset: 0;
  z-index: 99;
  background: rgba(0, 0, 0, 0.42);
  display: flex;
  align-items: flex-end;
}

.node-panel {
  width: 100%;
  max-height: 70vh;
  padding-bottom: calc(24rpx + env(safe-area-inset-bottom));
  border-radius: 24rpx 24rpx 0 0;
  background: #ffffff;
  box-sizing: border-box;
}

.node-panel__header {
  height: 96rpx;
  padding: 0 32rpx;
  display: grid;
  grid-template-columns: 120rpx 1fr 120rpx;
  align-items: center;
  color: #667085;
  font-size: 28rpx;
}

.node-panel__title {
  color: #222222;
  text-align: center;
  font-weight: 600;
}

.node-list {
  max-height: calc(70vh - 96rpx);
  padding: 0 24rpx;
  box-sizing: border-box;
}

.node-row {
  min-height: 88rpx;
  border-bottom: 1rpx solid #edf1f7;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24rpx;
}

.node-name {
  color: #333333;
  font-size: 28rpx;
}

.node-type {
  color: #98a2b3;
  font-size: 24rpx;
}
</style>
