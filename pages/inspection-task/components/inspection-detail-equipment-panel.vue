<template>
  <view
    class="id-equipment"
    :class="{
      'id-equipment--embedded': embedded,
      'id-equipment--pending': variant === 'pending',
    }"
  >
    <view class="id-equipment-top">
      <image
        class="id-equipment-photo"
        :src="equipment.photoUrl"
        mode="aspectFill"
      />
      <view class="id-equipment-main">
        <text class="id-equipment-title">{{ equipment.displayTitle }}</text>
        <view v-if="variant !== 'pending'" class="id-equipment-divider" />
        <view v-if="variant === 'pending'" class="id-pending-run-state">
          <text class="id-status-label">{{ $t('inspectionTask.detail.runStateLabel') }}</text>
          <text
            class="id-status-value"
            :class="`id-status-value--${equipment.runStateClass}`"
          >
            {{ equipment.runStateText }}
          </text>
        </view>
        <view v-else-if="summary" class="id-status-grid">
          <view class="id-status-col">
            <text class="id-status-label">{{ $t('inspectionTask.detail.runStateLabel') }}</text>
            <text
              class="id-status-value"
              :class="`id-status-value--${equipment.runStateClass}`"
            >
              {{ equipment.runStateText }}
            </text>
          </view>
          <view class="id-status-col">
            <text class="id-status-label">{{ $t('inspectionTask.detail.resultLabel') }}</text>
            <text class="id-status-value" :class="summary.resultClass">
              {{ summary.resultText }}
            </text>
          </view>
          <view class="id-status-col">
            <text class="id-status-label">{{ $t('inspectionTask.detail.approveLabel') }}</text>
            <text class="id-status-value id-status-value--default">
              {{ summary.approveText }}
            </text>
          </view>
        </view>
      </view>
    </view>

    <view v-if="summary" class="id-meta-list">
      <template v-if="variant === 'loss'">
        <view class="id-meta-row">
          <text class="id-meta-label">{{ $t('inspectionTask.detail.inspectorLabel') }}</text>
          <text class="id-meta-value">{{ summary.inspector }}</text>
        </view>
        <view class="id-meta-row">
          <text class="id-meta-label">{{ $t('inspectionTask.detail.lossExplainerLabel') }}</text>
          <text class="id-meta-value">{{ summary.lossExplainer }}</text>
        </view>
        <view class="id-meta-row">
          <text class="id-meta-label">{{ $t('inspectionTask.detail.scheduleStartLabel') }}</text>
          <text class="id-meta-value">{{ summary.scheduleStartTime }}</text>
        </view>
        <view class="id-meta-row">
          <text class="id-meta-label">{{ $t('inspectionTask.detail.scheduleEndLabel') }}</text>
          <text class="id-meta-value">{{ summary.scheduleEndTime }}</text>
        </view>
        <view class="id-meta-row id-meta-row--desc">
          <text class="id-meta-label">{{ $t('inspectionTask.detail.lossDescLabel') }}</text>
          <text class="id-meta-value id-meta-value--desc">{{ summary.lossDesc }}</text>
        </view>
      </template>
      <template v-else>
        <view class="id-meta-row">
          <text class="id-meta-label">{{ $t('inspectionTask.detail.inspectorLabel') }}</text>
          <text class="id-meta-value">{{ summary.inspector }}</text>
        </view>
        <view class="id-meta-row">
          <text class="id-meta-label">{{ $t('inspectionTask.detail.inspectTimeLabel') }}</text>
          <text class="id-meta-value">{{ summary.inspectTime }}</text>
        </view>
      </template>
    </view>
  </view>
</template>

<script setup>
defineProps({
  equipment: { type: Object, required: true },
  summary: { type: Object, default: null },
  variant: { type: String, default: 'default' },
  embedded: { type: Boolean, default: false },
});
</script>

<style lang="scss" scoped>
.id-equipment {
  margin-bottom: 16rpx;
  background-color: #ffffff;
  box-sizing: border-box;
}

.id-equipment--embedded {
  margin-bottom: 0;
}

.id-equipment--pending .id-equipment-top {
  padding-bottom: 32rpx;
}

.id-pending-run-state {
  margin-top: 16rpx;
}

.id-equipment-top {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  gap: 24rpx;
  padding: 32rpx 32rpx 0;
  box-sizing: border-box;
}

.id-equipment-photo {
  width: 120rpx;
  height: 120rpx;
  border-radius: 8rpx;
  flex-shrink: 0;
  background-color: #f0f0f0;
}

.id-equipment-main {
  flex: 1;
  min-width: 0;
}

.id-equipment-title {
  display: block;
  font-size: 32rpx;
  font-weight: 600;
  color: #1f1f1f;
  line-height: 44rpx;
  word-break: break-all;
}

.id-equipment-divider {
  height: 1rpx;
  margin: 20rpx 0 24rpx;
  background-color: #f0f0f0;
}

.id-status-grid {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
}

.id-status-col {
  flex: 1;
  min-width: 0;
}

.id-status-label {
  display: block;
  font-size: 24rpx;
  color: #999999;
  line-height: 34rpx;
}

.id-status-value {
  display: block;
  margin-top: 8rpx;
  font-size: 28rpx;
  color: #333333;
  line-height: 40rpx;
}

.id-status-value--running {
  color: #1677ff;
}

.id-status-value--stopped {
  color: #ff4d4f;
}

.id-status-value--default {
  color: #333333;
}

.id-summary--danger {
  color: #ff4d4f;
}

.id-summary--normal {
  color: #333333;
}

.id-meta-list {
  margin-top: 8rpx;
  padding: 0 32rpx 8rpx;
}

.id-meta-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 24rpx;
  padding: 28rpx 0;
  border-top: 1rpx solid #f0f0f0;
  box-sizing: border-box;
}

.id-meta-row--desc {
  align-items: flex-start;
}

.id-meta-label {
  flex-shrink: 0;
  font-size: 28rpx;
  color: #666666;
  line-height: 40rpx;
}

.id-meta-value {
  flex: 1;
  min-width: 0;
  font-size: 28rpx;
  color: #333333;
  line-height: 40rpx;
  text-align: right;
  word-break: break-all;
}

.id-meta-value--desc {
  line-height: 44rpx;
}
</style>
