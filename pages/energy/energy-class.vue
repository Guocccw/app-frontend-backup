<template>
  <view class="page-container">
    <view class="header-bg">
      <custom-nav-bar title="班组绩效" :showBack="true" bgColor="transparent" tintColor="#ffffff" />

      <view class="filter-section">
        <view class="line-picker" @click="showDeptPicker = true">
          <text>{{ currentDeptName || '原料制备' }}</text>
          <text class="arrow">v</text>
        </view>

        <view class="time-filter">
          <view class="date-text" @click="showDatePicker = true">
            <text>{{ currentDate }}</text>
            <text class="arrow">▼</text>
          </view>

          <view class="tabs-wrap">
            <view v-for="(tab, index) in timeTabs" :key="index"
              :class="['tab-item', activeTab === index ? 'active' : '']" @click="onTimeTabChange(index)">
              {{ tab }}
            </view>
          </view>
        </view>
      </view>
    </view>

    <view class="card chart-card">
      <view class="card-title">
        <text>{{ currentProjectName }}</text>
        <text v-if="tableData.length > 1" class="project-indicator">({{ currentProjectIndex + 1 }}/{{ tableData.length
        }})</text>
      </view>

      <!-- 空数据提示 -->
      <view v-if="tableData.length === 0" class="empty-state">
        <image class="empty-icon" src="/static/image/home/empty.png" mode="aspectFit" />
        <text class="empty-text">暂无数据</text>
      </view>

      <view v-else class="chart-wrapper">
        <text v-if="tableData.length > 1" class="nav-arrow left" @click="() => switchProject(-1)">&lt;</text>
        <view class="chart-container">
          <l-echart ref="barChartRef"></l-echart>
        </view>
        <text v-if="tableData.length > 1" class="nav-arrow right" @click="() => switchProject(1)">&gt;</text>
      </view>

      <view v-if="tableData.length > 0" class="btn-group">
        <view :class="['btn-item', dateRangeType === 'lastMonth' ? 'active' : '']"
          @click="onDateRangeChange('lastMonth')">上月</view>
        <view :class="['btn-item', dateRangeType === 'month' ? 'active' : '']" @click="onDateRangeChange('month')">月数据
        </view>
        <view :class="['btn-item', dateRangeType === 'year' ? 'active' : '']" @click="onDateRangeChange('year')">年数据
        </view>
      </view>
    </view>

    <view class="card podium-card">
      <!-- 空数据提示 -->
      <view v-if="rankingData.length === 0" class="empty-state small">
        <text class="empty-text">暂无排名数据</text>
      </view>

      <view v-else class="podium-wrapper">
        <view v-if="rankingData.length >= 2" class="podium-item silver">
          <view class="avatar-wrap">
            <image class="avatar" src="/static/avatar_default.png" />
            <view class="medal silver-medal">2</view>
          </view>
          <text class="name">{{ rankingData[1].name }}</text>
        </view>
        <view v-else class="podium-item silver">
          <view class="avatar-wrap">
            <image class="avatar" src="/static/avatar_default.png" />
            <view class="medal silver-medal">2</view>
          </view>
          <text class="name">-</text>
        </view>

        <view v-if="rankingData.length >= 1" class="podium-item gold">
          <view class="avatar-wrap">
            <image class="avatar main" src="/static/avatar_default.png" />
            <view class="medal gold-medal">1</view>
          </view>
          <text class="name">{{ rankingData[0].name }}</text>
        </view>
        <view v-else class="podium-item gold">
          <view class="avatar-wrap">
            <image class="avatar main" src="/static/avatar_default.png" />
            <view class="medal gold-medal">1</view>
          </view>
          <text class="name">-</text>
        </view>

        <view v-if="rankingData.length >= 3" class="podium-item bronze">
          <view class="avatar-wrap">
            <image class="avatar" src="/static/avatar_default.png" />
            <view class="medal bronze-medal">3</view>
          </view>
          <text class="name">{{ rankingData[2].name }}</text>
        </view>
        <view v-else class="podium-item bronze">
          <view class="avatar-wrap">
            <image class="avatar" src="/static/avatar_default.png" />
            <view class="medal bronze-medal">3</view>
          </view>
          <text class="name">-</text>
        </view>
      </view>
    </view>

    <view class="card table-card">
      <!-- 空数据提示 -->
      <view v-if="tableData.length === 0" class="empty-state small">
        <text class="empty-text">暂无表格数据</text>
      </view>

      <view v-else>
        <view class="table-header">
          <view class="th flex-2">项目</view>
          <view v-for="(header, index) in tableHeaders" :key="index" class="th">{{ header }}</view>
        </view>

        <view class="table-body">
          <view class="table-row" v-for="(item, index) in tableData" :key="index">
            <view class="td flex-2">{{ item.project || '考核项目' }}</view>
            <view v-for="(header, hIndex) in tableHeaders" :key="hIndex" class="td"
              :class="{ 'status-text': item[header] === '未开始' || item[header] === null || item[header] === '' }">
              {{ item[header] || '-' }}
            </view>
          </view>
        </view>
      </view>
    </view>

    <u-picker :show="showDeptPicker" :columns="deptColumns" @confirm="onDeptConfirm" @cancel="showDeptPicker = false" />
    <u-picker :show="showDatePicker" :columns="dateColumns" @confirm="onDateConfirm" @cancel="showDatePicker = false" />

    <!-- 可拖动的悬浮图片 -->
    <float-image @click="onFloatImageClick" />
  </view>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick, computed } from 'vue'
import * as echarts from 'echarts'
import { getAreaTree, getTeamPerformance } from '@/api/modules/energy.js'
import { userInfoStore } from '@/stores/user.js'
import FloatImage from '@/components/float-image/float-image.vue'

// 用户信息
const userStore = userInfoStore()

// 状态控制
const showDeptPicker = ref(false)
const showDatePicker = ref(false)
const currentDeptName = ref('')
const currentDeptId = ref('')
const currentDate = ref('')
const activeTab = ref(1) // 默认选中"月"
const timeTabs = ['日', '月']

const deptColumns = ref([[]])
const dateColumns = ref([[], []])
const areaList = ref([]) // 保存区域列表，避免重复请求
const dateRangeType = ref('month') // 日期范围类型：lastMonth(上月), month(月数据), year(年数据)

// 表格数据
const tableData = ref([])

// 当前显示的项目索引
const currentProjectIndex = ref(0)

// 当前显示的项目名称
const currentProjectName = computed(() => {
  if (tableData.value.length > 0) {
    return tableData.value[currentProjectIndex.value]?.project || '考核项目'
  }
  return '考核项目'
})

// 排名数据
const rankingData = ref([])

// 计算表头（从表格数据中提取班组名称）
const tableHeaders = computed(() => {
  if (tableData.value.length > 0) {
    const firstRow = tableData.value[0]
    return Object.keys(firstRow).filter(key => key !== 'project')
  }
  return []
})

// 图表配置
const barChartRef = ref(null)
const barOption = {
  grid: { top: '10%', left: '3%', right: '3%', bottom: '10%', containLabel: true },
  xAxis: {
    type: 'category',
    data: [],
    axisLine: { lineStyle: { color: '#EEEEEE' } },
    axisTick: { show: false },
    axisLabel: { color: '#666' }
  },
  yAxis: {
    type: 'value',
    splitLine: { lineStyle: { type: 'dashed' } },
    axisLabel: { show: false }
  },
  series: [{
    data: [],
    type: 'bar',
    barWidth: '30%',
    itemStyle: {
      color: '#4A90E2',
      borderRadius: [4, 4, 0, 0]
    }
  }]
}

const initChart = () => {
  nextTick(() => {
    if (barChartRef.value) {
      barChartRef.value.init(echarts, chart => {
        chart.setOption(barOption)
      })
    }
  })
}

const updateChart = (data) => {
  const names = data.map(item => item.name)
  const values = data.map(item => {
    if (item.value === '未开始' || item.value === null) {
      return 0
    }
    return Number(item.value) || 0
  })

  barOption.xAxis.data = names
  barOption.series[0].data = values

  nextTick(() => {
    if (barChartRef.value) {
      barChartRef.value.init(echarts, chart => {
        chart.setOption(barOption)
      })
    }
  })
}

// 加载区域设备树
const loadAreaTree = async () => {
  try {
    const orgId = userStore.userInfo?.currentOrgId
    if (!orgId) {
      console.warn('[班组绩效] 未获取到组织ID')
      return
    }

    const res = await getAreaTree(orgId)
    if (res.status === 'success' && res.data && res.data.length > 0) {
      // 提取所有区域节点
      const areas = []
      const extractAreas = (nodes) => {
        nodes.forEach(node => {
          if (node.type === 'AREA') {
            areas.push({ id: node.id, name: node.name })
          }
          if (node.children && node.children.length > 0) {
            extractAreas(node.children)
          }
        })
      }
      extractAreas(res.data)

      if (areas.length > 0) {
        areaList.value = areas // 保存区域列表
        deptColumns.value = [areas.map(a => a.name)]
        currentDeptName.value = areas[0].name
        currentDeptId.value = areas[0].id
      }
    }
  } catch (error) {
    console.error('[班组绩效] 加载区域设备树失败:', error)
  }
}

// 加载班组绩效数据
const loadTeamPerformance = async () => {
  try {
    const orgId = userStore.userInfo?.currentOrgId
    if (!orgId || !currentDeptId.value) {
      console.warn('[班组绩效] 参数不完整')
      return
    }

    // 计算时间戳和粒度
    const { timestamp, gran } = getCurrentTimestamp()

    const params = {
      areaId: currentDeptId.value,
      orgId: orgId,
      gran: gran,
      date: timestamp
    }

    console.log('[班组绩效] 请求参数:', params)

    const res = await getTeamPerformance(params)
    if (res.status === 'success' && res.data) {
      // 更新表格数据
      if (res.data.table && res.data.table.length > 0) {
        tableData.value = res.data.table.map(item => {
          const row = { project: item.project }
          item.data.forEach(d => {
            row[d.name] = d.value
          })
          return row
        })

        // 重置项目索引
        currentProjectIndex.value = 0

        // 使用第一个项目的数据更新图表
        updateChart(res.data.table[0].data)
      }

      // 更新排名数据
      if (res.data.paiming && res.data.paiming.length > 0) {
        rankingData.value = res.data.paiming
      }
    }
  } catch (error) {
    console.error('[班组绩效] 加载班组绩效数据失败:', error)
  }
}

// 保存当前选择的日期信息
const selectedDateInfo = ref({
  year: new Date().getFullYear(),
  month: new Date().getMonth() + 1
})

// 获取当前时间戳（根据选择的粒度和日期）
const getCurrentTimestamp = () => {
  const { year, month } = selectedDateInfo.value

  let date
  let gran

  if (dateRangeType.value === 'year') {
    // 年数据：返回所选年份1月1日的时间戳
    date = new Date(year, 0, 1)
    gran = 'YEAR'
  } else if (dateRangeType.value === 'lastMonth') {
    // 上月：返回上个月1号的时间戳
    const lastMonth = month - 1
    const lastMonthYear = lastMonth === 0 ? year - 1 : year
    const lastMonthValue = lastMonth === 0 ? 12 : lastMonth
    date = new Date(lastMonthYear, lastMonthValue - 1, 1)
    gran = 'MONTH'
  } else {
    // 月数据：返回所选月份1号的时间戳
    date = new Date(year, month - 1, 1)
    gran = 'MONTH'
  }

  return {
    timestamp: date.getTime(),
    gran: gran
  }
}

// 更新日期显示
const updateDateDisplay = () => {
  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth() + 1

  // 初始化选择的日期
  selectedDateInfo.value = { year, month }

  if (activeTab.value === 0) {
    // 日
    currentDate.value = `${year}-${String(month).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  } else {
    // 月
    currentDate.value = `${year}-${String(month).padStart(2, '0')}`
  }

  // 更新日期选择器列
  const years = []
  const months = []
  for (let y = year - 2; y <= year; y++) {
    years.push(`${y}年`)
  }
  for (let m = 1; m <= 12; m++) {
    months.push(`${String(m).padStart(2, '0')}月`)
  }
  dateColumns.value = [years, months]
}

const onTimeTabChange = (index) => {
  activeTab.value = index
  updateDateDisplay()
  loadTeamPerformance()
}

const onDeptConfirm = (e) => {
  const selectedName = e.value[0]

  // 从缓存的区域列表中查找
  const selected = areaList.value.find(a => a.name === selectedName)
  if (selected) {
    currentDeptName.value = selected.name
    currentDeptId.value = selected.id
    showDeptPicker.value = false
    loadTeamPerformance()
  }
}

const onDateConfirm = (e) => {
  const yearStr = e.value[0].replace('年', '')
  const monthStr = e.value[1].replace('月', '')

  const year = parseInt(yearStr)
  const month = parseInt(monthStr)

  // 更新选择的日期信息
  selectedDateInfo.value = { year, month }

  if (activeTab.value === 0) {
    // 日
    currentDate.value = `${year}-${String(month).padStart(2, '0')}-01`
  } else {
    // 月
    currentDate.value = `${year}-${String(month).padStart(2, '0')}`
  }

  showDatePicker.value = false
  loadTeamPerformance()
}

// 日期范围切换（上月/月数据/年数据）
const onDateRangeChange = (type) => {
  dateRangeType.value = type

  // 更新日期显示
  const { year, month } = selectedDateInfo.value

  if (type === 'lastMonth') {
    // 上月
    const lastMonth = month - 1
    const lastMonthYear = lastMonth === 0 ? year - 1 : year
    const lastMonthValue = lastMonth === 0 ? 12 : lastMonth
    currentDate.value = `${lastMonthYear}-${String(lastMonthValue).padStart(2, '0')}`
  } else if (type === 'month') {
    // 月数据
    currentDate.value = `${year}-${String(month).padStart(2, '0')}`
  } else if (type === 'year') {
    // 年数据
    currentDate.value = `${year}年`
  }

  // 重新加载数据
  loadTeamPerformance()
}

// 切换考核项目（指标）
const switchProject = (direction) => {
  if (tableData.value.length <= 1) return

  currentProjectIndex.value += direction

  // 循环切换
  if (currentProjectIndex.value < 0) {
    currentProjectIndex.value = tableData.value.length - 1
  } else if (currentProjectIndex.value >= tableData.value.length) {
    currentProjectIndex.value = 0
  }

  // 更新图表显示当前项目
  updateCurrentProjectChart()
}

// 更新当前项目的图表
const updateCurrentProjectChart = () => {
  if (tableData.value.length === 0) return

  const currentProject = tableData.value[currentProjectIndex.value]
  if (!currentProject) return

  // 提取班组数据
  const chartData = []
  const headers = tableHeaders.value

  headers.forEach(header => {
    chartData.push({
      name: header,
      value: currentProject[header]
    })
  })

  updateChart(chartData)
}

// 悬浮图片点击事件
const onFloatImageClick = () => {
  // 跳转到详情页，传递区域信息
  uni.navigateTo({
    url: `/pages/energy/energy-class-detail?nodeId=${currentDeptId.value}&nodeType=AREA&lineName=${encodeURIComponent(currentDeptName.value)}`
  })
}

onMounted(() => {
  updateDateDisplay()
  loadAreaTree().then(() => {
    loadTeamPerformance()
  })
  initChart()
})
</script>

<style scoped lang="scss">
.page-container {
  min-height: 100vh;
  background-color: #F8FAFF;
  padding-bottom: 40rpx;
}

/* 沿用 energy-peak-valley 的顶部样式 */
.header-bg {
  background: linear-gradient(180deg, #1E81FF 0%, #3A8DFE 60%, transparent 100%);
  padding-top: var(--status-bar-height, 88rpx);
  padding-bottom: 60rpx;
}

.filter-section {
  padding: 20rpx 32rpx;
}

.line-picker {
  display: inline-flex;
  align-items: center;
  padding: 10rpx 24rpx;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 30rpx;
  color: #FFF;
  font-size: 28rpx;
  margin-bottom: 24rpx;
  gap: 12rpx;
  border: 1px solid rgba(255, 255, 255, 0.3);
}

.time-filter {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12rpx 16rpx;
  border-radius: 16rpx;
  background: #FFFFFF;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.05);
}

.date-text {
  display: flex;
  align-items: center;
  gap: 8rpx;
  font-size: 28rpx;
  color: #333;
  padding-left: 12rpx;
  font-weight: 500;
}

.tabs-wrap {
  display: flex;
  background: #F5F5F5;
  border-radius: 30rpx;
  padding: 4rpx;
}

.tab-item {
  padding: 8rpx 32rpx;
  border-radius: 30rpx;
  font-size: 26rpx;
  color: #999;

  &.active {
    background: #FFF;
    color: #1E81FF;
    font-weight: bold;
  }
}

/* 卡片通用 */
.card {
  margin: 20rpx 32rpx 24rpx;
  background: #FFF;
  border-radius: 20rpx;
  padding: 30rpx;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.03);
  position: relative;
  z-index: 10;
}

.card-title {
  font-size: 30rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 30rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;

  .project-indicator {
    font-size: 24rpx;
    font-weight: normal;
    color: #999;
    margin-left: 16rpx;
  }
}

/* 空数据状态 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80rpx 0;
  min-height: 300rpx;

  &.small {
    padding: 60rpx 0;
    min-height: 200rpx;
  }

  .empty-icon {
    width: 200rpx;
    height: 200rpx;
    margin-bottom: 24rpx;
    opacity: 0.5;
  }

  .empty-text {
    font-size: 28rpx;
    color: #999;
    text-align: center;
  }
}

/* 柱状图区域 */
.chart-wrapper {
  display: flex;
  align-items: center;
  height: 300rpx;
  position: relative;

  .nav-arrow {
    color: #CCC;
    font-size: 48rpx;
    cursor: pointer;
    user-select: none;
    flex-shrink: 0;
    line-height: 1;

    &:active {
      color: #1E81FF;
    }

    &.left {
      order: -1;
    }

    &.right {
      order: 1;
    }
  }

  .chart-container {
    width: calc(100% - 40rpx);
    height: 100%;
    min-width: 0;
  }
}

.btn-group {
  display: flex;
  justify-content: space-around;
  margin-top: 30rpx;

  .btn-item {
    padding: 12rpx 40rpx;
    background: #F5F7FA;
    border-radius: 40rpx;
    font-size: 26rpx;
    color: #666;

    &.active {
      background: #1E81FF;
      color: #FFF;
    }
  }
}

/* 领奖台排名 */
.podium-wrapper {
  display: flex;
  justify-content: center;
  align-items: flex-end;
  padding: 20rpx 0;
  gap: 40rpx;
}

.podium-item {
  display: flex;
  flex-direction: column;
  align-items: center;

  .avatar-wrap {
    position: relative;

    .avatar {
      width: 100rpx;
      height: 100rpx;
      border-radius: 50%;
      border: 4rpx solid #EEE;

      &.main {
        width: 130rpx;
        height: 130rpx;
        border-color: #FFD700;
      }
    }
  }

  .name {
    margin-top: 16rpx;
    font-size: 26rpx;
    color: #333;
  }

  .medal {
    position: absolute;
    top: -10rpx;
    left: -10rpx;
    width: 40rpx;
    height: 40rpx;
    border-radius: 50%;
    display: flex;
    justify-content: center;
    align-items: center;
    color: #FFF;
    font-size: 20rpx;
    font-weight: bold;
  }
}

.gold-medal {
  background: linear-gradient(135deg, #FFD700, #FFA500);
}

.silver-medal {
  background: linear-gradient(135deg, #C0C0C0, #808080);
}

.bronze-medal {
  background: linear-gradient(135deg, #CD7F32, #8B4513);
}

/* 数据表格 */
.table-card {
  margin-top: 0;
  padding: 0;
  overflow: hidden;
}

.table-header {
  display: flex;
  background: #F8FAFF;
  padding: 20rpx 0;

  .th {
    flex: 1;
    text-align: center;
    font-size: 26rpx;
    color: #999;
  }
}

.table-row {
  display: flex;
  padding: 24rpx 0;
  border-bottom: 1px solid #F0F0F0;

  .td {
    flex: 1;
    text-align: center;
    font-size: 26rpx;
    color: #333;
  }
}

.flex-2 {
  flex: 2 !important;
  text-align: left !important;
  padding-left: 30rpx;
}

.status-text {
  color: #BBB;
}
</style>
