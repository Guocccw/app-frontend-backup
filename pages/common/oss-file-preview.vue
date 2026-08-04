<template>
  <view class="oss-preview-page">
    <!-- #ifdef H5 -->
    <custom-nav-bar
      :title="pageTitle"
      :show-back="true"
      bg-color="#ffffff"
      tint-color="#2F2F2F"
      :blur="false"
      @back="goBack"
    />
    <iframe v-if="previewUrl" class="oss-preview-frame" :src="previewUrl" />
    <!-- #endif -->

    <!-- #ifdef APP-PLUS || APP-HARMONY -->
    <!-- App/鸿蒙：web-view 会盖住 Vue 层，须 custom-nav-bar + 下方独立 webview 区域 -->
    <custom-nav-bar
      :title="pageTitle"
      :show-back="true"
      bg-color="#ffffff"
      tint-color="#2F2F2F"
      :blur="false"
      @back="goBack"
    />
    <!-- #ifdef APP-HARMONY -->
    <web-view v-if="previewUrl" class="oss-preview-webview-flex" :src="previewUrl" />
    <!-- #endif -->
    <!-- #endif -->
  </view>
  <custom-global-modal />
</template>

<script setup>
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { OSS_FILE_PREVIEW_STORAGE_KEY } from '@/utils/attachment.js';
import { getEffectiveStatusBarHeight } from '@/utils/status-bar-height';

const { t } = useI18n();

/** 与 custom-nav-bar 内容区高度 44px 一致 */
const NAV_BODY_HEIGHT_PX = 44;

const pageTitle = ref('');
const previewUrl = ref('');

/** Android/iOS：plus.webview.create 实例，onUnload 须关闭避免泄漏 */
let previewWebview = null;

function goBack() {
  uni.navigateBack();
}

/** 计算 webview 顶部偏移（状态栏 + 导航栏） */
function getPreviewWebViewTop() {
  const sys = uni.getSystemInfoSync();
  return getEffectiveStatusBarHeight(sys.statusBarHeight) + NAV_BODY_HEIGHT_PX;
}

/**
 * Android/iOS：不用 web-view 组件（会全屏盖住导航），改用手动 create 并指定 top
 * 对齐扫码页 code.vue 的 native 控件定位方式
 */
function openAppPlusPreviewWebview() {
  // #ifdef APP-PLUS
  if (!previewUrl.value) return;

  const pages = getCurrentPages();
  if (!pages.length) return;

  const currentWebview = pages[pages.length - 1].$getAppWebview?.();
  if (!currentWebview) return;

  if (previewWebview) {
    previewWebview.close();
    previewWebview = null;
  }

  const sys = uni.getSystemInfoSync();
  const top = getPreviewWebViewTop();
  const height = sys.windowHeight - top;

  previewWebview = plus.webview.create(previewUrl.value, 'ossPreviewWebview', {
    top: `${top}px`,
    height: `${height}px`,
    width: '100%',
    position: 'absolute',
    scalable: true,
  });
  currentWebview.append(previewWebview);
  previewWebview.show();
  // #endif
}

function closeAppPlusPreviewWebview() {
  // #ifdef APP-PLUS
  if (previewWebview) {
    previewWebview.close();
    previewWebview = null;
  }
  // #endif
}

onLoad(() => {
  const payload = uni.getStorageSync(OSS_FILE_PREVIEW_STORAGE_KEY);
  uni.removeStorageSync(OSS_FILE_PREVIEW_STORAGE_KEY);
  if (payload && typeof payload === 'object' && payload.url) {
    pageTitle.value = payload.title || t('common.ossFilePreviewTitle');
    previewUrl.value = payload.url;
  }
});

onReady(() => {
  // #ifdef APP-PLUS
  setTimeout(openAppPlusPreviewWebview, 300);
  // #endif
});

onUnload(() => {
  closeAppPlusPreviewWebview();
});
</script>

<style lang="scss" scoped>
.oss-preview-page {
  width: 100vw;
  height: 100vh;
  background: #ffffff;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.oss-preview-frame {
  flex: 1;
  width: 100%;
  height: 0;
  border: 0;
}

.oss-preview-webview-flex {
  flex: 1;
  width: 100%;
  min-height: 0;
}
</style>
