<template>
  <view class="scan-container">
    <view class="camera-preview">
      <image class="bg-image" src="/static/truck.jpg" mode="aspectFill" />
    </view>

    <view class="mask">
      <view class="scan-box">
        <view class="corner top-left"></view>
        <view class="corner top-right"></view>
        <view class="corner bottom-left"></view>
        <view class="corner bottom-right"></view>
        <view class="scan-line"></view>
      </view>
      <text class="hint">将二维码/条码放入框内，即可自动扫描</text>
    </view>

    <view class="bottom-nav">
      <view class="nav-item active">扫码</view>
      <view class="nav-item" @click="$emit('switch', 'report')">随手拍</view>
    </view>
  </view>
</template>

<style lang="scss" scoped>
.scan-container {
  position: relative;
  height: 100vh;
  background-color: #000;

  .camera-preview {
    width: 100%;
    height: 100%;

    .bg-image {
      width: 100%;
      height: 100%;
    }
  }

  .mask {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    background: rgba(0, 0, 0, 0.3);

    .scan-box {
      width: 500rpx;
      height: 500rpx;
      border: 1rpx solid rgba(255, 255, 255, 0.2);
      position: relative;

      .corner {
        position: absolute;
        width: 40rpx;
        height: 40rpx;
        border: 6rpx solid #fff;
      }

      .top-left {
        top: -2rpx;
        left: -2rpx;
        border-right: none;
        border-bottom: none;
      }

      .top-right {
        top: -2rpx;
        right: -2rpx;
        border-left: none;
        border-bottom: none;
      }

      .bottom-left {
        bottom: -2rpx;
        left: -2rpx;
        border-right: none;
        border-top: none;
      }

      .bottom-right {
        bottom: -2rpx;
        right: -2rpx;
        border-left: none;
        border-top: none;
      }

      .scan-line {
        width: 100%;
        height: 4rpx;
        background: linear-gradient(to right, transparent, #3a8ee6, transparent);
        position: absolute;
        animation: scan 3s infinite linear;
      }
    }

    .hint {
      color: #ccc;
      font-size: 24rpx;
      margin-top: 40rpx;
    }
  }

  @keyframes scan {
    0% {
      top: 0;
    }

    100% {
      top: 100%;
    }
  }
}

.bottom-nav {
  position: absolute;
  bottom: 0;
  width: 100%;
  height: 120rpx;
  display: flex;
  background: rgba(0, 0, 0, 0.8);
  padding-bottom: env(safe-area-inset-bottom);

  .nav-item {
    flex: 1;
    color: #999;
    display: flex;
    align-items: center;
    justify-content: center;

    &.active {
      color: #3a8ee6;
      font-weight: bold;
    }
  }
}
</style>
