<template>
  <view>
    <!-- 概览卡片 -->
    <view class="section-card">
      <text class="section-title">{{ t('system.shiftHandoverOverview') }}</text>
      <view class="summary-grid">
        <view v-for="item in overviewCards" :key="item.label" class="summary-card">
          <text class="summary-label">{{ item.label }}</text>
          <text class="summary-value">{{ item.value }}</text>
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
              <text class="bar-name">{{ row.name }}</text>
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
            :style="{ width: `${item.percent || 0}%`, background: item.color }"
          >
            <text v-if="item.value">{{ item.value }}</text>
          </view>
        </view>
        <view class="legend-grid">
          <view v-for="item in block.items" :key="item.name" class="legend-item">
            <view class="legend-dot" :style="{ background: item.color }"></view>
            <text>{{ item.name }}：{{ item.value }}（{{ item.percent }}%）</text>
          </view>
        </view>
      </view>

      <view v-if="stopTopGroups.length" class="top-list">
        <view v-for="group in stopTopGroups" :key="group.title" class="indicator-panel">
          <text class="panel-title">{{ group.title }}</text>
          <view class="bar-list">
            <view v-for="row in group.rows" :key="row.name" class="bar-row">
              <text class="bar-name">{{ row.name }}</text>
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
            :style="{ width: `${item.percent || 0}%`, background: item.color }"
          >
            <text v-if="item.value">{{ item.value }}</text>
          </view>
        </view>
        <view class="legend-grid">
          <view v-for="item in block.items" :key="item.name" class="legend-item">
            <view class="legend-dot" :style="{ background: item.color }"></view>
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
            :style="{ width: `${item.percent || 0}%`, background: item.color }"
          >
            <text v-if="item.value">{{ item.value }}</text>
          </view>
        </view>
        <view class="legend-grid">
          <view v-for="item in block.items" :key="item.name" class="legend-item">
            <view class="legend-dot" :style="{ background: item.color }"></view>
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
  margin-bottom: 24rpx;
  padding: 24rpx;
  border-radius: 16rpx;
  background: #ffffff;
}

.section-title {
  display: block;
  color: #2f2f2f;
  font-size: 28rpx;
  font-weight: 600;
  line-height: 44rpx;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16rpx;
  margin-top: 18rpx;
}

.summary-card {
  min-height: 124rpx;
  padding: 20rpx 22rpx;
  box-sizing: border-box;
  border: 1rpx solid rgba(20, 86, 240, 0.08);
  border-radius: 10rpx;
  background: linear-gradient(180deg, rgba(22, 119, 255, 0.08) 0%, rgba(255, 255, 255, 0.14) 100%);
}

.summary-label {
  display: block;
  color: #4f5661;
  font-size: 26rpx;
  line-height: 36rpx;
}

.summary-value {
  display: block;
  margin-top: 10rpx;
  color: #2f2f2f;
  font-size: 34rpx;
  font-weight: 600;
  line-height: 42rpx;
}

.indicator-list {
  margin-top: 18rpx;
}

.indicator-panel {
  margin-bottom: 24rpx;
  padding: 24rpx;
  border-radius: 12rpx;
  background: #f4f7fb;
}

.indicator-panel:last-child {
  margin-bottom: 0;
}

.panel-title {
  display: block;
  color: #3d4757;
  font-size: 28rpx;
  line-height: 40rpx;
}

.bar-list {
  margin-top: 18rpx;
}

.bar-row {
  display: grid;
  grid-template-columns: minmax(0, 184rpx) minmax(0, 1fr) auto;
  align-items: center;
  column-gap: 14rpx;
  min-height: 48rpx;
}

.bar-name {
  min-width: 0;
  overflow: hidden;
  display: -webkit-box;
  line-clamp: 2;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  color: #4f5661;
  font-size: 24rpx;
  line-height: 30rpx;
}

.bar-track {
  position: relative;
  height: 16rpx;
  overflow: hidden;
  background: #d8e4f6;
}

.bar-fill {
  height: 100%;
  background: linear-gradient(90deg, #58b7ff 0%, #1778fd 100%);
}

.bar-value {
  min-width: 48rpx;
  color: #747b87;
  font-size: 24rpx;
  line-height: 34rpx;
}

.stat-block {
  margin-top: 28rpx;
}

.stat-title {
  display: block;
  color: #3d4757;
  font-size: 28rpx;
  font-weight: 600;
  line-height: 40rpx;
}

.stack-bar {
  display: flex;
  width: 100%;
  height: 32rpx;
  margin-top: 16rpx;
  overflow: hidden;
  border-radius: 10rpx;
  background: #edf1f7;
}

.stack-segment {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 0;
  color: #ffffff;
  font-size: 24rpx;
  line-height: 32rpx;
}

.legend-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12rpx 24rpx;
  margin-top: 18rpx;
  padding: 0 34rpx;
  box-sizing: border-box;
}

.legend-item {
  display: flex;
  align-items: flex-start;
  min-width: 0;
  gap: 10rpx;
  color: #5f6673;
  font-size: 22rpx;
  line-height: 30rpx;
}

.legend-item text {
  min-width: 0;
  white-space: normal;
  word-break: break-word;
}

.legend-dot {
  flex: 0 0 auto;
  width: 16rpx;
  height: 16rpx;
  margin-top: 7rpx;
}

.empty-panel {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 240rpx;
  gap: 18rpx;
  color: #8b95a5;
  font-size: 26rpx;
}
</style>
