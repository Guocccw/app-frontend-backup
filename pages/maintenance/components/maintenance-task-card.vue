<template>
  <view class="task-card" hover-class="task-card--hover" @click="$emit('click', task)">
    <view class="task-card__head">
      <view class="task-title">
        <text class="task-title__name">{{ task.equipmentName }}</text>
        <text class="task-title__code">{{ task.equipmentCode }}</text>
      </view>
      <view class="status-tag" :class="`status-tag--${task.statusGroup}`">
        <text>{{ task.statusText }}</text>
      </view>
    </view>

    <view class="task-code">{{ task.code || '未生成任务编号' }}</view>

    <view class="task-meta">
      <view class="task-meta__item">
        <u-icon name="clock" size="26rpx" color="#8a95a8"></u-icon>
        <text>计划 {{ task.scheduleTimeText }}</text>
      </view>
      <view v-if="task.finishTimeText" class="task-meta__item">
        <u-icon name="checkmark-circle" size="26rpx" color="#20b486"></u-icon>
        <text>完成 {{ task.finishTimeText }}</text>
      </view>
    </view>

    <view class="task-card__foot">
      <view
        v-if="task.overdueLevel"
        class="overdue-tag"
        :class="`overdue-tag--${task.overdueLevel}`"
      >
        <text>{{ task.overdueText }}</text>
      </view>
      <view v-else class="overdue-tag overdue-tag--normal">
        <text>{{ task.normalTip }}</text>
      </view>

      <view class="scan-mode" @click.stop="$emit('scan', task)">
        <u-icon :name="task.scanIcon" size="32rpx" color="#1677ff"></u-icon>
        <text>{{ task.scanText }}</text>
      </view>
    </view>
  </view>
</template>

<script setup>
defineProps({
  task: {
    type: Object,
    required: true,
  },
});

defineEmits(['click', 'scan']);
</script>

<style lang="scss" scoped>
.task-card {
  background: #ffffff;
  border-radius: 8rpx;
  padding: 24rpx;
  border: 1rpx solid #edf1f7;
  box-shadow: 0 8rpx 24rpx rgba(42, 61, 97, 0.06);
}

.task-card--hover {
  opacity: 0.88;
}

.task-card__head,
.task-card__foot,
.task-meta__item,
.scan-mode {
  display: flex;
  align-items: center;
}

.task-card__head,
.task-card__foot {
  justify-content: space-between;
  gap: 16rpx;
}

.task-title {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.task-title__name {
  color: #1f2a3d;
  font-size: 30rpx;
  font-weight: 600;
  line-height: 1.25;
}

.task-title__code,
.task-code {
  color: #7b8798;
  font-size: 24rpx;
}

.task-code {
  margin-top: 16rpx;
}

.status-tag {
  flex-shrink: 0;
  padding: 8rpx 16rpx;
  border-radius: 6rpx;
  font-size: 24rpx;
}

.status-tag--new {
  color: #7a4d00;
  background: #fff4d6;
}

.status-tag--todo {
  color: #1252a6;
  background: #e8f2ff;
}

.status-tag--done {
  color: #087a5c;
  background: #e8f8f2;
}

.task-meta {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
  margin-top: 20rpx;
}

.task-meta__item {
  gap: 8rpx;
  color: #536070;
  font-size: 25rpx;
}

.task-card__foot {
  margin-top: 22rpx;
}

.overdue-tag {
  padding: 8rpx 14rpx;
  border-radius: 6rpx;
  font-size: 24rpx;
}

.overdue-tag--yellow {
  color: #8f5f00;
  background: #fff2c7;
}

.overdue-tag--red {
  color: #c12d20;
  background: #ffe7e3;
}

.overdue-tag--normal {
  color: #6c7788;
  background: #f2f5f9;
}

.scan-mode {
  gap: 6rpx;
  color: #1677ff;
  font-size: 24rpx;
  flex-shrink: 0;
}
</style>
