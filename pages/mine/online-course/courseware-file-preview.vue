<template>
  <view class="page">
    <custom-nav-bar :title="title" :blur="false" bg-color="#ffffff" :custom-left="true" :show-back="false">
      <template #left>
        <view class="nav-close" hover-class="nav-close--active" @tap="onClose">
          <uni-icons type="closeempty" size="22" color="#8c8c8c" />
        </view>
      </template>
    </custom-nav-bar>

    <view v-if="pageTotal > 0" class="corner-count">{{ current + 1 }}/{{ pageTotal }}</view>

    <swiper v-if="pageTotal > 0" class="swiper" :current="current" :duration="300" @change="onSwiperChange">
      <swiper-item v-for="(src, idx) in pageImages" :key="idx" class="swiper-item">
        <scroll-view scroll-y class="page-scroll" :show-scrollbar="true">
          <view class="sheet">
            <image v-if="src" class="sheet-img" :src="src" mode="widthFix" />
            <view v-else class="sheet-placeholder">
              <text class="placeholder-text">{{ $t('onlineCourse.placeholderText') }}</text>
            </view>
          </view>
        </scroll-view>
      </swiper-item>
    </swiper>

    <view v-else class="empty">
      <text class="empty-text">{{ $t('onlineCourse.emptyCourseware') }}</text>
    </view>

    <view class="footer">
      <text class="footer-text">{{ footerLabel }}</text>
    </view>
  </view>
  <custom-global-modal />
</template>

<script setup>
const { t } = useI18n();
import { ref, computed } from 'vue';
import { useI18n } from 'vue-i18n';
const PREVIEW_KEY = '__courseware_file_preview__';
const FILE_DONE_EVENT = 'onlineCourseFileDone';

const title = ref(t('onlineCourse.coursewarePreview'));
const pageImages = ref([]);
const current = ref(0);
const wareMeta = ref(null);
let completeTimer = null;

const pageTotal = computed(() => pageImages.value.length);

const footerLabel = computed(() => {
  const n = pageTotal.value;
  if (n === 0) return '';
  if (current.value >= n - 1) return t('onlineCourse.lastPage');
  return t('onlineCourse.pageNumber', { page: current.value + 1 });
});

function clearCompleteTimer() {
  if (completeTimer) {
    clearTimeout(completeTimer);
    completeTimer = null;
  }
}

function scheduleCompleteIfLast() {
  clearCompleteTimer();
  if (current.value < pageTotal.value - 1 || wareMeta.value?.wareIndex == null) return;
  completeTimer = setTimeout(() => {
    uni.$emit(FILE_DONE_EVENT, { wareIndex: wareMeta.value.wareIndex });
  }, 3000);
}

function onSwiperChange(e) {
  current.value = e.detail?.current ?? 0;
  scheduleCompleteIfLast();
}

function onClose() {
  uni.navigateBack();
}

onLoad(() => {
  try {
    const payload = uni.getStorageSync(PREVIEW_KEY);
    if (payload && typeof payload === 'object') {
      wareMeta.value = payload;
      if (payload.title) title.value = payload.title;
      if (Array.isArray(payload.pages) && payload.pages.length) {
        pageImages.value = payload.pages.map((p) => (typeof p === 'string' ? p : p?.url || ''));
      }
      if (pageImages.value.length === 1) scheduleCompleteIfLast();
    }
  } finally {
    uni.removeStorageSync(PREVIEW_KEY);
  }
});

onUnload(() => clearCompleteTimer());
</script>

<style lang="scss" scoped>
.page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #f5f6f8;
  box-sizing: border-box;
}

.nav-close {
  padding: 8rpx 16rpx 8rpx 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.nav-close--active {
  opacity: 0.65;
}

.corner-count {
  align-self: flex-end;
  margin: 12rpx 28rpx 0;
  font-size: 26rpx;
  color: #595959;
}

.swiper {
  flex: 1;
  height: 0;
  width: 100%;
}

.swiper-item {
  height: 100%;
}

.page-scroll {
  height: 100%;
  box-sizing: border-box;
  padding: 0 24rpx 16rpx;
}

.sheet {
  min-height: 70vh;
  background: #ebecef;
  border-radius: 8rpx;
  overflow: hidden;
}

.sheet-img {
  width: 100%;
  display: block;
}

.sheet-placeholder {
  min-height: 70vh;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2rpx solid #3278ee;
  box-sizing: border-box;
}

.placeholder-text {
  font-size: 40rpx;
  color: #8c8c8c;
}

.empty {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.empty-text {
  font-size: 28rpx;
  color: #b8c1cc;
}

.footer {
  flex-shrink: 0;
  padding: 24rpx 0 calc(24rpx + env(safe-area-inset-bottom));
  border-top: 1rpx solid #e8e8e8;
  background: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
}

.footer-text {
  font-size: 28rpx;
  color: #595959;
}
</style>
