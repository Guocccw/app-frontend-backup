<template>
  <view class="page-container">
    <view class="content">
      <view v-if="messageList.length === 0" class="empty">
        <view class="empty-icon"></view>
        <text class="empty-text">{{ $t('message.noMessage') }}</text>
      </view>
      <view v-else class="message-list">
        <view v-for="(item, index) in messageList" :key="index" class="message-item" :class="{ unread: !item.read }">
          <view class="message-left">
            <view class="message-avatar" :class="item.type">
              <view class="avatar-icon"></view>
            </view>
          </view>
          <view class="message-content" @click="handleMessageClick(item)">
            <view class="message-header">
              <text class="message-title">{{ item.title }}</text>
              <text class="message-time">{{ item.time }}</text>
            </view>
            <text class="message-body">{{ item.content }}</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';

const messageList = ref([
  {
    id: 1,
    title: '系统通知',
    content: '您有一个新的待办任务需要处理',
    time: '10分钟前',
    read: false,
    type: 'system'
  },
  {
    id: 2,
    title: '任务提醒',
    content: '项目截止日期即将到来，请及时完成',
    time: '1小时前',
    read: true,
    type: 'task'
  },
  {
    id: 3,
    title: '系统通知',
    content: '系统将于今晚进行维护升级',
    time: '昨天',
    read: true,
    type: 'system'
  }
]);

onLoad(() => {
  // TODO: 从 API 获取消息列表
});

const handleBack = () => {
  uni.navigateBack();
};

const handleMessageClick = (message) => {
  if (!message.read) {
    message.read = true;
    // TODO: 标记消息为已读
  }
  // TODO: 跳转到消息详情
};
</script>

<style lang="scss" scoped>
.page-container {
  min-height: 100vh;
  background-color: #f5f6fa;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 88rpx;
  background-color: #fff;
  padding: 0 32rpx;
  border-bottom: 1rpx solid #eee;
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-left {
  width: 44rpx;
  height: 44rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.back-icon {
  width: 24rpx;
  height: 24rpx;
  border-top: 2rpx solid #333;
  border-left: 2rpx solid #333;
  transform: rotate(-45deg);
}

.header-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #333;
}

.header-right {
  width: 44rpx;
}

.content {
  padding: 32rpx;
}

.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 100rpx 0;
}

.empty-icon {
  width: 120rpx;
  height: 120rpx;
  background-color: #f0f0f0;
  border-radius: 50%;
  margin-bottom: 32rpx;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23999'%3E%3Cpath d='M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z'/%3E%3C/svg%3E");
  background-size: 60%;
  background-position: center;
  background-repeat: no-repeat;
}

.empty-text {
  font-size: 28rpx;
  color: #999;
}

.message-list {
  gap: 16rpx;
}

.message-item {
  display: flex;
  background-color: #fff;
  border-radius: 12rpx;
  padding: 24rpx;
  margin-bottom: 16rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);
  transition: all 0.3s;

  &:active {
    background-color: #f5f5f5;
  }

  &.unread {
    border-left: 4rpx solid #1890ff;
  }
}

.message-left {
  margin-right: 20rpx;
}

.message-avatar {
  width: 64rpx;
  height: 64rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;

  &.system {
    background-color: #e6f7ff;
  }

  &.task {
    background-color: #fff7e6;
  }
}

.avatar-icon {
  width: 32rpx;
  height: 32rpx;
  background-size: contain;
  background-repeat: no-repeat;
  background-position: center;
}

.system .avatar-icon {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%231890ff'%3E%3Cpath d='M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z'/%3E%3C/svg%3E");
}

.task .avatar-icon {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23fa8c16'%3E%3Cpath d='M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-9 14l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z'/%3E%3C/svg%3E");
}

.message-content {
  flex: 1;
}

.message-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12rpx;
}

.message-title {
  font-size: 28rpx;
  font-weight: 500;
  color: #333;
}

.message-time {
  font-size: 20rpx;
  color: #999;
}

.message-body {
  font-size: 24rpx;
  color: #666;
  line-height: 36rpx;
}
</style>
