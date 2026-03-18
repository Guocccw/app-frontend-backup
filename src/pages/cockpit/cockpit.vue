<template>
  <view class="page-container">
    <view class="content">Cockpit</view>
    <custom-tabbar :current="3" />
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
