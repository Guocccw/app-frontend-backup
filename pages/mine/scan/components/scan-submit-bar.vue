<template>
  <view class="bottom-bar">
    <button class="submit-btn" :disabled="disabled" hover-class="submit-btn--hover" @tap="$emit('submit')">
      {{ text || $t('common.submit') }}
    </button>
  </view>
</template>

<script setup>
defineProps({
  text: {
    type: String,
    default: '',
  },
  disabled: {
    type: Boolean,
    default: false,
  },
});

defineEmits(['submit']);
</script>

<style lang="scss" scoped>
.bottom-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 20;
  padding: 26rpx 24rpx calc(26rpx + env(safe-area-inset-bottom));
  background: #ffffff;
  box-sizing: border-box;
  pointer-events: auto;
}

.submit-btn {
  position: relative;
  z-index: 1;
  height: 88rpx;
  border-radius: 8rpx;
  background: #1677ff;
  color: #ffffff;
  font-size: 32rpx;
  line-height: 88rpx;
}

.submit-btn::after {
  border: 0;
}

.submit-btn--hover {
  opacity: 0.9;
}
</style>
