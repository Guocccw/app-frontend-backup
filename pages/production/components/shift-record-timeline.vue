<template>
  <view class="record-timeline-wrap">
    <view v-if="records.length" class="record-timeline">
      <view v-for="record in records" :key="record.id" class="timeline-record">
        <view class="record-dot" :class="record.type"></view>
        <view class="record-card">
          <view class="record-head">
            <text class="record-time">{{ record.dateLabel || record.time }}</text>
            <text class="record-title">{{ record.title }}</text>
          </view>

          <view class="field-list">
            <view v-for="field in record.fields" :key="field.label" class="field-row"
              :class="{ stack: isStackField(field) }">
              <text class="field-label">{{ field.label }}</text>
              <text class="field-value">{{ field.value }}</text>
            </view>
          </view>

          <view v-if="record.actions && record.actions.length" class="action-row">
            <view v-for="action in record.actions" :key="action" class="record-action"
              :class="{ view: isViewAction(action), disabled: record.actionDisabled }"
              @tap.stop="$emit('action', record, action)">
              <text>{{ action }}</text>
            </view>
          </view>
        </view>
      </view>
    </view>

    <view v-else class="empty-panel">
      <uni-icons type="compose" size="28" color="#b7c2d2"></uni-icons>
      <text>{{ loading ? resolvedLoadingText : resolvedEmptyText }}</text>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
const { t } = useI18n();

// mose 开发

// 停机时长相关字段在父级已 i18n，组件侧用同一套 key 做堆叠判断
const STACK_FIELD_LABEL_KEYS = [
  'system.shiftHandoverFieldDuration',
  'system.shiftHandoverFieldStopDuration',
  'system.shiftHandoverFieldStopTime',
  'system.shiftHandoverFieldStartTime',
  'system.shiftHandoverFieldEndTime',
];

// 组件入参
const props = defineProps({
  records: {
    type: Array,
    default: () => [],
  },
  emptyText: {
    type: String,
    default: '',
  },
  loading: {
    type: Boolean,
    default: false,
  },
  loadingText: {
    type: String,
    default: '',
  },
});

// 组件事件
defineEmits(['action']);

const resolvedEmptyText = computed(() => props.emptyText || t('common.noData'));
const resolvedLoadingText = computed(() => props.loadingText || t('system.shiftHandoverLoadingRecords'));

const isViewAction = action => action === t('system.shiftHandoverView');

/** 判断字段是否需要上下堆叠展示，兼容停机时长相关多种后端字段名称。 */
const isStackField = field => {
  const label = `${field?.label || ''}`.trim();
  if (!label) return false;
  return STACK_FIELD_LABEL_KEYS.some(key => label === t(key));
};
</script>

<style lang="scss" scoped>
.record-timeline-wrap {
  min-height: 720rpx;
  box-sizing: border-box;
  padding: 16rpx 28rpx 32rpx;
  border-radius: 16rpx;
  background: #ffffff;
}

.record-timeline {
  padding: 4rpx 0 20rpx 6rpx;
}

.timeline-record {
  position: relative;
  display: flex;
  align-items: flex-start;
  min-height: 244rpx;
  padding-left: 38rpx;
}

.timeline-record::before {
  content: '';
  position: absolute;
  left: 13rpx;
  top: 22rpx;
  bottom: -22rpx;
  border-left: 2rpx dashed #78b4ff;
}

.timeline-record:last-child::before {
  bottom: 34rpx;
}

.record-dot {
  position: absolute;
  left: 6rpx;
  top: 17rpx;
  width: 16rpx;
  height: 16rpx;
  border: 2rpx solid #1778fd;
  border-radius: 50%;
  background: #ffffff;
  box-sizing: border-box;
}

.record-card {
  flex: 1;
  min-width: 0;
  padding: 10rpx 0 32rpx;
}

.record-head {
  display: grid;
  grid-template-columns: 220rpx minmax(0, 1fr);
  align-items: center;
  column-gap: 16rpx;
  color: #2f3540;
  font-size: 27rpx;
  line-height: 38rpx;
}

.record-time,
.record-title {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.record-title {
  font-weight: 500;
}

.field-list {
  margin-top: 6rpx;
}

.field-row {
  display: grid;
  grid-template-columns: 176rpx minmax(0, 1fr);
  column-gap: 18rpx;
  min-height: 46rpx;
  align-items: flex-start;
  color: #4a4f57;
  font-size: 25rpx;
  line-height: 38rpx;
}

.field-row.stack {
  grid-template-columns: minmax(0, 1fr);
  row-gap: 8rpx;
  padding-bottom: 8rpx;
}

.field-row.stack .field-value {
  text-align: left;
}

.field-label {
  color: #7a8494;
}

.field-value {
  min-width: 0;
  color: #333946;
  word-break: break-word;
}

.action-row {
  display: flex;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 10rpx;
  margin-top: 16rpx;
}

.record-action {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 84rpx;
  height: 44rpx;
  padding: 0 20rpx;
  box-sizing: border-box;
  border: 1.5rpx solid #1778fd;
  border-radius: 999rpx;
  color: #1778fd;
  font-size: 23rpx;
  font-weight: 400;
  line-height: 40rpx;
  background: #ffffff;
}

.record-action.view {
  min-width: 88rpx;
  border-color: transparent;
  color: #1778fd;
  background: #edf5ff;
}

.record-action.disabled {
  opacity: 0.5;
  pointer-events: none;
}

.empty-panel {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 560rpx;
  gap: 18rpx;
  color: #8b95a5;
  font-size: 26rpx;
}
</style>
