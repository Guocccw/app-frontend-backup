<template>
  <energy-page-shell title="保养详情" @back="goBack">
    <view class="detail-placeholder">
      <view class="placeholder-card">
        <text class="placeholder-title">保养任务详情</text>
        <text class="placeholder-text">任务 ID：{{ taskId || '--' }}</text>
        <text class="placeholder-text">这里预留已完成任务详情展示。</text>
      </view>
    </view>
  </energy-page-shell>
</template>

<script setup>
import { ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import EnergyPageShell from '@/components/energy-page-shell/energy-page-shell.vue';

const taskId = ref('');

onLoad(options => {
  taskId.value = options?.id || '';
});

function goBack() {
  uni.navigateBack();
}
</script>

<style lang="scss" scoped>
.detail-placeholder {
  padding: 24rpx;
}

.placeholder-card {
  background: #ffffff;
  border-radius: 8rpx;
  padding: 28rpx;
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.placeholder-title {
  color: #1f2a3d;
  font-size: 32rpx;
  font-weight: 600;
}

.placeholder-text {
  color: #647084;
  font-size: 26rpx;
}
</style>
