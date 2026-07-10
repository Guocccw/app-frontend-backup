<template>
  <view class="activity-card">
    <view class="card-title-row">
      <text class="card-title">{{ t('system.shiftHandoverActivity') }}</text>
      <text v-if="recordsLoading" class="card-subtitle">{{ t('common.loading') }}</text>
    </view>

    <view class="activity-tabs">
      <view
        v-for="tab in activityTabs" :key="tab.key"
        class="activity-tab" :class="{ active: activeTab === tab.key }"
        @tap="$emit('update:activeTab', tab.key)"
      >
        <text>{{ tab.label }}</text>
      </view>
    </view>

    <view v-if="displayActivities.length" class="timeline">
      <view v-for="record in displayActivities" :key="record.id" class="timeline-item">
        <view class="timeline-marker" :class="record.markerType || record.type"></view>
        <view class="timeline-content">
          <view class="record-head">
            <text class="record-time">{{ record.dateLabel }}</text>
            <text class="record-title">{{ record.title }}</text>
          </view>

          <view class="record-detail">
            <view
              v-for="field in record.fields" :key="field.label"
              class="detail-row" :class="{ 'detail-row-stack': checkStackField(field) }"
            >
              <text class="detail-label">{{ field.label }}</text>
              <text class="detail-value">{{ field.value }}</text>
            </view>
          </view>

          <view v-if="record.actions && record.actions.length" class="tag-row">
            <view
              v-for="action in record.actions" :key="action.key"
              class="record-tag" :class="{ disabled: isDeleting(record) }"
              @tap.stop="$emit('record-action', record, action.key)"
            >
              {{ action.label }}
            </view>
          </view>
        </view>
      </view>
    </view>

    <view v-else class="empty-activity">
      <uni-icons :type="hasSelectedLine ? 'compose' : 'list'" size="28" color="#b7c2d2"></uni-icons>
      <text>{{ emptyActivityText }}</text>
    </view>
  </view>
</template>

<script setup>
import { useI18n } from 'vue-i18n';
import { isStackDetailField } from '../utils/shift-handover.js';
const { t } = useI18n();

const props = defineProps({
  activeTab: { type: String, default: 'all' },
  activityTabs: { type: Array, default: () => [] },
  displayActivities: { type: Array, default: () => [] },
  recordsLoading: { type: Boolean, default: false },
  hasSelectedLine: { type: Boolean, default: false },
  emptyActivityText: { type: String, default: '' },
  isDeleting: { type: Function, default: () => false },
});

defineEmits(['update:activeTab', 'record-action']);

const checkStackField = field => isStackDetailField(field, t);
</script>

<style lang="scss" scoped>
.activity-card {
  width: 100%;
  box-sizing: border-box;
  border-radius: 12rpx;
  background: #ffffff;
  min-height: 860rpx;
  margin-top: 24rpx;
  padding: 24rpx;
}

.card-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.card-title {
  color: #2f2f2f;
  font-size: 28rpx;
  font-weight: 500;
  line-height: 44rpx;
  opacity: 0.9;
}

.card-subtitle {
  color: #8b95a5;
  font-size: 22rpx;
  line-height: 32rpx;
  text-align: right;
}

.activity-tabs {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 20rpx;
  margin-top: 20rpx;
}

.activity-tab {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 56rpx;
  min-width: 0;
  padding: 0 8rpx;
  border-radius: 999rpx;
  background: #f8f8f8;
  color: #4a4f57;
  font-size: 24rpx;
  box-sizing: border-box;
}

.activity-tab text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.activity-tab.active {
  background: #1778fd;
  color: #ffffff;
}

.timeline {
  margin-top: 28rpx;
}

.timeline-item {
  position: relative;
  display: flex;
  align-items: flex-start;
  min-height: 102rpx;
  padding-left: 28rpx;
}

.timeline-item::before {
  content: '';
  position: absolute;
  left: 8rpx;
  top: 18rpx;
  bottom: -18rpx;
  border-left: 1rpx dashed #1778fd;
}

.timeline-item:last-child::before {
  bottom: 18rpx;
}

.timeline-marker {
  position: absolute;
  left: 0;
  top: 8rpx;
  width: 18rpx;
  height: 18rpx;
  border: 2rpx solid #1778fd;
  border-radius: 50%;
  background: #ffffff;
  box-sizing: border-box;
}

.timeline-marker.stop,
.timeline-marker.stop-normal,
.timeline-marker.stop-exception,
.timeline-marker.shift {
  border-color: #1778fd;
}

.timeline-content {
  flex: 1;
  min-width: 0;
  padding-bottom: 30rpx;
}

.record-head {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
  column-gap: 24rpx;
  align-items: center;
  color: #3d3d3d;
  font-size: 14px;
  line-height: 22px;
}

.record-time,
.record-title {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.record-time {
  color: #666666;
  font-family: "PingFang SC", sans-serif;
  font-size: 14px;
  font-weight: 400;
  line-height: 22px;
}

.record-title {
  color: #2f2f2f;
  font-family: "PingFang SC", sans-serif;
  font-size: 14px;
  font-weight: 400;
  line-height: 22px;
}

.record-detail {
  margin-top: 12rpx;
}

.detail-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
  column-gap: 24rpx;
  min-height: 48rpx;
  align-items: flex-start;
  font-size: 14px;
  line-height: 22px;
}

.detail-label {
  color: #666666;
  font-family: "PingFang SC", sans-serif;
  font-size: 14px;
  font-style: normal;
  font-weight: 400;
  line-height: 22px;
}

.detail-value {
  min-width: 0;
  color: #2f2f2f;
  font-family: "PingFang SC", sans-serif;
  font-size: 14px;
  font-style: normal;
  font-weight: 400;
  line-height: 22px;
  word-break: break-word;
}

.tag-row {
  display: flex;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 8rpx;
  margin-top: 12rpx;
}

.record-tag {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 0;
  height: 44rpx;
  padding: 0 20rpx;
  border: 2rpx solid #1778fd;
  border-radius: 24rpx;
  color: #1778fd;
  font-size: 24rpx;
  box-sizing: border-box;
}

.record-tag.disabled {
  opacity: 0.5;
  pointer-events: none;
}

.empty-activity {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 580rpx;
  gap: 20rpx;
  color: #8b95a5;
  font-size: 26rpx;
}
</style>
