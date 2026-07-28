<template>
  <view
    class="id-scheme-list"
    :class="{
      'id-scheme-list--embedded': embedded,
      'id-scheme-list--pending': simpleList,
      'id-scheme-list--editable': editable,
      'id-scheme-list--readonly': readOnly && !editable && !simpleList,
    }"
  >
    <view
      v-for="task in tasks"
      :key="task.id || task.patrolSchemeName"
      class="id-scheme"
      :class="{ 'id-scheme--embedded': embedded }"
    >
      <view class="id-scheme-head">
        <view class="id-scheme-dot" />
        <text class="id-scheme-head-txt">{{ task.patrolSchemeName }}</text>
      </view>

      <view class="id-scheme-body">
        <template v-if="editable">
          <view
            v-for="group in getPositionGroups(task)"
            :key="`${task.id}-${group.position || 'default'}`"
            class="id-position-group"
          >
            <view v-if="group.position" class="id-position-head">
              <text class="id-position-title">{{ group.position }}</text>
            </view>
            <inspection-detail-item-editor
              v-for="item in group.items"
              :key="item.id"
              :item="item"
              :is-s60="isS60"
              :is-recording="isRecording"
              :recording-item-id="recordingItemId"
              @open-select="$emit('open-select', $event)"
              @fetch-opc="$emit('fetch-opc', $event)"
              @measure-main="$emit('measure-main', $event)"
              @measure-action="$emit('measure-action', $event)"
              @input-change="(...args) => $emit('input-change', ...args)"
              @input-blur="$emit('input-blur', $event)"
              @toggle-treated="$emit('toggle-treated', $event)"
              @choose-photo="$emit('choose-photo', $event)"
              @remove-photo="(...args) => $emit('remove-photo', ...args)"
              @remove-audio="$emit('remove-audio', $event)"
              @preview-photos="(...args) => $emit('preview-photos', ...args)"
              @play-audio="$emit('play-audio', $event)"
              @audio-press-start="$emit('audio-press-start', $event)"
              @audio-press-end="$emit('audio-press-end')"
              @audio-press-cancel="$emit('audio-press-cancel')"
              @switch-select="$emit('switch-select', $event)"
            />
          </view>
        </template>

        <template v-else>
          <!-- 只读/待检预览：按部位分组；待检仅项目名，无输入与实际值 -->
          <view
            v-for="group in getDisplayPositionGroups(task)"
            :key="`${task.id}-${group.position || 'default'}`"
            class="id-position-group"
          >
            <view v-if="group.position" class="id-position-head">
              <text class="id-position-title">{{ group.position }}</text>
            </view>
            <view
              v-for="item in group.items"
              :key="item.id"
              class="id-item-wrap"
            >
              <view
                class="id-item"
                :class="{
                  'id-item--simple': simpleList,
                  'id-item--readonly': readOnly && !editable && !simpleList,
                }"
              >
                <text class="id-item-title">{{ item.itemName }}</text>
                <view v-if="!simpleList" class="id-item-right">
                  <view
                    v-if="item.showWaveformAction"
                    class="id-waveform-entry"
                    @click.stop="emitViewWaveform(item, task)"
                  >
                    <text class="id-waveform-entry-txt">{{
                      item.waveformEntryLabel
                    }}</text>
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

              <view v-if="!simpleList && item.guide" class="id-item-guide">
                <text class="id-item-guide-txt">
                  {{ $t('inspectionTask.detailItemGuide') }}：{{ item.guide }}
                </text>
              </view>

              <view
                v-if="!simpleList && item.showAbnormalPanel"
                class="id-abnormal"
              >
                <view class="id-abnormal-head">
                  <view class="id-abnormal-title-wrap">
                    <view class="id-abnormal-dot" />
                    <text class="id-abnormal-title">
                      {{ $t('inspectionTask.detailHazardInfo') }}
                    </text>
                  </view>
                  <view class="id-treated-check">
                    <view
                      class="id-treated-box"
                      :class="{
                        'id-treated-box--checked': item.isTreatedOnSite,
                      }"
                    >
                      <text
                        v-if="item.isTreatedOnSite"
                        class="id-treated-mark"
                        >✓</text
                      >
                    </view>
                    <text class="id-treated-label">
                      {{ $t('inspectionTask.detailTreatedOnSite') }}
                    </text>
                  </view>
                </view>

                <template v-if="item.hasHazardContent">
                  <view
                    v-if="item.photoUrls.length"
                    class="id-hazard-row id-hazard-row--photos"
                  >
                    <text class="id-hazard-row-label">
                      {{ $t('inspectionTask.detailHazardPhotos') }}
                    </text>
                    <!-- 缩略图横滑，最多 3 张 -->
                    <scroll-view
                      scroll-x
                      class="id-photo-scroll"
                      :show-scrollbar="false"
                      enable-flex
                    >
                      <view class="id-photo-list">
                        <image
                          v-for="(photo, photoIndex) in item.photoUrls"
                          :key="`${item.id}-photo-${photoIndex}`"
                          class="id-photo"
                          :src="photo"
                          mode="aspectFill"
                          @click="
                            $emit('preview-photos', item.photoUrls, photoIndex)
                          "
                        />
                      </view>
                    </scroll-view>
                  </view>

                  <view v-if="item.treatDesc" class="id-hazard-row">
                    <text class="id-hazard-row-label">
                      {{ $t('inspectionTask.detailHazardRemark') }}
                    </text>
                    <text class="id-hazard-row-value">{{ item.treatDesc }}</text>
                  </view>

                  <view v-if="item.audioList.length" class="id-audio-row">
                    <inspection-detail-audio-chip
                      v-for="audio in item.audioList"
                      :key="audio.id || audio.url"
                      :audio="audio"
                      @play="$emit('play-audio', audio)"
                    />
                  </view>
                </template>
              </view>
            </view>
          </view>
        </template>

        <view v-if="showLossEditor" class="id-loss-editor">
          <view class="id-loss-row">
            <text class="id-loss-label">{{
              $t('inspectionTask.detailLossExplainerLabel')
            }}</text>
            <text class="id-loss-value">{{ lossExplainerName(task) }}</text>
          </view>
          <textarea
            class="id-loss-textarea"
            :value="task.lossDesc || ''"
            :placeholder="$t('common.maxLength200')"
            placeholder-class="id-loss-placeholder"
            maxlength="1000"
            @input="onLossDescInput(task, $event)"
          />
        </view>
      </view>
    </view>

    <view v-if="!tasks.length" class="id-empty">
      <u-empty
        mode="list"
        :text="$t('inspectionTask.detailEmptyItems')"
        margin-top="40"
      />
    </view>
  </view>
</template>

<script setup>
import InspectionDetailAudioChip from './inspection-detail-audio-chip.vue';
import InspectionDetailItemEditor from './inspection-detail-item-editor.vue';
import { groupPatrolItemsByPosition } from '../utils/inspection-task-sort.js';

const props = defineProps({
  tasks: { type: Array, default: () => [] },
  normalizedTasks: { type: Array, default: () => [] },
  readOnly: { type: Boolean, default: true },
  editable: { type: Boolean, default: false },
  simpleList: { type: Boolean, default: false },
  embedded: { type: Boolean, default: false },
  showLossEditor: { type: Boolean, default: false },
  isS60: { type: Boolean, default: false },
  isRecording: { type: Boolean, default: false },
  recordingItemId: { type: [String, Number], default: '' },
});

const emit = defineEmits([
  'preview-photos',
  'play-audio',
  'view-waveform',
  'open-select',
  'fetch-opc',
  'measure-main',
  'measure-action',
  'input-change',
  'input-blur',
  'toggle-treated',
  'choose-photo',
  'remove-photo',
  'remove-audio',
  'audio-press-start',
  'audio-press-end',
  'audio-press-cancel',
  'switch-select',
  'loss-desc-change',
]);

function displayItems(task) {
  const normalized = props.normalizedTasks.find(row => row.id === task.id);
  return normalized?.items || [];
}

function getPositionGroups(task) {
  return groupPatrolItemsByPosition(task?.taskItemList || []);
}

/** 只读/待检预览列表：规范化项按部位分组 */
function getDisplayPositionGroups(task) {
  return groupPatrolItemsByPosition(displayItems(task));
}

function emitViewWaveform(item, task) {
  if (!item?.showWaveformAction) return;
  emit('view-waveform', { item, task });
}

function lossExplainerName(task) {
  return task?.lossAccount?.personName || task?.lossAccount?.name || '--';
}

function onLossDescInput(task, event) {
  task.lossDesc = event?.detail?.value ?? '';
  emit('loss-desc-change', task);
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

.id-scheme-list--readonly {
  padding-bottom: calc(32rpx + env(safe-area-inset-bottom));
}

.id-scheme-list--readonly .id-scheme-head {
  padding-top: 28rpx;
  padding-bottom: 20rpx;
  border-bottom: 1rpx solid $uni-bg-color-hover;
}

.id-scheme-list--readonly .id-item {
  align-items: flex-start;
  padding: 28rpx 32rpx 8rpx;
}

.id-scheme-list--readonly .id-item-guide {
  padding: 0 32rpx 24rpx;
}

.id-scheme-list--readonly .id-item-right-txt {
  font-size: 28rpx;
  color: $textColor;
}

.id-scheme-list--pending {
  padding-bottom: 32rpx;
}

.id-scheme-list--pending .id-scheme-head {
  border-bottom: 1rpx solid $uni-bg-color-hover;
}

.id-scheme-list--pending .id-item-title {
  color: $textColor;
}

.id-scheme-list--pending .id-item {
  padding: 28rpx 32rpx;
}

.id-scheme-list--pending .id-position-head {
  padding: 16rpx 32rpx 8rpx;
}

.id-scheme-list--editable .id-item-editor + .id-item-editor {
  border-top: 1rpx solid $uni-bg-color-hover;
}

.id-position-group + .id-position-group {
  margin-top: 8rpx;
}

.id-position-head {
  padding: 16rpx 24rpx 8rpx;
  background-color: $uni-bg-color-grey;
}

.id-position-title {
  font-size: 28rpx;
  font-weight: 600;
  color: $selectColor;
}

.id-scheme {
  margin-bottom: 16rpx;
  background-color: $appLightBgColor;
}

.id-scheme--embedded {
  margin-bottom: 0;
  background-color: transparent;
}

.id-scheme--embedded .id-scheme-head {
  border-top: 1rpx solid $uni-bg-color-hover;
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
  background-color: $mainColor;
  flex-shrink: 0;
}

.id-scheme-head-txt {
  font-size: 28rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 40rpx;
}

.id-scheme-body {
  overflow: hidden;
}

.id-item-wrap + .id-item-wrap .id-item {
  border-top: 1rpx solid $uni-bg-color-hover;
}

.id-item {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 24rpx;
  padding: 28rpx 32rpx 12rpx;
  box-sizing: border-box;
}

.id-item--simple {
  justify-content: flex-start;
  padding-top: 24rpx;
  padding-bottom: 24rpx;
}

.id-item-title {
  flex: 1;
  min-width: 0;
  font-size: 28rpx;
  color: $textColor;
  line-height: 40rpx;
  word-break: break-all;
}

.id-item-guide {
  padding: 0 32rpx 20rpx;
}

.id-item-guide-txt {
  font-size: 24rpx;
  color: $textLighterColor;
  line-height: 34rpx;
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
  flex-shrink: 0;
}

.id-waveform-entry-txt {
  font-size: 28rpx;
  line-height: 40rpx;
  color: $mainColor;
  white-space: nowrap;
}

.id-item-right-txt {
  font-size: 28rpx;
  line-height: 40rpx;
  white-space: nowrap;
}

.id-right--normal {
  color: $textColor;
}

.id-right--minor {
  color: $uni-color-warning;
}

.id-right--abnormal {
  color: $errorColor;
}

.id-right--value {
  color: $textColor;
}

.id-right--placeholder {
  color: $disabledColor;
}

.id-abnormal {
  margin: 0 32rpx 24rpx;
  padding: 24rpx;
  background-color: $uni-bg-color-grey;
  border-radius: 12rpx;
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
}

.id-abnormal-dot {
  width: 12rpx;
  height: 12rpx;
  border-radius: 50%;
  background-color: $errorColor;
}

.id-abnormal-title {
  font-size: 28rpx;
  font-weight: 500;
  color: $textColor;
}

.id-treated-check {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 8rpx;
}

.id-treated-box {
  width: 32rpx;
  height: 32rpx;
  border: 2rpx solid $disabledColor;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: $appLightBgColor;
}

.id-treated-box--checked {
  border-color: $mainColor;
  background-color: $mainColor;
}

.id-treated-mark {
  font-size: 20rpx;
  color: $appLightBgColor;
}

.id-treated-label {
  font-size: 24rpx;
  color: $selectColor;
}

.id-hazard-row {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24rpx;
  margin-top: 24rpx;
  padding-top: 24rpx;
  border-top: 1rpx solid $borderLightColor;
}

.id-hazard-row--photos {
  align-items: center;
}

.id-hazard-row-label {
  flex-shrink: 0;
  font-size: 26rpx;
  color: $selectColor;
}

.id-hazard-row-value {
  flex: 1;
  min-width: 0;
  font-size: 26rpx;
  color: $textColor;
  text-align: right;
  word-break: break-all;
}

.id-photo-scroll {
  flex: 1;
  min-width: 0;
  white-space: nowrap;
}

.id-photo-list {
  display: inline-flex;
  flex-direction: row;
  flex-wrap: nowrap;
  justify-content: flex-end;
  gap: 16rpx;
  padding: 4rpx 0;
  box-sizing: border-box;
}

.id-photo {
  flex-shrink: 0;
  width: 120rpx;
  height: 120rpx;
  border-radius: 8rpx;
  background-color: $borderLightColor;
}

.id-audio-row {
  display: flex;
  flex-direction: row;
  justify-content: flex-end;
  margin-top: 20rpx;
}

.id-loss-editor {
  padding: 0 32rpx 24rpx;
}

.id-loss-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 0;
  border-top: 1rpx solid $uni-bg-color-hover;
}

.id-loss-label {
  font-size: 28rpx;
  color: $selectColor;
}

.id-loss-value {
  font-size: 28rpx;
  color: $textColor;
}

.id-loss-textarea {
  width: 100%;
  min-height: 160rpx;
  font-size: 28rpx;
  color: $textColor;
  line-height: 40rpx;
}

.id-loss-placeholder {
  color: $disabledColor;
}

.id-empty {
  padding: 40rpx 0;
  background-color: $appLightBgColor;
}
</style>

