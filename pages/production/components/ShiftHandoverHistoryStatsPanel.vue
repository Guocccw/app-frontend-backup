<template>
  <view>
    <!-- 概览卡片 -->
    <view class="section-card">
      <text class="section-title">{{ t('system.shiftHandoverOverview') }}</text>
      <view class="summary-grid">
        <view v-for="item in overviewCards" :key="item.label" class="summary-card">
          <text class="summary-label">{{ item.label }}</text>
          <text class="summary-value">{{ item.value }}</text>
          <image class="summary-icon" :src="item.icon" mode="aspectFit" />
        </view>
      </view>
    </view>

    <!-- 指标面板 -->
    <view class="section-card">
      <text class="section-title">{{ t('system.shiftHandoverIndicator') }}</text>
      <view v-if="indicatorGroups.length" class="indicator-list">
        <view v-for="group in indicatorGroups" :key="group.title" class="indicator-panel">
          <text class="panel-title">{{ group.title }}</text>
          <view class="bar-list">
            <view v-for="row in group.rows" :key="row.name" class="bar-row">
              <text class="bar-name" :class="{ 'bar-name--average': row.isAverage }">{{ row.name }}</text>
              <view class="bar-track">
                <view class="bar-fill" :style="{ width: `${row.percent}%` }"></view>
              </view>
              <text class="bar-value">{{ row.value }}</text>
            </view>
          </view>
        </view>
      </view>
      <view v-else class="empty-panel">
        <uni-icons type="list" size="26" color="#b7c2d2"></uni-icons>
        <text>{{ loading ? t('system.shiftHandoverLoadingIndicators') : t('system.shiftHandoverNoIndicators') }}</text>
      </view>
    </view>

    <!-- 停机统计 -->
    <view class="section-card">
      <text class="section-title">{{ t('system.shiftHandoverStopStats') }}</text>
      <view v-for="block in stopStatBlocks" :key="block.title" class="stat-block">
        <text class="stat-title">{{ block.title }}</text>
        <view class="stack-bar">
          <view
            v-for="item in block.items"
            :key="item.name"
            class="stack-segment"
            :class="`stack-segment--${item.colorIndex}`"
            :style="{ width: `${item.percent || 0}%` }"
          >
            <text v-if="item.value">{{ item.value }}</text>
          </view>
        </view>
        <view class="legend-grid">
          <view v-for="item in block.items" :key="item.name" class="legend-item">
            <view class="legend-dot" :class="`legend-dot--${item.colorIndex}`"></view>
            <text>{{ item.name }}：{{ item.value }}（{{ item.percent }}%）</text>
          </view>
        </view>
      </view>

      <view v-if="stopTopGroups.length" class="top-list">
        <view v-for="group in stopTopGroups" :key="group.title" class="indicator-panel">
          <text class="panel-title">{{ group.title }}</text>
          <view class="bar-list">
            <view v-for="row in group.rows" :key="row.name" class="bar-row">
              <text class="bar-name" :class="{ 'bar-name--average': row.isAverage }">{{ row.name }}</text>
              <view class="bar-track">
                <view class="bar-fill" :style="{ width: `${row.percent}%` }"></view>
              </view>
              <text class="bar-value">{{ row.value }}</text>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 交接班统计 -->
    <view class="section-card">
      <text class="section-title">{{ t('system.shiftHandoverShiftSection') }}</text>
      <view v-for="block in shiftStatBlocks" :key="block.title" class="stat-block">
        <text class="stat-title">{{ block.title }}</text>
        <view class="stack-bar">
          <view
            v-for="item in block.items"
            :key="item.name"
            class="stack-segment"
            :class="`stack-segment--${item.colorIndex}`"
            :style="{ width: `${item.percent || 0}%` }"
          >
            <text v-if="item.value">{{ item.value }}</text>
          </view>
        </view>
        <view class="legend-grid">
          <view v-for="item in block.items" :key="item.name" class="legend-item">
            <view class="legend-dot" :class="`legend-dot--${item.colorIndex}`"></view>
            <text>{{ item.name }}：{{ item.value }}（{{ item.percent }}%）</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 异常统计 -->
    <view class="section-card">
      <text class="section-title">{{ t('system.shiftHandoverAbnormalSection') }}</text>
      <view v-for="block in abnormalStatBlocks" :key="block.title" class="stat-block">
        <text class="stat-title">{{ block.title }}</text>
        <view class="stack-bar">
          <view
            v-for="item in block.items"
            :key="item.name"
            class="stack-segment"
            :class="`stack-segment--${item.colorIndex}`"
            :style="{ width: `${item.percent || 0}%` }"
          >
            <text v-if="item.value">{{ item.value }}</text>
          </view>
        </view>
        <view class="legend-grid">
          <view v-for="item in block.items" :key="item.name" class="legend-item">
            <view class="legend-dot" :class="`legend-dot--${item.colorIndex}`"></view>
            <text>{{ item.name }}：{{ item.value }}（{{ item.percent }}%）</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { useI18n } from 'vue-i18n';
const { t } = useI18n();

defineProps({
  overviewCards: { type: Array, default: () => [] },
  indicatorGroups: { type: Array, default: () => [] },
  stopStatBlocks: { type: Array, default: () => [] },
  stopTopGroups: { type: Array, default: () => [] },
  shiftStatBlocks: { type: Array, default: () => [] },
  abnormalStatBlocks: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false },
});
</script>

<style lang="scss" scoped>
.section-card {
  width: 100%;
  box-sizing: border-box;
  margin-bottom: $shiftHistorySpaceMd;
  padding: $shiftHistorySpaceMd;
  border-radius: $shiftHistorySectionRadius;
  background: $shiftHistoryCardBg;
}

.section-title {
  display: block;
  color: $shiftHistoryTextColor;
  font-size: $shiftHistorySectionTitleSize;
  font-weight: 600;
  line-height: $shiftHistorySectionTitleLineHeight;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: $shiftHistorySpaceSm;
  margin-top: $shiftHistorySpaceMd;
}

.summary-card {
  position: relative;
  min-height: $shiftHistorySummaryHeight;
  padding: $shiftHistorySpaceMd;
  box-sizing: border-box;
  overflow: hidden;
  border-radius: $shiftHistoryPanelRadius;
  background: $shiftHistorySummaryBg;
}

.summary-label {
  display: block;
  padding-right: calc(
    #{$shiftHistoryOverviewIconSize} + #{$shiftHistorySpaceSm}
  );
  color: $shiftHistoryTextColor;
  font-size: $shiftHistorySubTitleSize;
  line-height: $shiftHistorySubTitleLineHeight;
}

.summary-value {
  display: block;
  margin-top: $shiftHistorySpaceSm;
  color: $shiftHistoryValueColor;
  font-size: $shiftHistoryValueSize;
  font-weight: 600;
  line-height: $shiftHistorySectionTitleLineHeight;
}

.summary-icon {
  position: absolute;
  right: $shiftHistorySpaceMd;
  bottom: $shiftHistorySpaceMd;
  width: $shiftHistoryOverviewIconSize;
  height: $shiftHistoryOverviewIconSize;
}

.indicator-list {
  margin-top: $shiftHistorySpaceMd;
}

.indicator-panel {
  margin-bottom: $shiftHistorySpaceMd;
  padding: $shiftHistorySpaceMd;
  border-radius: $shiftHistoryPanelRadius;
  background: $shiftHistoryPanelBg;
}

.indicator-panel:last-child {
  margin-bottom: 0;
}

.panel-title {
  display: block;
  color: $shiftHistoryTextColor;
  font-size: $shiftHistorySubTitleSize;
  line-height: $shiftHistorySubTitleLineHeight;
}

.bar-list {
  margin-top: $shiftHistorySpaceSm;
}

.bar-row {
  display: grid;
  grid-template-columns: minmax(0, 240rpx) minmax(0, 1fr) auto;
  align-items: center;
  column-gap: $shiftHistorySpaceSm;
  min-height: $shiftHistoryIndicatorRowHeight;
}

.bar-name {
  min-width: 0;
  overflow: hidden;
  display: -webkit-box;
  line-clamp: 2;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  color: $shiftHistoryTextColor;
  font-size: $shiftHistoryBodySize;
  line-height: $shiftHistoryBodyLineHeight;
}

.bar-name--average {
  text-align: right;
}

.bar-track {
  position: relative;
  height: $shiftHistoryIndicatorBarHeight;
  overflow: hidden;
  border-radius: $shiftHistoryPillRadius;
  background: $shiftHistoryTrackColor;
}

.bar-fill {
  height: 100%;
  border-radius: $shiftHistoryPillRadius;
  background: $shiftHistoryBarGradient;
}

.bar-value {
  min-width: $shiftHistorySpaceXl;
  color: $shiftHistorySecondaryTextColor;
  font-size: $shiftHistoryBodySize;
  line-height: $shiftHistoryBodyLineHeight;
}

.stat-block {
  margin-top: $shiftHistorySpaceLg;
}

.stat-title {
  display: block;
  color: $shiftHistoryTextColor;
  font-size: $shiftHistorySubTitleSize;
  font-weight: 400;
  line-height: $shiftHistorySubTitleLineHeight;
}

.stack-bar {
  display: flex;
  width: 100%;
  height: $shiftHistorySpaceLg;
  margin-top: $shiftHistorySpaceSm;
  overflow: hidden;
  border-radius: $shiftHistoryPillRadius;
  background: $shiftHistoryEmptyTrackColor;
}

.stack-segment {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 0;
  color: $uni-text-color-inverse;
  font-size: $shiftHistoryBodySize;
  line-height: $shiftHistorySpaceLg;
}

.stack-segment--0,
.legend-dot--0 {
  background: $shiftHistoryLegendCyan;
}

.stack-segment--1,
.legend-dot--1 {
  background: $shiftHistoryLegendPurple;
}

.stack-segment--2,
.legend-dot--2 {
  background: $shiftHistoryLegendBlue;
}

.stack-segment--3,
.legend-dot--3 {
  background: $shiftHistoryLegendAmber;
}

.stack-segment--4,
.legend-dot--4 {
  background: $shiftHistoryLegendSky;
}

.legend-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: $shiftHistorySpaceMd $shiftHistorySpaceLg;
  margin-top: $shiftHistorySpaceMd;
  padding: 0 $shiftHistoryLegendSidePadding;
  box-sizing: border-box;
}

.legend-item {
  display: flex;
  align-items: flex-start;
  min-width: 0;
  gap: $shiftHistorySpaceSm;
  color: $shiftHistoryTextColor;
  font-size: $shiftHistoryBodySize;
  line-height: $shiftHistoryBodyLineHeight;
}

.legend-item text {
  min-width: 0;
  white-space: normal;
  word-break: break-word;
}

.legend-dot {
  flex: 0 0 auto;
  width: $shiftHistoryLegendDotSize;
  height: $shiftHistoryLegendDotSize;
  margin-top: $shiftHistoryLegendDotOffset;
}

.empty-panel {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: $shiftHistoryEmptyHeight;
  gap: $shiftHistorySpaceMd;
  color: $shiftHistoryMutedTextColor;
  font-size: $shiftHistoryBodySize;
}
</style>
