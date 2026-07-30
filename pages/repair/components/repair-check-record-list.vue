<template>
  <view v-if="(list || []).length" class="rcrl">
    <view v-for="item in list" :key="item.id" class="rcrl-card">
      <view class="rcrl-head">
        <view class="rcrl-head-left">
          <u-icon name="account" size="32rpx" :color="REPAIR_THEME.iconSub" />
          <text class="rcrl-name">{{ item.checkerName || '—' }}</text>
          <text
            class="rcrl-tag"
            :class="
              item.isQualified ? 'rcrl-tag--pass' : 'rcrl-tag--fail'
            "
          >
            {{ item.conclusionLabel || '—' }}
          </text>
        </view>
        <text class="rcrl-time">{{ item.time || '—' }}</text>
      </view>

      <view v-if="item.suggestion" class="rcrl-suggestion">
        <text class="rcrl-suggestion-txt">{{ item.suggestion }}</text>
      </view>

      <view v-if="item.images && item.images.length" class="rcrl-images">
        <image
          v-for="(url, imgIdx) in item.images"
          :key="`${item.id}-img-${imgIdx}`"
          class="rcrl-image"
          :src="url"
          mode="aspectFill"
          @click="onPreview(item.images, imgIdx)"
        />
      </view>
    </view>
  </view>
</template>

<script setup>
import { REPAIR_THEME } from '../utils/repair-theme.js';

defineProps({
  /** mapTaskCheckListForDisplay 结果 */
  list: {
    type: Array,
    default: () => [],
  },
});

const onPreview = (urls, index) => {
  if (!urls?.length) {
    return;
  }
  uni.previewImage({
    urls,
    current: urls[index] || urls[0],
  });
};
</script>

<style lang="scss" scoped>
.rcrl {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.rcrl-card {
  padding: 24rpx 0;
  border-top: 1rpx solid $borderLightColor;
  box-sizing: border-box;
}

.rcrl-card:first-child {
  border-top: none;
  padding-top: 0;
}

.rcrl-head {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.rcrl-head-left {
  display: flex;
  flex-direction: row;
  align-items: center;
  flex: 1;
  min-width: 0;
  gap: 12rpx;
}

.rcrl-name {
  font-size: 28rpx;
  color: $textColor;
  max-width: 240rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.rcrl-tag {
  flex-shrink: 0;
  padding: 4rpx 12rpx;
  border-radius: 6rpx;
  font-size: 22rpx;
  line-height: 1.3;
}

.rcrl-tag--pass {
  background-color: rgba(0, 111, 255, 0.1);
  color: $mainColor;
}

.rcrl-tag--fail {
  background-color: rgba(252, 88, 78, 0.1);
  color: $errorColor;
}

.rcrl-time {
  flex-shrink: 0;
  font-size: 24rpx;
  color: $mainColor;
}

.rcrl-suggestion {
  margin-top: 16rpx;
  padding: 20rpx;
  background-color: #f4f6f8;
  border-radius: 8rpx;
  box-sizing: border-box;
}

.rcrl-suggestion-txt {
  font-size: 28rpx;
  color: $textColor;
  line-height: 1.5;
  word-break: break-all;
}

.rcrl-images {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: 16rpx;
  margin-top: 16rpx;
}

.rcrl-image {
  width: 144rpx;
  height: 144rpx;
  border-radius: 8rpx;
  background-color: #f4f6f8;
}
</style>
