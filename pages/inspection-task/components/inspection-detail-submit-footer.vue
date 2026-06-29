<template>
  <view class="id-submit-footer">
    <view
      class="id-submit-btn"
      :class="{ 'id-submit-btn--disabled': disabled }"
      hover-class="id-submit-btn--hover"
      :hover-stay-time="100"
      @click="handleSubmit"
    >
      <text class="id-submit-btn-txt">{{ text }}</text>
    </view>
  </view>
</template>

<script setup>
const props = defineProps({
  text: { type: String, default: '' },
  disabled: { type: Boolean, default: false },
});

const emit = defineEmits(['submit']);

function handleSubmit() {
  if (props.disabled) return;
  emit('submit');
}
</script>

<style lang="scss" scoped>
.id-submit-footer {
  flex-shrink: 0;
  padding: 24rpx 32rpx calc(24rpx + env(safe-area-inset-bottom));
  background-color: $appLightBgColor;
  box-sizing: border-box;
}

.id-submit-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 88rpx;
  border-radius: 8rpx;
  background-color: $mainColor;
  box-sizing: border-box;
}

.id-submit-btn--disabled {
  opacity: 0.6;
}

.id-submit-btn--hover {
  opacity: 0.92;
}

.id-submit-btn-txt {
  font-size: 32rpx;
  font-weight: 500;
  color: $appLightBgColor;
  line-height: 44rpx;
}
</style>
