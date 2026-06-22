<template>
  <app-page-shell :title="$t('device.maintenance.maintenanceMaintenanceCreate.521d53')" @back="goBack">
    <view class="detail-placeholder">
      <view class="placeholder-card">
        <text class="placeholder-title">{{ $t('device.maintenance.maintenanceMaintenanceCreate.521d53') }}</text>
        <text class="placeholder-text">{{ $t('device.maintenance.maintenanceMaintenanceCreate.9f7ba2') }}</text>
      </view>
    </view>
  </app-page-shell>
</template>

<script setup>
import { useI18n } from 'vue-i18n';
import AppPageShell from '@/components/app-page-shell/app-page-shell.vue';
const { t } = useI18n();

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
