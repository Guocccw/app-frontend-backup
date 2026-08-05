<template>
  <view class="device-card" :class="{ 'device-card--image-left': imagePlacement === 'left' }">
    <image v-if="imagePlacement === 'left'" class="device-image" :src="imageUrl || fallbackImage" mode="aspectFill" />
    <view class="device-main">
      <view class="device-title-row">
        <text class="device-title">{{ title || '--' }}</text>
        <text class="status-tag" :class="statusClassName">{{ statusText || $t('mine.statusRunning') }}</text>
      </view>
      <text class="device-model">{{ $t('mine.deviceModelLabel') }}{{ model || '--' }}</text>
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
    default: '',
  },
  statusClass: {
    type: String,
    default: 'run',
  },
  imagePlacement: {
    type: String,
    default: 'left',
  },
});

const fallbackImage = '/static/image/mine/scan/default-device.png';
const statusClassName = computed(() => {
  if (props.statusClass === 'stop') return 'status-tag--stop';
  if (props.statusClass === 'unknown') return 'status-tag--unknown';
  return 'status-tag--run';
});
</script>

<style lang="scss" scoped>
.device-card {
  position: relative;
  min-height: 172rpx;
  padding: 32rpx 28rpx 28rpx 32rpx;
  background:
    linear-gradient(158deg, rgba(255, 255, 255, 0.98) 0%, rgba(249, 251, 255, 0.98) 58%, rgba(239, 247, 255, 0.96) 100%),
    #ffffff;
  border-radius: 14rpx;
  box-shadow: 0 6rpx 18rpx rgba(31, 67, 124, 0.08);
  display: flex;
  align-items: center;
  box-sizing: border-box;
  overflow: hidden;
}

.device-card::after {
  position: absolute;
  right: -80rpx;
  bottom: -70rpx;
  width: 420rpx;
  height: 150rpx;
  border-radius: 50%;
  background: rgba(220, 239, 255, 0.45);
  content: '';
  pointer-events: none;
}

.device-card--image-left .device-image {
  margin-right: 28rpx;
}

.device-card--image-left .device-main {
  padding-right: 0;
}

.device-main {
  position: relative;
  z-index: 1;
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
  min-width: 80rpx;
  height: 40rpx;
  margin-left: 20rpx;
  padding: 0 16rpx;
  border-radius: 4rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 26rpx;
  line-height: 40rpx;
  box-sizing: border-box;
  flex-shrink: 0;
}

.status-tag--run {
  color: #1677ff;
  background: rgba(22, 119, 255, 0.12);
}

.status-tag--stop {
  color: #ff4d4f;
  background: rgba(255, 77, 79, 0.12);
}

.status-tag--unknown {
  color: #8c8c8c;
  background: rgba(140, 140, 140, 0.12);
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
  position: relative;
  z-index: 1;
  width: 104rpx;
  height: 104rpx;
  border-radius: 52rpx;
  background: #eef3f7;
  flex-shrink: 0;
}
</style>
