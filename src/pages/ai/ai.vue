<template>
  <view class="page-container">
    <view class="content">AI</view>
    <custom-tabbar :current="1" />
  </view>
</template>

<script setup>
</script>

<style lang="scss" scoped>
.page-container {
  min-height: 100vh;
  background-color: #F5F6FA;
  padding-bottom: 120rpx;
}

.content {
  padding: 32rpx;
}
</style>
