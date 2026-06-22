<template>
  <view class="section-head">
    <view class="section-bar" />
    <text class="section-title">{{ title }}</text>
  </view>
</template>

<script setup>
defineProps({
  title: {
    type: String,
    default: '',
  },
});
</script>

<style lang="scss" scoped>
.section-head {
  height: 108rpx;
  display: flex;
  align-items: center;
}

.section-bar {
  width: 6rpx;
  height: 30rpx;
  border-radius: 3rpx;
  background: #1677ff;
  flex-shrink: 0;
}

.section-title {
  margin-left: 12rpx;
  color: #111111;
  font-size: 32rpx;
  font-weight: 600;
  line-height: 44rpx;
}
</style>
