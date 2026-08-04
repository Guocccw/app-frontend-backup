<template>
  <view class="landscape-iframe-page">
    <!-- #ifdef H5 -->
    <view v-if="showHeader" class="iframe-header">
      <view class="iframe-back" @click="goBack">
        <u-icon name="arrow-left" color="#1f2d4d" size="20"></u-icon>
      </view>
      <text class="iframe-title">{{ pageTitle }}</text>
    </view>
    <iframe class="iframe-content" :class="{ 'iframe-content--with-header': showHeader }" :src="frameUrl"></iframe>
    <!-- #endif -->

    <!-- #ifndef H5 -->
    <web-view :src="frameUrl"></web-view>
    <!-- #endif -->

    <view v-if="showBall" class="orientation-ball" @click="toggleOrientation">
      <u-icon name="reload" color="#ffffff" size="20"></u-icon>
    </view>
  </view>
  <custom-global-modal />
</template>

<script setup>
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
// #ifdef APP-HARMONY
import { lockAppScreenOrientation } from '@/utils/harmony-api.js';
// #endif
const { t } = useI18n();
const pageTitle = ref(t('system.productionMonitorFallbackTitle'));
const frameUrl = ref('');
const showBall = ref(false);
const isLandscape = ref(true);

const showHeader = computed(() => !isLandscape.value);

const safeDecode = value => {
  if (!value) return '';
  try {
    return decodeURIComponent(value);
  } catch (e) {
    return value;
  }
};

const lockOrientation = landscape => {
  isLandscape.value = landscape;
  // #ifdef APP-PLUS
  try {
    plus.screen.lockOrientation(landscape ? 'landscape-primary' : 'portrait-primary');
  } catch (e) {
    console.warn('[landscapeIframePage] lock orientation failed', e);
  }
  // #endif
  // #ifdef APP-HARMONY
  lockAppScreenOrientation(landscape ? 'landscape-primary' : 'portrait-primary');
  // #endif
};

const goBack = () => {
  uni.navigateBack();
};

const toggleOrientation = () => {
  lockOrientation(!isLandscape.value);
};

onLoad(options => {
  pageTitle.value = safeDecode(options?.title) || t('system.productionMonitorFallbackTitle');
  frameUrl.value = safeDecode(options?.url);
  showBall.value = String(options?.showBall ?? 'true') !== 'false';
  lockOrientation(true);
});

onUnload(() => {
  // #ifdef APP-PLUS
  try {
    plus.screen.lockOrientation('portrait-primary');
  } catch (e) {
    console.warn('[landscapeIframePage] restore orientation failed', e);
  }
  // #endif
  // #ifdef APP-HARMONY
  lockAppScreenOrientation('portrait-primary');
  // #endif
});
</script>

<style lang="scss" scoped>
.landscape-iframe-page {
  position: relative;
  width: 100vw;
  height: 100vh;
  background: #000000;
  overflow: hidden;
}

.iframe-header {
  height: calc(88rpx + var(--status-bar-height));
  box-sizing: border-box;
  padding: var(--status-bar-height) 32rpx 0;
  display: flex;
  align-items: center;
  border-bottom: 1rpx solid #edf0f5;
  background: #ffffff;
}

.iframe-back {
  width: 64rpx;
  height: 64rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-left: -16rpx;
}

.iframe-title {
  flex: 1;
  min-width: 0;
  padding-right: 48rpx;
  color: #1f2d4d;
  font-size: 32rpx;
  font-weight: 600;
  line-height: 44rpx;
  text-align: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.iframe-content {
  display: block;
  width: 100vw;
  height: 100vh;
  border: 0;
}

.iframe-content--with-header {
  height: calc(100vh - 88rpx - var(--status-bar-height));
}

.orientation-ball {
  position: fixed;
  right: 28rpx;
  bottom: calc(32rpx + env(safe-area-inset-bottom));
  z-index: 10;
  width: 84rpx;
  height: 84rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(22, 119, 255, 0.88);
  box-shadow: 0 12rpx 32rpx rgba(22, 119, 255, 0.28);
}
</style>
