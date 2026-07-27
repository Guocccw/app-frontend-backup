<template>
  <view id="home-fixed-topbar" class="fixed-topbar">
    <view class="topbar-inner">
      <view class="brand-wrap">
        <image class="brand-icon" src="/static/image/topbar/company.svg" mode="aspectFit"></image>
        <text class="brand-name">{{ brandName }}</text>
      </view>
      <view class="search-box" @click="onSearchClick">
        <image class="search-icon" src="/static/image/topbar/search.svg" mode="aspectFit"></image>
        <text class="search-placeholder">{{ $t('system.homeTopbarQuery') }}</text>
        <view class="search-btn" @click.stop="onSearchClick">
          <text class="search-btn-txt">{{ $t('common.search') }}</text>
        </view>
      </view>
      <image class="scan-icon" src="/static/image/topbar/scan.svg" mode="aspectFit" @click="onScanClick"></image>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue';
import { userInfoStore } from '@/stores/user';

const emit = defineEmits(['search-click']);
const userStore = userInfoStore();

const pickFirst = (source, paths) => {
  for (const path of paths) {
    const value = path.split('.').reduce((acc, key) => acc?.[key], source);
    if (value !== null && value !== undefined && value !== '') return value;
  }
  return '';
};

const getSelectedServiceName = () => {
  try {
    const raw = uni.getStorageSync('login_selected_service_config_item');
    const selected = typeof raw === 'string' ? JSON.parse(raw) : raw;
    const listRaw = uni.getStorageSync('serviceConfigList');
    const list = typeof listRaw === 'string' ? JSON.parse(listRaw) : listRaw;
    const current = Array.isArray(list) ? list.find(item => String(item.id) === String(selected?.id)) : null;
    return current?.name || selected?.name || '';
  } catch (e) {
    return '';
  }
};

const brandName = computed(() => {
  const name =
    getSelectedServiceName() ||
    pickFirst(userStore.userInfo || {}, [
      'currentOrgName',
      'orgName',
      'orgUnit.orgName',
      'orgUnit.name',
      'org.name',
    ]);
  if (!name) {
    console.error('[home-top-bar] 无法获取品牌名称：服务配置名称和用户组织信息均为空');
  }
  return name;
});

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
  align-items: flex-end;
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
  font-family: 'AlimamaShuHeiTi', 'PingFang SC', sans-serif;
  font-size: 32rpx;
  font-weight: bold;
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
  width: 26rpx;
  height: 26rpx;
}

.search-placeholder {
  color: $textLighterColor;
  font-size: 24rpx;
  line-height: 24rpx;
  flex: 1;
  white-space: nowrap;
  min-width: 0;
  padding-top: 4rpx;
  font-family: 'PingFang SC', sans-serif;
}

.search-btn {
  padding: 0 25rpx;
  height: 44rpx;
  border-radius: 30rpx;
  background: linear-gradient(-70deg, #185bff 1.4%, #179eff 89.8%);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.search-btn-txt {
  color: $appLightBgColor;
  font-size: 24rpx;
  margin-top: 2rpx;

  span {
    display: inline-block;
    width: 100%;
    height: 100%;
    text-align: center;
  }
}
</style>
