<template>
  <view class='tabbar-wrap'>
    <view class='tabbar-bg'>
      <image class='tabbar-bg-image' src='/static/image/tabbar/bg-union.svg' mode='scaleToFill'></image>
    </view>
    <view class='tabbar'>
      <view
        v-for="(item, index) in tabList"
        :key="item.pagePath"
        class="tab-item"
        :class="{ active: selected === index && !item.placeholder, 'tab-item--placeholder': item.placeholder }"
        @click="switchTab(index)"
      >
        <view class='tab-icon' :class="`tab-icon-${index}`">
          <image v-if='index === 0' class='icon-image' src='/static/image/tabbar/home-active.svg' mode='aspectFit'></image>
          <image v-if='index === 1' class='icon-image' src='/static/image/tabbar/todo.svg' mode='aspectFit'></image>
          <view v-if='index === 3' class='cockpit-combo'>
            <image class='icon-image' src='/static/image/tabbar/cockpit-ring.svg' mode='aspectFit'></image>
            <image class='icon-dot' src='/static/image/tabbar/cockpit-dot.svg' mode='aspectFit'></image>
          </view>
          <image v-if='index === 4' class='icon-image' src='/static/image/tabbar/mine.svg' mode='aspectFit'></image>
        </view>
        <text v-if="!item.placeholder" class="tab-text">{{ item.text }}</text>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      selected: 0,
      tabList: [
        { pagePath: '/pages/home/home', text: '首页' },
        { pagePath: '/pages/todo/todo', text: '待办' },
        { pagePath: '__mid_button__', text: '', placeholder: true },
        { pagePath: '/pages/cockpit/cockpit', text: '驾驶舱' },
        { pagePath: '/pages/mine/mine', text: '我的' }
      ]
    };
  },
  methods: {
    syncSelectedByRoute() {
      const pages = getCurrentPages();
      const current = pages[pages.length - 1];
      const route = `/${current?.route || ''}`;
      const idx = this.tabList.findIndex(item => item.pagePath === route);
      this.selected = idx > -1 ? idx : 0;
    },
    switchTab(index) {
      if (this.tabList[index]?.placeholder) {
        return;
      }
      if (this.selected === index) {
        return;
      }
      this.selected = index;
      uni.switchTab({
        url: this.tabList[index].pagePath
      });
    }
  },
  mounted() {
    this.syncSelectedByRoute();
  }
};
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
  align-items: center;
}
.tab-item {
  width: 20%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  color: #7D8BBB;
}
.tab-item:nth-child(3) {
  padding-top: 6rpx;
}
.tab-item.active {
  color: #333333;
}
.tab-icon {
  width: 56rpx;
  height: 56rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}
.icon-image {
  width: 56rpx;
  height: 56rpx;
}
.icon-ai {
  width: 56rpx;
  height: 56rpx;
  margin-top: -24rpx;
}
.cockpit-combo {
  width: 56rpx;
  height: 56rpx;
  position: relative;
}
.icon-dot {
  width: 20rpx;
  height: 8rpx;
  position: absolute;
  left: 18rpx;
  top: 24rpx;
}
.tab-text {
  margin-top: 4rpx;
  font-size: 24rpx;
  line-height: 32rpx;
}
</style>
