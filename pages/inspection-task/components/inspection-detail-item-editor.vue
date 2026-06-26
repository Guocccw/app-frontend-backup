<template>
  <view class="id-item-editor">
    <view class="id-item-editor-row">
      <view class="id-item-editor-main">
        <text class="id-item-editor-title">{{ itemTitle }}</text>
        <text v-if="item.guide" class="id-item-editor-guide">
          {{ $t('inspectionTask.detail.itemGuide') }}：{{ item.guide }}
        </text>
      </view>

      <view class="id-item-editor-right">
        <view v-if="isBinarySelect" class="id-binary-wrap">
          <switch
            class="id-item-switch"
            :checked="item.patrolDecide !== 'NORMAL'"
            color="#FA5454"
            @change="onSwitchChange"
          />
          <text
            v-if="decideText"
            class="id-decide-text id-decide-text--inline"
            :class="decideClass"
          >
            {{ decideText }}
          </text>
        </view>

        <view
          v-else-if="isSelectItem"
          class="id-item-value-wrap"
          hover-class="id-item-value-wrap--hover"
          :hover-stay-time="100"
          @click="$emit('open-select', item)"
        >
          <text class="id-item-value" :class="valueClass">{{
            displayValue
          }}</text>
          <u-icon
            name="arrow-right"
            size="28rpx"
            :color="INSPECTION_TASK_THEME.iconHint"
          />
        </view>

        <view v-else-if="isOpcItem || isMeasureItem" class="id-readonly-wrap">
          <view
            class="id-readonly-input"
            hover-class="id-readonly-input--hover"
            :hover-stay-time="100"
            @click="handleReadonlyTap"
          >
            <text class="id-readonly-text" :class="valueClass">{{
              displayValue
            }}</text>
          </view>
          <view
            v-if="showActionButton"
            class="id-refresh-btn"
            hover-class="id-refresh-btn--hover"
            :hover-stay-time="100"
            @click.stop="handleActionTap"
          >
            <text class="id-refresh-btn-txt">{{ actionButtonText }}</text>
          </view>
        </view>

        <input
          v-else-if="isInputItem"
          class="id-item-input"
          :type="isNumberInput ? 'digit' : 'text'"
          :value="item.patrolValue || ''"
          :placeholder="$t('inspectionTask.detail.inputPlaceholder')"
          placeholder-class="id-item-input-placeholder"
          @input="onInput"
          @blur="onBlur"
        />

        <text
          v-if="showDecideText && !isBinarySelect"
          class="id-decide-text"
          :class="decideClass"
        >
          {{ decideText }}
        </text>
      </view>
    </view>

    <view v-if="showAbnormalPanel" class="id-bug-panel">
      <view class="id-bug-head">
        <view class="id-bug-title-wrap">
          <view class="id-bug-dot" />
          <text class="id-bug-title">{{
            $t('inspectionTask.detail.hazardInfo')
          }}</text>
        </view>
        <view class="id-treated-check" @click="$emit('toggle-treated', item)">
          <view
            class="id-treated-box"
            :class="{ 'id-treated-box--checked': isTreatedOnSite }"
          >
            <text v-if="isTreatedOnSite" class="id-treated-mark">✓</text>
          </view>
          <text class="id-treated-label">{{
            $t('inspectionTask.detail.treatedOnSite')
          }}</text>
        </view>
      </view>

      <textarea
        class="id-bug-textarea"
        :value="item.treatDesc || ''"
        :placeholder="$t('inspectionTask.detail.completionPlaceholder')"
        placeholder-class="id-bug-placeholder"
        maxlength="200"
        :show-confirm-bar="false"
        @input="onTreatDescInput"
      />

      <view
        v-if="item.localAudio?.url || localPhotos.length"
        class="id-bug-media"
      >
        <view v-if="item.localAudio?.url" class="id-audio-wrap">
          <inspection-detail-audio-chip
            :audio="localAudioView"
            @play="$emit('play-audio', item.localAudio)"
          />
          <view
            class="id-photo-remove"
            @click.stop="$emit('remove-audio', item)"
          >
            <u-icon
              name="close"
              size="18rpx"
              :color="INSPECTION_TASK_THEME.iconInverse"
            />
          </view>
        </view>
        <view v-if="localPhotos.length" class="id-photo-list">
          <view
            v-for="(photo, photoIndex) in localPhotos"
            :key="`${item.id}-photo-${photoIndex}`"
            class="id-photo-item"
          >
            <image
              class="id-photo-thumb"
              :src="photo"
              mode="aspectFill"
              @click="$emit('preview-photos', localPhotos, photoIndex)"
            />
            <view
              class="id-photo-remove"
              @click.stop="$emit('remove-photo', item, photoIndex)"
            >
              <u-icon
                name="close"
                size="18rpx"
                :color="INSPECTION_TASK_THEME.iconInverse"
              />
            </view>
          </view>
        </view>
      </view>

      <view class="id-media-actions">
        <view
          v-if="localPhotos.length < 3"
          class="id-media-btn"
          hover-class="id-media-btn--hover"
          :hover-stay-time="100"
          @click="$emit('choose-photo', item)"
        >
          <u-icon
            name="camera-fill"
            size="30rpx"
            :color="INSPECTION_TASK_THEME.iconPrimary"
          />
          <text class="id-media-btn-txt">{{
            $t('inspectionTask.detail.uploadPhoto')
          }}</text>
        </view>
        <view
          v-if="!item.localAudio?.url"
          class="id-media-btn"
          hover-class="id-media-btn--hover"
          :hover-stay-time="100"
          @touchstart.stop.prevent="$emit('audio-press-start', item)"
          @touchend.stop.prevent="$emit('audio-press-end')"
          @touchcancel.stop.prevent="$emit('audio-press-cancel')"
        >
          <u-icon
            name="mic"
            size="30rpx"
            :color="INSPECTION_TASK_THEME.iconPrimary"
          />
          <text class="id-media-btn-txt">
            {{
              isRecording && recordingItemId === item.id
                ? $t('inspectionTask.detail.recording')
                : $t('inspectionTask.detail.voiceInput')
            }}
          </text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { INSPECTION_TASK_THEME } from '../utils/inspection-task-theme.js';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import InspectionDetailAudioChip from './inspection-detail-audio-chip.vue';
import {
  getDecideText,
  getItemTitle,
  getSelectOptions,
  hasValue,
  isAbnormalItem,
  isInputItem,
  isMeasureItem,
  isNumberInput,
  isOpcItem,
  isSelectItem,
  isTemperatureItem,
  isVibrationItem,
} from '../utils/inspection-patrol-executor.js';

const { t } = useI18n();

const props = defineProps({
  item: { type: Object, required: true },
  isS60: { type: Boolean, default: false },
  isRecording: { type: Boolean, default: false },
  recordingItemId: { type: [String, Number], default: '' },
});

const emit = defineEmits([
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
  'preview-photos',
  'play-audio',
  'audio-press-start',
  'audio-press-end',
  'audio-press-cancel',
  'switch-select',
]);

const itemTitle = computed(() =>
  getItemTitle(props.item, { includePosition: false })
);
const localPhotos = computed(() => props.item.localPhotos || []);
const isBinarySelect = computed(
  () => isSelectItem(props.item) && getSelectOptions(props.item).length === 2
);
const showActionButton = computed(() => {
  if (isOpcItem(props.item)) return true;
  return (
    (isTemperatureItem(props.item) && props.isS60) ||
    isVibrationItem(props.item)
  );
});
const actionButtonText = computed(() => {
  if (isOpcItem(props.item)) return t('inspectionTask.detail.refreshOpc');
  if (isTemperatureItem(props.item) && props.isS60) {
    return t('inspectionTask.detail.thermalAction');
  }
  if (isVibrationItem(props.item)) return t('inspectionTask.detail.moreAction');
  return t('inspectionTask.detail.refreshOpc');
});
const displayValue = computed(() => {
  if (hasValue(props.item.patrolValue)) return props.item.patrolValue;
  if (isSelectItem(props.item))
    return t('inspectionTask.detail.selectPlaceholder');
  if (isOpcItem(props.item)) return t('inspectionTask.detail.opcPlaceholder');
  if (isTemperatureItem(props.item)) {
    return t('inspectionTask.detail.tempPlaceholder');
  }
  if (isVibrationItem(props.item)) {
    return t('inspectionTask.detail.vibrationPlaceholder');
  }
  return t('inspectionTask.detail.inputPlaceholder');
});
const decideText = computed(() => getDecideText(props.item.patrolDecide));
const showDecideText = computed(
  () => !!decideText.value && !isBinarySelect.value
);
const showAbnormalPanel = computed(() => isAbnormalItem(props.item));
const isTreatedOnSite = computed(() => props.item.submitStatus === 'TREATED');
const localAudioView = computed(() => ({
  durationText: props.item.localAudio?.duration || '60"',
}));

const valueClass = computed(() => ({
  'id-item-value--muted': !props.item.patrolValue,
  'id-item-value--normal': props.item.patrolDecide === 'NORMAL',
  'id-item-value--light': props.item.patrolDecide === 'LIGHT',
  'id-item-value--serival': props.item.patrolDecide === 'SERIVAL',
}));

const decideClass = computed(() => ({
  'id-decide-text--normal': props.item.patrolDecide === 'NORMAL',
  'id-decide-text--light': props.item.patrolDecide === 'LIGHT',
  'id-decide-text--serival': props.item.patrolDecide === 'SERIVAL',
}));

function handleReadonlyTap() {
  if (isMeasureItem(props.item)) {
    emit('measure-main', props.item);
  }
}

function handleActionTap() {
  if (isOpcItem(props.item)) {
    emit('fetch-opc', props.item);
    return;
  }
  if (showActionButton.value) {
    emit('measure-action', props.item);
  }
}

function onSwitchChange() {
  emit('switch-select', props.item);
}

function onInput(event) {
  emit('input-change', props.item, event?.detail?.value ?? '');
}

function onBlur() {
  emit('input-blur', props.item);
}

function onTreatDescInput(event) {
  props.item.treatDesc = event?.detail?.value ?? '';
}
</script>

<style lang="scss" scoped>
.id-item-editor-row {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  gap: 20rpx;
  padding: 28rpx 32rpx;
  box-sizing: border-box;
}

.id-item-editor-main {
  flex: 1;
  min-width: 0;
}

.id-item-editor-title {
  display: block;
  font-size: 28rpx;
  color: $textColor;
  line-height: 40rpx;
  word-break: break-all;
}

.id-item-editor-guide {
  display: block;
  margin-top: 8rpx;
  font-size: 24rpx;
  color: $textLighterColor;
  line-height: 34rpx;
  word-break: break-all;
}

.id-item-editor-right {
  flex-shrink: 0;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12rpx;
  max-width: 52%;
}

.id-item-switch {
  transform: scale(0.82);
}

.id-item-value-wrap {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 4rpx;
  min-width: 0;
}

.id-item-value-wrap--hover {
  opacity: 0.88;
}

.id-item-value {
  max-width: 180rpx;
  font-size: 26rpx;
  line-height: 36rpx;
  text-align: right;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.id-item-value--muted {
  color: $disabledColor;
}

.id-item-value--normal {
  color: $textColor;
}

.id-item-value--light {
  color: $uni-color-warning;
}

.id-item-value--serival {
  color: $errorColor;
}

.id-binary-wrap {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 8rpx;
}

.id-readonly-wrap {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 8rpx;
  min-width: 0;
}

.id-readonly-input {
  min-width: 120rpx;
  max-width: 180rpx;
  min-height: 56rpx;
  padding: 0 16rpx;
  border: 1rpx solid $borderLightColor;
  border-radius: 8rpx;
  background-color: $uni-bg-color-grey;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  box-sizing: border-box;
}

.id-readonly-text {
  width: 100%;
  font-size: 26rpx;
  line-height: 36rpx;
  text-align: right;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.id-readonly-input--hover,
.id-refresh-btn--hover {
  opacity: 0.88;
}

.id-refresh-btn {
  flex-shrink: 0;
  padding: 0 12rpx;
  height: 48rpx;
  border-radius: 24rpx;
  background-color: rgba($mainColor, 0.08);
  display: flex;
  align-items: center;
  justify-content: center;
}

.id-refresh-btn-txt {
  font-size: 22rpx;
  color: $mainColor;
  white-space: nowrap;
}

.id-item-input {
  width: 180rpx;
  font-size: 26rpx;
  color: $textColor;
  text-align: right;
}

.id-item-input-placeholder {
  color: $disabledColor;
  font-size: 26rpx;
}

.id-measure-btn {
  padding: 0 12rpx;
  height: 48rpx;
  border-radius: 24rpx;
  background-color: rgba($mainColor, 0.08);
  display: flex;
  align-items: center;
  justify-content: center;
}

.id-measure-btn-txt {
  font-size: 22rpx;
  color: $mainColor;
}

.id-measure-btn--hover {
  opacity: 0.88;
}

.id-decide-text {
  font-size: 24rpx;
  white-space: nowrap;
}

.id-decide-text--normal {
  color: $mainColor;
}

.id-decide-text--light {
  color: $uni-color-warning;
}

.id-decide-text--serival {
  color: $errorColor;
}

.id-decide-text--inline {
  font-size: 24rpx;
}

.id-bug-panel {
  margin: 0 32rpx 24rpx;
  padding: 24rpx;
  background-color: $uni-bg-color-grey;
  border-radius: 12rpx;
  box-sizing: border-box;
}

.id-bug-head {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.id-bug-title-wrap {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 8rpx;
}

.id-bug-dot {
  width: 12rpx;
  height: 12rpx;
  border-radius: 50%;
  background-color: $errorColor;
}

.id-bug-title {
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

.id-bug-textarea {
  width: 100%;
  min-height: 120rpx;
  margin-top: 20rpx;
  font-size: 28rpx;
  color: $textColor;
  line-height: 40rpx;
}

.id-bug-placeholder {
  color: $disabledColor;
}

.id-bug-media {
  margin-top: 20rpx;
}

.id-audio-wrap {
  position: relative;
  display: inline-block;
}

.id-photo-list {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: 12rpx;
  margin-top: 16rpx;
}

.id-photo-item {
  position: relative;
  width: 96rpx;
  height: 96rpx;
}

.id-photo-thumb {
  width: 100%;
  height: 100%;
  border-radius: 8rpx;
  background-color: $borderLightColor;
}

.id-photo-remove {
  position: absolute;
  top: -8rpx;
  right: -8rpx;
  width: 28rpx;
  height: 28rpx;
  border-radius: 50%;
  background-color: $uni-bg-color-mask;
  display: flex;
  align-items: center;
  justify-content: center;
}

.id-media-actions {
  display: flex;
  flex-direction: row;
  gap: 20rpx;
  margin-top: 20rpx;
}

.id-media-btn {
  flex: 1;
  height: 72rpx;
  border-radius: 36rpx;
  background-color: rgba($mainColor, 0.08);
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
}

.id-media-btn-txt {
  font-size: 26rpx;
  color: $mainColor;
}

.id-media-btn--hover {
  opacity: 0.88;
}
</style>

