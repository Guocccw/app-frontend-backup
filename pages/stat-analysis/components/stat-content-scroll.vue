<template>
  <scroll-view
    class="stat-content-scroll"
    scroll-y
    enable-flex
    :show-scrollbar="false"
  >
    <view class="stat-content-scroll__body">
      <slot />
      <view class="stat-content-scroll__safe-bottom" />
    </view>
  </scroll-view>
</template>

<style lang="scss" scoped>
.stat-content-scroll {
  flex: 1;
  min-height: 0;
  height: 0;
  padding: 24rpx 24rpx 0;
  box-sizing: border-box;
  margin-top: -120rpx;
}

.stat-content-scroll__body {
  display: flex;
  flex-direction: column;
  min-height: 100%;
  box-sizing: border-box;

  :deep(.loading-wrap) {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 400rpx;
  }
}

.stat-content-scroll__safe-bottom {
  flex-shrink: 0;
  height: calc(32rpx + env(safe-area-inset-bottom));
}
</style>
