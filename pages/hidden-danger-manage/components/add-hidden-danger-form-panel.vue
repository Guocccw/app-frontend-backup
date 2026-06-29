<template>
  <scroll-view class="hda-scroll" scroll-y :show-scrollbar="false">
    <view class="hda-content">
      <view class="hda-section">
        <view
          class="hda-section-head"
          hover-class="hda-section-head--hover"
          :hover-stay-time="100"
          @click="isSectionExpanded = !isSectionExpanded"
        >
          <view class="hda-section-title-wrap">
            <view class="hda-section-bar" />
            <text class="hda-section-title">{{
              $t('ehs.hiddenDanger.addSectionBasicInfo')
            }}</text>
          </view>
          <u-icon
            :name="isSectionExpanded ? 'arrow-up' : 'arrow-down'"
            size="28rpx"
            :color="HIDDEN_DANGER_THEME.iconMuted"
          />
        </view>

        <view v-if="isSectionExpanded" class="hda-section-body">
          <view class="hda-field hda-field--equipment">
            <view class="hda-field-label-row">
              <text class="hda-required">*</text>
              <text class="hda-field-label">{{
                $t('ehs.hiddenDanger.addFieldEquipment')
              }}</text>
            </view>
            <view class="hda-field-value-wrap">
              <view
                class="hda-field-select"
                hover-class="hda-field--hover"
                :hover-stay-time="100"
                @click="onSelectEquipment"
              >
                <text
                  class="hda-field-placeholder"
                  :class="{ 'hda-field-value--filled': form.equipmentLabel }"
                >
                  {{
                    form.equipmentLabel ||
                    $t('ehs.hiddenDanger.addSelectEquipmentPlaceholder')
                  }}
                </text>
              </view>
              <view
                class="hda-scan-btn"
                hover-class="hda-scan-btn--hover"
                :hover-stay-time="100"
                @click.stop="onScanEquipment"
              >
                <image
                  class="hda-scan-icon"
                  src="/static/image/hidden-danger-manage/scan-code.png"
                  mode="aspectFit"
                />
              </view>
            </view>
          </view>

          <view
            class="hda-fields-after-equipment"
            :class="{
              'hda-fields-after-equipment--locked': !hasEquipmentSelected,
            }"
          >
            <view class="hda-field">
              <view class="hda-field-label-row">
                <text class="hda-field-label">{{
                  $t('ehs.hiddenDanger.addFieldFaultPosition')
                }}</text>
              </view>
              <input
                v-model="form.faultPosition"
                class="hda-input"
                type="text"
                :placeholder="$t('ehs.hiddenDanger.addInputMax50')"
                placeholder-class="hda-input-ph"
                :disabled="!hasEquipmentSelected"
              />
            </view>

            <view
              class="hda-field hda-field--select"
              :hover-class="hasEquipmentSelected ? 'hda-field--hover' : ''"
              :hover-stay-time="100"
              @click="openDatetimePicker('findDate')"
            >
              <view class="hda-field-label-row">
                <text class="hda-field-label">{{
                  $t('ehs.hiddenDanger.addFieldFindTime')
                }}</text>
              </view>
              <text
                class="hda-field-placeholder"
                :class="{ 'hda-field-value--filled': form.findDate }"
              >
                {{
                  form.findDate ||
                  $t('ehs.hiddenDanger.addInputTimePlaceholder')
                }}
              </text>
            </view>

            <view class="hda-field">
              <view class="hda-field-label-row">
                <text class="hda-field-label">{{
                  $t('ehs.hiddenDanger.addFieldFindPlace')
                }}</text>
              </view>
              <input
                v-model="form.findAreaName"
                class="hda-input"
                type="text"
                :placeholder="$t('ehs.hiddenDanger.addInputMax50')"
                placeholder-class="hda-input-ph"
                :disabled="!hasEquipmentSelected"
              />
            </view>

            <view
              class="hda-field hda-field--select"
              :hover-class="hasEquipmentSelected ? 'hda-field--hover' : ''"
              :hover-stay-time="100"
              @click="openSpecialtyPicker"
            >
              <view class="hda-field-label-row">
                <text class="hda-field-label">{{
                  $t('ehs.hiddenDanger.addFieldMajor')
                }}</text>
              </view>
              <text
                class="hda-field-placeholder"
                :class="{ 'hda-field-value--filled': form.specialty }"
              >
                {{
                  form.specialty || $t('ehs.hiddenDanger.addSelectPlaceholder')
                }}
              </text>
            </view>

            <view
              class="hda-field hda-field--select"
              :hover-class="hasEquipmentSelected ? 'hda-field--hover' : ''"
              :hover-stay-time="100"
              @click="openDatetimePicker('expectDate')"
            >
              <view class="hda-field-label-row">
                <text class="hda-field-label">{{
                  $t('ehs.hiddenDanger.addFieldExpectedHandleTime')
                }}</text>
              </view>
              <text
                class="hda-field-placeholder"
                :class="{ 'hda-field-value--filled': form.expectDate }"
              >
                {{
                  form.expectDate || $t('ehs.hiddenDanger.addSelectPlaceholder')
                }}
              </text>
            </view>

            <view class="hda-field hda-field--block">
              <view class="hda-field-label-row">
                <text class="hda-field-label hda-field-label--block">{{
                  $t('ehs.hiddenDanger.addFieldSymptom')
                }}</text>
                <text v-if="isRecording" class="hda-recording-tip">{{
                  $t('ehs.hiddenDanger.addRecording')
                }}</text>
              </view>
              <view class="hda-symptom-block">
                <view class="hda-symptom-input">
                  <textarea
                    v-model="form.description"
                    class="hda-textarea"
                    :placeholder="
                      hasEquipmentSelected
                        ? $t('ehs.hiddenDanger.descPlaceholderWithMedia')
                        : $t('ehs.hiddenDanger.addSelectEquipmentFirst')
                    "
                    placeholder-class="hda-textarea-ph"
                    maxlength="500"
                    :show-confirm-bar="false"
                    :auto-height="false"
                    :disabled="!hasEquipmentSelected"
                  />
                  <view v-if="form.images.length" class="hda-images">
                    <view
                      v-for="(img, imgIdx) in form.images"
                      :key="imgIdx"
                      class="hda-image-wrap"
                    >
                      <image
                        class="hda-image"
                        :src="resolveBugReportImageUrl(img)"
                        mode="aspectFill"
                        @click="onPreviewImage(imgIdx)"
                      />
                      <view
                        class="hda-image-del"
                        @click.stop="onRemoveImage(imgIdx)"
                      >
                        <u-icon
                          name="close"
                          size="20rpx"
                          :color="HIDDEN_DANGER_THEME.iconInverse"
                        />
                      </view>
                    </view>
                  </view>
                  <view
                    v-if="form.audioPath"
                    class="hda-audio"
                    @click="onAudioTap"
                  >
                    <view class="hda-audio-wave">
                      <view
                        v-for="n in 5"
                        :key="n"
                        class="hda-audio-bar"
                        :style="{ height: audioBarHeights[n - 1] }"
                      />
                    </view>
                    <text class="hda-audio-duration">{{
                      form.audioDuration
                    }}</text>
                    <view class="hda-audio-play">
                      <u-icon
                        :name="isAudioPlaying ? 'pause' : 'play-right-fill'"
                        size="28rpx"
                        :color="HIDDEN_DANGER_THEME.iconInverse"
                      />
                    </view>
                    <view class="hda-audio-del" @click.stop="onDeleteAudio">
                      <u-icon
                        name="close"
                        size="20rpx"
                        :color="HIDDEN_DANGER_THEME.iconInverse"
                      />
                    </view>
                  </view>
                </view>

                <view class="hda-media-actions">
                  <view
                    class="hda-media-btn"
                    :hover-class="
                      hasEquipmentSelected ? 'hda-media-btn--hover' : ''
                    "
                    :hover-stay-time="100"
                    @click="onChooseImage"
                  >
                    <u-icon
                      name="camera-fill"
                      size="30rpx"
                      :color="HIDDEN_DANGER_THEME.iconPrimary"
                    />
                    <text class="hda-media-btn-txt">{{
                      $t('ehs.hiddenDanger.addUploadPhoto')
                    }}</text>
                  </view>
                  <view
                    v-if="!form.audioPath"
                    class="hda-media-btn"
                    :hover-class="
                      hasEquipmentSelected ? 'hda-media-btn--hover' : ''
                    "
                    :hover-stay-time="100"
                    @touchstart.stop.prevent="onVoiceTouchStart"
                    @touchend.stop.prevent="onVoiceTouchEnd"
                    @touchcancel.stop.prevent="onVoiceTouchCancel"
                  >
                    <u-icon
                      name="mic"
                      size="30rpx"
                      :color="HIDDEN_DANGER_THEME.iconPrimary"
                    />
                    <text class="hda-media-btn-txt">{{
                      $t('ehs.hiddenDanger.addVoiceInput')
                    }}</text>
                  </view>
                </view>
              </view>
            </view>
          </view>
        </view>
      </view>

      <view class="hda-scroll-bottom" />
    </view>
  </scroll-view>
</template>

<script setup>
import { HIDDEN_DANGER_THEME } from '../utils/hidden-danger-theme.js';
import { useAddHiddenDangerFormInject } from '../composables/use-add-hidden-danger-form-inject.js';

const {
  form,
  isSectionExpanded,
  hasEquipmentSelected,
  isRecording,
  isAudioPlaying,
  audioBarHeights,
  resolveBugReportImageUrl,
  onSelectEquipment,
  onScanEquipment,
  openDatetimePicker,
  openSpecialtyPicker,
  onChooseImage,
  onRemoveImage,
  onPreviewImage,
  onVoiceTouchStart,
  onVoiceTouchEnd,
  onVoiceTouchCancel,
  onAudioTap,
  onDeleteAudio,
} = useAddHiddenDangerFormInject();
</script>

<style lang="scss" scoped>
@import '../utils/add-hidden-danger-shared.scss';
</style>

