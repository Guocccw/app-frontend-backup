<template>
  <view class="task-stat-page">
    <view class="task-stat-header app-gradient-header">
      <custom-nav-bar :title="$t('system.homeFeatureStatAnalysis')" :show-back="true" bg-color="transparent"
        tint-color="#ffffff" :blur="false" @back="goBack" />

      <view class="filter-row">
        <view class="search-box" hover-class="search-box--hover" :hover-stay-time="100" @click="onSelectObject">
          <u-icon name="search" size="32rpx" color="#bbbbbb" />
          <text class="search-placeholder">{{ objectName || $t('device.taskStatSelectObject') }}</text>
        </view>
        <view class="date-picker" hover-class="date-picker--hover" :hover-stay-time="100"
          @click="showDatePicker = true">
          <text class="date-text">{{ dateText }}</text>
          <u-icon name="arrow-down-fill" size="18rpx" color="#ffffff" />
        </view>
      </view>

      <scroll-view class="tab-scroll" scroll-x :show-scrollbar="false">
        <view class="tab-row">
          <view v-for="tab in tabs" :key="tab.key" class="tab-item"
            :class="{ 'tab-item--active': activeTab === tab.key }" hover-class="tab-item--hover" :hover-stay-time="100"
            @click="onTabChange(tab.key)">
            <text class="tab-item__text">{{ tab.label }}</text>
          </view>
        </view>
      </scroll-view>
    </view>

    <scroll-view v-if="activeTab === 'task'" class="content-scroll" scroll-y :show-scrollbar="false">
      <view class="card">
        <view class="card-head">
          <text class="card-title">{{ $t('device.taskStatInspectionTitle') }}</text>
          <text class="card-total">{{ $t('device.taskStatTotalTasks') }} {{ inspectionStat.total }}</text>
        </view>
        <view class="stat-row">
          <view v-for="item in inspectionStat.items" :key="item.key" class="stat-col">
            <text class="stat-percent" :style="{ color: item.color }">{{ item.percent }}%</text>
            <text class="stat-label">{{ item.label }} {{ item.count }}</text>
          </view>
        </view>
      </view>

      <view class="card">
        <view class="card-head">
          <text class="card-title">{{ $t('device.taskStatHazardTitle') }}</text>
          <text class="card-total">{{ $t('device.taskStatTotalTasks') }} {{ hazardStat.total }}</text>
        </view>
        <view class="stat-row">
          <view v-for="item in hazardStat.items" :key="item.key" class="stat-col">
            <text class="stat-percent" :style="{ color: item.color }">{{ item.percent }}%</text>
            <text class="stat-label">{{ item.label }} {{ item.count }}</text>
          </view>
        </view>
      </view>

      <view class="card card--last">
        <view class="card-head">
          <text class="card-title">{{ $t('device.taskStatMaintRepairTitle') }}</text>
          <text class="card-total">{{ $t('device.taskStatTotalTasks') }} {{ maintRepairStat.total }}</text>
        </view>

        <view class="mini-cards">
          <view v-for="item in maintRepairStat.summary" :key="item.key" class="mini-card"
            :style="{ backgroundColor: item.bg }">
            <text class="mini-card__label">{{ item.label }} {{ item.count }}</text>
            <text class="mini-card__percent" :style="{ color: item.color }">{{ item.percent }}%</text>
          </view>
        </view>

        <view class="legend-row">
          <view v-for="item in maintRepairStat.legend" :key="item.key" class="legend-item">
            <view class="legend-dot" :style="{ backgroundColor: item.color }" />
            <text class="legend-text">{{ item.label }}</text>
          </view>
        </view>

        <view class="chart-row">
          <view v-for="chart in maintRepairStat.charts" :key="chart.key" class="chart-box">
            <view class="donut" :style="buildRingStyle(chart.segments)">
              <view class="donut-hole">
                <text class="donut-title">{{ chart.title }}</text>
                <text class="donut-value">{{ chart.total }}</text>
              </view>
            </view>
          </view>
        </view>
      </view>

      <view class="safe-bottom" />
    </scroll-view>

    <MaintenanceAnalysis v-if="activeTab === 'maintenance'" />
    <HazardAnalysis v-if="activeTab === 'hazard'" />
    <FaultAnalysis v-if="activeTab === 'fault'" />
    <MaterialAnalysis v-if="activeTab === 'material'" />
    <AlarmAnalysis v-if="activeTab === 'alarm'" />

    <view class="datetime-picker-host">
      <u-datetime-picker :show="showDatePicker" v-model="dateValue" mode="date" @confirm="onDateConfirm"
        @cancel="showDatePicker = false" @close="showDatePicker = false" />
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import MaintenanceAnalysis from './components/maintenance-analysis.vue';
import HazardAnalysis from './components/hazard-analysis.vue';
import FaultAnalysis from './components/fault-analysis.vue';
import MaterialAnalysis from './components/material-analysis.vue';
import AlarmAnalysis from './components/alarm-analysis.vue';

const { t, locale } = useI18n();

const activeTab = ref('task');
const objectName = ref('');
const showDatePicker = ref(false);
const dateValue = ref(new Date(2026, 4, 9).getTime());

const tabs = computed(() => [
  { key: 'task', label: t('device.taskStatTabTask') },
  { key: 'maintenance', label: t('device.taskStatTabMaintenance') },
  { key: 'hazard', label: t('device.taskStatTabHazard') },
  { key: 'fault', label: t('device.taskStatTabFault') },
  { key: 'material', label: t('device.taskStatTabMaterial') },
  { key: 'alarm', label: t('device.taskStatTabAlarm') },
]);

const dateText = computed(() => {
  const date = new Date(dateValue.value);
  if (Number.isNaN(date.getTime())) return '';
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate();
  if (String(locale.value).startsWith('en')) {
    return `${y}/${m}/${d}`;
  }
  return `${y}${t('device.taskStatDateYear')}${m}${t('device.taskStatDateMonth')}${d}${t('device.taskStatDateDay')}`;
});

const inspectionStat = computed(() => ({
  total: 17,
  items: [
    { key: 'pending', percent: 80, count: 15, color: '#f5a623', label: t('device.taskStatPendingInspection') },
    { key: 'missed', percent: 20, count: 2, color: '#ff4d4f', label: t('device.taskStatMissedInspection') },
    { key: 'done', percent: 0, count: 0, color: '#1677ff', label: t('device.taskStatInspected') },
  ],
}));

const hazardStat = computed(() => ({
  total: 17,
  items: [
    { key: 'audited', percent: 20, count: 0, color: '#1677ff', label: t('device.taskStatAudited') },
    { key: 'processed', percent: 80, count: 0, color: '#1677ff', label: t('device.taskStatProcessed') },
    { key: 'accepted', percent: 0, count: 0, color: '#1677ff', label: t('device.taskStatAccepted') },
  ],
}));

const maintRepairStat = computed(() => ({
  total: 34,
  summary: [
    {
      key: 'left',
      label: t('device.taskStatPendingExecute'),
      count: 24,
      percent: 20,
      color: '#ff8a00',
      bg: '#fff6ec',
    },
    {
      key: 'right',
      label: t('device.taskStatPendingExecute'),
      count: 24,
      percent: 80,
      color: '#1677ff',
      bg: '#edf4ff',
    },
  ],
  legend: [
    { key: 'pending', label: t('device.taskStatPendingExecute'), color: '#1677ff' },
    { key: 'executed', label: t('device.taskStatExecuted'), color: '#7d6df2' },
    { key: 'acceptance', label: t('device.taskStatPendingAcceptance'), color: '#1ec7c3' },
  ],
  charts: [
    {
      key: 'repair',
      title: t('device.taskStatRepair'),
      total: 20,
      segments: [
        { color: '#1ec7c3', value: 8 },
        { color: '#1677ff', value: 8 },
        { color: '#7d6df2', value: 4 },
      ],
    },
    {
      key: 'maintenance',
      title: t('device.taskStatMaintenance'),
      total: 20,
      segments: [
        { color: '#1677ff', value: 12 },
        { color: '#7d6df2', value: 8 },
      ],
    },
  ],
}));

function buildRingStyle(segments) {
  const total = segments.reduce((sum, item) => sum + Number(item.value || 0), 0);
  if (!total) {
    return { background: '#eef1f6' };
  }
  let start = 0;
  const stops = segments.map(item => {
    const end = start + (Number(item.value) / total) * 100;
    const stop = `${item.color} ${start}% ${end}%`;
    start = end;
    return stop;
  });
  return { background: `conic-gradient(${stops.join(', ')})` };
}

function onSelectObject() {
  uni.showToast({
    title: t('device.taskStatSelectObject'),
    icon: 'none',
  });
}

function onTabChange(key) {
  if (key === activeTab.value) return;
  if (key !== 'task' && key !== 'maintenance' && key !== 'hazard' && key !== 'fault' && key !== 'material' && key !== 'alarm') {
    const tab = tabs.value.find(item => item.key === key);
    uni.showToast({
      title: t('system.homeFunctionListDeveloping', { name: tab?.label || '' }),
      icon: 'none',
    });
    return;
  }
  activeTab.value = key;
}

function onDateConfirm() {
  showDatePicker.value = false;
}

function goBack() {
  uni.navigateBack({
    fail: () => uni.switchTab({ url: '/pages/home/home' }),
  });
}
</script>

<style lang="scss" scoped>
// flex: 1;
.task-stat-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  background: #f5f5f5;
  font-family: 'PingFang SC', sans-serif;
}

.task-stat-header {
  // flex-shrink: 0;
  padding-bottom: 120rpx;


  // width: 375px;
  // height: 304px;
  // background: linear-gradient(180deg, #1494F9 0.12%, #066BF9 50.59%, #ffffff00 99.88%);
  // --app-page-header-gradient: linear-gradient(180deg, #178fff 0%, #3da3ff 58%, #6db8ff 100%);
}

.filter-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
  padding: 8rpx 24rpx 16rpx;
  box-sizing: border-box;
}

.search-box {
  flex: 1;
  min-width: 0;
  height: 68rpx;
  display: flex;
  align-items: center;
  gap: 12rpx;
  padding: 0 24rpx;
  border-radius: 999rpx;
  background: #ffffff;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.05);
}

.search-box--hover {
  opacity: 0.92;
}

.search-placeholder {
  flex: 1;
  min-width: 0;
  font-size: 28rpx;
  color: #bbbbbb;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.date-picker {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 4rpx;
  padding: 8rpx 0 8rpx 4rpx;
}

.date-picker--hover {
  opacity: 0.88;
}

.date-text {
  font-size: 28rpx;
  color: #ffffff;
  font-weight: 500;
  white-space: nowrap;
}

.tab-scroll {
  width: 100%;
  height: 88rpx;
}

.tab-row {
  display: inline-flex;
  align-items: center;
  height: 88rpx;
  padding: 0 24rpx;
  white-space: nowrap;
}

.tab-item {
  position: relative;
  flex-shrink: 0;
  height: 88rpx;
  padding: 0 22rpx;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.tab-item__text {
  font-size: 28rpx;
  color: rgba(255, 255, 255, 0.75);
  line-height: 40rpx;
  white-space: nowrap;
}

.tab-item--active .tab-item__text {
  color: #ffffff;
  font-weight: 600;
}

.tab-item--active::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 8rpx;
  transform: translateX(-50%);
  width: 48rpx;
  height: 6rpx;
  border-radius: 6rpx;
  background: #ffffff;
}

.tab-item--hover {
  opacity: 0.88;
}

.content-scroll {
  flex: 1;
  min-height: 0;
  height: 0;
  padding: 24rpx 24rpx 0;
  box-sizing: border-box;
  margin-top: -120rpx;
}

.card {
  margin-bottom: 24rpx;
  padding: 28rpx 24rpx 32rpx;
  border-radius: 16rpx;
  background: #ffffff;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.05);
}

.card--last {
  margin-bottom: 0;
}

.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24rpx;
}

.card-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #333333;
  line-height: 42rpx;
}

.card-total {
  font-size: 24rpx;
  color: #999999;
  line-height: 34rpx;
}

.stat-row {
  display: flex;
  align-items: stretch;
  padding: 4rpx 0;
}

.stat-col {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 12rpx 8rpx;

  &+& {
    border-left: 1rpx solid #eef1f6;
  }
}

.stat-percent {
  font-size: 52rpx;
  font-weight: 700;
  line-height: 64rpx;
}

.stat-label {
  margin-top: 6rpx;
  font-size: 24rpx;
  color: #999999;
  line-height: 34rpx;
  text-align: center;
}

.mini-cards {
  display: flex;
  gap: 16rpx;
  margin-bottom: 24rpx;
}

.mini-card {
  flex: 1;
  min-width: 0;
  padding: 20rpx 24rpx 24rpx;
  border-radius: 12rpx;
}

.mini-card__label {
  display: block;
  font-size: 26rpx;
  color: #333333;
  line-height: 36rpx;
}

.mini-card__percent {
  display: block;
  margin-top: 12rpx;
  font-size: 48rpx;
  font-weight: 700;
  line-height: 56rpx;
}

.legend-row {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 32rpx;
  margin-bottom: 24rpx;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.legend-dot {
  width: 12rpx;
  height: 12rpx;
  border-radius: 50%;
}

.legend-text {
  font-size: 24rpx;
  color: #999999;
  line-height: 34rpx;
}

.chart-row {
  display: flex;
  gap: 12rpx;
}

.chart-box {
  flex: 1;
  min-width: 0;
  display: flex;
  justify-content: center;
}

.donut {
  position: relative;
  width: 280rpx;
  height: 280rpx;
  border-radius: 50%;
}

.donut-hole {
  position: absolute;
  inset: 22%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: #ffffff;
}

.donut-title {
  font-size: 26rpx;
  color: #666666;
  line-height: 36rpx;
}

.donut-value {
  margin-top: 2rpx;
  font-size: 40rpx;
  font-weight: 700;
  color: #333333;
  line-height: 48rpx;
}

.safe-bottom {
  height: calc(32rpx + env(safe-area-inset-bottom));
}

.datetime-picker-host {
  flex: 0 0 0;
  height: 0;
  overflow: visible;

  :deep(.u-datetime-picker) {
    flex: none;
  }
}
</style>
