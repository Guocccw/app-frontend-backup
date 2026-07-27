<template>
  <view class="media-actions">
    <view class="media-btn" hover-class="media-btn--hover" :hover-stay-time="100" @tap="$emit('choose-image')">
      <u-icon name="camera-fill" size="32rpx" color="#1677ff" />
      <text class="media-text">{{ $t('mine.uploadPhoto') }}</text>
    </view>
    <view class="media-btn" hover-class="media-btn--hover" :hover-stay-time="100" @tap="$emit('record-voice')">
      <u-icon name="mic" size="32rpx" color="#1677ff" />
      <text class="media-text">{{ $t('common.voiceInputTitle') }}</text>
    </view>
  </view>
</template>

<script setup>
defineEmits(['choose-image', 'record-voice']);
</script>

<style lang="scss" scoped>
.media-actions {
  margin-top: 24rpx;
  display: flex;
  align-items: center;
}

.media-btn {
  height: 58rpx;
  margin-right: 20rpx;
  padding: 0 20rpx;
  border-radius: 29rpx;
  background: #e6f1ff;
  display: flex;
  align-items: center;
  box-sizing: border-box;
}

.media-btn--hover {
  opacity: 0.86;
}

.media-text {
  margin-left: 8rpx;
  color: #1677ff;
  font-size: 28rpx;
  line-height: 40rpx;
}
</style>
