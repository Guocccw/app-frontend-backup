<template>
  <view class="page-container">
    <!-- 顶部蓝色背景与导航 -->
    <view class="header-bg app-gradient-header">
      <custom-nav-bar :title="$t('energy.energyEnergyCompare.cc0273')" :showBack="true" bgColor="transparent" tintColor="#ffffff" @back="goBack" />

      <!-- 筛选区 -->
      <view class="filter-section">
        <!-- 模板选择 -->
        <view class="template-picker" @click="showTemplatePicker = true">
          <text>{{ currentTemplateName || $t('energy.energyEnergyCompare.747179') }}</text>
          <text class="arrow">v</text>
        </view>

        <!-- 日期选择器 -->
        <view class="date-picker-wrapper">
          <view class="date-picker-inner">
            <view class="btn prev" @click="changeDate(-1)">
              < {{ $t('energy.prevDay') }}</view>
                <view class="current-date" @click="showDatePicker = true">{{ currentDate }}</view>
                <view class="btn next" @click="changeDate(1)">{{ $t('energy.nextDay') }} ></view>
            </view>
          </view>
        </view>
      </view>

      <!-- 等级统计卡片 -->
      <view class="stats-card">
        <view class="stat-item" v-for="(item, index) in statsList" :key="index">
          <text class="val" :style="{ color: item.color }">{{ item.value }}</text>
          <text class="label">{{ item.level }}级</text>
        </view>
      </view>

      <!-- 主卡片 -->
      <view class="card main-card">
        <!-- Tabs切换 -->
        <view class="tabs">
          <view v-for="(tab, index) in periodTabs" :key="index"
            :class="['tab-item', activePeriod === index ? 'active' : '']" @click="onPeriodChange(index)">
            {{ tab }}
          </view>
        </view>

        <!-- 生产线选择 -->
        <view class="line-selector" @click="showLinePicker = true">
          <text class="line-name">{{ currentLineName || $t('energy.selectProductionLine') }}</text>
          <text class="arrow-right">></text>
        </view>

        <!-- 数据网格 -->
        <view class="data-grid" v-if="kpiDataList.length > 0">
          <view class="data-item" v-for="(item, index) in kpiDataList" :key="index"
            :class="{ 'is-warning': item.isWarning }" @click="goToDetail(item)">
            <image
              class="data-item-bg"
              :src="item.isWarning ? '/static/image/home-energy/energy-compare-card-warning-bg.svg' : '/static/image/home-energy/energy-compare-card-bg.svg'"
              mode="scaleToFill"
            />
            <view class="item-header">
              <text class="item-title">{{ item.indicators }}</text>
            </view>
            <text class="item-value">{{ item.value }}</text>
            <text class="item-unit">{{ item.unit }}</text>
          </view>
        </view>

        <!-- 空数据提示 -->
        <view class="empty-tip" v-else>
          <text>{{ $t('energy.energyEnergyClass.6141ee') }}</text>
        </view>
      </view>

      <!-- 模板选择器 -->
      <u-picker :show="showTemplatePicker" :columns="templateColumns" @confirm="onTemplateConfirm"
        @cancel="showTemplatePicker = false" />

      <!-- 日期选择器 -->
      <u-picker :key="pickerKey" :show="showDatePicker" :columns="dateColumns" :defaultIndex="dateDefaultIndex"
        @confirm="onDateConfirm" @cancel="showDatePicker = false" />

      <!-- 产线选择器 -->
      <u-picker :show="showLinePicker" :columns="lineColumns" @confirm="onLineConfirm"
        @cancel="showLinePicker = false" />
    </view>
</template>

<script setup>
import { useI18n } from 'vue-i18n';

import { ref, reactive, computed } from 'vue'
import { userInfoStore } from '@/stores/user'
import * as echarts from 'echarts'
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
const lineColumns = computed(() => [templateList.value.find(t => t.id === currentTemplateId.value)?.lines.map(l => l.areaDTO?.name || l.orgDTO?.name || t('energy.energyEnergyCompare.8ec739')) || []])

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
  { value: 0, level: 3, color: '#10B981' },
  { value: 0, level: 2, color: '#FFAA33' },
  { value: 0, level: 1, color: '#FC584E' }
])

// KPI数据列表
const kpiDataList = ref([])

// 原始KPI数据（包含对标信息）
const rawKpiData = ref([])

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

  // 构建页面上下文信息（产线 + 时间）
  const context = `${currentLineName.value} / ${currentDate.value}`

  uni.navigateTo({
    url: `/pages/energy/energy-compare-detail?id=${item.id}&time=${currentDatetime.value}&kpiName=${encodeURIComponent(item.indicators)}&unit=${encodeURIComponent(item.unit)}&context=${encodeURIComponent(context)}`
  })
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
      { value: 0, level: 3, color: '#10B981' },
      { value: 0, level: 2, color: '#FFAA33' },
      { value: 0, level: 1, color: '#FC584E' }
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
    { value: levelStats.companyLevelGood, level: 3, color: '#10B981' },
    { value: levelStats.nationLevelGood, level: 2, color: '#FFAA33' },
    { value: levelStats.worldLevelGood, level: 1, color: '#FC584E' }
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
.page-container {
  min-height: 100vh;
background-color: #F5F5F5;
  font-family: "PingFang SC", sans-serif;
  padding-bottom: 40rpx;
}

.header-bg {
  padding-bottom: 40rpx;
}

.filter-section {
  padding: 20rpx 24rpx;
}

.template-picker {
  display: inline-flex;
  align-items: center;
  padding: 10rpx 24rpx;
  background: #3A8DFE;
  border-radius: 30rpx;
  color: #FFF;
  font-size: 28rpx;
  margin-bottom: 24rpx;
  gap: 16rpx;

  .arrow {
    font-size: 24rpx;
    transform: scaleX(1.5);
  }
}

/* 日期选择器样式 */
.date-picker-wrapper {
  margin-top: 24rpx;
  padding: 0 12rpx;
  width: 100%;
  box-sizing: border-box;
}

.date-picker-inner {
  display: flex;
  height: 84rpx;
  padding: 0 12rpx;
  justify-content: center;
  align-items: center;
  gap: 8rpx;
  border-radius: 16rpx;
  background: var(--app-white-panel-gradient, linear-gradient(180deg, rgba(255, 255, 255, 0.75) 0%, #ffffff 100%));
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);

  .btn {
    display: flex;
    justify-content: center;
    align-items: center;
    width: 172rpx;
    height: 64rpx;
    border: 1rpx solid #E5E5E5;
    color: #999;
    font-size: 26rpx;

    &.prev {
      border-radius: 40rpx 8rpx 8rpx 40rpx;
    }

    &.next {
      border-radius: 8rpx 40rpx 40rpx 8rpx;
    }
  }

  .current-date {
    display: flex;
    width: 323rpx;
    height: 64rpx;
    padding: 16rpx 48rpx;
    box-sizing: border-box;
    justify-content: center;
    align-items: center;
    border-radius: 8rpx;
    border: 1rpx solid #E5E5E5;
    font-size: 28rpx;
    font-weight: 500;
    color: #333;
  }
}

.stats-card {
  margin: -30rpx 24rpx 24rpx;
  display: flex;
  flex-direction: row;
  padding: 32rpx 0;
  justify-content: space-evenly;
  align-items: center;
  border-radius: 16rpx;
  background: #FFF;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.02);
  position: relative;
  z-index: 10;

  .stat-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8rpx;
    flex: 1;
    position: relative;

    &:not(:last-child)::after {
      content: '';
      position: absolute;
      right: 0;
      top: 50%;
      transform: translateY(-50%);
      width: 1px;
      height: 48rpx;
      background: #eee;
    }
  }

  .val {
    font-family: "DIN-Medium", sans-serif;
    font-size: 52rpx;
    line-height: 48rpx;
  }

  .label {
    color: #666666;
    font-family: "PingFang SC";
    font-size: 24rpx;
    line-height: 32rpx;
  }
}

.card {
  margin: 0 24rpx 24rpx;
  background: #FFF;
  border-radius: 16rpx;
  padding: 32rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.02);
}

.main-card {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.tabs {
  display: flex;
  width: 100%;
  gap: 16rpx;

  .tab-item {
    display: flex;
    padding: 12rpx 8rpx;
    justify-content: center;
    align-items: center;
    flex: 1;
    border-radius: 74rpx;
    font-size: 26rpx;
    transition: all 0.2s;

    &.active {
      background: #1778FD;
      color: #FFF;
    }

    &:not(.active) {
      background: #F8F8F8;
      color: #666;
    }
  }
}

.line-selector {
  display: flex;
  width: 100%;
  padding: 20rpx 0;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1rpx solid #E5E5E5;

  .line-name {
    color: #666666;
    font-family: "PingFang SC";
    font-size: 28rpx;
  }

  .arrow-right {
    color: #ccc;
    font-size: 28rpx;
  }
}

.data-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
  width: 100%;
  margin-top: 8rpx;

  .data-item {
    display: flex;
    width: calc(50% - 8rpx);
    min-height: 144rpx;
    padding: 18rpx 24rpx 16rpx;
    box-sizing: border-box;
    flex-direction: column;
    align-items: flex-start;
    gap: 8rpx;
    border-radius: 12rpx;
    background-color: #fff9f3;
    overflow: hidden;
    position: relative;
    cursor: pointer;
    transition: all 0.2s;

    .data-item-bg {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      z-index: 0;
      pointer-events: none;
    }

    &:active {
      opacity: 0.7;
      transform: scale(0.98);
    }

    .item-header {
      display: flex;
      width: 100%;
      align-items: flex-start;
      position: relative;
      z-index: 1;
    }

    .item-title {
      color: #2f2f2f;
      font-family: "PingFang SC";
      font-size: 24rpx;
      line-height: 34rpx;
      word-break: break-all;
    }

    .item-value {
      font-family: "DIN-Medium", sans-serif;
      font-size: 36rpx;
      color: #333;
      position: relative;
      z-index: 1;
    }

    .item-unit {
      font-size: 22rpx;
      color: #999;
      position: relative;
      z-index: 1;
    }

    &.is-warning {
      .item-title {
        padding-right: 44rpx;
      }

      .item-value {
        color: #ff8d1a;
      }
    }
  }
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
