<template>
  <view class="complete-card">
    <view v-if="timeLabel" class="time-row" hover-class="time-row--hover" :hover-stay-time="100" @tap="$emit('time-tap')">
      <text class="time-label">{{ timeLabel }}</text>
      <view class="time-right">
        <text class="time-value">{{ timeValue }}</text>
        <u-icon name="arrow-right" size="28rpx" color="#b5b5b5" />
      </view>
    </view>

    <view class="desc-block">
      <text class="field-title">{{ title || $t('mine.completeDesc') }}</text>
      <textarea
        :value="modelValue"
        class="desc-textarea"
        :placeholder="placeholder || $t('mine.hazardDescPlaceholder')"
        placeholder-class="desc-placeholder"
        :maxlength="maxlength"
        :show-confirm-bar="false"
        :auto-height="false"
        @input="$emit('update:modelValue', $event.detail.value)"
      />
    </view>

    <scan-photo-list :photos="photos" @preview="$emit('preview-photo', $event)" @remove="$emit('remove-photo', $event)" />
    <scan-media-actions @choose-image="$emit('choose-image')" @record-voice="$emit('record-voice')" />
  </view>
</template>

<script setup>
import ScanMediaActions from './scan-media-actions.vue';
import ScanPhotoList from './scan-photo-list.vue';

defineProps({
  modelValue: {
    type: String,
    default: '',
  },
  title: {
    type: String,
    default: '',
  },
  placeholder: {
    type: String,
    default: '',
  },
  maxlength: {
    type: Number,
    default: 200,
  },
  photos: {
    type: Array,
    default: () => [],
  },
  timeLabel: {
    type: String,
    default: '',
  },
  timeValue: {
    type: String,
    default: '',
  },
});

defineEmits([
  'update:modelValue',
  'time-tap',
  'preview-photo',
  'remove-photo',
  'choose-image',
  'record-voice',
]);
</script>

<style lang="scss" scoped>
.complete-card {
  min-height: 328rpx;
  padding: 36rpx 40rpx 32rpx;
  background: #ffffff;
  border-radius: 14rpx;
  box-shadow: 0 6rpx 18rpx rgba(31, 67, 124, 0.08);
  box-sizing: border-box;
}

.time-row {
  height: 58rpx;
  margin: -4rpx 0 26rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.time-row--hover {
  opacity: 0.86;
}

.time-label,
.field-title {
  color: #333333;
  font-size: 30rpx;
  line-height: 42rpx;
}

.time-right {
  min-width: 0;
  display: flex;
  align-items: center;
}

.time-value {
  max-width: 430rpx;
  color: #333333;
  font-size: 28rpx;
  line-height: 40rpx;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.desc-block {
  padding-top: 0;
}

.field-title {
  display: block;
}

.desc-textarea {
  width: 100%;
  height: 120rpx;
  margin-top: 14rpx;
  color: #333333;
  font-size: 28rpx;
  line-height: 44rpx;
  box-sizing: border-box;
}

.desc-placeholder {
  color: #999999;
  font-size: 28rpx;
  line-height: 44rpx;
}
</style>
