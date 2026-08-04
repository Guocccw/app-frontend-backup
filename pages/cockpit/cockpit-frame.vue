<template>
  <view class="cockpit-frame-page">
    <!-- #ifdef H5 -->
    <custom-nav-bar
      :title="pageTitle"
      :show-back="true"
      bg-color="transparent"
      tint-color="#111111"
      :blur="false"
    />
    <iframe class="cockpit-iframe" :src="frameUrl"></iframe>
    <!-- #endif -->
    {{ $t('cockpit.title') }}
    <!-- #ifndef H5 -->
    <web-view :src="frameUrl"></web-view>
    <!-- #endif -->
  </view>
  <custom-global-modal />
</template>

<script setup>
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';

const { t } = useI18n();

const pageTitle = ref('');
const frameUrl = ref('');

const safeDecode = value => {
  if (!value) return '';
  try {
    return decodeURIComponent(value);
  } catch (e) {
    return value;
  }
};

const goBack = () => {
  uni.navigateBack();
};

onLoad(options => {
  const title = safeDecode(options?.title);
  const url = safeDecode(options?.url);
  pageTitle.value = title || t('cockpit.title');
  frameUrl.value = url || '';
});
</script>

<style lang="scss" scoped>
.cockpit-frame-page {
  width: 100vw;
  height: 100vh;
  background: #ffffff;
  overflow: hidden;
}

.cockpit-frame-header {
  height: calc(88rpx + var(--status-bar-height));
  box-sizing: border-box;
  padding: var(--status-bar-height) 32rpx 0;
  display: flex;
  align-items: center;
  border-bottom: 1rpx solid #edf0f5;
  background: #ffffff;
}

.cockpit-frame-back {
  width: 64rpx;
  height: 64rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-left: -16rpx;
}

.cockpit-frame-title {
  flex: 1;
  min-width: 0;
  padding-right: 48rpx;
  color: #1f2d4d;
  font-size: 32rpx;
  font-weight: 600;
  line-height: 44rpx;
  text-align: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cockpit-iframe {
  display: block;
  width: 100vw;
  height: calc(100vh - 88rpx - var(--status-bar-height));
  border: 0;
}
</style>

