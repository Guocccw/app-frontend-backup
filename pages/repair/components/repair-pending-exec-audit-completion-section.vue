<template>
  <view class="rpea-section rpea-section--gap">
    <view
      class="rpea-section-head"
      hover-class="rpea-section-head--hover"
      :hover-stay-time="100"
      @click="toggleCompletionSection"
    >
      <view class="rpea-section-title-wrap">
        <view class="rpea-section-bar" />
        <text class="rpea-section-title">{{
          $t('repair.repairPendingExecCompletionSection')
        }}</text>
      </view>
      <u-icon
        :name="completionSectionExpanded ? 'arrow-up' : 'arrow-down'"
        size="32rpx"
        color="#000000"
      />
    </view>

    <view
      v-if="completionSectionExpanded"
      class="rpea-section-body rpea-section-body--completion"
    >
      <view class="rpea-field rpea-field--block rpea-field--completion-desc">
        <view class="rpea-field-label-row">
          <text class="rpea-field-label">{{
            $t('repair.repairBatchCompleteDesc')
          }}</text>
        </view>
        <textarea
          v-model="form.completeDesc"
          class="rpea-textarea"
          :placeholder="$t('repair.repairPendingExecCompletionDescPh')"
          placeholder-class="rpea-textarea-ph"
          maxlength="200"
          :show-confirm-bar="false"
          :auto-height="false"
        />

        <view v-if="form.images.length" class="rpea-images">
          <view
            v-for="(img, imgIdx) in form.images"
            :key="imgIdx"
            class="rpea-image-wrap"
          >
            <image
              class="rpea-image"
              :src="resolvePendingExecImageUrl(img)"
              mode="aspectFill"
              @click="onPreviewImage(imgIdx)"
            />
            <view class="rpea-image-del" @click.stop="onRemoveImage(imgIdx)">
              <u-icon
                name="close"
                size="20rpx"
                :color="REPAIR_THEME.iconInverse"
              />
            </view>
          </view>
        </view>

        <view class="rpea-media-actions">
          <view
            class="rpea-media-btn"
            hover-class="rpea-media-btn--hover"
            :hover-stay-time="100"
            @click="onChooseImage"
          >
            <image
              class="rpea-media-btn-icon"
              src="/static/image/hidden-danger-manage/camera.png"
              mode="aspectFit"
            />
            <text class="rpea-media-btn-txt">{{
              $t('repair.repairPendingExecUploadPhoto')
            }}</text>
          </view>
          <view
            v-if="!form.audioPath"
            class="rpea-media-btn"
            hover-class="rpea-media-btn--hover"
            :hover-stay-time="100"
            @click="onRecordVoice"
          >
            <image
              class="rpea-media-btn-icon"
              src="/static/image/hidden-danger-manage/voice.png"
              mode="aspectFit"
            />
            <text class="rpea-media-btn-txt">{{
              $t('common.voiceInputTitle')
            }}</text>
          </view>
        </view>

        <view v-if="form.audioPath" class="rpea-audio" @click="onAudioTap">
          <view class="rpea-audio-wave">
            <view
              v-for="n in 5"
              :key="n"
              class="rpea-audio-bar"
              :style="{ height: audioBarHeights[n - 1] }"
            />
          </view>
          <text class="rpea-audio-duration">{{ form.audioDuration }}</text>
          <view class="rpea-audio-play">
            <u-icon
              :name="isAudioPlaying ? 'pause' : 'play-right-fill'"
              size="28rpx"
              :color="REPAIR_THEME.iconInverse"
            />
          </view>
          <view class="rpea-audio-del" @click.stop="onDeleteAudio">
            <u-icon
              name="close"
              size="20rpx"
              :color="REPAIR_THEME.iconInverse"
            />
          </view>
        </view>
      </view>

      <view
        class="rpea-field rpea-field--select"
        hover-class="rpea-field--hover"
        :hover-stay-time="100"
        @click="openDatetimePicker('actualStartTime')"
      >
        <view class="rpea-field-label-row">
          <text class="rpea-required">*</text>
          <text class="rpea-field-label">{{
            $t('repair.repairBatchActualStart')
          }}</text>
        </view>
        <view class="rpea-field-right">
          <text
            class="rpea-field-placeholder"
            :class="{ 'rpea-field-value--filled': form.actualStartTime }"
          >
            {{ form.actualStartTime || $t('common.pleaseSelect') }}
          </text>
          <u-icon
            name="arrow-right"
            size="28rpx"
            :color="REPAIR_THEME.iconMuted"
          />
        </view>
      </view>

      <view
        class="rpea-field rpea-field--select"
        hover-class="rpea-field--hover"
        :hover-stay-time="100"
        @click="openDatetimePicker('actualEndTime')"
      >
        <view class="rpea-field-label-row">
          <text class="rpea-required">*</text>
          <text class="rpea-field-label">{{
            $t('repair.repairBatchActualEnd')
          }}</text>
        </view>
        <view class="rpea-field-right">
          <text
            class="rpea-field-placeholder"
            :class="{ 'rpea-field-value--filled': form.actualEndTime }"
          >
            {{ form.actualEndTime || $t('common.pleaseSelect') }}
          </text>
          <u-icon
            name="arrow-right"
            size="28rpx"
            :color="REPAIR_THEME.iconMuted"
          />
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { REPAIR_THEME } from '../utils/repair-theme.js';
import { resolvePendingExecImageUrl } from '../utils/repair-pending-exec-attachment.js';
import { usePendingExecFormInject } from '../composables/use-pending-exec-form-inject.js';

const {
  form,
  completionSectionExpanded,
  isAudioPlaying,
  audioBarHeights,
  toggleCompletionSection,
  openDatetimePicker,
  onChooseImage,
  onRecordVoice,
  onAudioTap,
  onDeleteAudio,
  onRemoveImage,
  onPreviewImage,
} = usePendingExecFormInject();
</script>

<style lang="scss" scoped>
@import '../utils/repair-pending-exec-audit-shared.scss';
</style>
