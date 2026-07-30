<template>
  <scroll-view class="hdi-scroll" scroll-y :show-scrollbar="false">
    <view class="hdi-content">
      <view
        v-for="section in detailSections"
        :key="section.key"
        class="hdi-section"
      >
        <view
          class="hdi-section-head"
          hover-class="hdi-section-head--hover"
          :hover-stay-time="100"
          @click="toggleSection(section.key)"
        >
          <view class="hdi-section-title-wrap">
            <view class="hdi-section-bar" />
            <text class="hdi-section-title">{{ section.title }}</text>
          </view>
          <u-icon
            :name="section.expanded ? 'arrow-up' : 'arrow-down'"
            :size="HIDDEN_DANGER_THEME.sectionChevronSize"
            :color="HIDDEN_DANGER_THEME.sectionChevronColor"
          />
        </view>

        <view v-if="section.expanded" class="hdi-section-body">
          <view
            v-if="section.key === 'info'"
            class="hdi-stamp"
            :class="`hdi-stamp--${pageStatus}`"
          >
            <image
              v-if="pageStatus === 'audit'"
              class="hdi-stamp-img"
              src="/static/image/hidden-danger-manage/pending-review.png"
              mode="aspectFit"
            />
            <image
              v-else-if="pageStatus === 'accepted'"
              class="hdi-stamp-img"
              src="/static/image/hidden-danger-manage/accepted.png"
              mode="aspectFit"
            />
            <text v-else class="hdi-stamp-txt">{{ statusStampText }}</text>
          </view>

          <view
            v-for="(field, fIdx) in section.fields"
            :key="`${section.key}-${fIdx}`"
            class="hdi-field"
            :class="{
              'hdi-field--block': field.block,
              'hdi-field--symptom': field.symptom,
            }"
          >
            <view class="hdi-field-label-row">
              <text v-if="field.required" class="hdi-required">*</text>
              <text class="hdi-field-label">{{ field.label }}</text>
              <view
                v-if="field.tip"
                class="hdi-tip-icon"
                hover-class="hdi-tip-icon--hover"
                :hover-stay-time="100"
                @click.stop="onFieldTip(field)"
              >
                <u-icon
                  name="question-circle"
                  size="28rpx"
                  :color="HIDDEN_DANGER_THEME.iconMuted"
                />
              </view>
            </view>

            <view v-if="field.symptom" class="hdi-field-symptom-value">
              <text
                v-if="field.value"
                class="hdi-field-value hdi-field-value--symptom"
                >{{ field.value }}</text
              >
              <text
                v-else
                class="hdi-field-value hdi-field-value--symptom hdi-field-value--empty"
                >—</text
              >

              <view
                v-if="field.audio"
                class="hdi-audio"
                hover-class="hdi-audio--hover"
                :hover-stay-time="80"
                @tap.stop="onAudioTap(field.audio.url)"
              >
                <image
                  class="hdi-audio-sound"
                  src="/static/image/hidden-danger-manage/sound.png"
                  mode="aspectFit"
                />
                <text class="hdi-audio-duration">{{
                  field.audio.duration
                }}</text>
                <view class="hdi-audio-play">
                  <u-icon
                    :name="isAudioPlaying ? 'pause' : 'play-right-fill'"
                    size="28rpx"
                    :color="HIDDEN_DANGER_THEME.iconInverse"
                  />
                </view>
              </view>

              <view
                v-if="field.images && field.images.length"
                class="hdi-images"
              >
                <image
                  v-for="(img, imgIdx) in field.images"
                  :key="imgIdx"
                  class="hdi-image"
                  :src="img"
                  mode="aspectFill"
                  @click="onPreviewImage(field.images, imgIdx)"
                />
              </view>
            </view>

            <view v-else-if="field.block" class="hdi-field-block-value">
              <text
                v-if="field.value"
                class="hdi-field-value hdi-field-value--multiline"
                >{{ field.value }}</text
              >
              <text v-else class="hdi-field-value hdi-field-value--empty"
                >—</text
              >
            </view>
            <text
              v-else
              class="hdi-field-value"
              :class="{ 'hdi-field-value--empty': !field.value }"
            >
              {{ field.value || '—' }}
            </text>
          </view>
        </view>
      </view>

      <view class="hdi-scroll-bottom" />
    </view>
  </scroll-view>
</template>

<script setup>
import { HIDDEN_DANGER_THEME } from '../utils/hidden-danger-theme.js';
import { useHiddenDangerInfoInject } from '../composables/use-hidden-danger-info-inject.js';

const {
  pageStatus,
  detailSections,
  statusStampText,
  isAudioPlaying,
  toggleSection,
  onFieldTip,
  onAudioTap,
  onPreviewImage,
} = useHiddenDangerInfoInject();
</script>

<style lang="scss" scoped>
@import '../utils/hidden-danger-info-shared.scss';
</style>
