<template>
  <view class="scan-page">
    <custom-nav-bar :title="$t('mine.scan')" :tintColor="'#fff'" class="nav-bar" />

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
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { $t } from '@/locale/index.js'

let barcode = null
const isReady = ref(false)

onMounted(() => {
  // #ifdef APP-PLUS
  const sys = uni.getSystemInfoSync()
  // 核心计算：避开顶部导航栏 (状态栏 + 44)
  const top = sys.statusBarHeight + 44
  // 底部留出 150px 给 Vue 显示文字和按钮
  const bottomSpace = 150
  const height = sys.screenHeight - top - bottomSpace

  setTimeout(() => {
    createBarcode(top, height)
  }, 400)
  // #endif
})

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
  if (barcode) {
    barcode.close()
    barcode = null
  }
  uni.navigateBack()
}

const handleScanResult = (result) => {
  const code = String(result || '').trim()
  if (!code) return
  uni.vibrateShort()
  if (/signature/i.test(code)) {
    uni.showToast({ title: '签名流程暂未接入', icon: 'none' })
    return
  }
  if (barcode) {
    barcode.close()
    barcode = null
  }
  uni.redirectTo({
    url: `/pages/mine/scan/result?code=${encodeURIComponent(code)}`
  })
}

const goQuickReport = () => {
  if (barcode) {
    barcode.close()
    barcode = null
  }
  uni.redirectTo({
    url: '/pages/mine/scan/quick-report'
  })
}

onUnmounted(() => {
  if (barcode) barcode.close()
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
