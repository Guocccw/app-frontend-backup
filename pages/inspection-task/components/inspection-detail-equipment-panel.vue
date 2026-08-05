<template>
  <view class="id-equipment" :class="equipmentClasses">
    <!-- 已检/漏检：左侧设备媒体 + 标题状态 + 元信息 -->
    <template v-if="isSummaryLayout">
      <view class="id-equipment-top id-equipment-top--summary">
        <view v-if="hasMedia" class="id-equipment-thumb-wrap">
          <swiper
            class="id-equipment-swiper"
            :indicator-dots="mediaList.length > 1"
            indicator-color="rgba(255,255,255,0.45)"
            indicator-active-color="#ffffff"
            :circular="mediaList.length > 1"
          >
            <swiper-item
              v-for="(media, index) in mediaList"
              :key="`${media.type}-${media.url}-${index}`"
            >
              <view
                class="id-equipment-media-item"
                @click="onMediaTap(media, index)"
              >
                <image
                  v-if="media.type !== 'video'"
                  class="id-equipment-thumb"
                  :src="media.url"
                  mode="aspectFill"
                />
                <view v-else class="id-equipment-video-wrap">
                  <video
                    class="id-equipment-thumb"
                    :src="media.url"
                    :controls="false"
                    :show-center-play-btn="false"
                    :show-play-btn="false"
                    :show-fullscreen-btn="false"
                    :enable-progress-gesture="false"
                    object-fit="cover"
                    muted
                  />
                  <view class="id-equipment-video-mask">
                    <u-icon
                      name="play-right-fill"
                      size="36rpx"
                      :color="INSPECTION_TASK_THEME.iconInverse"
                    />
                  </view>
                </view>
              </view>
            </swiper-item>
          </swiper>
        </view>

        <view class="id-equipment-main id-equipment-main--summary">
          <text class="id-equipment-title">{{ equipment.displayTitle }}</text>
          <text class="id-equipment-model">{{ equipment.modelText }}</text>

          <view v-if="summary" class="id-status-grid">
            <view class="id-status-col">
              <text class="id-status-label">{{
                $t('inspectionTask.detailDeviceStatus')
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
                $t('inspectionTask.detailResultLabel')
              }}</text>
              <text class="id-status-value" :class="summary.resultClass">
                {{ summary.resultText }}
              </text>
            </view>
            <view class="id-status-col">
              <text class="id-status-label">{{
                $t('inspectionTask.detailApproveLabel')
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
            <view class="id-meta-label">{{
              $t('inspectionTask.detailInspectorLabel')
            }}</view>
            <text class="id-meta-value">{{ summary.inspector }}</text>
          </view>
          <view class="id-meta-row">
            <view class="id-meta-label">{{
              $t('inspectionTask.detailLossExplainerLabel')
            }}</view>
            <text class="id-meta-value">{{ summary.lossExplainer }}</text>
          </view>
          <view class="id-meta-row">
            <view class="id-meta-label">{{
              $t('inspectionTask.detailScheduleStartLabel')
            }}</view>
            <text class="id-meta-value">{{ summary.scheduleStartTime }}</text>
          </view>
          <view class="id-meta-row">
            <view class="id-meta-label">{{
              $t('inspectionTask.detailScheduleEndLabel')
            }}</view>
            <text class="id-meta-value">{{ summary.scheduleEndTime }}</text>
          </view>
          <!-- 可编辑漏检说明时由下方输入框展示，避免与顶部只读行重复 -->
          <view
            v-if="!hideLossDesc"
            class="id-meta-row id-meta-row--desc"
          >
            <view class="id-meta-label">{{
              $t('inspectionTask.detailLossDescLabel')
            }}</view>
            <text class="id-meta-value id-meta-value--desc">{{
              summary.lossDesc
            }}</text>
          </view>
        </template>
        <template v-else>
          <view class="id-meta-row">
            <view class="id-meta-label">{{
              $t('inspectionTask.detailInspectorLabel')
            }}</view>
            <text class="id-meta-value">{{ summary.inspector }}</text>
          </view>
          <view class="id-meta-row">
            <view class="id-meta-label">{{
              $t('inspectionTask.detailInspectTimeLabel')
            }}</view>
            <text class="id-meta-value">{{ summary.inspectTime }}</text>
          </view>
        </template>
      </view>
    </template>

    <!-- 待检：设备媒体 + 名称/规格/状态 -->
    <template v-else>
      <view class="id-equipment-top">
        <view v-if="hasMedia" class="id-equipment-thumb-wrap">
          <swiper
            class="id-equipment-swiper"
            :indicator-dots="mediaList.length > 1"
            indicator-color="rgba(255,255,255,0.45)"
            indicator-active-color="#ffffff"
            :circular="mediaList.length > 1"
          >
            <swiper-item
              v-for="(media, index) in mediaList"
              :key="`${media.type}-${media.url}-${index}`"
            >
              <view
                class="id-equipment-media-item"
                @click="onMediaTap(media, index)"
              >
                <image
                  v-if="media.type !== 'video'"
                  class="id-equipment-thumb"
                  :src="media.url"
                  mode="aspectFill"
                />
                <view v-else class="id-equipment-video-wrap">
                  <video
                    class="id-equipment-thumb"
                    :src="media.url"
                    :controls="false"
                    :show-center-play-btn="false"
                    :show-play-btn="false"
                    :show-fullscreen-btn="false"
                    :enable-progress-gesture="false"
                    object-fit="cover"
                    muted
                  />
                  <view class="id-equipment-video-mask">
                    <u-icon
                      name="play-right-fill"
                      size="36rpx"
                      :color="INSPECTION_TASK_THEME.iconInverse"
                    />
                  </view>
                </view>
              </view>
            </swiper-item>
          </swiper>
        </view>

        <view class="id-equipment-main id-equipment-main--pending">
          <view class="id-equipment-head-row">
            <view class="id-equipment-text">
              <text class="id-equipment-title">{{ equipment.displayTitle }}</text>
              <text class="id-equipment-model">{{ equipment.modelText }}</text>
            </view>
            <view class="id-status-col id-status-col--pending">
              <text class="id-status-label">
                {{ $t('inspectionTask.detailDeviceStatus') }}
              </text>
              <text
                class="id-status-value"
                :class="`id-status-value--${equipment.runStateClass}`"
              >
                {{ equipment.runStateText }}
              </text>
            </view>
          </view>
        </view>
      </view>
    </template>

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
  /** 可编辑漏检说明时隐藏顶部只读「漏检说明」，避免与下方输入框重复 */
  hideLossDesc: { type: Boolean, default: false },
});

const videoPreviewShow = ref(false);
const videoPreviewUrl = ref('');

const mediaList = computed(() =>
  Array.isArray(props.equipment?.mediaList) ? props.equipment.mediaList : []
);
const hasMedia = computed(() => mediaList.value.length > 0);
const imageUrls = computed(() =>
  mediaList.value
    .filter(item => item?.type !== 'video' && item?.url)
    .map(item => item.url)
);

const isSummaryLayout = computed(() => props.variant !== 'pending');

const equipmentClasses = computed(() => ({
  'id-equipment--embedded': props.embedded,
  'id-equipment--pending': props.variant === 'pending',
  'id-equipment--summary': isSummaryLayout.value,
  'id-equipment--with-media': hasMedia.value,
}));

function onMediaTap(media) {
  if (!media?.url) return;
  // 视频点开全屏播放；图片走系统预览并可左右滑动
  if (media.type === 'video') {
    openVideo(media.url);
    return;
  }
  previewImages(media.url);
}

function previewImages(currentUrl) {
  const urls = imageUrls.value.length ? imageUrls.value : [currentUrl];
  uni.previewImage({
    urls,
    current: currentUrl || urls[0],
  });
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

.id-equipment--summary .id-equipment-title {
  font-size: 32rpx;
  font-weight: 600;
  line-height: 44rpx;
}

.id-equipment-top--summary {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  gap: 24rpx;
  padding: 32rpx 32rpx 0;
  box-sizing: border-box;
}

.id-equipment-main--summary {
  flex: 1;
  min-width: 0;
}

.id-equipment-main--summary .id-status-grid {
  margin-top: 16rpx;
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
  width: 160rpx;
  height: 160rpx;
  border-radius: 8rpx;
  overflow: hidden;
  background-color: $uni-bg-color-hover;
}

.id-equipment-swiper {
  width: 160rpx;
  height: 160rpx;
}

.id-equipment-media-item {
  width: 160rpx;
  height: 160rpx;
}

.id-equipment-thumb {
  width: 160rpx;
  height: 160rpx;
}

.id-equipment-video-wrap {
  position: relative;
  width: 160rpx;
  height: 160rpx;
}

.id-equipment-top {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  gap: 24rpx;
  box-sizing: border-box;
}

.id-equipment-main--pending {
  display: flex;
  flex-direction: column;
  justify-content: center;
  flex: 1;
  min-width: 0;
}

.id-equipment-head-row {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24rpx;
}

.id-equipment-text {
  flex: 1;
  min-width: 0;
}

.id-status-col--pending {
  flex-shrink: 0;
  text-align: right;
}

.id-equipment-main--pending .id-equipment-title {
  font-size: 28rpx;
  line-height: 40rpx;
}

.id-equipment-title {
  display: block;
  font-size: 32rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 44rpx;
  word-break: break-all;
}

.id-equipment-model {
  display: block;
  margin-top: 8rpx;
  font-size: 24rpx;
  color: $textLighterColor;
  line-height: 34rpx;
  word-break: break-all;
}

.id-status-grid {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  margin-top: 24rpx;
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
  word-break: break-all;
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
}

.id-equipment--summary .id-meta-row {
  padding: 28rpx 32rpx 28rpx 48rpx;
}

.id-meta-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: flex-start;
  gap: 0;
  padding: 28rpx 32rpx;
  border-top: 1rpx solid $uni-bg-color-hover;
  box-sizing: border-box;
}

.id-meta-row--desc {
  align-items: flex-start;
}

.id-meta-label {
  flex-shrink: 0;
  width: 180rpx;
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
  text-align: left;
  word-break: break-all;
}

.id-meta-value--desc {
  line-height: 44rpx;
}

.id-equipment-video-mask {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(0, 0, 0, 0.28);
}

.id-video-preview {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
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
