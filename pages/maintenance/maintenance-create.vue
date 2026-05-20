<template>
  <energy-page-shell title="新增保养任务" @back="goBack">
    <view class="detail-placeholder">
      <view class="placeholder-card">
        <text class="placeholder-title">新增保养任务</text>
        <text class="placeholder-text">这里预留新增保养任务表单。</text>
      </view>
    </view>
  </energy-page-shell>
</template>

<script setup>
import EnergyPageShell from '@/components/energy-page-shell/energy-page-shell.vue';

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
