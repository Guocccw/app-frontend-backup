<template>
  <view class='tab-page'>
    <text class='title'>AI 页（Demo）</text>
  </view>
</template>

<script setup>
</script>

<style lang='scss' scoped>
.tab-page {
  min-height: 100vh;
  background: $appBgColor;
  display: flex;
  justify-content: center;
  align-items: center;
  padding-bottom: calc(120rpx + env(safe-area-inset-bottom));
}
.title {
  color: $textColor;
  font-size: 32rpx;
}
</style>
