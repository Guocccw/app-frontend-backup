<template>
  <view class="oss-preview-page">
    <custom-nav-bar
      :title="pageTitle"
      :show-back="true"
      bg-color="#ffffff"
      tint-color="#2F2F2F"
      :blur="false"
      @back="goBack"
    />
    <!-- #ifdef H5 -->
    <iframe class="oss-preview-frame" :src="previewUrl" />
    <!-- #endif -->
    <!-- #ifndef H5 -->
    <web-view class="oss-preview-webview" :src="previewUrl" />
    <!-- #endif -->
  </view>
</template>

<script setup>
import { ref } from 'vue';

const pageTitle = ref('');
const previewUrl = ref('');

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
  pageTitle.value = safeDecode(options?.title) || '';
  previewUrl.value = safeDecode(options?.url);
});
</script>

<style lang="scss" scoped>
.oss-preview-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #ffffff;
}

.oss-preview-frame,
.oss-preview-webview {
  flex: 1;
  width: 100%;
  height: 0;
  border: 0;
}
</style>
