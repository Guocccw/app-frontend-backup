<template>
  <scroll-view class="hdr-scroll" scroll-y :show-scrollbar="false">
    <view class="hdr-content hdr-content--value-left">
      <view class="hdr-section">
        <view
          class="hdr-section-head"
          hover-class="hdr-section-head--hover"
          :hover-stay-time="100"
          @click="sectionExpanded.info = !sectionExpanded.info"
        >
          <view class="hdr-section-title-wrap">
            <view class="hdr-section-bar" />
            <text class="hdr-section-title">{{
              $t('ehs.infoSectionTitle')
            }}</text>
          </view>
          <u-icon
            :name="sectionExpanded.info ? 'arrow-up' : 'arrow-down'"
            :size="HIDDEN_DANGER_THEME.sectionChevronSize"
            :color="HIDDEN_DANGER_THEME.sectionChevronColor"
          />
        </view>

        <view v-if="sectionExpanded.info" class="hdr-section-body">
          <view class="hdr-field">
            <view class="hdr-field-label-row">
              <text class="hdr-required">*</text>
              <text class="hdr-field-label">{{
                $t('ehs.addFieldEquipment')
              }}</text>
            </view>
            <text class="hdr-field-value">{{
              detailData.equipment || '—'
            }}</text>
          </view>

          <view class="hdr-field">
            <view class="hdr-field-label-row">
              <text class="hdr-field-label">{{
                $t('ehs.addFieldFaultPosition')
              }}</text>
            </view>
            <text
              class="hdr-field-value"
              :class="{ 'hdr-field-value--empty': !infoData.faultPart }"
            >
              {{ infoData.faultPart || '—' }}
            </text>
          </view>

          <view v-for="row in infoPlainRows" :key="row.key" class="hdr-field">
            <view class="hdr-field-label-row">
              <text class="hdr-field-label">{{ row.label }}</text>
            </view>
            <text class="hdr-field-value">{{ row.value || '—' }}</text>
          </view>

          <view class="hdr-field hdr-field--symptom">
            <view class="hdr-field-label-row">
              <text class="hdr-field-label">{{
                $t('ehs.addFieldSymptom')
              }}</text>
            </view>
            <view class="hdr-field-symptom-value">
              <text
                v-if="infoData.symptom"
                class="hdr-field-value hdr-field-value--multiline"
              >
                {{ infoData.symptom }}
              </text>
              <text v-else class="hdr-field-value hdr-field-value--empty"
                >—</text
              >

              <view
                v-if="infoData.audioDuration"
                class="hdr-audio"
                @tap.stop="onAudioTap"
              >
                <view class="hdr-audio-wave">
                  <view
                    v-for="n in 5"
                    :key="n"
                    class="hdr-audio-bar"
                    :style="{ height: audioBarHeights[n - 1] }"
                  />
                </view>
                <text class="hdr-audio-duration">{{
                  infoData.audioDuration
                }}</text>
                <view class="hdr-audio-play">
                  <u-icon
                    :name="isAudioPlaying ? 'pause' : 'play-right-fill'"
                    size="28rpx"
                    :color="HIDDEN_DANGER_THEME.iconInverse"
                  />
                </view>
              </view>

              <view v-if="infoData.images.length" class="hdr-images">
                <image
                  v-for="(img, imgIdx) in infoData.images"
                  :key="imgIdx"
                  class="hdr-image"
                  :src="img"
                  mode="aspectFill"
                  @click="onPreviewImage(infoData.images, imgIdx)"
                />
              </view>
            </view>
          </view>
        </view>
      </view>

      <view class="hdr-section">
        <view
          class="hdr-section-head"
          hover-class="hdr-section-head--hover"
          :hover-stay-time="100"
          @click="sectionExpanded.audit = !sectionExpanded.audit"
        >
          <view class="hdr-section-title-wrap">
            <view class="hdr-section-bar" />
            <text class="hdr-section-title">{{
              $t('ehs.infoAuditSection')
            }}</text>
          </view>
          <u-icon
            :name="sectionExpanded.audit ? 'arrow-up' : 'arrow-down'"
            :size="HIDDEN_DANGER_THEME.sectionChevronSize"
            :color="HIDDEN_DANGER_THEME.sectionChevronColor"
          />
        </view>

        <view v-if="sectionExpanded.audit" class="hdr-section-body">
          <view
            class="hdr-field hdr-field--select"
            :class="{ 'hdr-field--disabled': !isAuditEditable }"
            hover-class="hdr-field--hover"
            :hover-stay-time="100"
            @click="openProcessMethodPicker"
          >
            <view class="hdr-field-label-row">
              <text class="hdr-required">*</text>
              <text class="hdr-field-label">{{
                $t('ehs.infoProcessMethod')
              }}</text>
              <view
                class="hdr-tip-icon"
                hover-class="hdr-tip-icon--hover"
                :hover-stay-time="100"
                @click.stop="onProcessMethodTip"
              >
                <u-icon
                  name="question-circle"
                  size="28rpx"
                  :color="HIDDEN_DANGER_THEME.iconMuted"
                />
              </view>
            </view>
            <view class="hdr-field-value-row">
              <text
                class="hdr-field-placeholder"
                :class="{
                  'hdr-field-value--filled': auditForm.processMethod,
                }"
              >
                {{
                  auditForm.processMethod ||
                  $t('common.pleaseSelect')
                }}
              </text>
              <u-icon
                name="arrow-right"
                size="28rpx"
                :color="HIDDEN_DANGER_THEME.iconMuted"
              />
            </view>
          </view>

          <view v-if="!isDealedMode" class="hdr-field hdr-field--repair">
            <view class="hdr-field-label-row">
              <text class="hdr-required">*</text>
              <text class="hdr-field-label">{{
                $t('ehs.infoRepairType')
              }}</text>
            </view>
            <view class="hdr-repair-group">
              <view
                v-for="opt in repairTypeOptions"
                :key="opt.value"
                class="hdr-repair-pill"
                :class="{
                  'hdr-repair-pill--active': auditForm.repairType === opt.value,
                  'hdr-repair-pill--disabled': !isAuditEditable,
                }"
                hover-class="hdr-repair-pill--hover"
                :hover-stay-time="100"
                @click="onRepairTypeSelect(opt.value)"
              >
                <text class="hdr-repair-pill-txt">{{ opt.label }}</text>
              </view>
            </view>
          </view>

          <view
            v-if="isPlanMode"
            class="hdr-field hdr-field--select"
            :class="{ 'hdr-field--disabled': !isAuditEditable }"
            hover-class="hdr-field--hover"
            :hover-stay-time="100"
            @click="onSelectRelatedPlan"
          >
            <view class="hdr-field-label-row">
              <text class="hdr-field-label">{{
                $t('ehs.infoRelatedPlan')
              }}</text>
            </view>
            <view class="hdr-field-value-row">
              <text
                class="hdr-field-placeholder"
                :class="{
                  'hdr-field-value--filled': auditForm.relatedPlan,
                }"
              >
                {{
                  auditForm.relatedPlan || $t('common.pleaseSelect')
                }}
              </text>
              <u-icon
                name="arrow-right"
                size="28rpx"
                :color="HIDDEN_DANGER_THEME.iconMuted"
              />
            </view>
          </view>

          <view
            class="hdr-field hdr-field--select"
            :class="{ 'hdr-field--disabled': !isAuditEditable }"
            hover-class="hdr-field--hover"
            :hover-stay-time="100"
            @click="openAuditSpecialtyPicker"
          >
            <view class="hdr-field-label-row">
              <text class="hdr-field-label">{{
                $t('ehs.addFieldMajor')
              }}</text>
            </view>
            <view class="hdr-field-value-row">
              <text
                class="hdr-field-placeholder"
                :class="{ 'hdr-field-value--filled': auditForm.specialty }"
              >
                {{
                  majorLabelMap[auditForm.specialty] ||
                  $t('common.pleaseSelect')
                }}
              </text>
              <u-icon
                name="arrow-right"
                size="28rpx"
                :color="HIDDEN_DANGER_THEME.iconMuted"
              />
            </view>
          </view>

          <view
            class="hdr-field hdr-field--select"
            hover-class="hdr-field--hover"
            :hover-stay-time="100"
            @click="onSelectFaultInfo"
          >
            <view class="hdr-field-label-row">
              <text class="hdr-field-label">{{
                $t('ehs.infoFaultInfo')
              }}</text>
            </view>
            <view class="hdr-field-value-row">
              <text
                class="hdr-field-placeholder"
                :class="{ 'hdr-field-value--filled': auditForm.faultInfo }"
              >
                {{
                  auditForm.faultInfo ||
                  $t('common.pleaseSelect')
                }}
              </text>
              <u-icon
                name="arrow-right"
                size="28rpx"
                :color="HIDDEN_DANGER_THEME.iconMuted"
              />
            </view>
          </view>

          <view
            v-if="!isDealedMode"
            class="hdr-field hdr-field--select"
            hover-class="hdr-field--hover"
            :hover-stay-time="100"
            @click="onSelectMaintLeader"
          >
            <view class="hdr-field-label-row">
              <text class="hdr-required">*</text>
              <text class="hdr-field-label">{{
                $t('ehs.infoMaintLeader')
              }}</text>
            </view>
            <view class="hdr-field-value-row">
              <text
                class="hdr-field-placeholder"
                :class="{ 'hdr-field-value--filled': auditForm.maintLeader }"
              >
                {{
                  auditForm.maintLeader ||
                  $t('common.pleaseSelect')
                }}
              </text>
              <u-icon
                name="arrow-right"
                size="28rpx"
                :color="HIDDEN_DANGER_THEME.iconMuted"
              />
            </view>
          </view>

          <view class="hdr-field hdr-field--block">
            <view class="hdr-field-label-row">
              <text v-if="isDealedMode" class="hdr-required">*</text>
              <text class="hdr-field-label">{{ adviceFieldLabel }}</text>
            </view>
            <textarea
              v-model="auditForm.techAdvice"
              class="hdr-textarea"
              :placeholder="adviceFieldPlaceholder"
              placeholder-class="hdr-textarea-ph"
              maxlength="500"
              :show-confirm-bar="false"
              :auto-height="false"
              :disabled="!isAuditEditable"
            />
          </view>
        </view>
      </view>

      <view class="hdr-scroll-bottom" />
    </view>
  </scroll-view>
</template>

<script setup>
import { HIDDEN_DANGER_THEME } from '../utils/hidden-danger-theme.js';
import { useHiddenDangerReviewInject } from '../composables/use-hidden-danger-review-inject.js';

const {
  detailData,
  infoData,
  auditForm,
  sectionExpanded,
  infoPlainRows,
  isAudioPlaying,
  audioBarHeights,
  isAuditEditable,
  isDealedMode,
  isPlanMode,
  adviceFieldLabel,
  adviceFieldPlaceholder,
  majorLabelMap,
  repairTypeOptions,
  onProcessMethodTip,
  openProcessMethodPicker,
  openAuditSpecialtyPicker,
  onRepairTypeSelect,
  onSelectFaultInfo,
  onSelectRelatedPlan,
  onSelectMaintLeader,
  onAudioTap,
  onPreviewImage,
} = useHiddenDangerReviewInject();
</script>

<style lang="scss" scoped>
@import '../utils/hidden-danger-processing-shared.scss';

/* 隐患审核页：右侧内容左对齐，与隐患详情/处理页一致 */
.hdr-content--value-left {
  $hdr-label-width: 200rpx;

  .hdr-field {
    border-top: none;
  }

  .hdr-section-body {
    padding-top: 8rpx;
    box-sizing: border-box;

    .hdr-field {
      position: relative;
      justify-content: flex-start;
      align-items: flex-start;
      padding: 28rpx 0;
      border-top: none;
    }

    /* 下部横线贯穿整行，含左侧标签区域 */
    .hdr-field:not(:last-child)::after {
      content: '';
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      height: 1rpx;
      background-color: $borderLightColor;
    }

    .hdr-field:not(.hdr-field--symptom):not(.hdr-field--block) {
      align-items: center;
    }
  }

  .hdr-field-label-row {
    width: $hdr-label-width;
    max-width: $hdr-label-width;
  }

  .hdr-field-value {
    text-align: left;
  }

  .hdr-field-placeholder {
    flex: 1;
    min-width: 0;
    text-align: left;
  }

  .hdr-field-value-row {
    flex: 1;
    min-width: 0;
    justify-content: space-between;
  }

  .hdr-repair-group {
    justify-content: flex-start;
  }

  .hdr-field--block {
    flex-direction: column;
    align-items: stretch;
    gap: 16rpx;

    .hdr-field-label-row {
      width: auto;
      max-width: none;
    }
  }

  .hdr-field--symptom {
    align-items: flex-start;
    gap: 24rpx;
    padding-top: 28rpx;
    padding-bottom: 28rpx;

    .hdr-field-label-row {
      width: $hdr-label-width;
      max-width: $hdr-label-width;
      padding-top: 2rpx;
    }
  }

  .hdr-field-symptom-value {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 20rpx;
  }

  .hdr-field-value--multiline {
    flex: none;
    text-align: left;
  }

  .hdr-audio,
  .hdr-images {
    align-self: flex-start;
  }
}
</style>

