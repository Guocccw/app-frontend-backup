<template>
  <view class="id-equipment" :class="equipmentClasses">
    <view class="id-equipment-top">
      <view
        v-if="equipment.hasMedia && variant === 'pending'"
        class="id-equipment-thumb-wrap"
        @click="previewImage(equipment.photoUrl)"
      >
        <image
          class="id-equipment-thumb"
          :src="equipment.photoUrl"
          mode="aspectFill"
        />
      </view>

      <view v-else-if="equipment.hasMedia" class="id-equipment-media">
        <swiper
          class="id-equipment-swiper"
          circular
          :indicator-dots="equipment.mediaList.length > 1"
          indicator-color="rgba(255,255,255,0.45)"
          :indicator-active-color="INSPECTION_TASK_THEME.iconInverse"
        >
          <swiper-item
            v-for="(media, index) in equipment.mediaList"
            :key="`${media.type}-${index}`"
          >
            <image
              v-if="media.type === 'image'"
              class="id-equipment-media-item"
              :src="media.url"
              mode="aspectFill"
              @click="previewImage(media.url)"
            />
            <view
              v-else
              class="id-equipment-media-item id-equipment-media-item--video"
              @click="openVideo(media.url)"
            >
              <video
                class="id-equipment-video"
                :src="media.url"
                :controls="false"
                :show-center-play-btn="false"
                object-fit="cover"
              />
              <view class="id-equipment-video-mask">
                <u-icon
                  name="play-circle"
                  size="48rpx"
                  :color="INSPECTION_TASK_THEME.iconInverse"
                />
              </view>
            </view>
          </swiper-item>
        </swiper>
      </view>

      <view class="id-equipment-main" :class="{ 'id-equipment-main--pending': variant === 'pending' }">
        <view v-if="variant === 'pending'" class="id-equipment-head-row">
          <text class="id-equipment-title">{{ equipment.displayTitle }}</text>
          <view class="id-status-col id-status-col--pending">
            <text class="id-status-label">
              {{ $t('inspectionTask.detail.runStateLabel') }}
            </text>
            <text
              class="id-status-value"
              :class="`id-status-value--${equipment.runStateClass}`"
            >
              {{ equipment.runStateText }}
            </text>
          </view>
        </view>
        <template v-else>
          <text class="id-equipment-title">{{ equipment.displayTitle }}</text>
        </template>
        <view v-if="variant !== 'pending'" class="id-equipment-divider" />
        <view v-if="variant !== 'pending' && summary" class="id-status-grid">
          <view class="id-status-col">
            <text class="id-status-label">{{
              $t('inspectionTask.detail.runStateLabel')
            }}</text>
            <text
              class="id-status-value"
              :class="`id-status-value--${equipment.runStateClass}`"
            >
              {{ equipment.runStateText }}
            </text>
          </view>
          <view class="id-status-col">
            <text class="id-status-label">{{
              $t('inspectionTask.detail.resultLabel')
            }}</text>
            <text class="id-status-value" :class="summary.resultClass">
              {{ summary.resultText }}
            </text>
          </view>
          <view class="id-status-col">
            <text class="id-status-label">{{
              $t('inspectionTask.detail.approveLabel')
            }}</text>
            <text class="id-status-value id-status-value--default">
              {{ summary.approveText }}
            </text>
          </view>
        </view>
      </view>
    </view>

    <view v-if="summary" class="id-meta-list">
      <template v-if="variant === 'loss'">
        <view class="id-meta-row">
          <text class="id-meta-label">{{
            $t('inspectionTask.detail.inspectorLabel')
          }}</text>
          <text class="id-meta-value">{{ summary.inspector }}</text>
        </view>
        <view class="id-meta-row">
          <text class="id-meta-label">{{
            $t('inspectionTask.detail.lossExplainerLabel')
          }}</text>
          <text class="id-meta-value">{{ summary.lossExplainer }}</text>
        </view>
        <view class="id-meta-row">
          <text class="id-meta-label">{{
            $t('inspectionTask.detail.scheduleStartLabel')
          }}</text>
          <text class="id-meta-value">{{ summary.scheduleStartTime }}</text>
        </view>
        <view class="id-meta-row">
          <text class="id-meta-label">{{
            $t('inspectionTask.detail.scheduleEndLabel')
          }}</text>
          <text class="id-meta-value">{{ summary.scheduleEndTime }}</text>
        </view>
        <view class="id-meta-row id-meta-row--desc">
          <text class="id-meta-label">{{
            $t('inspectionTask.detail.lossDescLabel')
          }}</text>
          <text class="id-meta-value id-meta-value--desc">{{
            summary.lossDesc
          }}</text>
        </view>
      </template>
      <template v-else>
        <view class="id-meta-row">
          <text class="id-meta-label">{{
            $t('inspectionTask.detail.inspectorLabel')
          }}</text>
          <text class="id-meta-value">{{ summary.inspector }}</text>
        </view>
        <view class="id-meta-row">
          <text class="id-meta-label">{{
            $t('inspectionTask.detail.inspectTimeLabel')
          }}</text>
          <text class="id-meta-value">{{ summary.inspectTime }}</text>
        </view>
      </template>
    </view>

    <view v-if="videoPreviewShow" class="id-video-preview" @click="closeVideo">
      <video
        class="id-video-preview-player"
        :src="videoPreviewUrl"
        controls
        autoplay
        object-fit="contain"
        @click.stop
      />
    </view>
  </view>
</template>

<script setup>
import { INSPECTION_TASK_THEME } from '../utils/inspection-task-theme.js';
import { computed, ref } from 'vue';

const props = defineProps({
  equipment: { type: Object, required: true },
  summary: { type: Object, default: null },
  variant: { type: String, default: 'default' },
  embedded: { type: Boolean, default: false },
});

const videoPreviewShow = ref(false);
const videoPreviewUrl = ref('');

const equipmentClasses = computed(() => ({
  'id-equipment--embedded': props.embedded,
  'id-equipment--pending': props.variant === 'pending',
  'id-equipment--with-media': props.equipment?.hasMedia,
}));

function previewImage(url) {
  if (!url) return;
  uni.previewImage({ urls: [url], current: url });
}

function openVideo(url) {
  if (!url) return;
  videoPreviewUrl.value = url;
  videoPreviewShow.value = true;
}

function closeVideo() {
  videoPreviewShow.value = false;
  videoPreviewUrl.value = '';
}
</script>

<style lang="scss" scoped>
.id-equipment {
  margin-bottom: 16rpx;
  background-color: $appLightBgColor;
  box-sizing: border-box;
}

.id-equipment--embedded {
  margin-bottom: 0;
}

.id-equipment--pending .id-equipment-top {
  align-items: center;
  padding: 32rpx;
}

.id-equipment--pending.id-equipment--with-media .id-equipment-top {
  flex-direction: row;
}

.id-equipment-thumb-wrap {
  flex-shrink: 0;
  width: 120rpx;
  height: 120rpx;
  border-radius: 8rpx;
  overflow: hidden;
  background-color: $uni-bg-color-hover;
}

.id-equipment-thumb {
  width: 100%;
  height: 100%;
}

.id-equipment--with-media:not(.id-equipment--pending) .id-equipment-top {
  flex-direction: column;
}

.id-equipment-media {
  width: 100%;
}

.id-equipment-swiper {
  width: 100%;
  height: 280rpx;
  border-radius: 12rpx;
  overflow: hidden;
}

.id-equipment-media-item {
  width: 100%;
  height: 280rpx;
  background-color: $uni-bg-color-hover;
}

.id-equipment-media-item--video {
  position: relative;
}

.id-equipment-video {
  width: 100%;
  height: 100%;
}

.id-equipment-video-mask {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(0, 0, 0, 0.18);
}

.id-equipment-top {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  gap: 24rpx;
  padding: 32rpx 32rpx 0;
  box-sizing: border-box;
}

.id-equipment-main--pending {
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.id-equipment-head-row {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24rpx;
}

.id-status-col--pending {
  flex-shrink: 0;
  text-align: right;
}

.id-equipment-main--pending .id-equipment-title {
  flex: 1;
  min-width: 0;
  font-size: 28rpx;
  line-height: 40rpx;
}

.id-equipment-main {
  flex: 1;
  min-width: 0;
  width: 100%;
}

.id-equipment-title {
  display: block;
  font-size: 32rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 44rpx;
  word-break: break-all;
}

.id-equipment-divider {
  height: 1rpx;
  margin: 20rpx 0 24rpx;
  background-color: $uni-bg-color-hover;
}

.id-status-grid {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
}

.id-status-col {
  flex: 1;
  min-width: 0;
}

.id-status-label {
  display: block;
  font-size: 24rpx;
  color: $textLighterColor;
  line-height: 34rpx;
}

.id-status-value {
  display: block;
  margin-top: 8rpx;
  font-size: 28rpx;
  color: $textColor;
  line-height: 40rpx;
}

.id-status-value--running {
  color: $mainColor;
}

.id-status-value--stopped {
  color: $errorColor;
}

.id-status-value--default {
  color: $textColor;
}

.id-summary--danger {
  color: $errorColor;
}

.id-summary--normal {
  color: $textColor;
}

.id-meta-list {
  margin-top: 8rpx;
  padding: 0 32rpx 8rpx;
}

.id-meta-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 24rpx;
  padding: 28rpx 0;
  border-top: 1rpx solid $uni-bg-color-hover;
  box-sizing: border-box;
}

.id-meta-row--desc {
  align-items: flex-start;
}

.id-meta-label {
  flex-shrink: 0;
  font-size: 28rpx;
  color: $selectColor;
  line-height: 40rpx;
}

.id-meta-value {
  flex: 1;
  min-width: 0;
  font-size: 28rpx;
  color: $textColor;
  line-height: 40rpx;
  text-align: right;
  word-break: break-all;
}

.id-meta-value--desc {
  line-height: 44rpx;
}

.id-video-preview {
  position: fixed;
  inset: 0;
  z-index: 10090;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(0, 0, 0, 0.88);
}

.id-video-preview-player {
  width: 100%;
  height: 56vh;
}
</style>

