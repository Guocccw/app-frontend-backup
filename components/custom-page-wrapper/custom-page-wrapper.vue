<template>
  <view class="page-wrapper" :class="wrapperClass" :style="wrapperStyle">
    <!-- 可选的导航栏插槽 -->
    <slot name="header" v-if="showHeader">
      <custom-nav-bar v-if="showNavBar" :title="title" :show-back="showBack" :back-text="backText"
        :tint-color="tintColor" :bg-color="navBgColor" :blur="navBlur" :custom-left="customLeft" @back="handleBack">
        <template #left v-if="$slots['nav-left']">
          <slot name="nav-left"></slot>
        </template>
        <template #center v-if="$slots['nav-center']">
          <slot name="nav-center"></slot>
        </template>
        <template #right v-if="$slots['nav-right']">
          <slot name="nav-right"></slot>
        </template>
      </custom-nav-bar>
    </slot>

    <!-- 主内容区域 -->
    <view class="page-content" :class="contentClass" :style="contentStyle">
      <!-- 下拉刷新容器 -->
      <scroll-view v-if="scrollable" class="page-scroll" scroll-y :scroll-top="scrollTop"
        :scroll-into-view="scrollIntoView" :lower-threshold="lowerThreshold" :upper-threshold="upperThreshold"
        :refresher-enabled="refresherEnabled" :refresher-triggered="refresherTriggered"
        :refresher-threshold="refresherThreshold" @scroll="onScroll" @scrolltolower="onScrollToLower"
        @scrolltoupper="onScrollToUpper" @refresherrefresh="onRefresh" @refresherrestore="onRefreshRestore">
        <slot></slot>
      </scroll-view>

      <!-- 非滚动模式 -->
      <view v-else class="page-static">
        <slot></slot>
      </view>
    </view>

    <!-- 底部固定区域 -->
    <view v-if="showFooter || $slots.footer" class="page-footer" :class="footerClass" :style="footerStyle">
      <slot name="footer"></slot>
    </view>

    <!-- 全局 loading 遮罩 -->
    <view v-if="loading" class="page-loading-mask">
      <view class="loading-content">
        <u-loading-icon mode="circle" size="48" color="#006FFF"></u-loading-icon>
        <text v-if="loadingText" class="loading-text">{{ loadingText }}</text>
      </view>
    </view>

    <!-- 错误提示 -->
    <view v-if="error" class="page-error" @tap="onErrorClick">
      <uni-icons type="info" size="48" color="#999"></uni-icons>
      <text class="error-text">{{ errorText || '加载失败，点击重试' }}</text>
    </view>

    <!-- 空状态 -->
    <view v-if="empty && !error && !loading" class="page-empty">
      <slot name="empty">
        <image v-if="emptyImage" class="empty-image" :src="emptyImage" mode="aspectFit" />
        <text class="empty-text">{{ emptyText || '暂无数据' }}</text>
        <view v-if="emptyActionText" class="empty-action" @tap="onEmptyAction">
          <text class="empty-action-text">{{ emptyActionText }}</text>
        </view>
      </slot>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue';

/**
 * custom-page-wrapper 通用页面包裹组件
 * 
 * 功能：
 * 1. 统一页面布局结构（导航栏 + 内容区 + 底部区）
 * 2. 支持滚动/非滚动模式
 * 3. 内置下拉刷新和触底加载
 * 4. 支持 loading、error、empty 状态
 * 5. 灵活的插槽系统
 */

const props = defineProps({
  // ========== 导航栏相关 ==========
  /** 是否显示头部区域 */
  showHeader: { type: Boolean, default: true },
  /** 是否显示导航栏（仅在 showHeader 为 true 时生效） */
  showNavBar: { type: Boolean, default: true },
  /** 导航栏标题 */
  title: { type: String, default: '' },
  /** 是否显示返回按钮 */
  showBack: { type: Boolean, default: true },
  /** 返回按钮文字 */
  backText: { type: String, default: '' },
  /** 导航栏文字颜色 */
  tintColor: { type: String, default: '#1a1a1a' },
  /** 导航栏背景色 */
  navBgColor: { type: String, default: 'rgba(255, 255, 255, 0.8)' },
  /** 导航栏是否模糊 */
  navBlur: { type: Boolean, default: true },
  /** 是否使用自定义左侧内容 */
  customLeft: { type: Boolean, default: false },

  // ========== 内容区相关 ==========
  /** 是否可滚动 */
  scrollable: { type: Boolean, default: true },
  /** 内边距 */
  padding: { type: String, default: '24rpx' },
  /** 背景色 */
  bgColor: { type: String, default: '#f5f7fa' },
  /** 额外类名 */
  contentClassName: { type: String, default: '' },
  /** 额外样式 */
  contentStyle: { type: Object, default: () => ({}) },

  // ========== 滚动相关 ==========
  /** 滚动位置 */
  scrollTop: { type: Number, default: 0 },
  /** 滚动到指定元素 */
  scrollIntoView: { type: String, default: '' },
  /** 距底部多远触发 scrolltolower */
  lowerThreshold: { type: Number, default: 50 },
  /** 距顶部多远触发 scrolltoupper */
  upperThreshold: { type: Number, default: 50 },

  // ========== 下拉刷新相关 ==========
  /** 是否启用下拉刷新 */
  refresherEnabled: { type: Boolean, default: false },
  /** 当前刷新状态 */
  refresherTriggered: { type: Boolean, default: false },
  /** 下拉刷新阈值 */
  refresherThreshold: { type: Number, default: 45 },

  // ========== 底部区域相关 ==========
  /** 是否显示底部区域 */
  showFooter: { type: Boolean, default: false },
  /** 底部额外类名 */
  footerClassName: { type: String, default: '' },
  /** 底部额外样式 */
  footerStyle: { type: Object, default: () => ({}) },

  // ========== 状态相关 ==========
  /** 加载状态 */
  loading: { type: Boolean, default: false },
  /** 加载文字 */
  loadingText: { type: String, default: '' },
  /** 错误状态 */
  error: { type: Boolean, default: false },
  /** 错误文字 */
  errorText: { type: String, default: '' },
  /** 空状态 */
  empty: { type: Boolean, default: false },
  /** 空状态图片 */
  emptyImage: { type: String, default: '' },
  /** 空状态文字 */
  emptyText: { type: String, default: '' },
  /** 空状态操作按钮文字 */
  emptyActionText: { type: String, default: '' },
});

const emit = defineEmits([
  'back',
  'scroll',
  'scrolltolower',
  'scrolltoupper',
  'refresh',
  'refreshrestore',
  'errorclick',
  'emptyaction'
]);

// ========== 计算属性 ==========
const wrapperClass = computed(() => {
  return {
    'has-header': props.showHeader && props.showNavBar,
    'has-footer': props.showFooter || !!props.footerStyle,
  };
});

const wrapperStyle = computed(() => ({
  backgroundColor: props.bgColor,
}));

const contentClass = computed(() => {
  const classes = [];
  if (props.contentClassName) {
    classes.push(props.contentClassName);
  }
  return classes;
});

const footerClass = computed(() => {
  const classes = [];
  if (props.footerClassName) {
    classes.push(props.footerClassName);
  }
  return classes;
});

// ========== 事件处理 ==========
const handleBack = () => {
  emit('back');
};

const onScroll = (e) => {
  emit('scroll', e.detail);
};

const onScrollToLower = () => {
  emit('scrolltolower');
};

const onScrollToUpper = () => {
  emit('scrolltoupper');
};

const onRefresh = () => {
  emit('refresh');
};

const onRefreshRestore = () => {
  emit('refreshrestore');
};

const onErrorClick = () => {
  emit('errorclick');
};

const onEmptyAction = () => {
  emit('emptyaction');
};
</script>

<style lang="scss" scoped>
.page-wrapper {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  position: relative;
}

.page-content {
  flex: 1;
  position: relative;
}

.page-scroll {
  height: 100%;
}

.page-static {
  padding: var(--page-padding, 24rpx);
}

.page-footer {
  position: relative;
  z-index: 10;
  background: #fff;
  padding-bottom: env(safe-area-inset-bottom);
}

.page-loading-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
}

.loading-content {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.loading-text {
  font-size: 28rpx;
  color: #666;
  margin-top: 16rpx;
}

.page-error {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: #f5f7fa;
}

.error-text {
  font-size: 28rpx;
  color: #999;
  margin-top: 16rpx;
}

.page-empty {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 40rpx;
}

.empty-image {
  width: 200rpx;
  height: 200rpx;
  margin-bottom: 24rpx;
}

.empty-text {
  font-size: 28rpx;
  color: #999;
}

.empty-action {
  margin-top: 32rpx;
  padding: 16rpx 48rpx;
  background: #006FFF;
  border-radius: 8rpx;
}

.empty-action-text {
  font-size: 28rpx;
  color: #fff;
}
</style>
