<template>
  <view class="overview-page">
    <!-- #ifdef H5 -->
    <view class="rotate-box" ref="boxRef">
      <web-view class="overview-web" :src="url" />
    </view>
    <!-- #endif -->
    <!-- #ifndef H5 -->
    <web-view class="overview-web" :src="url" />
    <!-- #endif -->
  </view>
</template>

<script setup>
import { ref } from 'vue';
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
  return `${WEBVIEW_BASE}?access_token=${encodeURIComponent(String(t))}`;
}

const url = ref(buildWebviewUrl());

function refreshWebviewUrl() {
  url.value = buildWebviewUrl();
}

// #ifdef APP-PLUS
function tryAppLockLandscape() {
  try {
    plus.screen.lockOrientation('landscape-primary');
  } catch (e) {
    console.warn('lockOrientation', e);
  }
}
function tryAppUnlockOrientation() {
  try {
    plus.screen.unlockOrientation();
  } catch (e) {
    console.warn('unlockOrientation', e);
  }
}
// #endif

// #ifdef H5
import { onMounted, onUnmounted } from 'vue';

const boxRef = ref(null);

function tryH5LockLandscape() {
  if (typeof window === 'undefined' || !window.screen) return;
  const scr = window.screen;
  if (scr.orientation && typeof scr.orientation.lock === 'function') {
    scr.orientation.lock('landscape').catch(() => {});
    return;
  }
  if (typeof scr.lockOrientation === 'function')
    scr.lockOrientation('landscape');
  else if (typeof scr.mozLockOrientation === 'function')
    scr.mozLockOrientation('landscape');
  else if (typeof scr.msLockOrientation === 'function')
    scr.msLockOrientation('landscape');
}

function tryH5UnlockOrientation() {
  if (typeof window === 'undefined' || !window.screen) return;
  const scr = window.screen;
  if (scr.orientation && typeof scr.orientation.unlock === 'function') {
    scr.orientation.unlock();
  }
}

function fixH5Rotate() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const el = boxRef.value;
  if (!el) return;
  if (w < h) {
    el.style.width = `${h}px`;
    el.style.height = `${w}px`;
    el.style.transform = 'rotate(90deg)';
    el.style.transformOrigin = 'center center';
    el.style.position = 'absolute';
    el.style.left = '0';
    el.style.top = `${(h - w) / 2}px`;
  } else {
    el.style.width = '100%';
    el.style.height = '100%';
    el.style.transform = 'none';
    el.style.top = '0';
  }
}

onMounted(() => {
  setTimeout(fixH5Rotate, 100);
  window.addEventListener('resize', fixH5Rotate);
});

onUnmounted(() => {
  window.removeEventListener('resize', fixH5Rotate);
  tryH5UnlockOrientation();
});
// #endif

/** 首次进入与从其他页返回都会触发：刷新带 token 的地址；各端横屏在页面可见时锁定 */
onShow(() => {
  refreshWebviewUrl();
  // #ifdef APP-PLUS
  tryAppLockLandscape();
  // #endif
  // #ifdef H5
  tryH5LockLandscape();
  // #endif
});

onUnload(() => {
  // #ifdef APP-PLUS
  tryAppUnlockOrientation();
  // #endif
});
</script>

<style lang="scss" scoped>
.overview-page {
  position: fixed;
  left: 0;
  top: 0;
  right: 0;
  bottom: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  box-sizing: border-box;
  background: #000;
}

.overview-web {
  width: 100%;
  height: 100%;
  display: block;
}

/* #ifdef H5 */
.rotate-box {
  width: 100%;
  height: 100%;
}
/* #endif */
</style>

