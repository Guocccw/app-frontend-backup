<template>
  <view class="task-card" hover-class="task-card--hover" @click="$emit('click', task)">
    <view class="task-card__main">
      <view class="task-title">
        <text v-if="task.overdueLevel" class="task-title__overdue">【超期】</text>
        <text class="task-title__code">[{{ task.equipmentCode }}]</text>
        <text class="task-title__name">{{ task.equipmentName }}</text>
      </view>
      <view class="status-tag" :class="`status-tag--${task.statusGroup}`">
        <text>{{ task.statusText }}</text>
      </view>
    </view>

    <view class="task-meta">
      <text>计划时间</text>
      <text>{{ task.scheduleTimeText }}</text>
      <text v-if="task.finishTimeText" class="task-meta__finish">完成 {{ task.finishTimeText }}</text>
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
  min-height: 148rpx;
  border-radius: 12rpx;
  padding: 26rpx 28rpx 22rpx;
  background:
    radial-gradient(140rpx 104rpx at 93% 24%, rgba(189, 221, 255, 0.72) 0%, rgba(189, 221, 255, 0) 72%),
    linear-gradient(118deg, rgba(225, 239, 255, 0.86) 0%, rgba(255, 255, 255, 0.96) 34%, #ffffff 62%, rgba(235, 244, 255, 0.96) 100%);
  box-shadow: inset 0 0 0 2rpx rgba(255, 255, 255, 0.86);
  box-sizing: border-box;
}

.task-card--hover {
  opacity: 0.88;
}

.task-card__main,
.task-title,
.task-meta {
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
  overflow: hidden;
  text-overflow: ellipsis;
}

.task-title__code {
  color: #132037;
  flex-shrink: 0;
}

.task-title__overdue {
  color: #ff5252;
  flex-shrink: 0;
}

.status-tag {
  flex-shrink: 0;
  min-width: 104rpx;
  height: 44rpx;
  padding: 0 18rpx;
  border-radius: 4rpx;
  font-size: 26rpx;
  line-height: 44rpx;
  text-align: center;
  box-sizing: border-box;
}

.status-tag--new {
  color: #00a9ff;
  background: #d8f2ff;
}

.status-tag--todo {
  color: #1677ff;
  background: #dcecff;
}

.status-tag--done {
  color: #7c8794;
  background: rgba(225, 229, 234, 0.82);
}

.task-meta {
  gap: 16rpx;
  margin-top: 24rpx;
  color: #4f4f4f;
  font-size: 26rpx;
  line-height: 1.25;
  flex-wrap: wrap;
}

.task-meta__finish {
  color: #7c8794;
}
</style>
