<template>
  <scroll-view
    class="stat-content-scroll"
    scroll-y
    enable-flex
    :show-scrollbar="false"
    :bounces="true"
    refresher-enabled
    :refresher-triggered="refreshing"
    @refresherrefresh="onRefresherRefresh"
  >
    <view class="stat-content-scroll__body">
      <slot />
      <view class="stat-content-scroll__safe-bottom" />
    </view>
  </scroll-view>
</template>

<script setup>
import { ref } from 'vue';

const emit = defineEmits(['refresh']);
const refreshing = ref(false);

/** 下拉刷新：通知父组件重新拉数，完成后结束动画 */
function onRefresherRefresh() {
  if (refreshing.value) return;
  refreshing.value = true;
  let settled = false;
  const done = () => {
    if (settled) return;
    settled = true;
    refreshing.value = false;
  };
  emit('refresh', done);
  // 父组件异常未回调时兜底收起，避免刷新头卡住
  setTimeout(done, 15000);
}
</script>

<style lang="scss" scoped>
.stat-content-scroll {
  flex: 1;
  min-height: 0;
  height: 0;
  padding: 24rpx 24rpx 0;
  box-sizing: border-box;
  margin-top: -100rpx;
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
  /* constant 兼容旧版 iOS，env 覆盖新机型 */
  height: calc(32rpx + constant(safe-area-inset-bottom));
  height: calc(32rpx + env(safe-area-inset-bottom));
}
</style>
