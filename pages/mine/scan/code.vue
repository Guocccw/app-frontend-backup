<template>
  <view class="scan-page">
    <custom-nav-bar :title="$t('mine.scan')" :tintColor="'#fff'" class="nav-bar" />

    <!-- #ifdef APP-HARMONY -->

    <!-- 原生嵌入桥，Vue 文件中使用的 embed 组件是经过 uni-app 封装的，更便于使用，支持传递额外的属性和事件 -->
    <!-- 所有 embed 组件上注册的事件均会转发到原生层 -->
    <!-- tag	string	必填，原生组件的标签名 -->
    <!-- options	object	可选，原生组件的属性集合，具体属性请参考原生组件 BuilderOptions 中的定义，更新时需要对 options 重新赋值 -->
    <embed
      v-if="harmonyEmbedReady"
      class="harmony-scan-embed"
      :style="harmonyEmbedStyle"
      tag="harmony-scan-layout"
      :options="harmonyScanOptions"
      @scanresult="onHarmonyScanResult"
      @scanerror="onHarmonyScanError"
    />
    <!-- #endif -->

    <view class="overlay-container">
      <view class="scan-window">
        <view class="corner corner-tl"></view>
        <view class="corner corner-tr"></view>
        <view class="corner corner-bl"></view>
        <view class="corner corner-br"></view>
        <view class="scan-line"></view>
      </view>
    </view>

    <view class="footer-safe-area">
      <text class="hint-text">{{ $t('mine.scanHint') }}</text>
    </view>

    <view class="bottom-nav">
      <view class="nav-item active">{{ $t('mine.scan') }}</view>
      <view class="nav-item" @tap="goQuickReport">{{ $t('mine.quickReport') }}</view>
    </view>
  </view>
  <custom-global-modal />
</template>

<script setup>

import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import { useI18n } from 'vue-i18n'
// #ifdef APP-HARMONY
import { deviceVibrate } from '@/utils/harmony-api.js'
// #endif

const { t } = useI18n()

// 扫码原生区域布局：与 custom-nav-bar、底部 footer + bottom-nav 对齐
// 核心计算：避开顶部导航栏 (状态栏 + 44)；底部留出 150px 给 Vue 显示文字和按钮
const SCAN_NAV_BAR_HEIGHT = 44
const SCAN_BOTTOM_UI_SPACE = 150

function getScanViewportLayout() {
  const sys = uni.getSystemInfoSync()
  const top = sys.statusBarHeight + SCAN_NAV_BAR_HEIGHT
  const height = sys.screenHeight - top - SCAN_BOTTOM_UI_SPACE
  const width = sys.windowWidth || sys.screenWidth
  return { top, height, width }
}

let barcode = null
let barcodeStartTimer = null
const isReady = ref(false)
// #ifdef APP-HARMONY
const harmonyEmbedReady = ref(false) // 控制鸿蒙相机生命周期重建
const harmonyScanOptions = ref({   // 相机配置
  enableMultiMode: false,
  enableAlbum: false,
  embedWidthPx: 0,
  embedHeightPx: 0,
})
const harmonyEmbedStyle = ref({}) // 相机样式
// #endif

onMounted(() => {
  uni.$on('nfc-tag', onNfcTag)

  const { top, height, width } = getScanViewportLayout()
  // #ifdef APP-PLUS
  barcodeStartTimer = setTimeout(() => {
    barcodeStartTimer = null
    createBarcode(top, height)
  }, 400)
  // #endif
  // #ifdef APP-HARMONY
  harmonyEmbedStyle.value = {
    top: `${top}px`,
    left: '0',
    width: '100%',
    height: `${height}px`,
  }
  harmonyScanOptions.value = {
    enableMultiMode: false,
    enableAlbum: false,
    embedWidthPx: width,
    embedHeightPx: height,
  }
  nextTick(() => {
    harmonyEmbedReady.value = true
  })
  // #endif
})

// #ifdef APP-HARMONY
/** 鸿蒙 embed 扫码成功：对齐 plus.barcode onmarked */
function onHarmonyScanResult(e) {
  const detail = e?.detail || {}
  const text =
    detail.text ||
    (Array.isArray(detail.results) && detail.results[0]
      ? detail.results[0].originalValue || detail.results[0].value
      : '')
  handleScanResult(text)
}

/** 鸿蒙 embed 初始化失败：能力缺失、权限拒绝等 */
function onHarmonyScanError(e) {
  const message = e?.detail?.message || t('mine.scanUnavailable')
  showNoticeModal({ title: message, icon: 'none' })
  setTimeout(() => {
    uni.navigateBack()
  }, 1500)
}
// #endif

const createBarcode = (top, height) => {
  const currentWebview = getCurrentPages()[getCurrentPages().length - 1].$getAppWebview()

  if (!barcode) {
    // 创建原生控件
    barcode = plus.barcode.create('barcode', [plus.barcode.QR], {
      top: top + 'px',
      left: '0px',
      width: '100%',
      height: height + 'px',
      position: 'absolute',
      frameColor: 'transparent',
      scanbarColor: 'transparent',
      autoZoom: true // 开启自动缩放
    })

    barcode.onmarked = (type, result) => {
      handleScanResult(result)
    }

    currentWebview.append(barcode)
  }

  barcode.start()
  isReady.value = true
}

const closeScan = () => {
  stopBarcode()
  uni.navigateBack()
}

const stopBarcode = () => {
  if (barcodeStartTimer) {
    clearTimeout(barcodeStartTimer)
    barcodeStartTimer = null
  }
  // #ifdef APP-PLUS
  if (barcode) {
    barcode.close()
    barcode = null
  }
  // #endif
}

const isNfcNavigating = ref(false)

/** NFC 卡号由 App 全局前台分发转成 UID，这里按旧 App 契约走 rfid 查询。 */
const onNfcTag = tagId => {
  const rfid = String(tagId || '').trim()
  if (!rfid || isNfcNavigating.value) return

  isNfcNavigating.value = true
  // #ifdef APP-PLUS
  uni.vibrateShort()
  // #endif
  // #ifdef APP-HARMONY
  deviceVibrate(15)
  // #endif
  stopBarcode()
  uni.redirectTo({
    url: `/pages/mine/scan/result?rfid=${encodeURIComponent(rfid)}&source=nfc`,
    fail: error => {
      isNfcNavigating.value = false
      showNoticeModal({
        title: error?.errMsg || t('mine.scanPageOpenFail'),
        icon: 'none',
      })
    },
  })
}

// 扫码成功跳转
const handleScanResult = (result) => {
  const code = String(result || '').trim()
  if (!code) return
  // #ifdef APP-PLUS
  uni.vibrateShort()
  // #endif
  // #ifdef APP-HARMONY
  deviceVibrate(15)
  // #endif
  if (/signature/i.test(code)) {
    showNoticeModal({ title: t('mine.signaturePending'), icon: 'none' })
    return
  }
  stopBarcode()
  uni.redirectTo({
    url: `/pages/mine/scan/result?code=${encodeURIComponent(code)}`
  })
}

const goQuickReport = () => {
  stopBarcode()
  uni.redirectTo({
    url: '/pages/mine/scan/quick-report'
  })
}

onUnmounted(() => {
  uni.$off('nfc-tag', onNfcTag)
  stopBarcode()
})
</script>

<style lang="scss" scoped>
.scan-page {
  width: 100vw;
  height: 100vh;
  background-color: #000; // 整个背景黑色
}

.nav-bar {
  position: relative;
  z-index: 100;
  background-color: #000;
}

/* 鸿蒙原生相机预览区域（与 APP-PLUS barcode 占位一致） */
.harmony-scan-embed {
  position: fixed;
  left: 0;
  width: 100%;
  z-index: 1;
}

/* 装饰层：中间的框 */
.overlay-container {
  position: fixed;
  top: 45%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 50;
  pointer-events: none; // 禁止捕获手势，确保缩放手势穿透
}

.scan-window {
  width: 480rpx;
  height: 480rpx;
  position: relative;
  /* 不加 box-shadow，防止覆盖整个屏幕导致手势失效 */
  border: 1px solid rgba(255, 255, 255, 0.2);
}

/* 底部文字区：这里是不透明的，因为 barcode 没覆盖到这里 */
.footer-safe-area {
  position: fixed;
  bottom: 120rpx;
  left: 0;
  width: 100%;
  height: 180rpx; // 对应上面留出的 bottomSpace
  background-color: #000; // 纯黑背景，确保文字 100% 可见
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 100;
  box-sizing: border-box;
}

.hint-text {
  color: #fff;
  font-size: 28rpx;
}

.bottom-nav {
  position: fixed;
  left: 0;
  bottom: 0;
  width: 100%;
  height: 120rpx;
  display: flex;
  align-items: center;
  background: #000;
  z-index: 120;
  padding-bottom: env(safe-area-inset-bottom);
  box-sizing: border-box;
}

.nav-item {
  position: relative;
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #8c8c8c;
  font-size: 28rpx;
}

.nav-item.active {
  color: #007aff;
  font-weight: 600;
}

.nav-item.active::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 24rpx;
  width: 32rpx;
  height: 4rpx;
  border-radius: 2rpx;
  background: #007aff;
  transform: translateX(-50%);
}

.back-btn {
  padding: 20rpx 100rpx;
  background: #333;
  color: #fff;
  border-radius: 50rpx;
  font-size: 30rpx;
}

/* 装饰线 */
.corner { position: absolute; width: 40rpx; height: 40rpx; border: 6rpx solid #3c9cff; }
.corner-tl { top: -4rpx; left: -4rpx; border-right: 0; border-bottom: 0; }
.corner-tr { top: -4rpx; right: -4rpx; border-left: 0; border-bottom: 0; }
.corner-bl { bottom: -4rpx; left: -4rpx; border-right: 0; border-top: 0; }
.corner-br { bottom: -4rpx; right: -4rpx; border-left: 0; border-top: 0; }
.scan-line {
  position: absolute; width: 100%; height: 2rpx; background: #3c9cff;
  box-shadow: 0 0 15rpx #3c9cff;
  animation: move 3s infinite linear;
}
@keyframes move { from { top: 0; } to { top: 100%; } }
</style>
