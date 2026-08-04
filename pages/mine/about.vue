<template>
  <view class="page-container">
    <custom-nav-bar :title="$t('mine.about')" />
    <view class="content">
      <!-- Logo 占位区域 -->
      <view class="logo-wrapper">
        <image class="logo" src="" mode="aspectFit"></image>
      </view>

      <!-- 版本信息 -->
      <text class="version">Version {{ version }}</text>
    </view>
  </view>
  <custom-global-modal />
</template>

<script setup>
import { ref } from 'vue';

// 版本号
const version = ref('1.0.0');
</script>

<style lang="scss" scoped>
.page-container {
  min-height: 100vh;
  background-color: #F4F5F7;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  font-family: "PingFang SC", sans-serif;


  .content {
    padding-top: 20vh;
    display: flex;
    flex-direction: column;
    align-items: center;

    .logo-wrapper {
      width: 280rpx;
      height: 280rpx;
      border-radius: 24rpx;
      background-color: #FFFFFF;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 64rpx;

      .logo {
        width: 100%;
        height: 100%;
      }
    }

    .version {
      font-size: 28rpx;
      color: #666666;
      letter-spacing: 1rpx;
    }
  }
}
</style>
