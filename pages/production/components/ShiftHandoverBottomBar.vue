<template>
  <view class="bottom-bar">
    <view class="bottom-item active">
      <image class="bottom-icon" src="/static/image/production/shift-handover/workbench-active.png"
        mode="aspectFit" />
      <text>{{ t('system.shiftHandoverWorkbench') }}</text>
    </view>
    <view class="bottom-add" @tap="$emit('create')">
      <uni-icons type="plusempty" size="34" color="#ffffff"></uni-icons>
    </view>
    <view class="bottom-item" @tap="$emit('go-history')">
      <image class="bottom-icon" src="/static/image/production/shift-handover/history.png" mode="aspectFit" />
      <text>{{ t('system.shiftHandoverHistory') }}</text>
    </view>
  </view>
</template>

<script setup>
import { useI18n } from 'vue-i18n';
const { t } = useI18n();

defineEmits(['create', 'go-history']);
</script>

<style lang="scss" scoped>
.bottom-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 30;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  min-height: 122rpx;
  height: calc(112rpx + env(safe-area-inset-bottom));
  padding: 0 48rpx env(safe-area-inset-bottom);
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 -1rpx 12rpx rgba(31, 45, 61, 0.08);
}

.bottom-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #5f6673;
  font-size: 22rpx;
  line-height: 32rpx;
}

.bottom-item.active {
  color: #1778fd;
}

.bottom-icon {
  width: 24px;
  height: 24px;
  margin-bottom: 8rpx;
}

.bottom-add {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 96rpx;
  height: 96rpx;
  justify-self: center;
  border-radius: 50%;
  background: #1778fd;
  box-shadow: 0 8rpx 18rpx rgba(23, 120, 253, 0.34);
}
</style>
