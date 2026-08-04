<template>
  <view class="page">
    <view class="nav-wrap">
      <custom-nav-bar :title="$t('learningCenter.preExamSignTitle')" :show-back="true" bg-color="#ffffff" :blur="false" />
    </view>

    <scroll-view class="body" scroll-y :show-scrollbar="false">
      <view class="content">
        <text class="section-title">{{ $t('learningCenter.preExamSignTitle') }}</text>

        <view class="sign-card">
          <text class="sign-card-tag">{{ $t('learningCenter.preExamSignTitle') }}</text>

          <view class="sign-card-body">
            <view v-if="displayMode === 'show'" class="result-pane">
              <image class="result-img" :src="previewSrc" mode="aspectFit" />
            </view>
            <view v-else class="canvas-pane" @touchstart.capture="hasDrawn = true">
              <text v-show="!hasDrawn" class="placeholder-text">{{ $t('learningCenter.handwriteSign') }}</text>
              <up-signature :key="canvasKey" ref="sigRef" class="embed-signature" :width="canvasW" :height="canvasH"
                bg-color="#ffffff" :show-toolbar="false" @confirm="onSignatureExported" @error="onSignatureError" />
            </view>
          </view>
        </view>

        <view class="actions-row">
          <view class="btn-rewrite" hover-class="btn-rewrite--active" @tap="onRewrite">
            <text class="btn-rewrite-text">{{ $t('learningCenter.rewrite') }}</text>
          </view>
          <view class="btn-submit" hover-class="btn-submit--active" @tap="onComplete">
            <text class="btn-submit-text">{{ $t('learningCenter.completeEnterExam') }}</text>
          </view>
        </view>
      </view>
      <view class="scroll-bottom-space" />
    </scroll-view>
  </view>
  <custom-global-modal />
</template>

<script setup>

const { t } = useI18n();
import { ref, nextTick } from 'vue';
import { useI18n } from 'vue-i18n';
const STORAGE_KEY = 'learning_center_pre_exam_signature_v1';

const sigRef = ref(null);
/** show：展示已保存/刚导出的签名；draw：手写中 */
const displayMode = ref('draw');
const previewSrc = ref('');
const canvasW = ref(300);
const canvasH = ref(200);
const canvasKey = ref(0);
const hasDrawn = ref(false);

let examTitle = '';
let durationMin = 30;
let questionCount = 20;
let historyId = '';

function parseIntParam(v, fallback) {
  if (v === undefined || v === null || v === '') return fallback;
  const n = Number.parseInt(String(v), 10);
  return Number.isFinite(n) ? n : fallback;
}

function readCachedSignature() {
  try {
    const v = uni.getStorageSync(STORAGE_KEY);
    return typeof v === 'string' && v.length > 0 ? v : '';
  } catch {
    return '';
  }
}

function persistSignatureFromPath(filePath) {
  return new Promise((resolve) => {
    if (!filePath) {
      resolve('');
      return;
    }
    if (String(filePath).startsWith('data:image')) {
      try {
        uni.setStorageSync(STORAGE_KEY, filePath);
      } catch {
        /* ignore */
      }
      resolve(filePath);
      return;
    }
    uni.getFileSystemManager().readFile({
      filePath,
      encoding: 'base64',
      success: (res) => {
        const dataUrl = `data:image/png;base64,${res.data}`;
        try {
          uni.setStorageSync(STORAGE_KEY, dataUrl);
        } catch {
          /* ignore */
        }
        resolve(dataUrl);
      },
      fail: () => {
        try {
          uni.setStorageSync(STORAGE_KEY, filePath);
        } catch {
          /* ignore */
        }
        resolve(filePath);
      },
    });
  });
}

onLoad((options) => {
  if (options?.title) {
    try {
      examTitle = decodeURIComponent(options.title);
    } catch {
      examTitle = options.title;
    }
  }
  durationMin = parseIntParam(options?.durationMin, durationMin);
  questionCount = parseIntParam(options?.questionCount, questionCount);
  if (options?.historyId) {
    try {
      historyId = decodeURIComponent(options.historyId);
    } catch {
      historyId = options.historyId;
    }
  }

  const cached = readCachedSignature();
  if (cached) {
    const q =
      `title=${encodeURIComponent(examTitle)}` +
      `&durationMin=${durationMin}` +
      `&questionCount=${questionCount}` +
      `&historyId=${encodeURIComponent(historyId)}`;
    uni.redirectTo({
      url: `/pages/mine/learning-center/my-exam/my-exam?${q}`,
    });
    return;
  }

  const sys = uni.getSystemInfoSync();
  const w = Math.max(280, Math.floor(Number(sys.windowWidth || 375) - 64));
  canvasW.value = w;
  canvasH.value = Math.floor(w * 0.48);

  displayMode.value = 'draw';
  hasDrawn.value = false;
  canvasKey.value += 1;
});

function onRewrite() {
  if (displayMode.value === 'show') {
    try {
      uni.removeStorageSync(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    previewSrc.value = '';
    displayMode.value = 'draw';
    hasDrawn.value = false;
    canvasKey.value += 1;
    return;
  }
  hasDrawn.value = false;
  canvasKey.value += 1;
}

async function onSignatureExported(filePath) {
  const url = await persistSignatureFromPath(filePath);
  if (!url) {
    showNoticeModal({ title: t('learningCenter.signSaveFail'), icon: 'none' });
    return;
  }
  previewSrc.value = url;
  displayMode.value = 'show';
  hasDrawn.value = false;
  showNoticeModal({ title: t('learningCenter.signSaved'), icon: 'success' });
}

function onSignatureError() {
  showNoticeModal({ title: t('learningCenter.signExportFail'), icon: 'none' });
}

function goExam() {
  if (!previewSrc.value && !readCachedSignature()) {
    showNoticeModal({ title: t('learningCenter.signCompleteFirst'), icon: 'none' });
    return;
  }
  const q =
    `title=${encodeURIComponent(examTitle)}` +
    `&durationMin=${durationMin}` +
    `&questionCount=${questionCount}` +
    `&historyId=${encodeURIComponent(historyId)}`;
  uni.redirectTo({
    url: `/pages/mine/learning-center/my-exam/my-exam?${q}`,
  });
}

function onComplete() {
  if (displayMode.value === 'show') {
    goExam();
    return;
  }
  if (!hasDrawn.value) {
    showNoticeModal({ title: t('learningCenter.signDrawFirst'), icon: 'none' });
    return;
  }
  nextTick(() => {
    const inst = sigRef.value;
    if (!inst || typeof inst.exportSignature !== 'function') {
      showNoticeModal({ title: t('learningCenter.signComponentNotReady'), icon: 'none' });
      return;
    }
    inst.exportSignature();
  });
}
</script>

<style lang="scss" scoped>
.page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #f5f6f8;
  box-sizing: border-box;
}

.nav-wrap {
  flex-shrink: 0;
  border-bottom: 1rpx solid #f0f0f0;
  background: #ffffff;
}

.body {
  flex: 1;
  height: 0;
  box-sizing: border-box;
  background: #f5f6f8;
}

.content {
  padding: 28rpx 32rpx 40rpx;
}

.section-title {
  display: block;
  font-size: 32rpx;
  font-weight: 600;
  color: #434343;
  margin-bottom: 24rpx;
}

.sign-card {
  position: relative;
  background: #ffffff;
  border-radius: 8rpx;
  padding: 52rpx 20rpx 20rpx;
  box-sizing: border-box;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.04);
}

.sign-card-tag {
  position: absolute;
  top: 16rpx;
  left: 20rpx;
  font-size: 24rpx;
  color: #8c8c8c;
  line-height: 1.2;
}

.sign-card-body {
  width: 100%;
  min-height: 360rpx;
}

.result-pane {
  width: 100%;
  min-height: 360rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #ffffff;
}

.result-img {
  width: 100%;
  height: 380rpx;
}

.canvas-pane {
  position: relative;
  width: 100%;
  min-height: 360rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.placeholder-text {
  position: absolute;
  left: 0;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  text-align: center;
  font-size: 44rpx;
  color: #d9d9d9;
  font-weight: 400;
  pointer-events: none;
  z-index: 2;
}

.embed-signature {
  position: relative;
  z-index: 3;
  width: 100%;
  display: flex;
  justify-content: center;
}

/* 与外层白卡片统一边框，去掉组件默认描边 */
.embed-signature :deep(.u-signature__canvas-wrap) {
  border: none;
  border-radius: 0;
}

.embed-signature :deep(.u-signature) {
  width: 100%;
  align-items: center;
}

.actions-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  margin-top: 40rpx;
  gap: 24rpx;
}

.btn-rewrite {
  flex: 1;
  height: 88rpx;
  border-radius: 8rpx;
  background: #ffffff;
  border: 1rpx solid #d9d9d9;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.btn-rewrite--active {
  opacity: 0.9;
}

.btn-rewrite-text {
  font-size: 30rpx;
  color: #1a1a1a;
  font-weight: 500;
}

.btn-submit {
  flex: 1.2;
  height: 88rpx;
  border-radius: 8rpx;
  background: #3278ee;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-submit--active {
  opacity: 0.9;
}

.btn-submit-text {
  font-size: 30rpx;
  color: #ffffff;
  font-weight: 500;
}

.scroll-bottom-space {
  height: calc(24rpx + env(safe-area-inset-bottom));
}
</style>
