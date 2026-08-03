<template>
  <u-popup
    :show="show"
    mode="center"
    round="16"
    :close-on-click-overlay="false"
    @close="onCancel"
  >
    <view class="racp">
      <text class="racp-title">{{ $t('repair.repairAcceptCheckTitle') }}</text>

      <view class="racp-row">
        <text class="racp-label">{{ $t('repair.repairAcceptCheckConclusion') }}</text>
        <view class="racp-radios">
          <view
            class="racp-radio"
            hover-class="racp-radio--hover"
            :hover-stay-time="100"
            @click="conclusion = 'QUALIFIED'"
          >
            <view
              class="racp-radio-dot"
              :class="{ 'racp-radio-dot--on': conclusion === 'QUALIFIED' }"
            />
            <text class="racp-radio-txt">{{ $t('common.qualified') }}</text>
          </view>
          <view
            class="racp-radio"
            hover-class="racp-radio--hover"
            :hover-stay-time="100"
            @click="conclusion = 'UNQUALIFIED'"
          >
            <view
              class="racp-radio-dot"
              :class="{ 'racp-radio-dot--on': conclusion === 'UNQUALIFIED' }"
            />
            <text class="racp-radio-txt">{{ $t('common.unqualified') }}</text>
          </view>
        </view>
      </view>

      <view class="racp-opinion-head">
        <text class="racp-label">{{ $t('repair.repairAcceptCheckOpinion') }}</text>
      </view>
      <view class="racp-opinion-box">
        <textarea
          v-model="form.acceptDesc"
          class="racp-textarea"
          :placeholder="$t('repair.repairAcceptCheckOpinionPh')"
          placeholder-class="racp-textarea-ph"
          maxlength="200"
          :show-confirm-bar="false"
        />

        <view v-if="(form.acceptImages || []).length" class="racp-images">
          <view
            v-for="(img, imgIdx) in form.acceptImages"
            :key="imgIdx"
            class="racp-image-wrap"
          >
            <image
              class="racp-image"
              :src="resolveUrl(img)"
              mode="aspectFill"
              @click="onPreview(imgIdx)"
            />
            <view class="racp-image-del" @click.stop="onRemoveImage(imgIdx)">
              <u-icon
                name="close"
                size="20rpx"
                :color="REPAIR_THEME.iconInverse"
              />
            </view>
          </view>
        </view>

        <view v-if="form.audioPath" class="racp-audio" @click="onAcceptAudioTap">
          <view class="racp-audio-wave">
            <view
              v-for="n in 5"
              :key="n"
              class="racp-audio-bar"
              :style="{ height: audioBarHeights[n - 1] }"
            />
          </view>
          <text class="racp-audio-duration">{{ form.audioDuration }}</text>
          <view class="racp-audio-del" @click.stop="onDeleteAcceptAudio">
            <u-icon name="trash" size="28rpx" :color="REPAIR_THEME.iconSub" />
          </view>
        </view>

        <view class="racp-media-row">
          <view
            v-if="(form.acceptImages || []).length < maxImageCount"
            class="racp-media-btn"
            hover-class="racp-media-btn--hover"
            :hover-stay-time="100"
            @click="onChooseAcceptImage"
          >
            <image
              class="racp-media-icon"
              src="/static/image/hidden-danger-manage/camera.png"
              mode="aspectFit"
            />
            <text class="racp-media-txt">{{
              $t('repair.repairPendingExecUploadPhoto')
            }}</text>
          </view>
          <view
            class="racp-media-btn"
            hover-class="racp-media-btn--hover"
            :hover-stay-time="100"
            @click="onRecordAcceptVoice"
          >
            <image
              class="racp-media-icon"
              src="/static/image/hidden-danger-manage/voice.png"
              mode="aspectFit"
            />
            <text class="racp-media-txt">{{
              $t('common.voiceInputTitle')
            }}</text>
          </view>
        </view>
      </view>

      <view class="racp-actions">
        <view
          class="racp-btn racp-btn--ghost"
          hover-class="racp-btn--active"
          :hover-stay-time="100"
          @click="onCancel"
        >
          <text class="racp-btn-txt racp-btn-txt--ghost">{{
            $t('common.cancel')
          }}</text>
        </view>
        <view
          class="racp-btn racp-btn--primary"
          hover-class="racp-btn--active"
          :hover-stay-time="100"
          @click="onConfirm"
        >
          <text class="racp-btn-txt">{{ $t('common.ok') }}</text>
        </view>
      </view>
    </view>
  </u-popup>
</template>

<script setup>

import { REPAIR_THEME } from '../utils/repair-theme.js';
import { inject, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { resolvePendingExecImageUrl } from '../utils/repair-pending-exec-attachment.js';
import { COMPLETION_AUDIO_BAR_HEIGHTS } from '../utils/repair-pending-accept-constants.js';
import { PENDING_ACCEPT_MAX_IMAGE_COUNT } from '../utils/repair-pending-accept-constants.js';

const props = defineProps({
  show: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['close', 'confirm']);

const { t } = useI18n();
const audioBarHeights = COMPLETION_AUDIO_BAR_HEIGHTS;
const maxImageCount = PENDING_ACCEPT_MAX_IMAGE_COUNT;
const conclusion = ref('QUALIFIED');

const {
  form,
  onChooseAcceptImage,
  onRecordAcceptVoice,
  onAcceptAudioTap,
  onDeleteAcceptAudio,
  onRemoveAcceptImage,
  onPreviewAcceptImage,
} = inject('pendingAcceptForm');

const resolveUrl = resolvePendingExecImageUrl;

watch(
  () => props.show,
  visible => {
    if (!visible) {
      return;
    }
    // 对齐归档弹框打开：默认合格
    conclusion.value = 'QUALIFIED';
  }
);

const onCancel = () => {
  emit('close');
};

const onConfirm = () => {
  const text = String(form.acceptDesc || '').trim();
  if (!text) {
    showNoticeModal({
      title: t('repair.repairPendingAcceptValidateDesc'),
      icon: 'none',
    });
    return;
  }
  emit('confirm', {
    checkConclusion: conclusion.value,
    checkSuggestion: text,
  });
};

const onRemoveImage = index => {
  onRemoveAcceptImage(index);
};

const onPreview = index => {
  onPreviewAcceptImage(index);
};
</script>

<style lang="scss" scoped>
.racp {
  width: 640rpx;
  max-height: 80vh;
  padding: 40rpx 32rpx 32rpx;
  box-sizing: border-box;
  overflow-y: auto;
}

.racp-title {
  display: block;
  font-size: 32rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 44rpx;
  margin-bottom: 28rpx;
}

.racp-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 24rpx;
  margin-bottom: 24rpx;
}

.racp-label {
  flex-shrink: 0;
  font-size: 28rpx;
  color: $textColor;
  line-height: 40rpx;
}

.racp-radios {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 32rpx;
}

.racp-radio {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 10rpx;
}

.racp-radio--hover {
  opacity: 0.85;
}

.racp-radio-dot {
  width: 32rpx;
  height: 32rpx;
  border-radius: 50%;
  border: 2rpx solid $borderLightColor;
  box-sizing: border-box;
}

.racp-radio-dot--on {
  border-color: $mainColor;
  background: radial-gradient(circle, $mainColor 0 40%, transparent 42%);
}

.racp-radio-txt {
  font-size: 28rpx;
  color: $textColor;
}

.racp-opinion-head {
  margin-bottom: 12rpx;
}

.racp-opinion-box {
  padding: 20rpx;
  background-color: #f4f6f8;
  border-radius: 12rpx;
  box-sizing: border-box;
}

.racp-textarea {
  width: 100%;
  min-height: 160rpx;
  font-size: 28rpx;
  color: $textColor;
  line-height: 40rpx;
  box-sizing: border-box;
}

.racp-textarea-ph {
  color: $textLighterColor;
}

.racp-images {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: 16rpx;
  margin-top: 16rpx;
}

.racp-image-wrap {
  position: relative;
  width: 144rpx;
  height: 144rpx;
}

.racp-image {
  width: 144rpx;
  height: 144rpx;
  border-radius: 8rpx;
  background-color: $appLightBgColor;
}

.racp-image-del {
  position: absolute;
  top: -8rpx;
  right: -8rpx;
  width: 36rpx;
  height: 36rpx;
  border-radius: 50%;
  background-color: rgba(0, 0, 0, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
}

.racp-audio {
  margin-top: 16rpx;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 16rpx;
  padding: 16rpx 20rpx;
  background-color: $appLightBgColor;
  border-radius: 8rpx;
}

.racp-audio-wave {
  display: flex;
  flex-direction: row;
  align-items: flex-end;
  gap: 6rpx;
  height: 32rpx;
}

.racp-audio-bar {
  width: 6rpx;
  border-radius: 4rpx;
  background-color: $mainColor;
}

.racp-audio-duration {
  flex: 1;
  font-size: 24rpx;
  color: $textLighterColor;
}

.racp-audio-del {
  padding: 8rpx;
}

.racp-media-row {
  display: flex;
  flex-direction: row;
  gap: 24rpx;
  margin-top: 20rpx;
}

.racp-media-btn {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 8rpx;
}

.racp-media-btn--hover {
  opacity: 0.85;
}

.racp-media-icon {
  width: 40rpx;
  height: 40rpx;
}

.racp-media-txt {
  font-size: 26rpx;
  color: $mainColor;
}

.racp-actions {
  display: flex;
  flex-direction: row;
  gap: 24rpx;
  margin-top: 32rpx;
}

.racp-btn {
  flex: 1;
  height: 80rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 12rpx;
}

.racp-btn--primary {
  background-color: $mainColor;
}

.racp-btn--ghost {
  border: 2rpx solid $borderLightColor;
  box-sizing: border-box;
}

.racp-btn--active {
  opacity: 0.88;
}

.racp-btn-txt {
  font-size: 28rpx;
  font-weight: 600;
  color: $appLightBgColor;
}

.racp-btn-txt--ghost {
  color: $textColor;
}
</style>
