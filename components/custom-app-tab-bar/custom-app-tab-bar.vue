<template>
  <view class="tabbar-wrap">
    <view class="tabbar-bg">
      <image
        class="tabbar-bg-image"
        src="/static/image/tabbar/bg-union.svg"
        mode="scaleToFill"
      />
    </view>
    <view class="tabbar">
      <view
        v-for="(item, index) in tabList"
        :key="item.pagePath"
        class="tab-item"
        :class="{
          active: selected === index && !item.isMidButton,
          'tab-item--mid': item.isMidButton,
        }"
        @click="onTabClick(index)"
      >
        <view v-if="item.isMidButton" class="tab-mid-btn">
          <image
            class="tab-mid-btn__icon"
            src="/static/image/tabbar/ai-center.png"
            mode="aspectFit"
          />
        </view>
        <template v-else>
          <image
            class="icon-image"
            :src="selected === index ? item.selectedIcon : item.icon"
            mode="aspectFit"
          />
          <text class="tab-text">{{ item.text }}</text>
        </template>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';

const AI_PAGE_PATH = '/pages/ai/ai';

/** 驾驶舱相关路由均高亮「驾驶舱」Tab */
const COCKPIT_ROUTE_SET = new Set([
  '/pages/cockpit/cockpit',
  '/pages/cockpit/cockpit-energy',
  '/pages/cockpit/cockpit-environmental',
  '/pages/cockpit/cockpit-equipment',
  '/pages/cockpit/cockpit-safe',
]);

const { t } = useI18n();

const selected = ref(0);

const tabList = computed(() => [
  {
    pagePath: '/pages/home/home',
    text: t('common.home'),
    icon: '/static/image/tabbar/home.png',
    selectedIcon: '/static/image/tabbar/home-active.png',
  },
  {
    pagePath: '/pages/todo/todo',
    text: t('common.todo'),
    icon: '/static/image/tabbar/todo.png',
    selectedIcon: '/static/image/tabbar/todo-active.png',
  },
  {
    pagePath: AI_PAGE_PATH,
    text: '',
    isMidButton: true,
  },
  {
    pagePath: '/pages/cockpit/cockpit',
    text: t('common.cockpit'),
    icon: '/static/image/tabbar/cockpit.png',
    selectedIcon: '/static/image/tabbar/cockpit-active.png',
  },
  {
    pagePath: '/pages/mine/mine',
    text: t('common.my'),
    icon: '/static/image/tabbar/mine.png',
    selectedIcon: '/static/image/tabbar/mine-active.png',
  },
]);

const syncSelectedByRoute = () => {
  const pages = getCurrentPages();
  const current = pages[pages.length - 1];
  const route = `/${current?.route || ''}`;

  if (COCKPIT_ROUTE_SET.has(route)) {
    selected.value = 3;
    return;
  }

  const idx = tabList.value.findIndex(item => item.pagePath === route);
  selected.value = idx > -1 ? idx : 0;
};

const openAiPage = () => {
  uni.switchTab({
    url: AI_PAGE_PATH,
    fail: () => {
      uni.navigateTo({ url: AI_PAGE_PATH });
    },
  });
};

const onTabClick = index => {
  const item = tabList.value[index];
  if (!item) return;

  if (item.isMidButton) {
    openAiPage();
    return;
  }

  if (selected.value === index) {
    return;
  }

  selected.value = index;
  uni.switchTab({
    url: item.pagePath,
    fail: () => {
      uni.navigateTo({ url: item.pagePath });
    },
  });
};

onMounted(() => {
  syncSelectedByRoute();
});
</script>

<style lang="scss" scoped>
.tabbar-wrap {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 99;
  padding-bottom: env(safe-area-inset-bottom);
  background-color: transparent;
}

.tabbar-bg {
  position: absolute;
  left: 0;
  right: 0;
  bottom: env(safe-area-inset-bottom);
  height: 146rpx;
  pointer-events: none;
}

.tabbar-bg-image {
  width: 100%;
  height: 100%;
}

.tabbar {
  height: 112rpx;
  background: transparent;
  display: flex;
  padding: 0 20rpx;
  box-sizing: border-box;
  position: relative;
  z-index: 2;
  align-items: flex-end;
}

.tab-item {
  width: 20%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  color: #7d8bbb;
  padding-bottom: 8rpx;
  box-sizing: border-box;
}

.tab-item.active {
  color: #333333;
}

.tab-item--mid {
  padding-bottom: 28rpx;
}

.icon-image {
  width: 56rpx;
  height: 56rpx;
}

.tab-text {
  margin-top: 4rpx;
  font-size: 24rpx;
  line-height: 32rpx;
}

.tab-mid-btn {
  width: 96rpx;
  height: 96rpx;
  margin-top: -36rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.tab-mid-btn__icon {
  width: 96rpx;
  height: 96rpx;
}
</style>
