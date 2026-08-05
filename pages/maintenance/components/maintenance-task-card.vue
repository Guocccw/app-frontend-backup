<template>
  <view class="task-card-wrap">
    <view class="task-card" hover-class="task-card--hover" @click="$emit('click', task)">
      <view class="task-card__main">
        <view class="task-title">
          <text v-if="task.overdueLevel" :class="[
            'task-title__overdue',
            `task-title__overdue--${task.overdueLevel}`,
          ]">{{ $t('device.maintTaskOverdueTag') }}</text>
          <text class="task-title__code">[{{ task.equipmentCode }}]</text>
          <text class="task-title__name">{{ task.equipmentName }}</text>
        </view>
        <view class="status-tag" :class="`status-tag--${task.statusGroup}`">
          <text>{{ task.statusText }}</text>
        </view>
      </view>

      <view class="task-meta">
        <view class="task-meta__row">
          <text class="task-meta__label">{{ $t('device.inspectionPlannedTime') }}</text>
          <text class="task-meta__value">{{ task.scheduleTimeText }}</text>
        </view>
        <view v-if="task.showFinishLine || task.finishTimeText" class="task-meta__row">
          <text class="task-meta__label">{{ $t('device.inspectionFinishTime') }}</text>
          <text class="task-meta__value">{{ task.reportFinishTimeText || task.finishTimeText }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { useI18n } from 'vue-i18n';
const { t } = useI18n();

defineProps({
  task: {
    type: Object,
    required: true,
  },
});

defineEmits(['click', 'scan']);
</script>

<style lang="scss" scoped>
.task-card-wrap {
  padding: 3rpx 1rpx 3rpx 0;
  background-color: #ffffff;
  border-radius: 8px;
  box-shadow: 0 4px 10px 0 #00000008;
}

.task-card {
  min-height: 204rpx;
  border-radius: 12rpx;
  display: flex;
  flex-direction: column;
  justify-content: center;
  background: url('@/static/image/todo/item_bg.png') no-repeat center center;
  background-size: 100% 100%;
  padding: 34rpx 32rpx 28rpx;
  box-sizing: border-box;
  border-radius: 8px;
  gap: 12rpx;
}

.task-card--hover {
  opacity: 0.88;
}

.task-card__main,
.task-title {
  display: flex;
  align-items: center;
}

.task-card__main {
  justify-content: space-between;
  gap: 20rpx;
}

.task-title {
  min-width: 0;
  flex: 1;
  gap: 14rpx;
  font-size: 29rpx;
  line-height: 1.25;
  font-weight: 700;
  white-space: nowrap;
  overflow: hidden;
}

.task-title__name {
  min-width: 0;
  color: #132037;
  font-family: 'PingFang SC', sans-serif;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.task-title__code {
  color: #132037;
  flex-shrink: 0;
}

.task-title__overdue {
  flex-shrink: 0;
}

.task-title__overdue--yellow {
  color: #f5a623;
}

.task-title__overdue--red {
  color: #ff5252;
}

.status-tag {
  width: 52px;
  height: 24px;
  padding: 0;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 2px;
  font-family: "PingFang SC", sans-serif;
  font-size: 12px;
  font-style: normal;
  font-weight: 400;
  line-height: 16px;
  text-align: center;
  box-sizing: border-box;
}

.status-tag--new {
  color: #00b7ff;
  background: #00b7ff1f;
}

.status-tag--todo {
  color: #1778fd;
  background: #1778fd1f;
}

.status-tag--done {
  color: #7d8592;
  background: #7d85921f;
}

.status-tag--expired {
  color: #ff4d4f;
  background: #fff0f0;
}

.status-tag--soon {
  color: #ff8a00;
  background: #fff5e8;
}

.task-meta {
  margin-top: 24rpx;
  display: flex;
  flex-direction: column;
  gap: 18rpx;
  font-size: 24rpx;
  line-height: 1.2;
}

.task-meta__row {
  display: flex;
  align-items: center;
  min-width: 0;
}

.task-meta__label {
  color: #667085;
  flex-shrink: 0;
  margin-right: 10rpx;
}

.task-meta__value {
  color: #344054;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
