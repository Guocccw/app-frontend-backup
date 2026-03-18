<template>
  <view class="custom-tabbar">
    <view
      v-for="(item, index) in tabList"
      :key="index"
      class="tabbar-item"
      :class="{ active: currentIndex === index, 'scan-item': item.isScan }"
      @click="switchTab(index, item)"
    >
      <image
        class="tabbar-icon"
        :class="{ 'scan-icon': item.isScan }"
        :src="item.isScan ? item.iconPath : (currentIndex === index ? item.selectedIconPath : item.iconPath)"
        mode="aspectFit"
      />
      <text v-if="item.text" class="tabbar-text">{{ $t(item.text) }}</text>
    </view>
    <view class="safe-area-bottom"></view>
  </view>
</template>

<script setup>
import { ref, watch } from 'vue';
import { onShow } from '@dcloudio/uni-app';

const props = defineProps({
  current: {
    type: Number,
    default: 0
  }
});

const currentIndex = ref(props.current);

const tabList = ref([
  {
    pagePath: '/pages/home/home',
    text: 'common.home',
    iconPath: '/static/image/tabbar/home.svg',
    selectedIconPath: '/static/image/tabbar/home_active.svg',
    isScan: false
  },
  {
    pagePath: '/pages/ai/ai',
    text: 'common.ai',
    iconPath: '/static/image/tabbar/ai.svg',
    selectedIconPath: '/static/image/tabbar/ai_active.svg',
    isScan: false
  },
  {
    pagePath: '/pages/scan/scan',
    text: '',
    iconPath: '/static/image/tabbar/scan.svg',
    selectedIconPath: '/static/image/tabbar/scan.svg',
    isScan: true
  },
  {
    pagePath: '/pages/cockpit/cockpit',
    text: 'common.cockpit',
    iconPath: '/static/image/tabbar/cockpit.svg',
    selectedIconPath: '/static/image/tabbar/cockpit_active.svg',
    isScan: false
  },
  {
    pagePath: '/pages/my/my',
    text: 'common.my',
    iconPath: '/static/image/tabbar/my.svg',
    selectedIconPath: '/static/image/tabbar/my_active.svg',
    isScan: false
  }
]);

watch(
  () => props.current,
  (val) => {
    currentIndex.value = val;
  }
);

onShow(() => {
  const pages = getCurrentPages();
  const currentPage = pages[pages.length - 1];
  const currentPath = '/' + currentPage.route;
  const index = tabList.value.findIndex((item) => item.pagePath === currentPath);
  if (index !== -1) {
    currentIndex.value = index;
  }
});

const switchTab = (index, item) => {
  if (currentIndex.value === index) return;
  currentIndex.value = index;
  uni.switchTab({
    url: item.pagePath
  });
};
</script>

<style lang="scss" scoped>
.custom-tabbar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background-color: #fff;
  display: flex;
  align-items: flex-end;
  border-top: 1rpx solid #eee;
  z-index: 999;
  padding-top: 10rpx;
}

.tabbar-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 8rpx 0;

  &.active {
    .tabbar-text {
      color: #007aff;
    }
  }

  &.scan-item {
    margin-bottom: 10rpx;
  }
}

.tabbar-icon {
  width: 44rpx;
  height: 44rpx;

  &.scan-icon {
    width: 76rpx;
    height: 76rpx;
  }
}

.tabbar-text {
  font-size: 20rpx;
  color: #666666;
  margin-top: 6rpx;
}

.safe-area-bottom {
  height: constant(safe-area-inset-bottom);
  height: env(safe-area-inset-bottom);
}
</style>
