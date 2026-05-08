<template>
  <view id="home-fixed-topbar" class="fixed-topbar">
    <view class="topbar-inner">
      <view class="brand-wrap">
        <image
          class="brand-icon"
          src="/static/image/topbar/company.svg"
          mode="aspectFit"
        ></image>
        <text class="brand-name">{{ $t('system.homeTopbarBrandName') }}</text>
      </view>
      <view class="search-box" @click="onSearchClick">
        <image
          class="search-icon"
          src="/static/image/topbar/search.svg"
          mode="aspectFit"
        ></image>
        <text class="search-placeholder">{{ $t('system.homeTopbarQuery') }}</text>
        <view class="search-btn" @click.stop="onSearchClick">
          {{ $t('system.homeTopbarSearch') }}
        </view>
      </view>
      <image
        class="scan-icon"
        src="/static/image/topbar/scan.svg"
        mode="aspectFit"
        @click="onScanClick"
      ></image>
    </view>
  </view>
</template>

<script setup>
import { $t } from '@/locale';

const emit = defineEmits(['search-click']);

const onSearchClick = () => {
  emit('search-click');
};

const onScanClick = () => {
  uni.navigateTo({
    url: '/pages/mine/scan/code',
  });
};
</script>

<style lang="scss" scoped>
.fixed-topbar {
  position: relative;
  left: 0;
  top: 0;
  right: 0;
  z-index: 20;
  padding: calc(6rpx + var(--status-bar-height)) 20rpx 10rpx;
}
.topbar-inner {
  display: flex;
  align-items: center;
  gap: 10rpx;
  flex-wrap: nowrap;
}
.brand-wrap {
  width: auto;
  display: flex;
  align-items: center;
  gap: 4rpx;
  flex-shrink: 0;
}
.brand-icon {
  width: 40rpx;
  height: 40rpx;
}
.scan-icon {
  width: 42rpx;
  height: 42rpx;
}
.brand-name {
  color: $appLightBgColor;
  font-size: 32rpx;
  font-weight: 600;
  line-height: 32rpx;
  display: inline-block;
  max-width: 6em;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.search-box {
  flex: 1;
  height: 56rpx;
  border-radius: 30rpx;
  background: rgba(255, 255, 255, 0.9);
  display: flex;
  align-items: center;
  padding: 0 8rpx 0 16rpx;
  gap: 6rpx;
  min-width: 0;
}
.search-icon {
  width: 28rpx;
  height: 28rpx;
}
.search-placeholder {
  color: $textLighterColor;
  font-size: 24rpx;
  line-height: 24rpx;
  flex: 1;
  white-space: nowrap;
  min-width: 0;
}
.search-btn {
  padding: 0 25rpx;
  height: 44rpx;
  line-height: 44rpx;
  border-radius: 30rpx;
  background: linear-gradient(-70deg, #185bff 1.4%, #179eff 89.8%);
  color: $appLightBgColor;
  font-size: 24rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
</style>
