<template>
  <view class="cockpit-layout app-energy-page">
    <view class="cockpit-layout__header app-gradient-header">
      <custom-nav-bar
        :title="title"
        :show-back="showBack"
        bg-color="transparent"
        :tint-color="navTintColor"
        :blur="false"
        @back="onBack"
      />
    </view>

    <scroll-view
      class="cockpit-layout__scroll"
      scroll-y
      enable-flex
      :show-scrollbar="false"
    >
      <view class="cockpit-layout__body">
        <slot />
        <view class="cockpit-layout__safe-bottom" />
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
defineProps({
  title: {
    type: String,
    default: '',
  },
  showBack: {
    type: Boolean,
    default: true,
  },
  navTintColor: {
    type: String,
    default: '#2F2F2F',
  },
});

const emit = defineEmits(['back']);

const onBack = () => {
  emit('back');
};
</script>

<style lang="scss" scoped>
.cockpit-layout {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  box-sizing: border-box;
}

.cockpit-layout__header {
  flex-shrink: 0;
  background: transparent;
}

.cockpit-layout__scroll {
  flex: 1;
  min-height: 0;
  height: 0;
  margin-top: -24rpx;
}

.cockpit-layout__body {
  display: flex;
  flex-direction: column;
  min-height: 100%;
  padding: 0 24rpx;
  box-sizing: border-box;

  :deep(.loading-wrap) {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 400rpx;
  }

  :deep(.ec-card) {
    margin-bottom: 24rpx;
    padding: 24rpx;
    border-radius: 16rpx;
    background: $appLightBgColor;
    box-shadow: 0 8rpx 20rpx 0 #0000000a;
    box-sizing: border-box;
  }

  :deep(.ec-card--last) {
    margin-bottom: 0;
  }
}

.cockpit-layout__safe-bottom {
  flex-shrink: 0;
  height: calc(32rpx + env(safe-area-inset-bottom));
}
</style>
