<template>
  <view class="id-pending-footer">
    <text class="id-pending-footer-hint">{{
      $t('inspectionTask.detail.scanHint')
    }}</text>
    <view
      class="id-pending-footer-btn"
      hover-class="id-pending-footer-btn--hover"
      :hover-stay-time="100"
      @click="$emit('scan')"
    >
      <text class="id-pending-footer-btn-txt">{{
        $t('inspectionTask.detail.scanBtn')
      }}</text>
    </view>
  </view>
</template>

<script setup>
defineEmits(['scan']);
</script>

<style lang="scss" scoped>
.id-pending-footer {
  flex-shrink: 0;
  padding: 24rpx 32rpx calc(24rpx + env(safe-area-inset-bottom));
  background-color: $uni-bg-color-grey;
  box-sizing: border-box;
}

.id-pending-footer-hint {
  display: block;
  margin-bottom: 24rpx;
  font-size: 24rpx;
  color: $textLighterColor;
  line-height: 34rpx;
  text-align: center;
}

.id-pending-footer-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 88rpx;
  border-radius: 8rpx;
  background-color: $mainColor;
  box-sizing: border-box;
}

.id-pending-footer-btn--hover {
  opacity: 0.92;
}

.id-pending-footer-btn-txt {
  font-size: 32rpx;
  font-weight: 500;
  color: $appLightBgColor;
  line-height: 44rpx;
}
</style>

