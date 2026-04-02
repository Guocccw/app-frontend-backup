<template>
  <view class="overview-page" :style="safeAreaStyleVars">
    <web-view class="overview-web" :src="url" />
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { onUnload, onShow } from '@dcloudio/uni-app';
import { userInfoStore } from '@/stores/user';

const WEBVIEW_BASE = import.meta.env.VITE_PROXY_LOW_EMISSION_URL;

const userStore = userInfoStore();

/** 登录后 token 在 onLoad 之前可能尚未写入；Tab 页会先创建再登录，不能在 setup 里只读一次 */
function getToken() {
  const fromStorage = uni.getStorageSync('token');
  if (fromStorage) return fromStorage;
  const u = userStore.userInfo;
  return u?.token || u?.accessToken || '';
}

function buildWebviewUrl() {
  const t = getToken();
  if (!t) return WEBVIEW_BASE;
  return `${WEBVIEW_BASE}?access_token=${encodeURIComponent(String(t))}&orgId=${userStore.userInfo?.currentOrgId}`;
}

const url = ref(buildWebviewUrl());

/** env(safe-area-inset-*) 在部分安卓 WebView 为 0，用系统接口兜底 */
const safeAreaStyleVars = ref({});

function applySafeAreaFromSystem() {
  try {
    const win =
      typeof uni.getWindowInfo === 'function'
        ? uni.getWindowInfo()
        : uni.getSystemInfoSync();
    if (!win) return;
    const s = win.safeAreaInsets || {};
    let top = Number(s.top) || 0;
    let right = Number(s.right) || 0;
    let bottom = Number(s.bottom) || 0;
    let left = Number(s.left) || 0;
    // 横屏/部分机型 safeAreaInsets.top 为 0，但仍需避开状态栏
    if (top === 0 && win.statusBarHeight) {
      top = Number(win.statusBarHeight) || 0;
    }
    safeAreaStyleVars.value = {
      '--overview-safe-top': `${top}px`,
      '--overview-safe-right': `${right}px`,
      '--overview-safe-bottom': `${bottom}px`,
      '--overview-safe-left': `${left}px`,
    };
  } catch (e) {
    console.warn('applySafeAreaFromSystem', e);
  }
}

function refreshWebviewUrl() {
  url.value = buildWebviewUrl();
}

// #ifdef APP-PLUS
function tryAppLockPortrait() {
  try {
    setTimeout(() => {
      plus.screen.lockOrientation('portrait-primary');
    }, 220);
  } catch (e) {
    console.warn('lockOrientation', e);
  }
}
function tryAppLockLandscape() {
  try {
    plus.screen.lockOrientation('landscape-primary');
  } catch (e) {
    console.warn('unlockOrientation', e);
  }
}
// #endif

onMounted(() => {
  applySafeAreaFromSystem();
});

/** 首次进入与从其他页返回都会触发：刷新带 token 的地址；各端横屏在页面可见时锁定 */
onShow(() => {
  applySafeAreaFromSystem();
  refreshWebviewUrl();
  // #ifdef APP-PLUS
  tryAppLockLandscape();
  // #endif
});

onUnload(() => {
  // #ifdef APP-PLUS
  tryAppLockPortrait();
  // #endif
});
</script>

<style lang="scss" scoped>
.overview-page {
  position: fixed;
  /* CSS env + JS 变量取较大值，避免 WebView 中 env 恒为 0 */
  left: max(constant(safe-area-inset-left), var(--overview-safe-left, 0px));
  left: max(env(safe-area-inset-left), var(--overview-safe-left, 0px));
  right: max(constant(safe-area-inset-right), var(--overview-safe-right, 0px));
  right: max(env(safe-area-inset-right), var(--overview-safe-right, 0px));
  top: max(constant(safe-area-inset-top), var(--overview-safe-top, 0px));
  top: max(env(safe-area-inset-top), var(--overview-safe-top, 0px));
  bottom: max(
    constant(safe-area-inset-bottom),
    var(--overview-safe-bottom, 0px)
  );
  bottom: max(env(safe-area-inset-bottom), var(--overview-safe-bottom, 0px));
  overflow: hidden;
  box-sizing: border-box;
  background: #000;
}

.overview-web {
  width: 100%;
  height: 100%;
  display: block;
}
</style>
