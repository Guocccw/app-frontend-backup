<template>
  <view class="rpa-accept-footer">
    <view
      class="rpa-accept-btn"
      hover-class="rpa-accept-btn--active"
      :hover-stay-time="100"
      @click="$emit('accept')"
    >
      <text class="rpa-accept-btn-txt">{{
        $t('repair.repairAcceptCheckTitle')
      }}</text>
    </view>
  </view>
</template>

<script setup>
defineEmits(['accept']);
</script>

<style lang="scss" scoped>
.rpa-accept-footer {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 20;
  padding: 16rpx 32rpx calc(16rpx + env(safe-area-inset-bottom));
  background: #ffffff;
  box-shadow: 0 -4rpx 16rpx rgba(0, 0, 0, 0.04);
  box-sizing: border-box;
}

.rpa-accept-btn {
  height: 88rpx;
  border-radius: 44rpx;
  background: $mainColor;
  display: flex;
  align-items: center;
  justify-content: center;
}

.rpa-accept-btn--active {
  opacity: 0.88;
}

.rpa-accept-btn-txt {
  font-size: 30rpx;
  color: #ffffff;
  line-height: 42rpx;
}
</style>
