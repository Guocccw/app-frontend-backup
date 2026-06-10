<template>
  <view class="rp-bottom-bar">
    <view
      class="rp-create-btn"
      hover-class="rp-create-btn--active"
      :hover-stay-time="100"
      @click="$emit('create')"
    >
      <text class="rp-create-btn-txt">{{
        $t('device.repairCreateOrder')
      }}</text>
    </view>
  </view>
</template>

<script setup>
defineEmits(['create']);
</script>

<style lang="scss" scoped>
.rp-bottom-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 200;
  padding: 16rpx 24rpx calc(16rpx + env(safe-area-inset-bottom));
  background-color: #ffffff;
  box-shadow: 0 -4rpx 24rpx rgba(0, 0, 0, 0.06);
  box-sizing: border-box;
}

.rp-create-btn {
  height: 88rpx;
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(280deg, #185bff 1.47%, #179eff 89.84%);
}

.rp-create-btn--active {
  opacity: 0.9;
}

.rp-create-btn-txt {
  font-size: 32rpx;
  color: #ffffff;
  font-weight: 600;
}
</style>
