<template>
  <view class="main-box">
    <view class="btn-group">
      <view class="btn-item" @click="handleTodo">
        <view class="btn-icon todo-icon"></view>
        <text class="btn-text">{{ $t('home.todoCenter') }}</text>
        <view v-if="todoCount > 0" class="badge">{{ todoCount > 99 ? '99+' : todoCount }}</view>
      </view>
      <view class="btn-item" @click="handleMessage">
        <view class="btn-icon message-icon"></view>
        <text class="btn-text">{{ $t('home.messageNotify') }}</text>
        <view v-if="messageCount > 0" class="badge">{{ messageCount > 99 ? '99+' : messageCount }}</view>
      </view>
    </view>
    <custom-tabbar :current="0" />
  </view>
</template>

<script setup>
import { ref } from 'vue';
import { onShow, onLoad } from '@dcloudio/uni-app';

const todoCount = ref(0);
const messageCount = ref(0);

onShow(() => {
  console.log('come in home');
  fetchCounts();
});

onLoad(() => {});

const fetchCounts = () => {
  // TODO: 获取待办和消息数量
};

const handleTodo = () => {
  uni.navigateTo({
    url: '/pages/todo/todo'
  });
};

const handleMessage = () => {
  uni.navigateTo({
    url: '/pages/message/message'
  });
};
</script>

<style lang="scss" scoped>
body {
  background-color: #f5f6fa;
}

.main-box {
  min-height: 100vh;
  background-color: #f5f6fa;
  padding: 32rpx;
  padding-bottom: 120rpx;
  box-sizing: border-box;
  overflow: auto;
}

.main-box::-webkit-scrollbar {
  display: none;
}

.btn-group {
  display: flex;
  justify-content: space-between;
  gap: 24rpx;
}

.btn-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background-color: #fff;
  border-radius: 16rpx;
  padding: 32rpx 0;
  position: relative;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);
}

.btn-icon {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  margin-bottom: 16rpx;
  background-size: 50%;
  background-position: center;
  background-repeat: no-repeat;
}

.todo-icon {
  background-color: #e8f4ff;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%231890ff'%3E%3Cpath d='M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-9 14l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z'/%3E%3C/svg%3E");
}

.message-icon {
  background-color: #fff7e6;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23fa8c16'%3E%3Cpath d='M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z'/%3E%3C/svg%3E");
}

.btn-text {
  font-size: 28rpx;
  color: #333;
}

.badge {
  position: absolute;
  top: 16rpx;
  right: 24rpx;
  min-width: 32rpx;
  height: 32rpx;
  line-height: 32rpx;
  padding: 0 8rpx;
  background-color: #ff4d4f;
  border-radius: 16rpx;
  font-size: 20rpx;
  color: #fff;
  text-align: center;
}
</style>
