<template>
  <view class="device-card" :class="{ 'device-card--image-left': imagePlacement === 'left' }">
    <image v-if="imagePlacement === 'left'" class="device-image" :src="imageUrl || fallbackImage" mode="aspectFill" />
    <view class="device-main">
      <view class="device-title-row">
        <text class="device-title">{{ title || '--' }}</text>
        <text class="status-tag" :class="statusClassName">{{ statusText || '运行' }}</text>
      </view>
      <text class="device-model">设备型号：{{ model || '--' }}</text>
    </view>
    <image v-if="imagePlacement !== 'left'" class="device-image" :src="imageUrl || fallbackImage" mode="aspectFill" />
  </view>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  title: {
    type: String,
    default: '',
  },
  model: {
    type: String,
    default: '',
  },
  imageUrl: {
    type: String,
    default: '',
  },
  statusText: {
    type: String,
    default: '运行',
  },
  statusClass: {
    type: String,
    default: 'run',
  },
  imagePlacement: {
    type: String,
    default: 'right',
  },
});

const fallbackImage = '/static/image/mine/scan/default-device.png';
const statusClassName = computed(() => (props.statusClass === 'stop' ? 'status-tag--stop' : 'status-tag--run'));
</script>

<style lang="scss" scoped>
.device-card {
  min-height: 172rpx;
  padding: 34rpx 24rpx 28rpx 40rpx;
  background:
    linear-gradient(154deg, rgba(255, 255, 255, 0.98) 0%, rgba(246, 250, 255, 0.98) 58%, rgba(232, 243, 255, 0.94) 100%),
    #ffffff;
  border-radius: 14rpx;
  box-shadow: 0 6rpx 18rpx rgba(31, 67, 124, 0.08);
  display: flex;
  align-items: center;
  box-sizing: border-box;
}

.device-card--image-left {
  padding: 32rpx 24rpx 28rpx 32rpx;
}

.device-card--image-left .device-image {
  margin-right: 28rpx;
}

.device-card--image-left .device-main {
  padding-right: 0;
}

.device-main {
  flex: 1;
  min-width: 0;
  padding-right: 24rpx;
  box-sizing: border-box;
}

.device-title-row {
  display: flex;
  align-items: center;
  min-width: 0;
}

.device-title {
  min-width: 0;
  max-width: 360rpx;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  color: #111111;
  font-size: 32rpx;
  font-weight: 600;
  line-height: 44rpx;
}

.status-tag {
  min-width: 64rpx;
  height: 36rpx;
  margin-left: 16rpx;
  padding: 0 12rpx;
  border-radius: 4rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24rpx;
  line-height: 36rpx;
  box-sizing: border-box;
}

.status-tag--run {
  color: #1677ff;
  background: rgba(22, 119, 255, 0.12);
}

.status-tag--stop {
  color: #ff4d4f;
  background: rgba(255, 77, 79, 0.12);
}

.device-model {
  display: block;
  margin-top: 10rpx;
  color: #333333;
  font-size: 24rpx;
  line-height: 34rpx;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.device-image {
  width: 104rpx;
  height: 104rpx;
  border-radius: 52rpx;
  background: #eef3f7;
  flex-shrink: 0;
}
</style>
