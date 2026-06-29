<template>
  <u-popup
    :show="show"
    mode="center"
    round="16"
    :close-on-click-overlay="false"
    @close="$emit('close')"
  >
    <view class="it-loss-dialog">
      <text class="it-loss-dialog-title">{{ $t('inspectionTask.lossDescTitle') }}</text>
      <textarea
        class="it-loss-dialog-input"
        :value="modelValue"
        :placeholder="$t('inspectionTask.lossDescPlaceholder')"
        placeholder-class="it-loss-dialog-placeholder"
        maxlength="200"
        @input="onInput"
      />
      <view class="it-loss-dialog-footer">
        <view
          class="it-loss-dialog-btn it-loss-dialog-btn--ghost"
          hover-class="it-loss-dialog-btn--hover"
          :hover-stay-time="100"
          @click="$emit('close')"
        >
          <text class="it-loss-dialog-btn-txt">{{ $t('common.cancel') }}</text>
        </view>
        <view
          class="it-loss-dialog-btn it-loss-dialog-btn--primary"
          hover-class="it-loss-dialog-btn--hover"
          :hover-stay-time="100"
          @click="$emit('confirm')"
        >
          <text class="it-loss-dialog-btn-txt it-loss-dialog-btn-txt--primary">
            {{ $t('common.confirm') }}
          </text>
        </view>
      </view>
    </view>
  </u-popup>
</template>

<script setup>
defineProps({
  show: { type: Boolean, default: false },
  modelValue: { type: String, default: '' },
});

const emit = defineEmits(['close', 'confirm', 'update:modelValue']);

function onInput(event) {
  emit('update:modelValue', event?.detail?.value || '');
}
</script>

<style lang="scss" scoped>
.it-loss-dialog {
  width: 620rpx;
  padding: 32rpx;
  background-color: $appLightBgColor;
  border-radius: 16rpx;
  box-sizing: border-box;
}

.it-loss-dialog-title {
  display: block;
  font-size: 32rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 44rpx;
  text-align: center;
}

.it-loss-dialog-input {
  width: 100%;
  min-height: 200rpx;
  margin-top: 24rpx;
  padding: 20rpx;
  font-size: 28rpx;
  color: $textColor;
  line-height: 40rpx;
  background-color: $uni-bg-color-grey;
  border-radius: 12rpx;
  box-sizing: border-box;
}

.it-loss-dialog-placeholder {
  color: $disabledColor;
  font-size: 28rpx;
}

.it-loss-dialog-footer {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 24rpx;
  margin-top: 32rpx;
}

.it-loss-dialog-btn {
  flex: 1;
  height: 80rpx;
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.it-loss-dialog-btn--ghost {
  border: 1rpx solid $borderLightColor;
  background-color: $appLightBgColor;
}

.it-loss-dialog-btn--primary {
  background: linear-gradient(280deg, $mainColor 1.47%, lighten($mainColor, 12%) 89.84%);
}

.it-loss-dialog-btn-txt {
  font-size: 30rpx;
  color: $textColor;
  line-height: 42rpx;
}

.it-loss-dialog-btn-txt--primary {
  color: $appLightBgColor;
  font-weight: 500;
}

.it-loss-dialog-btn--hover {
  opacity: 0.88;
}
</style>
