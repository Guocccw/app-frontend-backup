<template>
  <app-page-shell
    :title="$t('energy.thermalTitle')"
    page-class="app-energy-page thermal-analysis-page"
    header-class="app-energy-page__header thermal-analysis-page__header"
    nav-tint-color="#2F2F2F"
    @back="goBack"
  >
    <template #nav-right>
      <view class="nav-selector" @click="showConfigPicker = true">
        <text class="nav-selector__text">{{ currentConfigName || $t('energy.thermalSelectConfig') }}</text>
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

    <energy-card :title="$t('energy.thermalTrend')" card-class="trend-card">
      <view v-if="!hasRows && !loading" class="empty-state">{{ $t('energy.classNoData') }}</view>
      <view v-else class="chart-box">
        <app-echart :option="trendChartOption"></app-echart>
      </view>
    </energy-card>

    <energy-card card-class="summary-section-card">
      <view class="summary-grid">
        <view
          v-for="item in summaryCards"
          :key="item.key"
          class="summary-card"
          :class="`summary-card--${item.key}`"
        >
          <view class="summary-card__header">
            <view class="summary-title">
              <text class="summary-title__text">{{ item.title }}</text>
              <text class="summary-title__unit">{{ item.unit }}</text>
            </view>
          </view>
          <view v-if="item.key === 'sanre_ton'" class="summary-chevron">
            <u-icon name="arrow-right" color="#2F79FF" size="26rpx" />
            <u-icon name="arrow-right" color="#2F79FF" size="26rpx" />
          </view>
          <view class="summary-card__body">
            <view v-if="item.key === 'clinker'" class="summary-card__stats">
              <view
                v-for="stat in statRows"
                :key="`${item.key}-${stat.key}`"
                class="summary-row"
              >
                <text class="summary-row__label">{{ stat.label }}</text>
                <text class="summary-row__value">{{ formatValue(statistics[stat.key]?.[item.key]) }}</text>
              </view>
            </view>
            <view class="summary-card__icon">
              <image class="summary-icon" :src="item.icon" mode="aspectFit" />
            </view>
          </view>
        </view>
      </view>
    </energy-card>

    <energy-card card-class="table-card">
      <scroll-view scroll-x class="table-scroll">
        <view class="thermal-table">
          <view class="table-row table-head">
            <view class="table-cell time-cell">{{ $t('energy.thermalTime') }}</view>
            <view class="table-cell metric-cell">{{ $t('energy.thermalCapacity') }}</view>
            <view class="table-cell metric-cell">{{ $t('energy.thermalClinkerHeatUnit') }}</view>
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
            <view class="table-cell action-cell">
              <u-icon name="arrow-right" color="#999999" size="28rpx" />
            </view>
          </view>
        </view>
      </scroll-view>
      <view v-if="!detailRows.length && !loading" class="empty-state table-empty">{{ $t('energy.thermalNoDetail') }}</view>
    </energy-card>

    <u-picker
      :show="showConfigPicker"
      :columns="configColumns"
      @confirm="onConfigConfirm"
      @cancel="showConfigPicker = false"
    />
    <app-date-single-picker v-model:show="showDatePicker" :type="pickerType" :allowed-types="[pickerType]"
      :model-value="currentDatetime" @confirm="onDateConfirm" />
  </app-page-shell>
</template>

<script setup>

import { useI18n } from 'vue-i18n';

import { computed, ref } from 'vue'
import { AppDateSinglePicker, formatDatePickerDisplay } from '@/components/common/date-picker'
import AppPageShell from '@/components/app-page-shell/app-page-shell.vue'
import AppEchart from '@/components/app-echart/app-echart.vue'
import EnergyFilterBar from './components/EnergyFilterBar.vue';
import EnergyCard from './components/EnergyCard.vue';
import { userInfoStore } from '@/stores/user.js'
const { t } = useI18n();

const userStore = userInfoStore()
const configList = ref([])
const currentConfigId = ref('')
const currentConfigName = ref('')
const currentDatetime = ref(Date.now())
const activeTab = ref(0)
const timeTabs = computed(() => [t('energy.granDayShort'), t('energy.granMonthShort'), t('energy.granYearShort')])
const showConfigPicker = ref(false)
const showDatePicker = ref(false)
const loading = ref(false)
const analyseData = ref({})
const trendChartOption = ref({})

const statRows = [
  { key: 'Max', label: t('energy.thermalMax') },
  { key: 'Min', label: t('energy.thermalMin') },
  { key: 'Avg', label: t('energy.classDetailAvg') },
  { key: 'Std', label: t('energy.thermalStdDev') }
]

const summaryCards = [
  { key: 'clinker', title: t('energy.thermalCapacityLabel'), unit: '（t/h）', icon: '/static/image/energy-thermal/thermal-clinker.png' },
  { key: 'sanre_ton', title: t('energy.thermalClinkerHeat'), unit: '（KJ/kg）', icon: '/static/image/energy-thermal/thermal-heat.png' }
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

const pickerType = computed(() => {
  if (activeTab.value === 1) return 'month'
  if (activeTab.value === 2) return 'year'
  return 'day'
})
const sourceSpanCode = computed(() => {
  if (activeTab.value === 1) return 'MONTH'
  if (activeTab.value === 2) return 'YEAR'
  return 'DAY'
})
const currentDate = computed(() =>
  formatDatePickerDisplay(
    currentDatetime.value,
    pickerType.value,
    pickerType.value === 'year' ? t('energy.dateFmtYear') : ''
  )
)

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

const formatYAxisLabel = value => {
  const num = Number(value)
  if (!Number.isFinite(num)) return ''
  const abs = Math.abs(num)
  if (abs >= 1000) return `${(num / 1000).toFixed(1)}k`
  if (abs >= 100) return String(Math.round(num))
  return num.toFixed(1)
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

  const rawValue = String(value).trim()
  const num = Number(rawValue)
  if (Number.isFinite(num) && /^\d{10,13}$/.test(rawValue)) {
    const timestamp = rawValue.length === 10 ? num * 1000 : num
    const date = new Date(timestamp)
    if (!Number.isNaN(date.getTime())) {
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      if (sourceSpanCode.value === 'DAY') {
        const hour = String(date.getHours()).padStart(2, '0')
        const minute = String(date.getMinutes()).padStart(2, '0')
        return `${hour}:${minute}`
      }
      if (sourceSpanCode.value === 'YEAR') {
        return `${month}月`
      }
      return `${month}-${day}`
    }
  }

  const dateMatch = rawValue.match(
    /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:[ T](\d{1,2})(?::(\d{1,2}))?)?/
  )
  if (dateMatch) {
    const [, , month, day, hour, minute = '00'] = dateMatch
    if (sourceSpanCode.value === 'DAY' && hour !== undefined) {
      return `${hour.padStart(2, '0')}:${minute.padStart(2, '0')}`
    }
    if (sourceSpanCode.value === 'YEAR') {
      return `${month.padStart(2, '0')}月`
    }
    return `${month.padStart(2, '0')}-${day.padStart(2, '0')}`
  }

  return rawValue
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

// 以下为后端返回字段名的兼容匹配键，属于数据协议而非界面文案
const CLINKER_VALUE_KEYS = [ // i18n-skip
  'clinker',
  'clinkerTime',
  'clinker_time',
  'shuliao',
  'shuliaotaishi',
  '熟料台时', // i18n-skip
  'value',
  'val',
  'v',
  'data',
  'y'
]

const HEAT_VALUE_KEYS = [ // i18n-skip
  'sanre_ton',
  'sanre_all',
  'sanre',
  'heat',
  'heatValue',
  '散热量', // i18n-skip
  '吨熟料散热', // i18n-skip
  '吨熟料散热量', // i18n-skip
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
  const heatArrayData = getSeriesArrayValue(analyseData.value?.chart, ['散热', 'sanre']) // i18n-skip
  const heatData = heatArrayData || pickMetricData(
    chartRows,
    detailRows.value,
    HEAT_VALUE_KEYS
  )
  const clinkerSource = analyseData.value?.clinkerChart
  const clinkerArrayData = getSeriesArrayValue(clinkerSource, ['熟料', 'clinker', '台时']) // i18n-skip
  const clinkerData = clinkerArrayData || pickMetricData(
    Array.isArray(clinkerSource) ? clinkerSource : [],
    detailRows.value,
    CLINKER_VALUE_KEYS
  )

  trendChartOption.value = {
          grid: {
            left: 0,
            right: 0,
            top: 12,
            bottom: 0,
            containLabel: false
          },
          tooltip: { trigger: 'axis' },
          legend: {
            show: false
          },
          xAxis: {
            type: 'category',
            boundaryGap: false,
            data: xData,
            axisLine: { lineStyle: { color: '#9EBAFF', width: 1.5 } },
            axisTick: { show: false },
            axisLabel: {
              show: false
            }
          },
          yAxis: [
            {
              type: 'value',
              position: 'left',
              axisLine: { show: false },
              axisTick: { show: false },
              axisLabel: {
                show: false
              },
              splitLine: { lineStyle: { type: 'dashed', color: '#97B9FF', width: 1 } }
            },
            {
              type: 'value',
              position: 'right',
              axisLine: { show: false },
              axisTick: { show: false },
              axisLabel: {
                show: false
              },
              splitLine: { show: false }
            }
          ],
          series: [
            {
              name: t('energy.thermalCapacityLabel'),
              type: 'line',
              smooth: true,
              symbol: 'none',
              yAxisIndex: 0,
              data: clinkerData,
              lineStyle: { color: '#1478F9', width: 2.5 }
            },
            {
              name: t('energy.thermalClinkerHeat'),
              type: 'line',
              smooth: true,
              symbol: 'none',
              yAxisIndex: 1,
              data: heatData,
              lineStyle: { color: '#FF5D57', width: 2.5 }
            }
          ]
        }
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
      name: item.name || t('energy.thermalUnnamedConfig'),
      detailDTOS: Array.isArray(item.detailDTOS) ? item.detailDTOS : []
    }))
    const first = configList.value[0]
    currentConfigId.value = first.id
    currentConfigName.value = first.name
  } catch (error) {
    console.error('加载热工配置失败:', error)
    showNoticeModal({ title: t('energy.thermalLoadConfigFail'), icon: 'none' })
  }
}

const loadAnalyseData = async () => {
  if (!currentConfigId.value) return
  loading.value = true
  try {
    uni.showLoading({ title: t('common.loadingMore') })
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
    showNoticeModal({ title: t('energy.thermalLoadFail'), icon: 'none' })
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

const onDateConfirm = ({ date: selectedDate }) => {
  if (Number.isNaN(selectedDate.getTime())) {
    showNoticeModal({ title: t('energy.compareInvalidDate'), icon: 'none' })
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
  } else if (index === 2) {
    current.setMonth(0, 1)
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
  currentDatetime.value = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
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
  padding: 28rpx 24rpx 24rpx;
  background: rgba(248, 250, 255, 0.9);
  border: 1rpx solid rgba(215, 224, 241, 0.92);
  border-radius: 24rpx;
}

.chart-box {
  height: 278rpx;
}

.summary-section-card {
  padding: 0;
  background: transparent;
}

.summary-grid {
  display: grid;
  grid-template-columns: minmax(0, 2.3fr) minmax(0, 1fr);
  gap: 24rpx;
}

.summary-card {
  min-width: 0;
  min-height: 350rpx;
  padding: 34rpx 30rpx 22rpx;
  border: 1rpx solid rgba(255, 255, 255, 0.9);
  border-radius: 24rpx;
  background: linear-gradient(135deg, rgba(245, 248, 255, 0.9) 0%, rgba(255, 255, 255, 0.98) 100%);
  box-sizing: border-box;
  overflow: hidden;
  position: relative;
}

.summary-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 22rpx;
  margin-bottom: 18rpx;
  position: relative;
}

.summary-card__header::after {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 20px;
  height: 2px;
  background: #000;
  content: '';
}

.summary-title {
  display: flex;
  align-items: baseline;
  gap: 14rpx;
  min-width: 0;
}

.summary-title__text {
  color: #30333a;
  font-size: 28rpx;
  font-weight: 700;
  white-space: nowrap;
}

.summary-title__unit {
  color: #30333a;
  font-size: 26rpx;
  font-weight: 600;
  white-space: nowrap;
}

.summary-chevron {
  display: inline-flex;
  align-items: center;
  margin-top: 6rpx;
}

.summary-chevron :deep(.u-icon + .u-icon) {
  margin-left: -12rpx;
}

.summary-card__body {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  height: 218rpx;
}

.summary-card__stats {
  flex: 1;
  min-width: 0;
}

.summary-row {
  display: flex;
  align-items: center;
  min-height: 52rpx;
  color: #3d4048;
  font-size: 25rpx;
}

.summary-row__label {
  flex: 0 0 88rpx;
}

.summary-row__value {
  margin-left: 56rpx;
  color: #123e75;
  font-weight: 600;
}

.summary-card__icon {
  position: absolute;
  right: 18rpx;
  bottom: 12rpx;
  pointer-events: none;
}

.summary-icon {
  width: 138rpx;
  height: 108rpx;
}

.summary-card--sanre_ton {
  padding-right: 18rpx;
  padding-left: 30rpx;
  background: linear-gradient(160deg, rgba(205, 224, 255, 0.92) 0%, rgba(255, 255, 255, 0.98) 74%);
}

.summary-card--sanre_ton .summary-card__header {
  align-items: flex-start;
  padding-bottom: 4rpx;
  margin-bottom: 0;
}

.summary-card--sanre_ton .summary-card__header::after {
  display: none;
}

.summary-card--sanre_ton .summary-title {
  display: block;
  padding-top: 4rpx;
}

.summary-card--sanre_ton .summary-title__text {
  display: block;
  white-space: normal;
  line-height: 40rpx;
}

.summary-card--sanre_ton .summary-title__unit {
  display: none;
}

.summary-card--sanre_ton .summary-card__icon {
  right: 10rpx;
  bottom: 14rpx;
}

.summary-card--sanre_ton .summary-icon {
  width: 146rpx;
  height: 112rpx;
}

.table-card {
  padding: 0;
  overflow: hidden;
  border: 1rpx solid rgba(255, 255, 255, 0.92);
  border-radius: 24rpx;
}

.table-scroll {
  width: 100%;
}

.thermal-table {
  min-width: 700rpx;
}

.table-row {
  display: flex;
  align-items: center;
  min-height: 88rpx;
  border-bottom: 1rpx solid #e2e7f0;
  background: #FFF;
}

.table-row:nth-child(odd) {
  background: #f5f8ff;
}

.table-head {
  min-height: 86rpx;
  background: #f2f7ff;
  color: #123e75;
  font-size: 26rpx;
  font-weight: 700;
}

.table-cell {
  box-sizing: border-box;
  padding: 0 22rpx;
  color: #30333a;
  font-size: 26rpx;
  font-weight: 500;
}

.time-cell {
  width: 152rpx;
}

.metric-cell {
  width: 260rpx;
}

.action-cell {
  width: 28rpx;
  padding: 0 14rpx 0 0;
  text-align: right;
}

.heat-value {
  color: #ff5d57;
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
