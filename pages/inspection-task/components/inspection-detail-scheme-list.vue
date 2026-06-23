<template>
  <view
    class="id-scheme-list"
    :class="{
      'id-scheme-list--embedded': embedded,
      'id-scheme-list--pending': simpleList,
    }"
  >
    <view v-for="task in tasks" :key="task.id" class="id-scheme" :class="{ 'id-scheme--embedded': embedded }">
      <view class="id-scheme-head">
        <view class="id-scheme-dot" />
        <text class="id-scheme-head-txt">{{ task.patrolSchemeName }}</text>
      </view>

      <view class="id-scheme-body">
        <view
          v-for="item in task.items"
          :key="item.id"
          class="id-item-wrap"
        >
          <view class="id-item" :class="{ 'id-item--simple': simpleList }">
            <text class="id-item-title">{{ simpleList ? item.itemName : item.title }}</text>
            <view v-if="!simpleList" class="id-item-right">
              <view
                v-if="item.showWaveformAction"
                class="id-waveform-entry"
                :class="{ 'id-waveform-entry--disabled': !item.waveformEnabled }"
                @click.stop="emitViewWaveform(item, task)"
              >
                <image
                  class="id-waveform-icon"
                  src="/static/image/mine/scan/audio-wave.png"
                  mode="aspectFit"
                />
              </view>
              <text
                v-if="item.rightText"
                class="id-item-right-txt"
                :class="item.rightClass"
              >
                {{ item.rightText }}
              </text>
            </view>
          </view>

          <view v-if="!simpleList && item.showAbnormalPanel" class="id-abnormal">
            <view class="id-abnormal-head">
              <view class="id-abnormal-title-wrap">
                <view class="id-abnormal-dot" />
                <text class="id-abnormal-title">
                  {{ $t('inspectionTask.detail.hazardInfo') }}
                </text>
              </view>
              <view class="id-treated-check">
                <view
                  class="id-treated-box"
                  :class="{ 'id-treated-box--checked': item.isTreatedOnSite }"
                >
                  <text v-if="item.isTreatedOnSite" class="id-treated-mark">✓</text>
                </view>
                <text class="id-treated-label">
                  {{ $t('inspectionTask.detail.treatedOnSite') }}
                </text>
              </view>
            </view>

            <!-- 已填写：展示隐患照片、说明与语音 -->
            <template v-if="item.hasHazardContent">
              <view v-if="item.photoUrls.length" class="id-hazard-row">
                <text class="id-hazard-row-label">
                  {{ $t('inspectionTask.detail.hazardPhotos') }}
                </text>
                <view class="id-photo-list">
                  <image
                    v-for="(photo, photoIndex) in item.photoUrls"
                    :key="`${item.id}-photo-${photoIndex}`"
                    class="id-photo"
                    :src="photo"
                    mode="aspectFill"
                    @click="$emit('preview-photos', item.photoUrls, photoIndex)"
                  />
                </view>
              </view>

              <view v-if="item.treatDesc" class="id-hazard-row">
                <text class="id-hazard-row-label">
                  {{ $t('inspectionTask.detail.hazardRemark') }}
                </text>
                <text class="id-hazard-row-value">{{ item.treatDesc }}</text>
              </view>

              <view v-if="item.audioList.length" class="id-audio-row">
                <inspection-detail-audio-chip
                  v-for="audio in item.audioList"
                  :key="audio.id"
                  :audio="audio"
                  @play="$emit('play-audio', audio)"
                />
              </view>
            </template>

            <!-- 未填写且可编辑：展示输入区与操作按钮 -->
            <template v-else-if="!readOnly">
              <textarea
                class="id-abnormal-textarea"
                :value="item.treatDesc"
                :placeholder="$t('inspectionTask.detail.completionPlaceholder')"
                placeholder-class="id-abnormal-placeholder"
                disabled
              />
              <view class="id-abnormal-actions">
                <view class="id-action-btn">
                  <uni-icons type="camera-filled" size="18" color="#1677ff" />
                  <text class="id-action-btn-txt">
                    {{ $t('inspectionTask.detail.uploadPhoto') }}
                  </text>
                </view>
                <view class="id-action-btn">
                  <uni-icons type="mic-filled" size="18" color="#1677ff" />
                  <text class="id-action-btn-txt">
                    {{ $t('inspectionTask.detail.voiceInput') }}
                  </text>
                </view>
              </view>
            </template>
          </view>
        </view>
      </view>
    </view>

    <view v-if="!tasks.length" class="id-empty">
      <u-empty
        mode="list"
        :text="$t('inspectionTask.detail.emptyItems')"
        margin-top="40"
      />
    </view>
  </view>
</template>

<script setup>
import InspectionDetailAudioChip from './inspection-detail-audio-chip.vue';

defineProps({
  tasks: { type: Array, default: () => [] },
  readOnly: { type: Boolean, default: true },
  simpleList: { type: Boolean, default: false },
  embedded: { type: Boolean, default: false },
});

const emit = defineEmits(['preview-photos', 'play-audio', 'view-waveform']);

function emitViewWaveform(item, task) {
  if (!item?.showWaveformAction) return;
  emit('view-waveform', { item, task });
}
</script>

<style lang="scss" scoped>
.id-scheme-list {
  padding-bottom: calc(32rpx + env(safe-area-inset-bottom));
  box-sizing: border-box;
}

.id-scheme-list--embedded {
  padding-bottom: calc(24rpx + env(safe-area-inset-bottom));
}

.id-scheme-list--pending {
  padding-bottom: 32rpx;
}

.id-scheme-list--pending .id-scheme-head {
  border-bottom: 1rpx solid #f0f0f0;
}

.id-scheme-list--pending .id-item-title {
  color: #999999;
}

.id-scheme-list--pending .id-item {
  padding-top: 24rpx;
  padding-bottom: 24rpx;
}

.id-scheme {
  margin-bottom: 16rpx;
  background-color: #ffffff;
}

.id-scheme--embedded {
  margin-bottom: 0;
  background-color: transparent;
}

.id-scheme--embedded .id-scheme-head {
  border-top: 1rpx solid #f0f0f0;
}

.id-scheme-head {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12rpx;
  padding: 24rpx 32rpx 16rpx;
  box-sizing: border-box;
}

.id-scheme-dot {
  width: 12rpx;
  height: 12rpx;
  border-radius: 50%;
  background-color: #1677ff;
  flex-shrink: 0;
}

.id-scheme-head-txt {
  font-size: 28rpx;
  font-weight: 600;
  color: #333333;
  line-height: 40rpx;
}

.id-scheme-body {
  overflow: hidden;
}

.id-item-wrap + .id-item-wrap .id-item {
  border-top: 1rpx solid #f0f0f0;
}

.id-item {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 24rpx;
  padding: 28rpx 32rpx;
  box-sizing: border-box;
}

.id-item--simple {
  justify-content: flex-start;
}

.id-item-title {
  flex: 1;
  min-width: 0;
  font-size: 28rpx;
  color: #333333;
  line-height: 40rpx;
  word-break: break-all;
}

.id-item-right {
  flex-shrink: 0;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12rpx;
}

.id-waveform-entry {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48rpx;
  height: 48rpx;
  flex-shrink: 0;
}

.id-waveform-entry--disabled {
  opacity: 0.45;
}

.id-waveform-icon {
  width: 36rpx;
  height: 36rpx;
}

.id-item-right-txt {
  font-size: 28rpx;
  line-height: 40rpx;
  white-space: nowrap;
}

.id-right--normal {
  color: #333333;
}

.id-right--minor {
  color: #1677ff;
}

.id-right--abnormal {
  color: #ff4d4f;
}

.id-right--value {
  color: #333333;
}

.id-right--placeholder {
  color: #cccccc;
}

.id-abnormal {
  margin: 0 32rpx 24rpx;
  padding: 24rpx;
  background-color: #f8f8f8;
  border-radius: 12rpx;
  box-sizing: border-box;
}

.id-abnormal-head {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.id-abnormal-title-wrap {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 8rpx;
  min-width: 0;
}

.id-abnormal-dot {
  width: 12rpx;
  height: 12rpx;
  border-radius: 50%;
  background-color: #ff4d4f;
  flex-shrink: 0;
}

.id-abnormal-title {
  font-size: 28rpx;
  font-weight: 500;
  color: #333333;
  line-height: 40rpx;
}

.id-treated-check {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 8rpx;
  flex-shrink: 0;
}

.id-treated-box {
  width: 32rpx;
  height: 32rpx;
  border: 2rpx solid #d9d9d9;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  background-color: #ffffff;
}

.id-treated-box--checked {
  border-color: #1677ff;
  background-color: #1677ff;
}

.id-treated-mark {
  font-size: 20rpx;
  color: #ffffff;
  line-height: 1;
}

.id-treated-label {
  font-size: 24rpx;
  color: #666666;
  line-height: 34rpx;
}

.id-hazard-row {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24rpx;
  margin-top: 24rpx;
  padding-top: 24rpx;
  border-top: 1rpx solid #eeeeee;
}

.id-hazard-row-label {
  flex-shrink: 0;
  font-size: 26rpx;
  color: #666666;
  line-height: 36rpx;
}

.id-hazard-row-value {
  flex: 1;
  min-width: 0;
  font-size: 26rpx;
  color: #333333;
  line-height: 36rpx;
  text-align: right;
  word-break: break-all;
}

.id-photo-list {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 12rpx;
}

.id-photo {
  width: 96rpx;
  height: 96rpx;
  border-radius: 8rpx;
  background-color: #eeeeee;
}

.id-audio-row {
  display: flex;
  flex-direction: row;
  justify-content: flex-end;
  margin-top: 20rpx;
}

.id-abnormal-textarea {
  width: 100%;
  min-height: 120rpx;
  margin-top: 20rpx;
  padding: 0;
  font-size: 28rpx;
  color: #333333;
  line-height: 40rpx;
  background-color: transparent;
  box-sizing: border-box;
}

.id-abnormal-placeholder {
  color: #cccccc;
  font-size: 28rpx;
}

.id-abnormal-actions {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 20rpx;
  margin-top: 20rpx;
}

.id-action-btn {
  flex: 1;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  height: 72rpx;
  border-radius: 36rpx;
  background-color: #e8f3ff;
  box-sizing: border-box;
}

.id-action-btn-txt {
  font-size: 26rpx;
  color: #1677ff;
  line-height: 36rpx;
}

.id-empty {
  padding: 40rpx 0;
  background-color: #ffffff;
}
</style>
