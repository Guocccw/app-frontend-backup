<template>
  <view class="nav-wrapper">
    <view class="nav-fixed" :style="[containerStyle]">
      <view class="status-bar-slot" :style="{ height: statusBarHeight + 'px' }">
        <!-- H5 开发态 mock 顶栏高度时，示意状态栏与灵动岛，便于对齐真机布局 -->
        <view v-if="showDevStatusBarMock" class="dev-status-bar-mock">
          <text class="dev-status-bar-time">9:41</text>
          <view class="dev-dynamic-island"></view>
          <view class="dev-status-bar-indicators">
            <view class="dev-signal-bars">
              <view v-for="i in 4" :key="i" class="dev-signal-bar" :style="{ height: 4 + i * 2 + 'px' }"></view>
            </view>
            <view class="dev-battery">
              <view class="dev-battery-body"><view class="dev-battery-level"></view></view>
              <view class="dev-battery-cap"></view>
            </view>
          </view>
        </view>
      </view>

      <view class="nav-body" :style="navBodyStyle">

        <view class="nav-left" @tap="handleBack">
          <!-- 自定义左侧内容 -->
          <slot name="left"></slot>
          <!-- 默认返回按钮：当 showBack 为 true 且 customLeft 为 false 时显示 -->
          <view v-if="showBack && !customLeft" class="back-action">
            <view class="icon-circle">
              <uni-icons type="left" size="20" :color="tintColor"></uni-icons>
            </view>
            <text v-if="backText" class="back-text">{{ backText }}</text>
          </view>
        </view>

        <view class="nav-center">
          <slot name="center">
            <text class="main-title" :style="{ color: tintColor }">{{ title }}</text>
          </slot>
        </view>

        <view class="nav-right">
          <slot name="right"></slot>
        </view>
      </view>
    </view>

    <view :style="{ height: (statusBarHeight + navBarHeight) + 'px' }"></view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted, getCurrentInstance } from 'vue';
import { getEffectiveStatusBarHeight } from '@/utils/status-bar-height';
// uni-icons 通过 uni_modules 自动注册，无需手动导入

const props = defineProps({
  title: { type: String, default: '标题' },
  showBack: { type: Boolean, default: true },
  backText: { type: String, default: '' },
  tintColor: { type: String, default: '#1a1a1a' },
  bgColor: { type: String, default: 'transparent' },
  blur: { type: Boolean, default: true },
  blurRadius: { type: [Number, String], default: 10 },
  bodyPaddingLeft: { type: String, default: '30rpx' },
  bodyPaddingRight: { type: String, default: '30rpx' },
  // 是否使用自定义左侧内容（为 true 时不显示默认返回按钮）
  customLeft: { type: Boolean, default: false }
});

const emit = defineEmits({
  back: null // 无参数事件
});

// 标记是否有父组件监听 back 事件
const hasBackListener = ref(false);

const statusBarHeight = ref(0);
const navBarHeight = ref(44);
const menuButtonWidth = ref(0);
/** 顶栏高度来自 H5 开发 mock，而非系统真实值 */
const isUsingDevMockStatusBar = ref(false);

const showDevStatusBarMock = computed(() => isUsingDevMockStatusBar.value);

onMounted(() => {
  // 检测是否有父组件监听 back 事件
  const instance = getCurrentInstance();
  hasBackListener.value = !!instance?.vnode.props?.onBack;

  // 1. 获取系统信息；H5 开发无真实状态栏高度时用 mock，并展示顶栏示意
  const sys = uni.getSystemInfoSync();
  const realStatusBarHeight = Number(sys.statusBarHeight) || 0;
  const effectiveStatusBarHeight = getEffectiveStatusBarHeight(realStatusBarHeight);
  statusBarHeight.value = effectiveStatusBarHeight;
  isUsingDevMockStatusBar.value = realStatusBarHeight === 0 && effectiveStatusBarHeight > 0;

  // 2. 小程序环境适配胶囊按钮
  // #ifdef MP-WEIXIN || MP-ALIPAY
  try {
    const menu = uni.getMenuButtonBoundingClientRect();
    navBarHeight.value = (menu.top - sys.statusBarHeight) * 2 + menu.height;
    menuButtonWidth.value = sys.screenWidth - menu.left + 10;
  } catch (e) {
    console.warn('获取胶囊按钮信息失败:', e);
  }
  // #endif
});

const containerStyle = computed(() => {
  const blurValue = typeof props.blurRadius === 'number' ? `${props.blurRadius}px` : props.blurRadius;
  return {
    backgroundColor: props.bgColor,
    backdropFilter: props.blur ? `blur(${blurValue})` : 'none',
    '-webkit-backdrop-filter': props.blur ? `blur(${blurValue})` : 'none',
  };
});

const navBodyStyle = computed(() => {
  const rightPadding = menuButtonWidth.value
    ? `calc(${menuButtonWidth.value}px + ${props.bodyPaddingRight})`
    : props.bodyPaddingRight;

  return {
    height: navBarHeight.value + 'px',
    paddingLeft: props.bodyPaddingLeft,
    paddingRight: rightPadding,
  };
});

const handleBack = () => {
  // 先触发事件
  emit('back');

  // 如果父组件监听了 back 事件，则不执行默认返回逻辑
  if (hasBackListener.value) return;

  // 默认返回逻辑
  const pages = getCurrentPages();
  if (pages.length > 1) {
    uni.navigateBack();
  } else {
    // 如果是分享进入没有返回栈，跳首页
    uni.reLaunch({ url: '/pages/home/home' });
  }
};
</script>

<style lang="scss" scoped>
.status-bar-slot {
  position: relative;
  overflow: hidden;
}

.dev-status-bar-mock {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  padding: 0 24px 8px;
  box-sizing: border-box;
  pointer-events: none;
}

.dev-status-bar-time {
  min-width: 48px;
  font-size: 15px;
  font-weight: 600;
  line-height: 1;
  color: #1a1a1a;
}

.dev-dynamic-island {
  position: absolute;
  top: 10px;
  left: 50%;
  width: 120px;
  height: 32px;
  background: #000;
  border-radius: 18px;
  transform: translateX(-50%);
}

.dev-status-bar-indicators {
  display: flex;
  align-items: flex-end;
  justify-content: flex-end;
  min-width: 48px;
  gap: 6px;
}

.dev-signal-bars {
  display: flex;
  align-items: flex-end;
  gap: 2px;
  height: 12px;
}

.dev-signal-bar {
  width: 3px;
  background: #1a1a1a;
  border-radius: 1px;
}

.dev-battery {
  display: flex;
  align-items: center;
}

.dev-battery-body {
  width: 22px;
  height: 11px;
  padding: 1px;
  border: 1.5px solid #1a1a1a;
  border-radius: 3px;
  box-sizing: border-box;
}

.dev-battery-level {
  width: 100%;
  height: 100%;
  background: #1a1a1a;
  border-radius: 1px;
}

.dev-battery-cap {
  width: 2px;
  height: 5px;
  margin-left: 1px;
  background: #1a1a1a;
  border-radius: 0 1px 1px 0;
}

.nav-fixed {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  z-index: 1000;
  transition: background 0.3s;
}

.nav-body {
  display: flex;
  align-items: center;
  padding: 0 30rpx;
  position: relative;
}

.nav-left {
  flex: 1;
  display: flex;
  align-items: center;

  .back-action {
    display: flex;
    align-items: center;

    &:active {
      transform: scale(0.92);
      opacity: 0.8;
    }

    // 灵动缩放反馈
    transition: all 0.2s;
  }

  .icon-circle {
    width: 64rpx;
    height: 64rpx;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .back-text {
    margin-left: 10rpx;
    font-size: 28rpx;
  }

}

.nav-center {
  flex: 2;
  display: flex;
  justify-content: center;
  align-items: center;

  .main-title {
    color: #000000;
    font-family: "PingFang SC";
    font-size: 17px;
    font-style: normal;
    font-weight: 500;
    line-height: normal;
    opacity: 0.9;
    // 渐入动画
    animation: fadeInDown 0.4s ease-out;
  }
}

.nav-right {
  flex: 1;
  display: flex;
  justify-content: flex-end;
  align-items: center;
}

@keyframes fadeInDown {
  from {
    opacity: 0;
    transform: translateY(-10rpx);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
