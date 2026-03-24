<!-- 超低排放-菜单页 -->
<template>
  <view class="low-emission-home">
    <view class="charts-wrap">
      <view class="fw-bold fs-16">未同步率情况</view>
      <view v-if="alarmTotal" class="fw-bold fs-14 tar"
        >本月待处理报警（{{ alarmTotal }}）</view
      >
    </view>
    <up-grid class="bg-w" :border="false" gap="30 30">
      <up-grid-item
        v-for="menuItem in lowEmissionRouteMap"
        :key="menuItem.name"
        class="pt-20"
      >
        <up-image
          v-if="menuItem.menuIcon"
          :src="getMenuIcon(menuItem)"
          width="36px"
          height="36px"
          @click="handleAppClick(menuItem)"
        ></up-image>
        <up-icon
          v-else
          :size="36"
          name="photo"
          @click="handleAppClick(menuItem)"
        ></up-icon>

        <text class="grid-text">{{ menuItem.name }}</text>
      </up-grid-item>
    </up-grid>
  </view>
  <up-loading-page :loading="isLoading"></up-loading-page>
</template>
<script setup>
import { ref, computed, nextTick } from 'vue';
import { onLoad, onReady } from '@dcloudio/uni-app';
import $storage from '@/common/uni_storage';

const isLoading = ref(false);
const alarmTotal = ref(null); // 待处理报警数量
const lowEmissionRouteMap = [
  {
    name: '环保大屏',
    url: '/pages/low-emission/low-emission',
    menuIcon: 'icon-eqt-opAlarm',
  },
  {
    name: '有组织排放',
    url: '/pages/low-emission/low-emission',
  },
  {
    name: '无组织排放',
    url: '/pages/low-emission/unorganized/index',
  },
  {
    name: '清洁运输',
    url: '/pages/low-emission/low-emission',
  },
  {
    name: '视频管理',
    url: '/pages/low-emission/low-emission',
  },
];
// 应用图标
function getMenuIcon(item) {
  return `/static/image/low-emission/${item.menuIcon}.png`;
}
function handleAppClick(app) {
  if (app.url) {
    // $storage.pageParams = {
    //   title: app.menuName,
    //   type: app.menuNo,
    //   children: app.children, //将下挂菜单带入
    // };
    uni.navigateTo({
      url: app.url,
    });
  } else {
    uni.$toast('正在开发中，敬请期待');
  }
}
</script>
<style lang="scss" scoped>
.low-emission-home {
  background: blue;
  overflow: hidden;
  .charts-wrap {
    min-height: 280rpx;
    padding: 30rpx;
    margin: 40rpx;
    background-color: white;
    box-shadow: rgba(191, 229, 224, 0.35) 16rpx 16rpx 32rpx 0px;
    border-radius: 8rpx;
  }
  .grid-text {
    font-size: 20rpx;
    color: #909399;
    padding: 10rpx 0 20rpx 0rpx;
    /* #ifndef APP-PLUS */
    box-sizing: border-box;
    /* #endif */
  }
}
</style>
