<template>
  <view class="history-page">
    <view class="history-header">
      <custom-nav-bar
        bg-color="#ffffff"
        tint-color="#111111"
        :blur="false"
        title-align="left"
        body-padding-left="18rpx"
        body-padding-right="24rpx"
      >
        <template #center>
          <view
            class="scope-breadcrumb"
            :aria-label="currentLineLabel || t('system.shiftHandoverDefaultLine')"
            @tap="openLineSelector"
          >
            <template v-if="currentBreadcrumb.length">
              <view
                v-for="(item, index) in currentBreadcrumb"
                :key="`${item}-${index}`"
                class="scope-breadcrumb__item"
                :class="{ 'scope-breadcrumb__item--current': index === currentBreadcrumb.length - 1 }"
              >
                <uni-icons
                  v-if="index > 0"
                  class="scope-breadcrumb__separator"
                  type="right"
                  size="13"
                  color="#59616d"
                ></uni-icons>
                <text class="scope-breadcrumb__text">{{ item }}</text>
              </view>
            </template>
            <text v-else class="scope-breadcrumb__placeholder">
              {{ t('system.shiftHandoverDefaultLine') }}
            </text>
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

    <custom-scope-picker
      v-model:show="showLinePicker"
      :title="t('common.selectProductionScope')"
      :options="scopeOptions"
      :selected-id="selectedNodeId"
      :loading="treeLoading"
      :error-text="treeErrorText"
      search-mode="always"
      @retry="retryLineTree"
      @confirm="confirmScope"
    />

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
  treeLoading,
  treeErrorText,
  scrollTop,
  showLinePicker,
  showDatePicker,
  selectedNodeId,
  dateRange,
  indicatorGroups,
  tabs,
  activeTabLabel,
  currentLineLabel,
  currentBreadcrumb,
  datePickerMaxDate,
  scopeOptions,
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
  confirmScope,
  loadTree,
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

const retryLineTree = async () => {
  await loadTree();
  showLinePicker.value = true;
};

onLoad(async options => {
  await initPage(options);
});

onShow(() => {
  onPageShow();
});
</script>

<style lang="scss" scoped>
.history-page {
  position: relative;
  min-height: 100vh;
  overflow: hidden;
  background: $shiftHistoryPageBg;
  color: $shiftHistoryTextColor;
  font-family: 'PingFang SC', sans-serif;
}

.history-header {
  position: fixed;
  top: 0;
  right: 0;
  left: 0;
  z-index: 20;
  height: calc(
    var(--status-bar-height, #{$shiftHistoryStatusBarFallback}) +
      #{$shiftHistoryHeaderContentHeight}
  );
  background: $shiftHistoryCardBg;
}

.scope-breadcrumb {
  display: flex;
  align-items: center;
  width: 100%;
  min-width: 0;
  height: $shiftHistoryTabHeight;
  overflow: hidden;
  color: $shiftHistoryTextColor;
}

.scope-breadcrumb__item {
  display: flex;
  align-items: center;
  min-width: 0;
  max-width: 34%;
  flex: 0 1 auto;
}

.scope-breadcrumb__item:nth-last-child(2) {
  flex: 1 1 auto;
  max-width: none;
}

.scope-breadcrumb__item--current {
  flex: 0 1 auto;
  max-width: 34%;
  font-weight: 600;
}

.scope-breadcrumb__separator {
  flex: none;
  margin: 0 $shiftHistorySpaceXs;
}

.scope-breadcrumb__text,
.scope-breadcrumb__placeholder {
  min-width: 0;
  overflow: hidden;
  color: inherit;
  font-size: $shiftHistorySubTitleSize;
  line-height: $shiftHistorySubTitleLineHeight;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.scope-breadcrumb__placeholder {
  color: $shiftHistoryMutedTextColor;
}

.date-filter {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto minmax(0, 1fr) auto;
  align-items: center;
  column-gap: $shiftHistorySpaceSm;
  height: $shiftHistoryDateHeight;
  padding: 0 $shiftHistorySpaceLg;
  color: $shiftHistoryTextColor;
  font-size: $shiftHistorySubTitleSize;
  line-height: $shiftHistorySubTitleLineHeight;
  box-sizing: border-box;
}

.date-text,
.date-mid {
  text-align: center;
}

.history-scroll {
  position: fixed;
  top: calc(
    var(--status-bar-height, #{$shiftHistoryStatusBarFallback}) +
      #{$shiftHistoryHeaderContentHeight}
  );
  right: 0;
  bottom: calc(#{$shiftHistoryBottomHeight} + env(safe-area-inset-bottom));
  left: 0;
  height: auto;
  box-sizing: border-box;
}

.history-content {
  min-height: 100%;
  box-sizing: border-box;
  padding: $shiftHistorySpaceMd $shiftHistoryPageGap $shiftHistorySpaceLg;
}

.tabs {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  align-items: center;
  column-gap: $shiftHistorySpaceSm;
  margin-bottom: $shiftHistorySpaceMd;
}

.tab-item {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 0;
  height: $shiftHistoryTabHeight;
  border-radius: $shiftHistoryPillRadius;
  color: $shiftHistoryTextColor;
  font-size: $shiftHistoryBodySize;
  line-height: $shiftHistoryBodyLineHeight;
}

.tab-item text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tab-item.active {
  background: $shiftHistoryActiveBg;
  color: $shiftHistoryActiveColor;
  font-weight: 600;
}

.record-section {
  min-height: calc(100vh - #{$shiftHistoryHeaderContentHeight});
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
  min-height: calc(#{$shiftHistoryBottomHeight} + env(safe-area-inset-bottom));
  height: calc(#{$shiftHistoryBottomHeight} + env(safe-area-inset-bottom));
  padding: 0 $shiftHistorySpaceXl env(safe-area-inset-bottom);
  background: $shiftHistoryCardBg;
  box-shadow: $shiftHistoryBottomShadow;
  box-sizing: border-box;
}

.bottom-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: $shiftHistorySecondaryTextColor;
  font-size: $shiftHistorySmallSize;
  line-height: $shiftHistoryBodyLineHeight;
}

.bottom-item.active {
  color: $shiftHistoryActiveColor;
}

.bottom-icon {
  width: $shiftHistorySpaceXl;
  height: $shiftHistorySpaceXl;
  margin-bottom: $shiftHistorySpaceXs;
}

.bottom-add {
  display: flex;
  align-items: center;
  justify-content: center;
  width: $shiftHistoryAddButtonSize;
  height: $shiftHistoryAddButtonSize;
  justify-self: center;
  border-radius: $uni-border-radius-circle;
  background: $shiftHistoryActiveColor;
  box-shadow: $shiftHistoryAddShadow;
}
</style>
