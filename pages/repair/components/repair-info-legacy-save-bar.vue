<template>
  <view class="ar-footer">
    <view
      class="ar-footer-btn"
      hover-class="ar-footer-btn--active"
      :hover-stay-time="100"
      @click="$emit('save')"
    >
      <text class="ar-footer-btn-txt">{{ $t('repair.repairTaskSave') }}</text>
    </view>
  </view>
</template>

<script setup>
defineEmits(['save']);
</script>

<style lang="scss" scoped>
.ar-footer {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 100;
  padding: 16rpx 32rpx calc(16rpx + env(safe-area-inset-bottom));
  background-color: $appLightBgColor;
  box-shadow: 0 -4rpx 24rpx rgba(0, 0, 0, 0.06);
  box-sizing: border-box;
}

.ar-footer-btn {
  height: 88rpx;
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: $mainColor;
  box-sizing: border-box;
}

.ar-footer-btn--active {
  opacity: 0.92;
}

.ar-footer-btn-txt {
  font-size: 32rpx;
  font-weight: 600;
  color: $appLightBgColor;
  line-height: 44rpx;
}
</style>

