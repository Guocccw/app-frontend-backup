<template>
  <app-page-shell :title="$t('energy.energyEnergyCompare.cc0273')" page-class="app-energy-page energy-compare-page"
    header-class="app-energy-page__header" nav-tint-color="#2F2F2F" nav-title-align="left" @back="goBack">
    <template #nav-right>
      <view class="template-trigger" @tap="showTemplatePicker = true">
        <text class="template-trigger__text">{{ currentTemplateName || $t('energy.energyEnergyCompare.747179') }}</text>
        <image class="template-trigger__arrow" src="/static/image/common/down-arrow@2x.png" mode="aspectFit" />
      </view>
    </template>

    <template #header>
      <view class="date-switch">
        <view class="date-switch__btn" @tap="changeDate(-1)">
          <text class="date-switch__chevron">‹</text>
          <text>{{ $t('energy.prevDay') }}</text>
        </view>
        <view class="date-switch__current" @tap="showDatePicker = true">{{ currentDate }}</view>
        <view class="date-switch__btn" @tap="changeDate(1)">
          <text>{{ $t('energy.nextDay') }}</text>
          <text class="date-switch__chevron">›</text>
        </view>
      </view>
    </template>

    <view class="stats-card">
      <view class="stats-card__inner">
        <view class="stat-item" v-for="(item, index) in statsList" :key="index">
          <view class="stat-item__label">
            <image v-if="item.icon" class="stat-item__icon" :src="item.icon" mode="aspectFit" />
            <view v-else class="stat-item__icon stat-item__icon--empty" :style="{ background: item.color }">!</view>
            <text>{{ item.level }}级</text>
          </view>
          <text class="stat-item__value">{{ item.value }}</text>
        </view>
      </view>
    </view>

    <energy-card class="compare-card">
      <view class="tabs">
        <view v-for="(tab, index) in periodTabs" :key="index" :class="['tab-item', { active: activePeriod === index }]"
          @tap="onPeriodChange(index)">
          {{ tab }}
        </view>
      </view>

      <view class="line-selector" @tap="showLinePicker = true">
        <text class="line-name">{{ currentLineName || $t('energy.selectProductionLine') }}</text>
        <image class="line-arrow" src="/static/image/common/down-arrow@2x.png" mode="aspectFit" />
      </view>

      <view class="data-grid" v-if="kpiDataList.length > 0">
        <view class="data-item" v-for="(item, index) in kpiDataList" :key="index" @tap="goToDetail(item)">
          <view class="item-header">
            <text class="item-title">{{ item.indicators }}{{ item.unit ? `(${item.unit})` : '' }}</text>
            <text class="arrow-right">›</text>
          </view>
          <text class="item-value">{{ item.value }}</text>
          <image class="item-icon" :src="getKpiIcon(item, index)" mode="aspectFit" />
        </view>
      </view>

      <view class="empty-tip" v-else>
        <text>{{ $t('energy.energyEnergyClass.6141ee') }}</text>
      </view>
    </energy-card>

    <u-picker :show="showTemplatePicker" :columns="templateColumns" @confirm="onTemplateConfirm"
      @cancel="showTemplatePicker = false" />

    <u-picker :key="pickerKey" :show="showDatePicker" :columns="dateColumns" :defaultIndex="dateDefaultIndex"
      @confirm="onDateConfirm" @cancel="showDatePicker = false" />

    <u-picker :show="showLinePicker" :columns="lineColumns" @confirm="onLineConfirm" @cancel="showLinePicker = false" />

    <energy-compare-detail-popup v-model:show="showDetailPopup" :kpi-id="detailPopupData.id"
      :time="detailPopupData.time" :kpi-name="detailPopupData.kpiName" :unit="detailPopupData.unit" />
  </app-page-shell>
</template>

<script setup>
import { useI18n } from 'vue-i18n';

import { ref, computed } from 'vue'
import { userInfoStore } from '@/stores/user'
import AppPageShell from '@/components/app-page-shell/app-page-shell.vue'
import EnergyCard from './components/EnergyCard.vue'
import EnergyCompareDetailPopup from './components/EnergyCompareDetailPopup.vue'
import {
  buildEnergyDatePickerState,
  formatEnergyDisplayDate,
  parseEnergyPickerDate
} from '@/utils/energy-date-picker.js'
const { t } = useI18n();

// 获取用户信息
const userStore = userInfoStore()
const orgId = computed(() => userStore.userInfo?.currentOrgId || '')

// 模板相关
const templateList = ref([])
const currentTemplateName = ref('')
const currentTemplateId = ref('')
const showTemplatePicker = ref(false)
const templateColumns = computed(() => [templateList.value.map(item => item.templateName)])

// 产线相关
const currentLineName = ref('')
const currentLineId = ref('')
const showLinePicker = ref(false)
const lineColumns = computed(() => [
  templateList.value
    .find(template => template.id === currentTemplateId.value)
    ?.lines.map(line => line.areaDTO?.name || line.orgDTO?.name || t('energy.energyEnergyCompare.8ec739')) || []
])

// 时间相关
const currentDate = ref('2025-12-13')
const currentDatetime = ref(0)
const showDatePicker = ref(false)
const pickerKey = ref(0)
const dateDefaultIndex = ref([0, 0, 0])

// 日期选择器列数据
const dateColumns = computed(() => {
  const pickerState = buildEnergyDatePickerState('day', new Date(currentDatetime.value || Date.now()))
  dateDefaultIndex.value = pickerState.defaultIndex
  return pickerState.columns
})

// 周期tabs
const periodTabs = ['昨日', '今日', '本月', '本年']
const activePeriod = ref(1) // 默认今日

// 统计数据
const statsList = ref([
  { value: 0, level: 3, color: '#10B981', icon: '/static/image/energy-compare/level-3.png' },
  { value: 0, level: 2, color: '#FFAA33' },
  { value: 0, level: 1, color: '#FC584E', icon: '/static/image/energy-compare/level-1.png' }
])

// KPI数据列表
const kpiDataList = ref([])

// 原始KPI数据（包含对标信息）
const rawKpiData = ref([])
const showDetailPopup = ref(false)
const detailPopupData = ref({
  id: '',
  time: '',
  kpiName: '',
  unit: '',
})
const kpiIcons = [
  '/static/image/energy-compare/icon-electric-blue@2x.png',
  '/static/image/energy-compare/icon-water-orange@2x.png',
  '/static/image/energy-compare/icon-electric-green@2x.png',
  '/static/image/energy-compare/icon-water-blue@2x.png'
]

// 返回上一页
const goBack = () => {
  uni.navigateBack()
}

// 跳转到详情页
const goToDetail = (item) => {
  if (!item.id) {
    uni.showToast({ title: t('energy.energyEnergyCompare.27fb00'), icon: 'none' })
    return
  }

  detailPopupData.value = {
    id: item.id,
    time: currentDatetime.value,
    kpiName: item.indicators,
    unit: item.unit,
  }
  showDetailPopup.value = true
}

const getKpiIcon = (item, index) => {
  if (item.isWarning) return '/static/image/energy-compare/icon-water-orange@2x.png'
  return kpiIcons[index % kpiIcons.length]
}

// 加载模板列表
const loadTemplateList = async () => {
  try {
    uni.showLoading({ title: t('energy.energyEnergyCompareDetail.b5d12f') })
    const res = await uni.$API.energy.getKpiComparisonTemplates({
      orgId: orgId.value,
      pageSize: 20
    })
    templateList.value = res.data || []
    if (templateList.value.length > 0) {
      currentTemplateName.value = templateList.value[0].templateName
      currentTemplateId.value = templateList.value[0].id
      // 设置第一条产线
      const firstTemplate = templateList.value[0]
      if (firstTemplate.lines && firstTemplate.lines.length > 0) {
        const firstLine = firstTemplate.lines[0]
        currentLineName.value = firstLine.areaDTO?.name || firstTemplate.lines[0].orgDTO?.name || t('energy.energyEnergyCompare.263003')
        currentLineId.value = firstLine.id
      }
    }
    uni.hideLoading()
  } catch (error) {
    uni.hideLoading()
    console.error('加载模板列表失败:', error)
    uni.showToast({ title: t('energy.energyEnergyCompareDetail.65dc46'), icon: 'none' })
  }
}

// 加载KPI数据
const loadKpiData = async () => {
  try {
    if (!currentTemplateId.value || !currentDatetime.value) return
    uni.showLoading({ title: t('energy.energyEnergyCompareDetail.b5d12f') })
    const res = await uni.$API.energy.getKpiByDate(currentTemplateId.value, currentDatetime.value)
    rawKpiData.value = res.data || []
    processKpiData()
    uni.hideLoading()
  } catch (error) {
    uni.hideLoading()
    console.error('加载KPI数据失败:', error)
    uni.showToast({ title: t('energy.energyEnergyCompareDetail.65dc46'), icon: 'none' })
  }
}

// 处理KPI数据
const processKpiData = () => {
  if (!rawKpiData.value || rawKpiData.value.length === 0) {
    kpiDataList.value = []
    statsList.value = [
      { value: 0, level: 3, color: '#10B981', icon: '/static/image/energy-compare/level-3.png' },
      { value: 0, level: 2, color: '#FFAA33' },
      { value: 0, level: 1, color: '#FC584E', icon: '/static/image/energy-compare/level-1.png' }
    ]
    return
  }

  // 获取当前选中的生产线索引
  const selectedTemplate = templateList.value.find(t => t.id === currentTemplateId.value)

  const lineIndex = selectedTemplate?.lines?.findIndex(l =>
    l.areaDTO?.name === currentLineName.value || l.orgDTO?.name === currentLineName.value
  ) || 0

  // 安全获取数值
  const getNumericValue = (val) => {
    if (val === null || val === undefined) return null
    if (typeof val === 'number') return val
    if (typeof val === 'string') return parseFloat(val)
    return null
  }

  // 统计数据 - 统计所有时间段（昨日+今日+本月+本年）
  const periodKeys = ['theLastDay', 'theDay', 'theMonth', 'theYear']

  // 计算单个时间维度的报警次数
  const getSingleWarn = (lineData, periodKey, levelType) => {
    const periodData = lineData[periodKey] || {}
    const value = getNumericValue(periodData.value)
    const kpi = periodData.kpi || {}
    // calcTypeEnum 在 periodData 上,不在 kpi 里
    const calcTypeEnum = periodData.calcTypeEnum


    // 若该时间段没有值 => 不报警(0)
    if (value === null) {
      return 0
    }

    // 获取该等级的标准值
    const standardValue = kpi[levelType]
    // 若该等级未配置先进值 => 返回 0(不计数)
    if (standardValue === null || standardValue === undefined) {
      return 0
    }

    // FORWARD: 正向指标（越大越好，如产量）- value < 标准值时报警
    // BACKWARD: 反向指标（越小越好，如电耗）- value > 标准值时报警
    let warn = 0
    if (calcTypeEnum === 'FORWARD') {
      warn = value < standardValue ? 1 : 0
    } else if (calcTypeEnum === 'BACKWARD') {
      warn = value > standardValue ? 1 : 0
    } else {
    }

    return warn
  }

  // 计算单个指标在某等级下的报警次数（遍历4个时间段）
  const getWarnNum = (lineData, levelType) => {
    let totalWarn = 0
    periodKeys.forEach(periodKey => {
      totalWarn += getSingleWarn(lineData, periodKey, levelType)
    })
    return totalWarn
  }

  // 统计各级报警数量（遍历所有对标指标）
  const disGood = () => {
    let worldLevelGood = 0  // 1级报警数
    let nationLevelGood = 0 // 2级报警数
    let companyLevelGood = 0 // 3级报警数
    let validIndicatorCount = 0 // 有标准值的指标数
    let totalIndicatorCount = 0 // 对标指标总数

    rawKpiData.value.forEach((item, idx) => {
      const kpiInfo = item.kpiComparisonDTO || {}

      // 只统计对标指标(kpiComparisonType == "DUIBIAOKPI")
      if (kpiInfo.kpiComparisonType !== 'DUIBIAOKPI') {
        return
      }

      // 取当前产线数据
      const mLine = item.list?.[lineIndex] || {}

      // 检查是否有标准值(随便取一个时间段的kpi来检查)
      const sampleKpi = mLine.theYear?.kpi || mLine.theDay?.kpi || {}
      const hasStandardValue = sampleKpi.worldLevelGood || sampleKpi.nationLevelGood || sampleKpi.companyLevelGood

      if (!hasStandardValue) {
        return
      }

      totalIndicatorCount++
      validIndicatorCount++

      // 分别计算该指标在各等级下的报警次数（4个时间段累计）
      const worldWarn = getWarnNum(mLine, 'worldLevelGood')
      const nationWarn = getWarnNum(mLine, 'nationLevelGood')
      const companyWarn = getWarnNum(mLine, 'companyLevelGood')

      worldLevelGood += worldWarn
      nationLevelGood += nationWarn
      companyLevelGood += companyWarn

    })

    return { worldLevelGood, nationLevelGood, companyLevelGood }
  }

  // 计算等级统计（不随tab切换改变）
  const levelStats = disGood()
  statsList.value = [
    { value: levelStats.companyLevelGood, level: 3, color: '#10B981', icon: '/static/image/energy-compare/level-3.png' },
    { value: levelStats.nationLevelGood, level: 2, color: '#FFAA33' },
    { value: levelStats.worldLevelGood, level: 1, color: '#FC584E', icon: '/static/image/energy-compare/level-1.png' }
  ]

  // 处理当前tab的KPI数据展示
  kpiDataList.value = rawKpiData.value.map(item => {
    const kpiInfo = item.kpiComparisonDTO || {}
    const lineData = item.list?.[lineIndex] || {}
    const periodKey = periodKeys[activePeriod.value]
    const periodData = lineData[periodKey] || {}

    let value = '-'
    let isWarning = false

    const numericValue = getNumericValue(periodData.value)
    const kpi = periodData.kpi || {}

    if (numericValue !== null) {
      value = Number(numericValue.toFixed(2))
      // 根据当前指标的判断逻辑来设置警告
      const standardValue = kpi.worldLevelGood
      // calcTypeEnum 在 periodData 上,不在 kpi 里
      const calcTypeEnum = periodData.calcTypeEnum
      if (standardValue !== null && standardValue !== undefined) {
        if (calcTypeEnum === 'FORWARD') {
          isWarning = numericValue < standardValue
        } else if (calcTypeEnum === 'BACKWARD') {
          isWarning = numericValue > standardValue
        }
      }
    }

    return {
      id: kpiInfo.id || '', // 保存指标ID用于跳转
      indicators: kpiInfo.indicators || '-',
      unit: kpiInfo.unit || '',
      value,
      isWarning
    }
  })
}

// 模板选择确认
const onTemplateConfirm = (e) => {
  const selectedName = e.value[0]
  const selectedTemplate = templateList.value.find(item => item.templateName === selectedName)

  if (selectedTemplate) {
    currentTemplateName.value = selectedTemplate.templateName
    currentTemplateId.value = selectedTemplate.id

    // 重置产线选择
    if (selectedTemplate.lines && selectedTemplate.lines.length > 0) {
      const firstLine = selectedTemplate.lines[0]
      currentLineName.value = firstLine.areaDTO?.name || firstLine.orgDTO?.name || t('energy.energyEnergyCompare.263003')
      currentLineId.value = firstLine.id
    } else {
      currentLineName.value = ''
      currentLineId.value = ''
    }

    loadKpiData()
  }

  showTemplatePicker.value = false
}

// 产线选择确认
const onLineConfirm = (e) => {
  const selectedName = e.value[0]
  currentLineName.value = selectedName
  // 切换产线时重新计算（因为统计是基于当前产线的）
  processKpiData()
  showLinePicker.value = false
}

// 切换周期
const onPeriodChange = (index) => {
  activePeriod.value = index
  // 切换tab时只更新数据展示，不重新计算等级统计（等级统计是固定的）
  processKpiData()
}

// 切换日期（上一天/下一天）
const changeDate = (offset) => {
  const current = new Date(currentDatetime.value)
  current.setDate(current.getDate() + offset)
  currentDatetime.value = current.getTime()
  updateDateDisplay()
  loadKpiData()
}

// 日期选择确认
const onDateConfirm = (e) => {
  const selectedDate = parseEnergyPickerDate('day', e.value)
  if (isNaN(selectedDate.getTime())) {
    uni.showToast({ title: t('energy.energyEnergyCompare.13a4b3'), icon: 'none' })
    showDatePicker.value = false
    return
  }

  currentDatetime.value = selectedDate.getTime()
  updateDateDisplay()
  showDatePicker.value = false
  loadKpiData()
}

// 更新日期显示
const updateDateDisplay = () => {
  currentDate.value = formatEnergyDisplayDate(currentDatetime.value, 'day')
}

// 设置默认日期为今天
const setDefaultDate = () => {
  const now = new Date()
  currentDatetime.value = now.getTime()
  updateDateDisplay()
}

// 页面首屏模板与 KPI 数据使用 uni-app 页面生命周期初始化。
onLoad(async () => {
  setDefaultDate()
  await loadTemplateList()
  if (currentTemplateId.value) {
    loadKpiData()
  }
})
</script>

<style scoped lang="scss">
.template-trigger {
  display: flex;
  align-items: center;
  gap: 10rpx;
  height: 64rpx;
  color: #2F2F2F;
  font-size: 30rpx;
}

.template-trigger__text {
  max-width: 260rpx;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.template-trigger__arrow {
  width: 28rpx;
  height: 28rpx;
}

.date-switch {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 88rpx;
  margin: 20rpx 22rpx 0;
  padding: 0 36rpx;
  box-sizing: border-box;
  border-radius: 16rpx;
  background: rgba(255, 255, 255, 0.94);
}

.date-switch__btn {
  display: flex;
  align-items: center;
  gap: 8rpx;
  color: #9B9B9B;
  font-size: 28rpx;
}

.date-switch__chevron {
  font-size: 46rpx;
  line-height: 1;
}

.date-switch__current {
  color: #2F2F2F;
  font-size: 34rpx;
  font-weight: 600;
}

.stats-card {
  margin: -20rpx 22rpx 20rpx;
  padding: 18rpx;
  border-radius: 16rpx;
  background: #FFF;
  position: relative;
  z-index: 10;
}

.stats-card__inner {
  display: flex;
  justify-content: space-evenly;
  align-items: center;
  min-height: 118rpx;
  border-radius: 10rpx;
  background: linear-gradient(180deg, #F3F8FF 0%, #F8FBFF 100%);
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14rpx;
  flex: 1;
}

.stat-item__label {
  display: flex;
  align-items: center;
  gap: 12rpx;
  color: #666;
  font-size: 28rpx;
  min-height: 80rpx;
}

.stat-item__icon {
  width: 32rpx;
  height: 32rpx;
}

.stat-item__icon--empty {
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  color: #FFF;
  font-size: 22rpx;
  font-weight: 700;
}

.stat-item__value {
  color: #07305F;
  font-size: 48rpx;
  font-weight: 600;
  line-height: 1;
}

.compare-card {
  margin: 0 22rpx 24rpx;
  padding: 34rpx 18rpx 28rpx;
}

.tabs {
  display: flex;
  width: 100%;
  gap: 24rpx;
}

.tab-item {
  display: flex;
  flex: 1;
  height: 56rpx;
  justify-content: center;
  align-items: center;
  border-radius: 28rpx;
  background: #F6F6F6;
  color: #4B4B4B;
  font-size: 28rpx;
}

.tab-item.active {
  background: #1677FF;
  color: #FFF;
  font-weight: 600;
}

.line-selector {
  display: inline-flex;
  align-items: center;
  gap: 10rpx;
  margin-top: 34rpx;
  margin-bottom: 30rpx;
  color: #2F2F2F;
  font-size: 32rpx;
  font-weight: 600;
}

.line-name {
  max-width: 560rpx;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.line-arrow {
  width: 28rpx;
  height: 28rpx;
}

.data-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: 24rpx;
  row-gap: 24rpx;
  width: 100%;
}

.data-item {
  position: relative;
  width: 100%;
  min-height: 146rpx;
  padding: 28rpx 24rpx 22rpx;
  box-sizing: border-box;
  border-radius: 10rpx;
  background: linear-gradient(180deg, #F6FAFF 0%, #F3F7FA 100%);
  overflow: hidden;
}

.data-item:active {
  opacity: 0.72;
}

.item-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8rpx;
  min-height: 42rpx;
}

.item-title {
  flex: 1;
  color: #8A8A8A;
  font-size: 25rpx;
  line-height: 36rpx;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.arrow-right {
  color: #777;
  font-size: 42rpx;
  line-height: 32rpx;
}

.item-value {
  display: block;
  margin-top: 20rpx;
  color: #07305F;
  font-size: 38rpx;
  font-weight: 600;
  line-height: 1;
}

.item-icon {
  position: absolute;
  right: 26rpx;
  bottom: 24rpx;
  width: 52rpx;
  height: 52rpx;
}

.empty-tip {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 80rpx 0;
  color: #999;
  font-size: 28rpx;
}
</style>
