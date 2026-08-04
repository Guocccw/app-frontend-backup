<template>
  <app-page-shell
    :title="$t('energy.peakAvoidTitle')"
    page-class="app-energy-page peak-avoidance-page"
    header-class="app-energy-page__header peak-avoidance-page__header"
    nav-tint-color="#2F2F2F"
    nav-title-align="left"
    @back="goBack"
  >
    <template #nav-right>
      <custom-scope-trigger
        :text="currentNode.name"
        :placeholder="$t('energy.electricityWholePlant')"
        @click="showNodePicker = true"
      />
    </template>

    <view class="filter-bar">
      <view class="month-select" @click="showDatePicker = true">
        <text>{{ dateText }}</text>
        <u-icon class="month-select__arrow" name="arrow-down" size="20rpx" />
      </view>
      <view class="unit-switch">
        <view class="unit-switch__item" :class="{ active: dateType === 'DAY' }" @click="changeDateType('DAY')">{{ $t('energy.granDayShort') }}</view>
        <view class="unit-switch__item" :class="{ active: dateType === 'MONTH' }" @click="changeDateType('MONTH')">{{ $t('energy.granMonthShort') }}</view>
      </view>
    </view>

    <scroll-view class="avoidance-scroll" scroll-y>
      <view v-if="loadError" class="state-text">{{ $t('energy.peakAvoidDeviceLoadFail') }}</view>
      <view v-else-if="!loading && cards.length === 0" class="empty-wrap">
        <u-empty mode="list" :text="$t('energy.peakAvoidNoData')" margin-top="80"></u-empty>
      </view>

      <view v-for="item in cards" :key="item.nodeKey" class="avoidance-card" @click="openDeviceDetail(item)">
        <view class="card-title">
          <view class="card-title__icon" aria-hidden="true"></view>
          <view class="card-title__text">
            <text>【{{ item.code || $t('energy.peakAvoidDetailDeviceCode') }}】</text>
            <text>{{ item.name || $t('energy.peakAvoidDeviceName') }}</text>
          </view>
        </view>
        <view class="duration-row">
          <text>{{ $t('energy.runningDuration', { duration: formatDuration(item.rate.runningTime) }) }}</text>
          <view class="rate-badge" @click.stop="openAvoidanceDetail(item)">
            <text>{{ $t('energy.peakAvoidDetailRate') }}</text>
            <text>{{ formatPercent(item.rate.peakAvoidanceRate) }}</text>
          </view>
        </view>

        <view class="stack-bar">
          <view v-for="part in item.parts" :key="part.key" class="stack-segment"
            :style="{ width: `${part.ratio}%`, backgroundColor: part.color }"></view>
        </view>

        <view class="period-grid">
          <view v-for="part in item.parts" :key="part.key + '-cell'" class="period-cell">
            <text class="period-text">{{ formatDuration(part.value) }}({{ part.displayRatio }}%)</text>
            <text class="period-tag" :style="{ color: part.color, backgroundColor: part.bg }">{{ part.label }}</text>
          </view>
        </view>
      </view>

      <view class="safe-area-bottom"></view>
    </scroll-view>

    <app-date-single-picker v-model:show="showDatePicker" :type="pickerType" :allowed-types="[pickerType]"
      :model-value="selectedDate" @confirm="onDateConfirm" />

    <custom-scope-picker
      v-model:show="showNodePicker"
      :title="$t('common.selectProductionLine')"
      :options="nodeOptions"
      :selected-id="currentNode.id"
      :loading="nodeLoading"
      :error-text="nodeErrorText"
      :search-placeholder="$t('common.searchProductionScope')"
      @confirm="selectNode"
      @retry="loadNodeOptions"
    />
  </app-page-shell>
  <custom-global-modal />
</template>

<script setup>

import { useI18n } from 'vue-i18n';

import { computed, ref } from 'vue'
import { userInfoStore } from '@/stores/user.js'
import {
  AppDateSinglePicker,
  formatDatePickerDisplay,
  getPeriodRange,
} from '@/components/common/date-picker'
import AppPageShell from '@/components/app-page-shell/app-page-shell.vue'
import { normalizeEnergyLineOptions } from './utils/energy-scope-selector.js'
const { t } = useI18n();

const DETAIL_KEY = 'energyPeakAvoidanceDetail'
const DEVICE_DETAIL_KEY = 'energyPeakAvoidanceDeviceDetail'

const userStore = userInfoStore()
const loading = ref(false)
const loadError = ref(false)
const showDatePicker = ref(false)
const showNodePicker = ref(false)
const nodeLoading = ref(false)
const nodeErrorText = ref('')
const selectedDate = ref(new Date())
const dateType = ref('DAY')
const currentNode = ref({ id: '', name: '', type: 'AREA' })
const treeData = ref([])
const nodeOptions = ref([])

const dateText = computed(() => {
  const type = dateType.value === 'MONTH' ? 'month' : 'day'
  return formatDatePickerDisplay(selectedDate.value, type)
})
const pickerType = computed(() => dateType.value === 'MONTH' ? 'month' : 'day')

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
  const periodTotal = [
    rate.peakRunningTime,
    rate.tipRunningTime,
    rate.valleyRunningTime,
    rate.levelRunningTime,
  ].reduce((sum, value) => sum + (Number(value) || 0), 0)
  const parts = [
    makePart('peak', t('energy.periodPeak'), rate.peakRunningTime, periodTotal, '#FF6266', '#FFD9DB'),
    makePart('tip', t('energy.periodTip'), rate.tipRunningTime, periodTotal, '#FF8F33', '#FFE2CC'),
    makePart('valley', t('energy.periodValley'), rate.valleyRunningTime, periodTotal, '#1677FF', '#D9E8FF'),
    makePart('level', t('energy.periodFlat'), rate.levelRunningTime, periodTotal, '#16C6C3', '#D0F2F1'),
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

function makePart(key, label, value, periodTotal, color, bg) {
  const num = Number(value) || 0
  const ratio = periodTotal > 0 ? num / periodTotal * 100 : 0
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
  if (!Number.isFinite(seconds) || seconds <= 0) return t('energy.peakAvoidDetailZeroMin')
  const totalMinutes = Math.round(seconds / 60)
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  if (hours > 0) return `${hours}${t('energy.peakAvoidHour')}${minutes}${t('energy.peakAvoidMinute')}`
  return `${minutes}${t('energy.peakAvoidMinute')}`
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

function buildParams() {
  const range = getPeriodRange(
    selectedDate.value,
    dateType.value === 'MONTH' ? 'month' : 'day'
  )
  return {
    nodeType: currentNode.value.type || 'AREA',
    nodeDataId: currentNode.value.id,
    startDate: range.startTimestamp,
    endDate: range.endTimestamp,
  }
}

function getQueryDate() {
  return getPeriodRange(
    selectedDate.value,
    dateType.value === 'MONTH' ? 'month' : 'day'
  ).startTimestamp
}

function buildDetailPayload(item) {
  return {
    ...item,
    date: getQueryDate(),
    gran: dateType.value,
    dateText: formatDatePickerDisplay(
      selectedDate.value,
      dateType.value === 'MONTH' ? 'month' : 'day'
    ),
  }
}

async function loadNodeOptions() {
  const orgId = getOrgId()
  if (!orgId) return
  nodeLoading.value = true
  nodeErrorText.value = ''
  try {
    const res = normalizeResponse(await uni.$API.energy.getAllLineAndGyd(orgId))
    const list = Array.isArray(res?.data) ? res.data : []
    const normalized = normalizeEnergyLineOptions(list)
    nodeOptions.value = normalized
    if (!currentNode.value.id && normalized.length) {
      currentNode.value = normalized[0]
    }
  } catch (error) {
    console.warn('[避峰管理] 加载范围失败:', error)
    nodeOptions.value = []
    nodeErrorText.value = t('common.loadFailed')
  } finally {
    nodeLoading.value = false
  }
}

async function loadData() {
  if (!currentNode.value.id) {
    await loadNodeOptions()
  }
  if (!currentNode.value.id) {
    showNoticeModal({ title: t('energy.peakAvoidRangeMissing'), icon: 'none' })
    return
  }
  loading.value = true
  loadError.value = false
  try {
    uni.showLoading({ title: t('common.loadingMore') })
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

function selectNode({ node }) {
  currentNode.value = node
  loadData()
}

function changeDateType(type) {
  if (dateType.value === type) return
  dateType.value = type
  loadData()
}

function onDateConfirm({ date }) {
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
  --app-energy-page-fallback: #e8f1fc;
  padding-bottom: 0;
}

:deep(.peak-avoidance-page__header) {
  padding-bottom: 60rpx;
}

:deep(.peak-avoidance-page__header .icon-circle) {
  width: 48rpx;
  height: 64rpx;
}

.filter-bar {
  height: 80rpx;
  margin: -54rpx 24rpx 32rpx;
  padding: 0 8rpx 0 32rpx;
  border-radius: 16rpx;
  background: #ffffff;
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
  gap: 82rpx;
  color: #666666;
  font-size: 28rpx;
}

.month-select__arrow {
  color: #7d8796;
}

.unit-switch {
  width: 204rpx;
  height: 64rpx;
  padding: 4rpx;
  border-radius: 32rpx;
  background: #edf4ff;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  box-sizing: border-box;
}

.unit-switch__item {
  border-radius: 28rpx;
  color: #75aaff;
  font-size: 28rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.unit-switch__item.active {
  background: #ffffff;
  color: #1677ff;
  font-weight: 500;
}

.avoidance-scroll {
  height: calc(100vh - 236rpx);
}

.avoidance-card {
  margin: 0 24rpx 32rpx;
  padding: 28rpx 24rpx 24rpx;
  border-radius: 16rpx;
  background: #ffffff;
  box-sizing: border-box;
}

.card-title {
  display: flex;
  align-items: center;
  gap: 6rpx;
  color: #333333;
  font-size: 32rpx;
  line-height: 40rpx;
  font-weight: 500;
}

.card-title__icon {
  flex: none;
  width: 32rpx;
  height: 32rpx;
  background: url('/static/image/energy-peak-avoidance/device.png') center / contain no-repeat;
}

.card-title__text {
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.duration-row {
  margin-top: 28rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20rpx;
  color: #888888;
  font-size: 28rpx;
  line-height: 48rpx;
}

.rate-badge {
  flex: none;
  min-width: 178rpx;
  height: 48rpx;
  padding: 0 16rpx;
  border: 1rpx solid #d7e4f5;
  background: #f6fbff;
  color: #a4aab2;
  font-size: 26rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-sizing: border-box;
}

.rate-badge text:last-child {
  color: #333333;
  font-weight: 600;
}

.stack-bar {
  height: 12rpx;
  margin-top: 10rpx;
  border-radius: 12rpx;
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
  height: 72rpx;
  padding: 0 14rpx;
  border: 1rpx solid #e4edf8;
  border-radius: 8rpx;
  background: linear-gradient(180deg, #f9fcff 0%, #ffffff 100%);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8rpx;
  box-sizing: border-box;
}

.period-tag {
  flex: none;
  width: 40rpx;
  height: 40rpx;
  border-radius: 8rpx;
  font-size: 24rpx;
  line-height: 40rpx;
  text-align: center;
  font-weight: 600;
}

.period-text {
  min-width: 0;
  color: #333333;
  font-size: 28rpx;
  font-weight: 500;
  white-space: nowrap;
}

.state-text {
  padding: 80rpx 24rpx;
  color: #98a2b3;
  text-align: center;
  font-size: 26rpx;
}

.empty-wrap {
  padding-top: 80rpx;
}

.safe-area-bottom {
  height: calc(24rpx + constant(safe-area-inset-bottom));
  height: calc(24rpx + env(safe-area-inset-bottom));
}

</style>
