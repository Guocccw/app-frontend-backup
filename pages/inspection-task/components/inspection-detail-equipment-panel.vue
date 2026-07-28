<template>
  <view class="id-equipment" :class="equipmentClasses">
    <!-- 已检/漏检：左侧设备缩略图 + 标题状态 + 元信息 -->
    <template v-if="isSummaryLayout">
      <view class="id-equipment-top id-equipment-top--summary">
        <view
          v-if="equipment.hasMedia"
          class="id-equipment-thumb-wrap"
          @click="previewImage(equipment.photoUrl)"
        >
          <image
            class="id-equipment-thumb"
            :src="equipment.photoUrl"
            mode="aspectFill"
          />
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
          <view class="id-meta-row id-meta-row--desc">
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

    <!-- 待检：设备名称、规格型号、设备状态（对齐用例/归档） -->
    <template v-else>
      <view class="id-equipment-top">
        <view
          v-if="equipment.hasMedia"
          class="id-equipment-thumb-wrap"
          @click="previewImage(equipment.photoUrl)"
        >
          <image
            class="id-equipment-thumb"
            :src="equipment.photoUrl"
            mode="aspectFill"
          />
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
});

const videoPreviewShow = ref(false);
const videoPreviewUrl = ref('');

const equipmentClasses = computed(() => ({
  'id-equipment--embedded': props.embedded,
  'id-equipment--pending': props.variant === 'pending',
  'id-equipment--summary': isSummaryLayout.value,
  'id-equipment--with-media': props.equipment?.hasMedia,
}));

const isSummaryLayout = computed(() => props.variant !== 'pending');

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

.id-equipment-thumb {
  width: 100%;
  height: 100%;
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
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(0, 0, 0, 0.18);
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

