<template>
  <view class="cockpit-page">
    <custom-nav-bar :show-back="false" bg-color="transparent" :blur="false">
      <template #center>
        <text class="cockpit-nav-title">{{ $t('system.cockpitTitle') }}</text>
      </template>
    </custom-nav-bar>
    <scroll-view class="cockpit-scroll" scroll-y>
      <view class="cockpit-list">
        <view v-for="(item, index) in cockpitList" :key="item.id" class="cockpit-card" hover-class="cockpit-card--hover"
          @click="openCockpit(item)">
          <view class="cockpit-card-icon" :class="`cockpit-card-icon--${index}`">
            <text class="cockpit-card-icon-text">{{ item.shortName }}</text>
          </view>
          <view class="cockpit-card-body">
            <text class="cockpit-card-title">{{ item.name }}</text>
            <text class="cockpit-card-desc">{{ item.desc }}</text>
          </view>
          <u-icon name="arrow-right" color="#9aa8c7" size="18"></u-icon>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

const { t } = useI18n();

const demoUrl = 'https://www.baidu.com';

const cockpitList = computed(() => [
  {
    id: 'composite',
    name: t('system.cockpitCompositeName'),
    shortName: t('system.cockpitCompositeShort'),
    desc: t('system.cockpitCompositeDesc'),
    url: demoUrl,
  },
  {
    id: 'production',
    name: t('system.cockpitProductionName'),
    shortName: t('system.cockpitProductionShort'),
    desc: t('system.cockpitProductionDesc'),
    url: demoUrl,
  },
  {
    id: 'equipment',
    name: t('system.cockpitEquipmentName'),
    shortName: t('system.cockpitEquipmentShort'),
    desc: t('system.cockpitEquipmentDesc'),
    url: demoUrl,
  },
  {
    id: 'quality',
    name: t('system.cockpitQualityName'),
    shortName: t('system.cockpitQualityShort'),
    desc: t('system.cockpitQualityDesc'),
    url: demoUrl,
  },
  {
    id: 'safety',
    name: t('system.cockpitSafetyName'),
    shortName: t('system.cockpitSafetyShort'),
    desc: t('system.cockpitSafetyDesc'),
    url: demoUrl,
  },
  {
    id: 'environmental',
    name: t('system.cockpitEnvironmentalName'),
    shortName: t('system.cockpitEnvironmentalShort'),
    desc: t('system.cockpitEnvironmentalDesc'),
    url: demoUrl,
  },
]);

const openCockpit = item => {
  const title = encodeURIComponent(item.name);
  const url = encodeURIComponent(item.url);
  uni.navigateTo({
    url: `/pages/cockpit/cockpit-frame?title=${title}&url=${url}`,
  });
};
</script>

<style lang="scss" scoped>
.cockpit-page {
  min-height: 100vh;
  background: #f5f5f5;
  box-sizing: border-box;
  padding-bottom: calc(120rpx + env(safe-area-inset-bottom));
}

.cockpit-header {
  height: calc(104rpx + var(--status-bar-height));
  box-sizing: border-box;
  padding: var(--status-bar-height) 32rpx 0;
  display: flex;
  align-items: center;
  background: #ffffff;
  border-bottom: 1rpx solid #edf0f5;
}

.cockpit-title {
  display: block;
  color: #121e34;
  font-size: 34rpx;
  font-weight: 600;
  line-height: 48rpx;
}

.cockpit-nav-title {
  color: $textColor;
  font-size: 36rpx;
  font-weight: 600;
  letter-spacing: 2rpx;
}

.cockpit-scroll {
  height: calc(100vh - 104rpx - var(--status-bar-height) - 120rpx - env(safe-area-inset-bottom));
}

.cockpit-list {
  box-sizing: border-box;
  padding: 24rpx 16rpx 32rpx;
}

.cockpit-card {
  display: flex;
  align-items: center;
  min-height: 136rpx;
  box-sizing: border-box;
  margin-bottom: 16rpx;
  padding: 24rpx;
  border-radius: 16rpx;
  background: #ffffff;
  border: 1rpx solid #edf0f5;
}

.cockpit-card--hover {
  background: #f7f9fd;
}

.cockpit-card-icon {
  flex: 0 0 72rpx;
  width: 72rpx;
  height: 72rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 12rpx;
  margin-right: 24rpx;
  background: #eaf2ff;
}

.cockpit-card-icon--1 {
  background: #e9f7f2;
}

.cockpit-card-icon--2 {
  background: #edf0ff;
}

.cockpit-card-icon--3 {
  background: #fff7e6;
}

.cockpit-card-icon--4 {
  background: #fff1f0;
}

.cockpit-card-icon--5 {
  background: #f0f8e8;
}

.cockpit-card-icon-text {
  color: #006fff;
  font-size: 30rpx;
  font-weight: 700;
  line-height: 1;
}

.cockpit-card-icon--1 .cockpit-card-icon-text {
  color: #00a37a;
}

.cockpit-card-icon--2 .cockpit-card-icon-text {
  color: #5b6ee1;
}

.cockpit-card-icon--3 .cockpit-card-icon-text {
  color: #d48806;
}

.cockpit-card-icon--4 .cockpit-card-icon-text {
  color: #f04438;
}

.cockpit-card-icon--5 .cockpit-card-icon-text {
  color: #2f9e44;
}

.cockpit-card-body {
  flex: 1;
  min-width: 0;
}

.cockpit-card-title {
  display: block;
  color: #121e34;
  font-size: 30rpx;
  font-weight: 500;
  line-height: 42rpx;
}

.cockpit-card-desc {
  display: block;
  margin-top: 8rpx;
  color: #999999;
  font-size: 24rpx;
  line-height: 34rpx;
}
</style>
