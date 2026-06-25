<template>
  <view v-if="photos.length" class="photo-list">
    <view v-for="(photo, index) in photos" :key="photo" class="photo-item">
      <image class="photo-thumb" :src="photo" mode="aspectFill" @tap="$emit('preview', index)" />
      <view class="photo-remove" @tap.stop="$emit('remove', index)">
        <u-icon name="close" size="20rpx" color="#ffffff" />
      </view>
    </view>
  </view>
</template>

<script setup>
defineProps({
  photos: {
    type: Array,
    default: () => [],
  },
});

defineEmits(['preview', 'remove']);
</script>

<style lang="scss" scoped>
.photo-list {
  margin-top: 12rpx;
  display: flex;
  flex-wrap: wrap;
}

.photo-item {
  position: relative;
  width: 112rpx;
  height: 112rpx;
  margin-right: 16rpx;
  margin-bottom: 16rpx;
  border-radius: 8rpx;
}

.photo-thumb {
  width: 112rpx;
  height: 112rpx;
  border-radius: 8rpx;
  background: #eef3f7;
}

.photo-remove {
  position: absolute;
  right: -8rpx;
  top: -8rpx;
  width: 32rpx;
  height: 32rpx;
  border-radius: 16rpx;
  background: rgba(0, 0, 0, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
