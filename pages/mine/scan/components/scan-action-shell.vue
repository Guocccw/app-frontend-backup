<template>
  <view class="scan-action-page">
    <custom-nav-bar :title="title" bg-color="transparent" tint-color="#111111" :blur="false" />

    <view v-if="loading" class="loading-wrap">
      <u-loading-icon mode="circle" size="40" />
    </view>

    <scroll-view v-else class="page-scroll" scroll-y :show-scrollbar="false">
      <view class="content-wrap">
        <view class="device-card-area">
          <slot name="device" />
        </view>
        <view class="body-panel">
          <slot />
        </view>
      </view>
    </scroll-view>

    <slot name="overlay" />
    <slot name="footer" />
  </view>
</template>

<script setup>
defineProps({
  title: {
    type: String,
    default: '',
  },
  loading: {
    type: Boolean,
    default: false,
  },
});
</script>

<style lang="scss" scoped>
.scan-action-page {
  min-height: 100vh;
  background: url('/static/image/mine/scan/background.png') no-repeat top center / 100% auto, #eef3f9;
  box-sizing: border-box;
  font-family: "PingFang SC", sans-serif;
  overflow: hidden;
}

.loading-wrap {
  height: 70vh;
  display: flex;
  align-items: center;
  justify-content: center;
}

.page-scroll {
  height: calc(100vh - 88rpx);
  box-sizing: border-box;
}

.content-wrap {
  min-height: 100%;
  padding: 24rpx 0 0;
  box-sizing: border-box;
}

.device-card-area {
  padding: 0 24rpx 32rpx;
  box-sizing: border-box;
}

.body-panel {
  min-height: calc(100vh - 380rpx);
  padding: 0 24rpx 170rpx;
  background: #eef3f9;
  border-radius: 14rpx 14rpx 0 0;
  box-sizing: border-box;
}
</style>
