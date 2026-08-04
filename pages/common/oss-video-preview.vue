<template>
  <view class="oss-video-page">
    <custom-nav-bar
      :title="pageTitle"
      :show-back="true"
      bg-color="#000000"
      tint-color="#ffffff"
      :blur="false"
      @back="goBack"
    />
    <view class="oss-video-body">
      <video
        v-if="videoUrl"
        class="oss-video-player"
        :src="videoUrl"
        controls
        object-fit="contain"
        show-center-play-btn
        enable-play-gesture
      />
      <view v-else class="oss-video-empty">
        <u-empty mode="data" :text="$t('common.ossVideoLoadFail')" />
      </view>
    </view>
  </view>
  <custom-global-modal />
</template>

<script setup>
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { buildOssPreviewAttUrl } from '@/utils/attachment.js';

const { t } = useI18n();

const pageTitle = ref('');
const videoUrl = ref('');

function safeDecode(value) {
  if (!value) return '';
  try {
    return decodeURIComponent(value);
  } catch (e) {
    return value;
  }
}

function goBack() {
  uni.navigateBack();
}

onLoad(options => {
  pageTitle.value = safeDecode(options?.title) || t('common.ossVideoPreviewTitle');
  const no = safeDecode(options?.no);
  videoUrl.value = buildOssPreviewAttUrl(no);
});
</script>

<style lang="scss" scoped>
.oss-video-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #000000;
}

.oss-video-body {
  flex: 1;
  min-height: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.oss-video-player {
  width: 100%;
  height: 100%;
}

.oss-video-empty {
  width: 100%;
  padding: 80rpx 0;
}
</style>
