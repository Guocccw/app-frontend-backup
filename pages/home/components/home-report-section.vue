<template>
  <view class="section-card section-card-plain report-section-card">
    <view class="report-tag">
      <image class="report-tag-bg" src="/static/image/home/report-bg.svg" mode="scaleToFill"></image>
      <text class="report-tag-title">{{ $t('system.homeReportSectionTitle') }}</text>
    </view>
    <view class="report-grid">
      <view class="report-item" v-for="item in reportList" :key="item.key" @click="onItemClick(item)">
        <view class="report-icon">
          <image class="report-icon-img" :src="item.icon" mode="aspectFit"></image>
        </view>
        <text class="report-text app-menu-grid-label">{{ item.label }}</text>
      </view>
    </view>
  </view>
</template>

<script setup>
defineProps({
  reportList: {
    type: Array,
    default: () => [],
  },
});

const emit = defineEmits(['itemClick']);

const onItemClick = item => {
  emit('itemClick', item);
};
</script>

<style lang="scss" scoped>
.section-card {
  margin: 14rpx 20rpx 0;
  padding: 22rpx 20rpx;
  background: $appLightBgColor;
  border-radius: 18rpx;
}

.section-card-plain {
  margin: 0;
  padding: 22rpx 20rpx;
  background: transparent;
  border-radius: 0;
}

.report-section-card {
  background: #fff;
  margin: 0 20rpx;
  margin-bottom: 24rpx;
  padding: 0;
  padding-bottom: 26rpx;
  border-radius: 16rpx;
  box-shadow: 0 8rpx 20rpx 0 #0000000a;
}

.report-tag {
  position: relative;
  width: 144rpx;
  height: 56rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.report-tag-bg {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 100%;
  border-radius: 12rpx 0 0 0;
}

.report-tag-title {
  /* 底图下半部是透明造型区，标题需按上方有效色块对齐。 */
  position: absolute;
  top: 5rpx;
  right: 5rpx;
  z-index: 1;
  width: 100%;
  color: $uni-text-color-inverse;
  font-size: $uni-font-size-base;
  font-weight: 500;
  line-height: 1;
  text-align: center;
  white-space: nowrap;
}

.report-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
}

.report-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16rpx;
}

.report-icon {
  width: 56rpx;
  height: 56rpx;
  border-radius: 8rpx;
  color: $textColor;
  display: flex;
  align-items: center;
  justify-content: center;
}

.report-icon-img {
  width: 100%;
  height: 100%;
  display: block;
}

.report-text {
  color: $selectColor;
  font-size: 24rpx;
  line-height: 28rpx;
  align-self: stretch;
  text-align: center;
}
</style>
