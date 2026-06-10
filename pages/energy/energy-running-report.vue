<template>
  <app-page-shell :title="$t('energy.energyEnergyRunningReport.eea309')" page-class="running-report-page" header-class="running-report-page__header"
    @back="goBack">
    <template #header>
      <view class="line-selector" @click="openNodeSelector">
        <text class="line-selector__text">{{ currentNodeName || $t('energy.energyEnergyNodeSelector.0763f1') }}</text>
        <text class="line-selector__arrow">⌄</text>
      </view>
    </template>

    <z-paging
      ref="pagingRef"
      v-model="reportList"
      class="report-scroll"
      :fixed="false"
      :auto="false"
      :default-page-size="REPORT_PAGE_SIZE"
      :empty-view-text="$t('energy.energyEnergyRunningReport.288e45')"
      @query="queryList"
    >
      <view class="filter-card">
        <view class="filter-row" @click="openRangePanel">
          <text class="filter-label">{{ $t('energy.energyEnergyElectricityAnalysis.db5b61') }}</text>
          <text class="filter-value">{{ currentRangeLabel }}</text>
          <text class="filter-arrow">›</text>
        </view>
        <view class="filter-row" @click="openRangePanel">
          <text class="filter-label">{{ $t('energy.energyEnergyElectricityAnalysis.76975a') }}</text>
          <text class="filter-value">{{ planDateText }}</text>
          <text class="filter-arrow">›</text>
        </view>
      </view>

      <view v-if="loadError" class="report-tip">
        <text>{{ $t('energy.energyEnergyPeakAvoidanceDevice.5f17ef') }}</text>
      </view>

      <view v-for="item in reportCards" :key="item.id" class="report-card" @click="openReportDetail(item)">
        <view class="report-title">
          <text>【{{ item.code }}】</text>
          <text>{{ item.name }}</text>
        </view>

        <view class="gauge">
          <l-echart class="gauge-chart" :ref="el => setGaugeChartRef(el, item.id)"></l-echart>
        </view>

        <view class="status-list">
          <view v-for="row in item.statusRows" :key="row.label + row.color" class="status-row">
            <text class="status-label" :style="{ color: row.color }">{{ row.label }}</text>
            <text class="status-value">{{ row.valueText }}</text>
          </view>
        </view>
      </view>

      <view class="safe-area-bottom"></view>
    </z-paging>
    <view v-if="showRangePanel" class="range-mask" @click="closeRangePanel">
      <view class="range-panel" @click.stop>
        <view class="range-panel__header">
          <text class="range-panel__cancel" @click="closeRangePanel">{{ $t('energy.energyEnergyPeakAvoidance.e59f6e') }}</text>
          <text class="range-panel__title">{{ $t('energy.energyEnergyElectricityAnalysis.76975a') }}</text>
          <text class="range-panel__confirm" @click="confirmRangePanel">{{ $t('energy.energyEnergyRunningReport.b8086e') }}</text>
        </view>

        <view class="range-grid">
          <view v-for="option in rangeOptions" :key="option.key" class="range-option"
            :class="{ 'range-option--active': pendingRangeKey === option.key }" @click="selectRangeOption(option.key)">
            <text>{{ option.label }}</text>
          </view>
        </view>

        <view v-if="pendingRangeKey === 'custom'" class="custom-range">
          <picker mode="date" :value="pendingCustomStart" @change="onCustomStartChange">
            <view class="custom-date-row">
              <text>{{ $t('energy.energyEnergyRunningReport.61d552') }}</text>
              <text>{{ pendingCustomStart }}</text>
            </view>
          </picker>
          <picker mode="date" :value="pendingCustomEnd" @change="onCustomEndChange">
            <view class="custom-date-row">
              <text>{{ $t('energy.energyEnergyRunningReport.cf4762') }}</text>
              <text>{{ pendingCustomEnd }}</text>
            </view>
          </picker>
        </view>
      </view>
    </view>
  </app-page-shell>
</template>

<script setup>
import { useI18n } from 'vue-i18n';

import { computed, nextTick, ref } from 'vue'
import * as echarts from 'echarts'
import { userInfoStore } from '@/stores/user.js'
import AppPageShell from '@/components/app-page-shell/app-page-shell.vue'
import zPaging from '@/uni_modules/z-paging/components/z-paging/z-paging.vue'
const { t } = useI18n();

const ENERGY_NODE_SELECTION_KEY = 'energyNodeSelection'
const RUNNING_REPORT_DETAIL_KEY = 'energyRunningReportDetail'

const userStore = userInfoStore()
const showRangePanel = ref(false)
const currentNodeName = ref('')
const currentNodeDataId = ref('')
const currentNodeType = ref('ORG')
const reportList = ref([])
const pagingRef = ref(null)
const loadError = ref(false)
const hasReady = ref(false)
const currentRangeKey = ref('month')
const pendingRangeKey = ref('month')
const currentDateRange = ref(createRangeByKey('month'))
const pendingCustomStart = ref(formatDateInput(currentDateRange.value.start))
const pendingCustomEnd = ref(formatDateInput(currentDateRange.value.end))
const gaugeChartRefs = new Map()

const REPORT_PAGE_SIZE = 10
let reportFetchSeq = 0

const rangeOptions = [
  { key: 'today', label: t('energy.energyEnergyElectricityAnalysis.a65f1f') },
  { key: 'yesterday', label: t('energy.energyEnergyElectricityAnalysis.67da23') },
  { key: 'last7', label: t('energy.rangeLast7Spaced') },
  { key: 'last30', label: t('energy.rangeLast30Spaced') },
  { key: 'month', label: t('energy.energyEnergyCompareDetail.6dd637') },
  { key: 'lastMonth', label: t('energy.energyEnergyClass.0d28d4') },
  { key: 'custom', label: t('energy.energyEnergyElectricityAnalysis.c65a8e') }
]

const currentRangeLabel = computed(() => {
  return rangeOptions.find(item => item.key === currentRangeKey.value)?.label || t('energy.energyEnergyCompareDetail.6dd637')
})
const planDateText = computed(() => {
  return `${formatDateDisplay(currentDateRange.value.start)} -${formatDateDisplay(currentDateRange.value.end)}`
})

const reportCards = computed(() => {
  const rows = reportList.value || []
  return rows.map(row => {
    const equipment = row.eqtOrAreaDTO?.equipmentDTO || {}
    const name = row.eqtOrAreaDTO?.name || equipment.name || t('energy.energyEnergyPeakAvoidance.dc6842')
    const stopReport = row.stopReport || {}
    const stopCount = row.stopCount || {}
    const statusRows = [
      {
        label: t('energy.energyEnergyRunningReportDetail.1dd413'),
        duration: getFirstValue(stopReport, ['sysStopDuration']),
        rate: getFirstValue(stopReport, ['sysStopRate']),
        color: '#ff5a45'
      },
      {
        label: t('energy.energyEnergyRunningReport.34a3f9'),
        duration: getFirstValue(stopReport, ['effetcRunDuration', 'effectRunDuration', 'effectiveRunDuration']),
        rate: getFirstValue(stopReport, ['effetcRunRate', 'effectRunRate', 'effectiveRunRate']),
        color: '#35c99a'
      },
      {
        label: t('energy.energyEnergyRunningReportDetail.618991'),
        duration: getFirstValue(stopReport, ['ineffetcRunDuration', 'ineffectRunDuration', 'ineffectiveRunDuration']),
        rate: getFirstValue(stopReport, ['ineffetcRunRate', 'ineffectRunRate', 'ineffectiveRunRate']),
        color: '#f5a400'
      }
    ]
    return {
      id: row.eqtOrAreaDTO?.id || equipment.id || name,
      type: stopCount.type || row.eqtOrAreaDTO?.type || row.type || 'EQT',
      code: equipment.code || t('energy.energyEnergyPeakAvoidanceDetail.c27616'),
      name,
      raw: row,
      stopReport,
      stopCount,
      runRateText: formatPercent(getFirstValue(stopReport, ['runRate'])),
      idlePower: formatPower(getFirstValue(stopReport, ['ineffectiveElectricConsumption'])),
      statusRows: statusRows.map(item => ({
        ...item,
        durationText: formatDuration(item.duration),
        rateText: formatPercent(item.rate),
        valueText: `${formatDuration(item.duration)}${formatPercent(item.rate)}`
      }))
    }
  })
})

const getFirstValue = (source, keys) => {
  for (const key of keys) {
    const value = source?.[key]
    if (value !== null && value !== undefined && value !== '') {
      return value
    }
  }
  return null
}

const formatPercent = value => {
  if (value === null || value === undefined || value === '') {
    return '0%'
  }
  const numberValue = Number(value)
  if (!Number.isFinite(numberValue)) {
    return String(value)
  }
  const percentValue = Math.abs(numberValue) <= 1 ? numberValue * 100 : numberValue
  const fixed = percentValue.toFixed(2).replace(/\.?0+$/, '')
  return `${fixed}%`
}

const formatPower = value => {
  if (value === null || value === undefined || value === '') {
    return '0'
  }
  const numberValue = Number(value)
  if (Number.isFinite(numberValue)) {
    return numberValue.toFixed(2).replace(/\.?0+$/, '')
  }
  return String(value)
}

const formatDuration = value => {
  if (value === null || value === undefined || value === '') {
    return t('energy.energyEnergyPeakAvoidanceDetail.1cda98')
  }
  const numberValue = Number(value)
  if (!Number.isFinite(numberValue) || numberValue <= 0) {
    return t('energy.energyEnergyPeakAvoidanceDetail.1cda98')
  }
  const totalMinutes = Math.round(numberValue / 60000)
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  if (hours > 0) return `${hours}小时${minutes}分钟`
  return `${minutes}分钟`
}

const setGaugeChartRef = (el, id) => {
  if (!el || id === undefined || id === null) return
  gaugeChartRefs.set(String(id), el)
}

const normalizeRateNumber = value => {
  const numberValue = Number(value)
  if (!Number.isFinite(numberValue) || numberValue <= 0) return 0
  return Math.abs(numberValue) <= 1 ? numberValue * 100 : numberValue
}

const buildGaugeOption = card => {
  const sysStopRate = normalizeRateNumber(card.statusRows[0]?.rate)
  const effectRunRate = normalizeRateNumber(card.statusRows[1]?.rate)
  const ineffectiveRunRate = normalizeRateNumber(card.statusRows[2]?.rate)
  const totalRate = sysStopRate + effectRunRate + ineffectiveRunRate
  const sysStopValue = totalRate > 0 ? sysStopRate / totalRate * 100 : 100
  const effectRunValue = totalRate > 0 ? effectRunRate / totalRate * 100 : 0
  const ineffectiveRunValue = totalRate > 0 ? ineffectiveRunRate / totalRate * 100 : 0

  return {
    animation: false,
    backgroundColor: 'transparent',
    graphic: [
      {
        type: 'text',
        left: 'center',
        top: '42%',
        z: 10,
        style: {
          text: t('energy.energyEnergyPeakAvoidanceDetail.dc0517'),
          fill: '#666666',
          fontSize: 13,
          textAlign: 'center'
        }
      },
      {
        type: 'text',
        left: 'center',
        top: '56%',
        z: 10,
        style: {
          text: card.runRateText,
          fill: '#333333',
          fontSize: 22,
          fontWeight: 600,
          textAlign: 'center'
        }
      },
      {
        type: 'text',
        left: 'center',
        top: '76%',
        z: 10,
        style: {
          text: `空载耗电  ${card.idlePower} kWh`,
          fill: '#777777',
          fontSize: 13,
          textAlign: 'center'
        }
      }
    ],
    series: [
      {
        type: 'gauge',
        radius: '118%',
        center: ['50%', '90%'],
        startAngle: 180,
        endAngle: 0,
        min: 0,
        max: 100,
        splitNumber: 10,
        silent: true,
        axisLine: {
          show: false
        },
        progress: {
          show: false
        },
        pointer: {
          show: false
        },
        anchor: {
          show: false
        },
        axisLabel: {
          show: false
        },
        axisTick: {
          show: true,
          splitNumber: 4,
          length: 7,
          distance: -18,
          lineStyle: {
            color: '#c6d0dc',
            width: 1
          }
        },
        splitLine: {
          show: true,
          length: 12,
          distance: -18,
          lineStyle: {
            color: '#9aa8b5',
            width: 2
          }
        },
        title: {
          show: false
        },
        detail: {
          show: false
        },
        data: [{ value: 0 }]
      },
      {
        type: 'pie',
        radius: ['135%', '155%'],
        center: ['50%', '90%'],
        startAngle: 180,
        clockwise: true,
        silent: true,
        avoidLabelOverlap: false,
        label: { show: false },
        labelLine: { show: false },
        data: [
          { value: sysStopValue, itemStyle: { color: '#ff6464' } },
          { value: effectRunValue, itemStyle: { color: '#2da3ff' } },
          { value: ineffectiveRunValue, itemStyle: { color: '#ffc12b' } },
          { value: 100, itemStyle: { color: 'transparent' } }
        ]
      }
    ]
  }
}

const refreshGaugeCharts = () => {
  nextTick(() => {
    setTimeout(() => {
      reportCards.value.forEach(card => {
        const chartRef = gaugeChartRefs.get(String(card.id))
        if (!chartRef) return
        chartRef.init(echarts, chart => {
          chart.setOption(buildGaugeOption(card), true)
        })
      })
    }, 100)
  })
}

const buildReportParams = pageNo => ({
  startTime: currentDateRange.value.start.getTime(),
  endTime: currentDateRange.value.end.getTime(),
  nodeDataId: currentNodeDataId.value,
  nodeType: currentNodeType.value || 'ORG',
  pageNo,
  pageSize: REPORT_PAGE_SIZE
})

const pickFirst = (source, keys) => {
  for (const key of keys) {
    const value = key.split('.').reduce((acc, part) => (acc ? acc[part] : undefined), source)
    if (value !== undefined && value !== null && value !== '') return value
  }
  return ''
}

const getDefaultOrgNode = () => {
  const info = userStore.userInfo || {}
  return {
    id: pickFirst(info, ['currentOrgId', 'orgId', 'orgUnit.id', 'orgUnit.orgId']),
    name: pickFirst(info, ['currentOrgName', 'orgName', 'orgUnit.orgName', 'orgUnit.name']),
    type: 'ORG'
  }
}

const ensureDefaultNode = () => {
  if (currentNodeDataId.value) return
  const org = getDefaultOrgNode()
  currentNodeDataId.value = org.id
  currentNodeName.value = org.name || t('energy.energyEnergyNodeSelector.0763f1')
  currentNodeType.value = org.type
}

const openNodeSelector = () => {
  const org = getDefaultOrgNode()
  const orgId = org.id || currentNodeDataId.value
  if (!orgId) {
    uni.showToast({ title: t('energy.energyEnergyElectricityAnalysis.f3e15d'), icon: 'none' })
    return
  }
  uni.navigateTo({
    url: `/pages/energy/energy-node-selector?orgId=${encodeURIComponent(orgId)}&orgName=${encodeURIComponent(org.name || currentNodeName.value || '')}&currentNodeId=${encodeURIComponent(currentNodeDataId.value || '')}`
  })
}

const openReportDetail = item => {
  if (!item?.id) {
    uni.showToast({ title: t('energy.energyEnergyRunningReport.0d820a'), icon: 'none' })
    return
  }
  const payload = {
    ...item,
    startDate: currentDateRange.value.start.getTime(),
    endDate: currentDateRange.value.end.getTime()
  }
  uni.setStorageSync(RUNNING_REPORT_DETAIL_KEY, payload)
  uni.navigateTo({
    url: `/pages/energy/energy-running-report-detail?id=${encodeURIComponent(item.id)}&type=${encodeURIComponent(item.type || 'EQT')}&code=${encodeURIComponent(item.code || '')}&name=${encodeURIComponent(item.name || '')}&startDate=${payload.startDate}&endDate=${payload.endDate}`
  })
}

const consumeNodeSelection = () => {
  const selection = uni.getStorageSync(ENERGY_NODE_SELECTION_KEY)
  if (!selection || !selection.id) return false
  uni.removeStorageSync(ENERGY_NODE_SELECTION_KEY)
  currentNodeDataId.value = String(selection.id)
  currentNodeName.value = selection.name || t('energy.energyEnergyNodeSelector.0763f1')
  currentNodeType.value = selection.type || 'AREA'
  return true
}

function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0)
}

function endOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999)
}

function createRangeByKey(key) {
  const now = new Date()
  const todayStart = startOfDay(now)
  const todayEnd = endOfDay(now)

  if (key === 'today') {
    return { start: todayStart, end: todayEnd }
  }
  if (key === 'yesterday') {
    const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1)
    return { start: startOfDay(yesterday), end: endOfDay(yesterday) }
  }
  if (key === 'last7') {
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6)
    return { start: startOfDay(start), end: todayEnd }
  }
  if (key === 'last30') {
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 29)
    return { start: startOfDay(start), end: todayEnd }
  }
  if (key === 'lastMonth') {
    const start = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    const end = new Date(now.getFullYear(), now.getMonth(), 0)
    return { start: startOfDay(start), end: endOfDay(end) }
  }
  const start = new Date(now.getFullYear(), now.getMonth(), 1)
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0)
  return { start: startOfDay(start), end: endOfDay(end) }
}

function parseDateInput(value, end = false) {
  const parts = String(value || '').split('-').map(Number)
  if (parts.length !== 3 || parts.some(item => Number.isNaN(item))) {
    return end ? endOfDay(new Date()) : startOfDay(new Date())
  }
  const date = new Date(parts[0], parts[1] - 1, parts[2])
  return end ? endOfDay(date) : startOfDay(date)
}

function formatDateInput(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function formatDateDisplay(date) {
  return `${date.getFullYear()}.${date.getMonth() + 1}.${date.getDate()}`
}

const closeRangePanel = () => {
  showRangePanel.value = false
}

const openRangePanel = () => {
  pendingRangeKey.value = currentRangeKey.value
  pendingCustomStart.value = formatDateInput(currentDateRange.value.start)
  pendingCustomEnd.value = formatDateInput(currentDateRange.value.end)
  showRangePanel.value = true
}

const selectRangeOption = key => {
  pendingRangeKey.value = key
  if (key !== 'custom') {
    const range = createRangeByKey(key)
    pendingCustomStart.value = formatDateInput(range.start)
    pendingCustomEnd.value = formatDateInput(range.end)
  }
}

const onCustomStartChange = e => {
  pendingCustomStart.value = e.detail.value
  pendingRangeKey.value = 'custom'
}

const onCustomEndChange = e => {
  pendingCustomEnd.value = e.detail.value
  pendingRangeKey.value = 'custom'
}

const confirmRangePanel = () => {
  let range
  if (pendingRangeKey.value === 'custom') {
    const start = parseDateInput(pendingCustomStart.value)
    const end = parseDateInput(pendingCustomEnd.value, true)
    if (start.getTime() > end.getTime()) {
      uni.showToast({ title: t('energy.energyEnergyRunningReport.e9e712'), icon: 'none' })
      return
    }
    range = { start, end }
  } else {
    range = createRangeByKey(pendingRangeKey.value)
  }
  currentRangeKey.value = pendingRangeKey.value
  currentDateRange.value = range
  showRangePanel.value = false
  reloadReportList()
}

const reloadReportList = () => {
  reportFetchSeq += 1
  pagingRef.value?.reload()
}

const queryList = async pageNo => {
  ensureDefaultNode()
  if (!currentNodeDataId.value) {
    uni.showToast({ title: t('energy.energyEnergyElectricityAnalysis.f3e15d'), icon: 'none' })
    pagingRef.value?.complete(false)
    return
  }

  const fetchSeq = reportFetchSeq + 1
  reportFetchSeq = fetchSeq

  try {
    if (pageNo === 1) {
      uni.showLoading({ title: t('energy.energyEnergyCompareDetail.b5d12f') })
      loadError.value = false
    }
    const res = normalizeReportResponse(
      await uni.$API.energy.getShutdownReportStatus(buildReportParams(pageNo))
    )
    if (fetchSeq !== reportFetchSeq) {
      return
    }
    const data = res?.data || {}
    const list = Array.isArray(data.list) ? data.list : []
    pagingRef.value?.complete(list)
    refreshGaugeCharts()
  } catch (error) {
    console.warn('加载运行报告失败:', error)
    if (fetchSeq !== reportFetchSeq) {
      return
    }
    if (pageNo === 1) {
      loadError.value = true
    } else {
      uni.showToast({ title: t('energy.energyEnergyRunningReport.b23412'), icon: 'none' })
    }
    pagingRef.value?.complete(false)
    refreshGaugeCharts()
  } finally {
    if (pageNo === 1 && fetchSeq === reportFetchSeq) {
      uni.hideLoading()
    }
  }
}

const normalizeReportResponse = res => {
  if (typeof res === 'string') {
    try {
      return JSON.parse(res)
    } catch (error) {
      return null
    }
  }
  return res
}

const loadReportData = async ({ append = false } = {}) => {
  ensureDefaultNode()
  if (!currentNodeDataId.value) {
    uni.showToast({ title: t('energy.energyEnergyElectricityAnalysis.f3e15d'), icon: 'none' })
    return
  }

  if (append) {
    if (!hasMore.value || isLoadingMore.value || isLoading.value) {
      return
    }
    isLoadingMore.value = true
  } else {
    if (isLoading.value) {
      return
    }
    reportFetchSeq += 1
    isLoading.value = true
    loadError.value = false
    hasMore.value = true
    nextRequestPageNo.value = 1
  }

  const fetchSeq = reportFetchSeq
  const requestPageNo = append ? nextRequestPageNo.value : 1

  try {
    if (!append) {
      uni.showLoading({ title: t('energy.energyEnergyCompareDetail.b5d12f') })
    }
    const res = normalizeReportResponse(
      await uni.$API.energy.getShutdownReportStatus(buildReportParams(requestPageNo))
    )
    if (fetchSeq !== reportFetchSeq) {
      return
    }

    const data = res?.data || {}
    const list = Array.isArray(data.list) ? data.list : []
    const totalRaw = data.total
    const total = totalRaw != null ? Number(totalRaw) : null

    if (append) {
      const prevList = reportData.value?.list || []
      reportData.value = {
        ...data,
        list: [...prevList, ...list]
      }
    } else {
      reportData.value = { ...data, list }
    }

    const mergedList = reportData.value?.list || []
    if (Number.isFinite(total)) {
      hasMore.value = mergedList.length < total
    } else {
      hasMore.value = list.length >= REPORT_PAGE_SIZE
    }

    const resolvedPageNo = Number.isFinite(Number(data.pageNo)) ? Number(data.pageNo) : requestPageNo
    nextRequestPageNo.value = resolvedPageNo + 1

    if (append && list.length === 0) {
      hasMore.value = false
    }

    refreshGaugeCharts()
  } catch (error) {
    console.warn('加载运行报告失败:', error)
    if (fetchSeq !== reportFetchSeq) {
      return
    }
    if (!append) {
      loadError.value = true
      reportData.value = { list: [] }
      hasMore.value = false
    } else {
      uni.showToast({ title: t('energy.energyEnergyRunningReport.b23412'), icon: 'none' })
    }
    refreshGaugeCharts()
  } finally {
    if (append) {
      if (fetchSeq === reportFetchSeq) {
        isLoadingMore.value = false
      }
    } else {
      uni.hideLoading()
      if (fetchSeq === reportFetchSeq) {
        isLoading.value = false
      }
    }
  }
}

const onReportScrollToLower = () => {
  if (reportCards.value.length === 0) {
    return
  }
  loadReportData({ append: true })
}

const goBack = () => {
  uni.navigateBack()
}

onReady(() => {
  ensureDefaultNode()
  pendingRangeKey.value = currentRangeKey.value
  pendingCustomStart.value = formatDateInput(currentDateRange.value.start)
  pendingCustomEnd.value = formatDateInput(currentDateRange.value.end)
  hasReady.value = true
  loadReportData()
})

onShow(() => {
  if (consumeNodeSelection() && hasReady.value) {
    loadReportData()
  }
})
</script>

<style scoped lang="scss">
:deep(.running-report-page) {
  background: #f4f4f4;
padding-bottom: 0;
}

:deep(.running-report-page__header) {
  padding-bottom: 146rpx;
}

.line-selector {
  display: inline-flex;
  height: 60rpx;
  margin: 28rpx 0 0 28rpx;
  padding: 0 26rpx;
  border-radius: 32rpx;
  background: rgba(255, 255, 255, 0.18);
  align-items: center;
  justify-content: space-between;
  color: #ffffff;
  box-sizing: border-box;
}

.line-selector__text {
  font-size: 30rpx;
}

.line-selector__arrow {
  font-size: 42rpx;
  line-height: 1;
  opacity: 0.75;
  transform: translateY(-8rpx);
}

.report-scroll {
  height: calc(100vh - 252rpx);
  margin-top: -128rpx;
  box-sizing: border-box;
}

.filter-card {
  margin: 0 24rpx 32rpx;
  padding: 16rpx 0;
  border-radius: 16rpx;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.78) 0%, #ffffff 100%);
}

.filter-row {
  min-height: 80rpx;
  padding: 0 52rpx 0 48rpx;
  display: grid;
  grid-template-columns: 180rpx 1fr 28rpx;
  align-items: center;
}

.filter-label {
  font-size: 28rpx;
  color: #666666;
}

.filter-value {
  font-size: 30rpx;
  color: #333333;
}

.filter-arrow {
  font-size: 58rpx;
  line-height: 1;
  color: #999999;
  font-weight: 200;
}

.report-tip {
  margin: -12rpx 24rpx 20rpx;
  padding: 16rpx 24rpx;
  border-radius: 10rpx;
  background: #fff7e6;
  color: #d48806;
  font-size: 24rpx;
  line-height: 34rpx;
}

.empty-wrap {
  padding-top: 80rpx;
}

.load-more-footer {
  display: flex;
  justify-content: center;
  padding: 40rpx 0 16rpx;
}

.load-more-footer__text {
  color: #999999;
  font-size: 24rpx;
}

.report-card {
  margin: 0 24rpx 32rpx;
  padding: 30rpx 40rpx 24rpx;
  border-radius: 16rpx;
  background: #ffffff;
  box-sizing: border-box;
}

.report-title {
  display: flex;
  align-items: center;
  gap: 16rpx;
  font-size: 28rpx;
  line-height: 40rpx;
  font-weight: 600;
  color: #333333;
}

.gauge {
  position: relative;
  width: 100%;
  height: 300rpx;
  margin: 28rpx auto 4rpx;
  overflow: hidden;
}

.gauge-chart {
  position: absolute;
}

.status-list {
  width: 520rpx;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.status-row {
  min-height: 72rpx;
  padding: 14rpx 28rpx;
  border: 1rpx solid #dceaff;
  border-radius: 10rpx;
  background: linear-gradient(180deg, #f0f7ff 0%, #ffffff 100%);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24rpx;
  box-sizing: border-box;
}

.status-label {
  flex: 0 0 auto;
  font-size: 26rpx;
  line-height: 36rpx;
}

.status-value {
  flex: 1;
  min-width: 0;
  text-align: right;
  font-size: 26rpx;
  line-height: 36rpx;
  color: #777777;
  overflow-wrap: anywhere;
  word-break: break-all;
}

.safe-area-bottom {
  height: calc(24rpx + constant(safe-area-inset-bottom));
  height: calc(24rpx + env(safe-area-inset-bottom));
}

.range-mask {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: 99;
  background: rgba(0, 0, 0, 0.42);
  display: flex;
  align-items: flex-end;
}

.range-panel {
  width: 100%;
  padding: 0 24rpx calc(28rpx + env(safe-area-inset-bottom));
  border-radius: 24rpx 24rpx 0 0;
  background: #ffffff;
  box-sizing: border-box;
}

.range-panel__header {
  height: 96rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.range-panel__title {
  font-size: 30rpx;
  font-weight: 600;
  color: #333333;
}

.range-panel__cancel,
.range-panel__confirm {
  min-width: 96rpx;
  font-size: 28rpx;
  line-height: 40rpx;
}

.range-panel__cancel {
  color: #777777;
}

.range-panel__confirm {
  color: #1677ff;
  text-align: right;
}

.range-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20rpx;
}

.range-option {
  height: 72rpx;
  border-radius: 12rpx;
  background: #f5f7fa;
  color: #333333;
  font-size: 26rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.range-option--active {
  background: #e8f3ff;
  color: #1677ff;
  font-weight: 600;
}

.custom-range {
  margin-top: 24rpx;
  border-radius: 12rpx;
  overflow: hidden;
  border: 1rpx solid #edf1f7;
}

.custom-date-row {
  height: 84rpx;
  padding: 0 28rpx;
  background: #ffffff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 28rpx;
  color: #333333;
  border-bottom: 1rpx solid #edf1f7;
  box-sizing: border-box;
}

.custom-range picker:last-child .custom-date-row {
  border-bottom: 0;
}
</style>
