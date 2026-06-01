<template>
  <app-page-shell title="保养详情" @back="goBack">
    <view class="detail-placeholder">
      <view class="placeholder-card">
        <image
          v-if="showExpiredStamp"
          class="detail-expired-stamp"
          :src="MAINTENANCE_EXPIRED_STAMP_SRC"
          mode="aspectFit"
        />
        <text class="placeholder-title">保养任务详情</text>
        <text class="placeholder-text">任务 ID：{{ taskId || '--' }}</text>
        <text class="placeholder-text">这里预留已完成任务详情展示。</text>
      </view>
    </view>
  </app-page-shell>
</template>

<script setup>
import { ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import AppPageShell from '@/components/app-page-shell/app-page-shell.vue';
import {
  MAINTENANCE_EXPIRED_STAMP_SRC,
} from '@/pages/maintenance/utils/maintenance-assets.js';

const taskId = ref('');
const showExpiredStamp = ref(false);

onLoad(options => {
  taskId.value = options?.id || '';
  showExpiredStamp.value = options?.statusGroup === 'expired';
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
  position: relative;
  background: #ffffff;
  border-radius: 8rpx;
  padding: 28rpx;
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  overflow: hidden;
}

/* @2x 素材 296×288，按 1x 约 148×144rpx 展示 */
.detail-expired-stamp {
  position: absolute;
  top: 8rpx;
  right: 8rpx;
  width: 148rpx;
  height: 144rpx;
  pointer-events: none;
  z-index: 2;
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
