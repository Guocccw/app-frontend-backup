<template>
  <app-page-shell
    :title="$t('energy.energyEnergyThermalAnalysis.e7e4b0')"
    page-class="app-energy-page thermal-analysis-page"
    header-class="app-energy-page__header thermal-analysis-page__header"
    nav-tint-color="#2F2F2F"
    @back="goBack"
  >
    <template #nav-right>
      <view class="nav-selector" @click="showConfigPicker = true">
        <text class="nav-selector__text">{{ currentConfigName || $t('energy.energyEnergyThermalAnalysis.4c6813') }}</text>
        <text class="nav-selector__arrow">⌄</text>
      </view>
    </template>

    <template #header>
      <energy-filter-bar
        :show-selector="false"
        :date-text="currentDate"
        :tabs="timeTabs"
        :active-tab="activeTab"
        time-variant="gradient"
        @date-click="showDatePicker = true"
        @tab-change="onTimeTabChange"
      />
    </template>

    <energy-card :title="$t('energy.energyEnergyThermalAnalysis.2e5252')" card-class="trend-card">
      <view v-if="!hasRows && !loading" class="empty-state">{{ $t('energy.energyEnergyClass.6141ee') }}</view>
      <view v-else class="chart-box">
        <l-echart ref="trendChartRef"></l-echart>
      </view>

      <view class="summary-grid">
        <view
          v-for="item in summaryCards"
          :key="item.key"
          class="summary-card"
        >
          <view class="summary-title">
            <text>{{ item.title }}</text>
            <text>{{ item.unit }}</text>
          </view>
          <view
            v-for="stat in statRows"
            :key="`${item.key}-${stat.key}`"
            class="summary-row"
          >
            <text>{{ stat.label }}</text>
            <text>{{ formatValue(statistics[stat.key]?.[item.key]) }}</text>
          </view>
        </view>
      </view>
    </energy-card>

    <energy-card card-class="table-card">
      <scroll-view scroll-x class="table-scroll">
        <view class="thermal-table">
          <view class="table-row table-head">
            <view class="table-cell time-cell">{{ $t('energy.energyEnergyThermalAnalysis.9afeda') }}</view>
            <view class="table-cell metric-cell">{{ $t('energy.energyEnergyThermalAnalysis.ce81d6') }}</view>
            <view class="table-cell metric-cell">{{ $t('energy.energyEnergyThermalAnalysis.9890b6') }}</view>
            <view class="table-cell action-cell"></view>
          </view>
          <view
            v-for="(row, index) in detailRows"
            :key="`${row.time}-${index}`"
            class="table-row"
            @click="goToDetail(row)"
          >
            <view class="table-cell time-cell">{{ row.time }}</view>
            <view class="table-cell metric-cell">{{ formatValue(row.clinker) }}</view>
            <view class="table-cell metric-cell heat-value">{{ formatValue(row.sanre_ton) }}</view>
            <view class="table-cell action-cell">›</view>
          </view>
        </view>
      </scroll-view>
      <view v-if="!detailRows.length && !loading" class="empty-state table-empty">{{ $t('energy.energyEnergyThermalAnalysis.f546d4') }}</view>
    </energy-card>

    <u-picker
      :show="showConfigPicker"
      :columns="configColumns"
      @confirm="onConfigConfirm"
      @cancel="showConfigPicker = false"
    />
    <u-picker
      :show="showDatePicker"
      :columns="dateColumns"
      :defaultIndex="dateDefaultIndex"
      @confirm="onDateConfirm"
      @cancel="showDatePicker = false"
    />
  </app-page-shell>
</template>

<script setup>
import { useI18n } from 'vue-i18n';

import { computed, nextTick, ref } from 'vue'
import * as echarts from 'echarts'
import AppPageShell from '@/components/app-page-shell/app-page-shell.vue'
import EnergyFilterBar from './components/EnergyFilterBar.vue';
import EnergyCard from './components/EnergyCard.vue';
import { userInfoStore } from '@/stores/user.js'
import {
  buildEnergyDatePickerState,
  formatEnergyDisplayDate,
  parseEnergyPickerDate
} from '@/utils/energy-date-picker.js'
const { t } = useI18n();

const defaultConfigId = '709429079757049857'
const userStore = userInfoStore()
const configList = ref([
  { id: defaultConfigId, name: '回转窑', detailDTOS: [] }
])
const currentConfigId = ref(defaultConfigId)
const currentConfigName = ref('回转窑')
const currentDatetime = ref(Date.now())
const activeTab = ref(1)
const timeTabs = ['日', '月']
const showConfigPicker = ref(false)
const showDatePicker = ref(false)
const loading = ref(false)
const analyseData = ref({})
const trendChartRef = ref(null)
const dateDefaultIndex = ref([0, 0])

const statRows = [
  { key: 'Max', label: t('energy.energyEnergyThermalAnalysis.9c518e') },
  { key: 'Min', label: t('energy.energyEnergyThermalAnalysis.4de5b1') },
  { key: 'Avg', label: t('energy.energyEnergyClassDetail.13b793') },
  { key: 'Std', label: t('energy.energyEnergyThermalAnalysis.1c276b') }
]

const summaryCards = [
  { key: 'clinker', title: t('energy.energyEnergyThermalAnalysis.3d7391'), unit: '（t/h）' },
  { key: 'sanre_ton', title: t('energy.energyEnergyThermalAnalysis.00867c'), unit: '（KJ/kg）' }
]

const orgId = computed(() =>
  userStore.userInfo?.currentOrgId ||
  userStore.userInfo?.orgUnit?.id ||
  userStore.userInfo?.orgId ||
  ''
)

const configColumns = computed(() => [
  configList.value.map(item => item.name)
])

const currentConfig = computed(() =>
  configList.value.find(item => String(item.id) === String(currentConfigId.value)) ||
  configList.value[0] ||
  {}
)

const pickerType = computed(() => (activeTab.value === 1 ? 'month' : 'day'))
const sourceSpanCode = computed(() => (activeTab.value === 1 ? 'MONTH' : 'DAY'))
const currentDate = computed(() => formatEnergyDisplayDate(currentDatetime.value, pickerType.value))

const findColumnIndex = (column, value) => {
  const index = column.findIndex(item => item === value)
  return index >= 0 ? index : 0
}

const getDateDefaultIndex = columns => {
  const selectedDate = new Date(currentDatetime.value || Date.now())
  const yearText = `${selectedDate.getFullYear()}年`
  const monthText = `${selectedDate.getMonth() + 1}月`
  const dayText = `${selectedDate.getDate()}日`

  if (pickerType.value === 'month') {
    return [
      findColumnIndex(columns[0] || [], yearText),
      findColumnIndex(columns[1] || [], monthText)
    ]
  }

  return [
    findColumnIndex(columns[0] || [], yearText),
    findColumnIndex(columns[1] || [], monthText),
    findColumnIndex(columns[2] || [], dayText)
  ]
}

const dateColumns = computed(() => {
  const state = buildEnergyDatePickerState(
    pickerType.value,
    new Date()
  )
  dateDefaultIndex.value = getDateDefaultIndex(state.columns)
  return state.columns
})

const rawRows = computed(() => {
  const rows = analyseData.value?.data
  return Array.isArray(rows) ? rows : []
})

const hasRows = computed(() => rawRows.value.length > 0)

const detailRows = computed(() =>
  rawRows.value.filter(row => !isStatisticRow(row?.time))
)

const statistics = computed(() => {
  const result = {}
  rawRows.value.forEach(row => {
    if (isStatisticRow(row?.time)) {
      result[row.time] = row
    }
  })
  return result
})

const isStatisticRow = value => ['Min', 'Max', 'Avg', 'Std'].includes(value)

const normalizeResponseData = response => {
  if (typeof response === 'string' && /^[\[{]/.test(response.trim())) {
    try {
      return JSON.parse(response)?.data || {}
    } catch (error) {
      return {}
    }
  }
  return response?.data || {}
}

const normalizeResponseList = response => {
  const data = normalizeResponseData(response)
  return Array.isArray(data) ? data : []
}

const formatValue = value => {
  if (value === null || value === undefined || value === '') return '--'
  if (value === '--') return '--'
  const num = Number(value)
  if (Number.isNaN(num)) return value
  return Math.abs(num) >= 1000 ? num.toFixed(2) : String(Number(num.toFixed(2)))
}

const toNumber = value => {
  const num = Number(value)
  return Number.isFinite(num) ? num : null
}

const pickFirstValue = (source, keys) => {
  if (!source || typeof source !== 'object') return undefined
  for (const key of keys) {
    if (source[key] !== null && source[key] !== undefined && source[key] !== '') {
      return source[key]
    }
  }
  return undefined
}

const formatAxisLabel = value => {
  if (value === null || value === undefined || value === '') return ''
  const num = Number(value)
  if (Number.isFinite(num) && String(value).length >= 10) {
    const date = new Date(num)
    if (!Number.isNaN(date.getTime())) {
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      return `${month}-${day}`
    }
  }
  return String(value)
}

const getRowAxisLabel = (row, index) => {
  const value = pickFirstValue(row, [
    'time',
    'date',
    'datetime',
    'dataTime',
    'statDate',
    'day',
    'name',
    'x',
    'axis'
  ])
  if ((value === null || value === undefined || value === '') && row && typeof row === 'object') {
    const keys = Object.keys(row)
    if (keys.length === 1) {
      return formatAxisLabel(keys[0])
    }
  }
  return formatAxisLabel(value) || String(index + 1)
}

const getRowMetricValue = (row, keys) => {
  if (typeof row === 'number' || typeof row === 'string') {
    return toNumber(row)
  }
  const value = pickFirstValue(row, keys)
  if ((value === null || value === undefined || value === '') && row && typeof row === 'object') {
    const keys = Object.keys(row)
    if (keys.length === 1) {
      return toNumber(row[keys[0]])
    }
  }
  return toNumber(Array.isArray(value) ? value[0] : value)
}

const hasNumericData = values =>
  Array.isArray(values) && values.some(value => Number.isFinite(Number(value)))

const mapMetricRows = (rows, keys) =>
  Array.isArray(rows) ? rows.map(item => getRowMetricValue(item, keys)) : []

const pickMetricData = (primaryRows, fallbackRows, keys) => {
  const primaryData = mapMetricRows(primaryRows, keys)
  if (hasNumericData(primaryData)) return primaryData
  return mapMetricRows(fallbackRows, keys)
}

const getSeriesArrayValue = (source, nameKeywords = []) => {
  if (source && !Array.isArray(source) && typeof source === 'object') {
    const values = source.value || source.values || source.data
    if (Array.isArray(values)) {
      const data = values.map(item => getRowMetricValue(item, ['value', 'y', 'data']))
      return hasNumericData(data) ? data : null
    }
    return null
  }
  if (!Array.isArray(source)) return null
  if (source.some(item => typeof item === 'number' || typeof item === 'string')) {
    const data = source.map(item => getRowMetricValue(item, ['value', 'y']))
    return hasNumericData(data) ? data : null
  }
  const series = source.find(item => {
    const name = String(item?.name || item?.label || item?.title || '')
    return nameKeywords.some(keyword => name.includes(keyword))
  }) || source.find(item => Array.isArray(item?.value) || Array.isArray(item?.values) || Array.isArray(item?.data))
  const values = series?.value || series?.values || series?.data
  if (!Array.isArray(values)) return null
  const data = values.map(item => getRowMetricValue(item, ['value', 'y', 'data']))
  return hasNumericData(data) ? data : null
}

const getAxisArrayValue = source => {
  if (Array.isArray(source)) {
    const seriesWithAxis = source.find(item =>
      Array.isArray(item?.axises) ||
      Array.isArray(item?.axis) ||
      Array.isArray(item?.xAxis) ||
      Array.isArray(item?.times)
    )
    if (seriesWithAxis) {
      return getAxisArrayValue(seriesWithAxis)
    }
    const rowAxis = source.map(getRowAxisLabel)
    return rowAxis.some((label, index) => label !== String(index + 1)) ? rowAxis : null
  }
  const axises = source?.axises || source?.axis || source?.xAxis || source?.times
  return Array.isArray(axises) ? axises.map(formatAxisLabel) : null
}

const CLINKER_VALUE_KEYS = [
  'clinker',
  'clinkerTime',
  'clinker_time',
  'shuliao',
  'shuliaotaishi',
  '熟料台时',
  'value',
  'val',
  'v',
  'data',
  'y'
]

const HEAT_VALUE_KEYS = [
  'sanre_ton',
  'sanre_all',
  'sanre',
  'heat',
  'heatValue',
  '散热量',
  '吨熟料散热',
  '吨熟料散热量',
  'value',
  'val',
  'v',
  'data',
  'y'
]

const goBack = () => {
  uni.navigateBack()
}

const buildChartRows = () => {
  const chartRows = Array.isArray(analyseData.value?.chart)
    ? analyseData.value.chart
    : []
  return chartRows.filter(row => row && !isStatisticRow(row.time))
}

const renderTrendChart = () => {
  const chartRows = buildChartRows()
  const axisSourceRows = detailRows.value.length ? detailRows.value : chartRows
  const xData =
    getAxisArrayValue(analyseData.value?.chart) ||
    getAxisArrayValue(analyseData.value?.clinkerChart) ||
    axisSourceRows.map(getRowAxisLabel)
  const heatArrayData = getSeriesArrayValue(analyseData.value?.chart, ['散热', 'sanre'])
  const heatData = heatArrayData || pickMetricData(
    chartRows,
    detailRows.value,
    HEAT_VALUE_KEYS
  )
  const clinkerSource = analyseData.value?.clinkerChart
  const clinkerArrayData = getSeriesArrayValue(clinkerSource, ['熟料', 'clinker', '台时'])
  const clinkerData = clinkerArrayData || pickMetricData(
    Array.isArray(clinkerSource) ? clinkerSource : [],
    detailRows.value,
    CLINKER_VALUE_KEYS
  )

  nextTick(() => {
    setTimeout(() => {
      if (!trendChartRef.value) return
      trendChartRef.value.init(echarts, chart => {
        chart.setOption({
          grid: {
            left: '2%',
            right: '2%',
            top: '10%',
            bottom: '18%',
            containLabel: true
          },
          tooltip: { trigger: 'axis' },
          legend: { show: false },
          xAxis: {
            type: 'category',
            boundaryGap: false,
            data: xData,
            axisLine: { lineStyle: { color: '#E8E8E8' } },
            axisTick: { show: false },
            axisLabel: {
              color: '#9AA4B2',
              fontSize: 10,
              margin: 10,
              interval: xData.length > 12 ? 1 : 0
            }
          },
          yAxis: {
            type: 'value',
            axisLabel: { show: false },
            splitLine: { lineStyle: { type: 'dashed', color: '#DADFE8' } }
          },
          series: [
            {
              name: '熟料台时',
              type: 'line',
              smooth: false,
              symbol: 'none',
              data: clinkerData,
              lineStyle: { color: '#2F79FF', width: 2 }
            },
            {
              name: '吨熟料散热',
              type: 'line',
              smooth: false,
              symbol: 'none',
              data: heatData,
              lineStyle: { color: '#FF9B45', width: 2 }
            }
          ]
        }, true)
      })
    }, 80)
  })
}

const loadThermalConfigs = async () => {
  if (!orgId.value) return
  try {
    const res = await uni.$API.energy.getThermalConfigs({
      orgId: orgId.value
    })
    const list = normalizeResponseList(res)
    if (!list.length) return
    configList.value = list.map(item => ({
      ...item,
      id: String(item.id),
      name: item.name || t('energy.energyEnergyThermalAnalysis.bb9080'),
      detailDTOS: Array.isArray(item.detailDTOS) ? item.detailDTOS : []
    }))
    const first = configList.value[0]
    currentConfigId.value = first.id
    currentConfigName.value = first.name
  } catch (error) {
    console.error('加载热工配置失败:', error)
    uni.showToast({ title: t('energy.energyEnergyThermalAnalysis.92cefb'), icon: 'none' })
  }
}

const loadAnalyseData = async () => {
  if (!currentConfigId.value) return
  loading.value = true
  try {
    uni.showLoading({ title: t('energy.energyEnergyCompareDetail.b5d12f') })
    const res = await uni.$API.energy.getThermalConfigAnalyse({
      datetime: currentDatetime.value,
      configId: currentConfigId.value,
      sourceSpanCode: sourceSpanCode.value
    })
    analyseData.value = normalizeResponseData(res)
    renderTrendChart()
  } catch (error) {
    console.error('加载热工分析失败:', error)
    analyseData.value = {}
    uni.showToast({ title: t('energy.energyEnergyThermalAnalysis.1383eb'), icon: 'none' })
  } finally {
    loading.value = false
    uni.hideLoading()
  }
}

const onConfigConfirm = event => {
  const selectedName = event.value?.[0]
  const selected = configList.value.find(item => item.name === selectedName)
  if (selected) {
    currentConfigId.value = selected.id
    currentConfigName.value = selected.name
    loadAnalyseData()
  }
  showConfigPicker.value = false
}

const onDateConfirm = event => {
  const selectedDate = parseEnergyPickerDate(pickerType.value, event.value)
  if (Number.isNaN(selectedDate.getTime())) {
    uni.showToast({ title: t('energy.energyEnergyCompare.13a4b3'), icon: 'none' })
    showDatePicker.value = false
    return
  }
  currentDatetime.value = selectedDate.getTime()
  showDatePicker.value = false
  loadAnalyseData()
}

const onTimeTabChange = index => {
  activeTab.value = index
  const current = new Date(currentDatetime.value)
  if (index === 1) {
    current.setDate(1)
  }
  currentDatetime.value = current.getTime()
  loadAnalyseData()
}

const goToDetail = row => {
  const payloadKey = `thermalDetailPayload_${Date.now()}`
  const payload = {
    row,
    config: currentConfig.value,
    configName: currentConfigName.value
  }
  uni.setStorageSync(payloadKey, payload)
  uni.navigateTo({
    url: `/pages/energy/energy-thermal-detail?payloadKey=${encodeURIComponent(payloadKey)}&time=${encodeURIComponent(row.time || '')}&clinker=${encodeURIComponent(formatValue(row.clinker))}&sanreTon=${encodeURIComponent(formatValue(row.sanre_ton))}&configName=${encodeURIComponent(currentConfigName.value)}`,
    success: res => {
      res.eventChannel?.emit('thermalDetailPayload', payload)
    }
  })
}

onLoad(() => {
  const now = new Date()
  currentDatetime.value = new Date(now.getFullYear(), now.getMonth(), 1).getTime()
  loadThermalConfigs().finally(() => {
    loadAnalyseData()
  })
})
</script>

<style scoped lang="scss">
:deep(.thermal-analysis-page__header) {
  padding-bottom: 92rpx;
}

.nav-selector {
  display: inline-flex;
  align-items: center;
  gap: 8rpx;
  max-width: 260rpx;
  height: 56rpx;
  padding: 0 16rpx 0 20rpx;
  color: #2F2F2F;
  box-sizing: border-box;
}

.nav-selector__text {
  min-width: 0;
  font-size: 26rpx;
  line-height: 36rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.nav-selector__arrow {
  flex: none;
  font-size: 38rpx;
  line-height: 1;
  transform: translateY(-6rpx);
}

.trend-card {
  margin-top: -54rpx;
  position: relative;
  z-index: 2;
}

.chart-box {
  height: 300rpx;
  border-bottom: 1rpx solid #E5E5E5;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16rpx;
  margin-top: 28rpx;
}

.summary-card {
  min-width: 0;
  padding: 20rpx 18rpx;
  border: 1rpx solid rgba(22, 119, 255, 0.12);
  border-radius: 12rpx;
  background: linear-gradient(180deg, rgba(22, 119, 255, 0.07) 0%, rgba(255, 255, 255, 0.14) 100%);
  box-sizing: border-box;
}

.summary-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8rpx;
  margin-bottom: 18rpx;
  color: #2F2F2F;
  font-size: 24rpx;
  font-weight: 500;
}

.summary-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 44rpx;
  color: #4E5969;
  font-size: 24rpx;

  text:last-child {
    color: #9AA4B2;
  }
}

.table-card {
  padding: 0;
  overflow: hidden;
}

.table-scroll {
  width: 100%;
}

.thermal-table {
  min-width: 680rpx;
}

.table-row {
  display: flex;
  align-items: center;
  min-height: 88rpx;
  border-bottom: 1rpx solid #EEEEEE;
  background: #FFF;
}

.table-head {
  min-height: 80rpx;
  background: #F8FAFF;
  color: #333333;
  font-size: 24rpx;
}

.table-cell {
  box-sizing: border-box;
  padding: 0 20rpx;
  color: #9AA4B2;
  font-size: 24rpx;
}

.time-cell {
  width: 160rpx;
}

.metric-cell {
  width: 220rpx;
}

.action-cell {
  width: 80rpx;
  color: #B8B8B8;
  font-size: 40rpx;
  text-align: right;
}

.heat-value {
  color: #F05A4A;
}

.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 180rpx;
  color: #9AA4B2;
  font-size: 26rpx;
}

.table-empty {
  min-height: 160rpx;
}
</style>
