<template>
  <view class="history-page">
    <view class="history-header">
      <custom-nav-bar bg-color="#ffffff" tint-color="#111111" :blur="false">
        <template #center>
          <view class="nav-title" @tap.stop="openLineSelector">
            <text v-if="selectedPath.length" class="nav-prefix">{{ selectedPathPrefix }}</text>
            <text v-if="selectedPathPrefix" class="nav-separator">›</text>
            <text class="nav-current">{{ selectedPathCurrent || t('system.shiftHandoverDefaultLine') }}</text>
          </view>
        </template>
      </custom-nav-bar>

      <view class="date-filter" @tap="changeDateRange">
        <uni-icons type="calendar" size="19" color="#4f5661"></uni-icons>
        <text class="date-text">{{ dateRange.start }}</text>
        <text class="date-mid">{{ t('common.to') }}</text>
        <text class="date-text">{{ dateRange.end }}</text>
        <uni-icons type="bottom" size="13" color="#6c737f"></uni-icons>
      </view>
    </view>

    <scroll-view scroll-y class="history-scroll" :scroll-top="scrollTop">
      <view class="history-content">
        <view class="tabs">
          <view
            v-for="tab in tabs"
            :key="tab.key"
            class="tab-item"
            :class="{ active: activeTab === tab.key }"
            @tap="setActiveTab(tab.key)"
          >
            <text>{{ tab.label }}</text>
          </view>
        </view>

        <template v-if="activeTab === 'stats'">
          <shift-handover-history-stats-panel
            :overview-cards="overviewCards"
            :indicator-groups="indicatorGroups"
            :stop-stat-blocks="stopStatBlocks"
            :stop-top-groups="stopTopGroups"
            :shift-stat-blocks="shiftStatBlocks"
            :abnormal-stat-blocks="abnormalStatBlocks"
            :loading="loading"
          />
        </template>

        <view v-else class="record-section">
          <shift-record-timeline
            :records="currentRecords"
            :loading="loading"
            :empty-text="t('system.shiftHandoverNoTabData', { tab: activeTabLabel })"
            @action="handleRecordAction"
          />
        </view>
      </view>
    </scroll-view>

    <view class="bottom-bar">
      <view class="bottom-item" @tap="goWorkbench">
        <image class="bottom-icon" src="/static/image/production/shift-handover/workbench.png" mode="aspectFit" />
        <text>{{ t('system.shiftHandoverWorkbench') }}</text>
      </view>
      <view class="bottom-add" @tap="createRecord">
        <uni-icons type="plusempty" size="34" color="#ffffff"></uni-icons>
      </view>
      <view class="bottom-item active">
        <image class="bottom-icon" src="/static/image/production/shift-handover/history-active.png" mode="aspectFit" />
        <text>{{ t('system.shiftHandoverHistory') }}</text>
      </view>
    </view>

    <custom-selector-popup v-model:show="showLinePicker" :title="t('system.shiftHandoverSelectLine')">
      <template #prefix>
        <view class="selector-breadcrumb">
          <text class="selector-crumb" :class="{ active: pickerPath.length === 0 }" @tap="pickerPath = []">{{ t('common.all') }}</text>
          <text v-for="(node, index) in pickerPath" :key="node.id" class="selector-crumb" @tap="backToLevel(index)">
            / {{ node.name }}
          </text>
        </view>
      </template>

      <view v-for="node in currentPickerNodes" :key="node.id" class="selector-row" @tap="selectPickerNode(node)">
        <view class="selector-row-main">
          <text class="selector-row-title">{{ node.name }}</text>
          <text class="selector-row-tip">{{ node.children && node.children.length ? t('system.shiftHandoverDeeper') : t('system.shiftHandoverQueryStats') }}</text>
        </view>
        <uni-icons :type="node.children && node.children.length ? 'right' : 'checkbox-filled'" size="18"
          :color="node.children && node.children.length ? '#98a2b3' : '#1778FD'"></uni-icons>
      </view>
    </custom-selector-popup>

    <app-date-range-picker
      v-model:show="showDatePicker"
      :title="t('system.shiftHandoverSelectDateRange')"
      :model-value="dateRange"
      value-type="string"
      :shortcuts="rangeShortcuts"
      min-date="2020-01-01"
      :max-date="datePickerMaxDate"
      @confirm="confirmDateRange"
    />

    <custom-global-modal />
  </view>
</template>

<script setup>
import { computed } from 'vue';
import { AppDateRangePicker } from '@/components/common/date-picker';
import ShiftRecordTimeline from './components/shift-record-timeline.vue';
import ShiftHandoverHistoryStatsPanel from './components/ShiftHandoverHistoryStatsPanel.vue';
import CustomGlobalModal from '@/components/custom-global-modal/custom-global-modal.vue';
import { useShiftHandoverHistoryData } from './composables/useShiftHandoverHistoryData.js';

// Mose 开发
defineOptions({
  inheritAttrs: false,
});

const {
  activeTab,
  loading,
  scrollTop,
  showLinePicker,
  showDatePicker,
  pickerPath,
  selectedPath,
  dateRange,
  indicatorGroups,
  tabs,
  activeTabLabel,
  selectedPathPrefix,
  selectedPathCurrent,
  datePickerMaxDate,
  currentPickerNodes,
  overviewCards,
  currentRecords,
  stopStatBlocks,
  abnormalStatBlocks,
  stopTopGroups,
  shiftStatBlocks,
  setActiveTab,
  changeDateRange,
  confirmDateRange,
  openLineSelector,
  backToLevel,
  selectPickerNode,
  handleRecordAction,
  createRecord,
  goWorkbench,
  initPage,
  onPageShow,
  t,
} = useShiftHandoverHistoryData();

const rangeShortcuts = computed(() => [
  { key: '7d', label: t('common.last7Days'), preset: 'naturalDays', days: 7 },
  { key: '30d', label: t('common.last30Days'), preset: 'naturalDays', days: 30 },
  { key: '90d', label: t('common.last90Days'), preset: 'naturalDays', days: 90 },
  { key: 'month', label: t('common.thisMonth'), preset: 'monthToDate' },
  { key: 'year', label: t('common.thisYear'), preset: 'yearToDate' },
  { key: 'custom', label: t('common.custom'), preset: 'custom' },
]);

onLoad(async options => {
  await initPage(options);
});

onShow(() => {
  onPageShow();
});
</script>

<style lang="scss" scoped>
.history-page {
  --history-header-height: calc(var(--status-bar-height, 44px) + 176rpx);
  --history-bottom-height: calc(112rpx + env(safe-area-inset-bottom));
  position: relative;
  min-height: 100vh;
  overflow: hidden;
  background: #f5f5f5;
  color: #2f2f2f;
  font-family: "PingFang SC", sans-serif;
}

.history-header {
  position: fixed;
  top: 0;
  right: 0;
  left: 0;
  z-index: 20;
  height: var(--history-header-height);
  background: #ffffff;
}

.nav-title {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 0;
  width: 100%;
  gap: 10rpx;
  color: #40444c;
  font-size: 28rpx;
  line-height: 44rpx;
}

.nav-prefix,
.nav-current {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.nav-prefix {
  max-width: 300rpx;
}

.nav-current {
  max-width: 156rpx;
  font-weight: 600;
}

.nav-separator {
  flex: 0 0 auto;
  color: #7a818c;
}

.date-filter {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto minmax(0, 1fr) auto;
  align-items: center;
  column-gap: 28rpx;
  height: 80rpx;
  padding: 0 32rpx;
  color: #4f5661;
  font-size: 28rpx;
  line-height: 40rpx;
  box-sizing: border-box;
}

.date-text,
.date-mid {
  text-align: center;
}

.history-scroll {
  position: fixed;
  top: var(--history-header-height);
  right: 0;
  bottom: var(--history-bottom-height);
  left: 0;
  height: auto;
  box-sizing: border-box;
}

.history-content {
  min-height: 100%;
  box-sizing: border-box;
  padding: 24rpx 24rpx 32rpx;
}

.tabs {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  align-items: center;
  column-gap: 20rpx;
  margin-bottom: 24rpx;
}

.tab-item {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 0;
  height: 56rpx;
  border-radius: 999rpx;
  color: #4a4f57;
  font-size: 24rpx;
  line-height: 34rpx;
}

.tab-item text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tab-item.active {
  background: #e5f1ff;
  color: #1778fd;
}

.record-section {
  min-height: 720rpx;
}

.bottom-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 30;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  min-height: 122rpx;
  height: var(--history-bottom-height);
  padding: 0 48rpx env(safe-area-inset-bottom);
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 -1rpx 12rpx rgba(31, 45, 61, 0.08);
}

.bottom-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #5f6673;
  font-size: 22rpx;
  line-height: 32rpx;
}

.bottom-item.active {
  color: #1778fd;
}

.bottom-icon {
  width: 24px;
  height: 24px;
  margin-bottom: 8rpx;
}

.bottom-add {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 96rpx;
  height: 96rpx;
  justify-self: center;
  border-radius: 50%;
  background: #1778fd;
  box-shadow: 0 8rpx 18rpx rgba(23, 120, 253, 0.34);
}

.selector-breadcrumb {
  display: flex;
  flex-wrap: wrap;
  gap: 10rpx;
  margin-top: 24rpx;
  color: #667085;
  font-size: 24rpx;
}

.selector-crumb.active {
  color: #1778fd;
}

.selector-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20rpx;
  min-height: 96rpx;
  border-bottom: 1rpx solid #edf0f5;
}

.selector-row-main {
  min-width: 0;
}

.selector-row-title,
.selector-row-tip {
  display: block;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.selector-row-title {
  color: #303744;
  font-size: 28rpx;
  line-height: 40rpx;
}

.selector-row-tip {
  margin-top: 4rpx;
  color: #98a2b3;
  font-size: 22rpx;
  line-height: 30rpx;
}
</style>
