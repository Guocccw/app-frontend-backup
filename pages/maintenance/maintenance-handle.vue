<template>
  <app-page-shell
    :title="$t('device.maintHandleTitle')"
    page-class="maintenance-handle-page"
    header-class="maintenance-handle-header"
    nav-bg-color="#ffffff"
    nav-tint-color="#111111"
    @back="goBack"
  >
    <scroll-view scroll-y class="handle-scroll">
      <view class="task-panel">
        <view class="equipment-title">{{ equipmentTitle }}</view>
        <view class="info-row">
          <text class="info-label">{{ $t('device.maintDetailTaskNo') }}</text>
          <text class="info-value">{{ displayTask.code }}</text>
        </view>
        <view class="info-row clickable" @click="openFinishTimePicker">
          <text class="info-label required">{{ $t('device.inspectionFinishTime') }}</text>
          <text class="info-value">{{ finishTime }}</text>
          <uni-icons type="right" size="18" color="#b7b7b7" />
        </view>

        <view class="desc-field">
          <text class="desc-title">{{ $t('device.maintHandleCompleteDesc') }}</text>
          <textarea
            v-model="completeDesc"
            class="desc-textarea"
            :placeholder="$t('device.maintHandleCompleteDescPh')"
            placeholder-class="desc-placeholder"
            maxlength="500"
            auto-height
          />
        </view>

        <view class="quick-actions">
          <button class="quick-button" @click="chooseImage">
            <uni-icons type="camera-filled" size="18" color="#2378ff" />
            <text>{{ $t('device.maintHandlePhoto') }}</text>
          </button>
          <button v-if="!audioItem" class="quick-button" @click="recordVoice">
            <uni-icons type="mic-filled" size="18" color="#2378ff" />
            <text>{{ $t('device.maintHandleRecord') }}</text>
          </button>
        </view>

        <view v-if="audioItem" class="audio-chip" hover-class="audio-chip--hover" @tap.stop="playVoice">
          <view class="audio-icon">
            <uni-icons type="sound-filled" size="20" color="#2378ff" />
          </view>
          <view class="audio-wave">
            <view v-for="n in 12" :key="n" class="audio-wave-bar" />
          </view>
          <text class="audio-duration">{{ audioItem.duration }}</text>
          <view class="audio-play" @tap.stop="playVoice">
            <uni-icons :type="isAudioPlaying ? 'pause' : 'right'" size="15" color="#ffffff" />
          </view>
          <view class="audio-delete" @click.stop="deleteVoice">
            <uni-icons type="closeempty" size="15" color="#2378ff" />
          </view>
        </view>

        <view v-if="photos.length" class="photo-list">
          <view v-for="(photo, index) in photos" :key="photo.localKey || index" class="photo-item">
            <image class="photo-thumb" :src="photo.path" mode="aspectFill" @click="previewPhoto(index)" />
            <view class="photo-remove" @click.stop="removePhoto(index)">
              <uni-icons type="closeempty" size="14" color="#ffffff" />
            </view>
          </view>
        </view>
      </view>

      <view class="section-title">{{ $t('device.repairTaskMaintItemList') }}</view>

      <view v-if="maintItems.length" class="item-list">
        <view v-for="(item, index) in maintItems" :key="item.localKey || index" class="maint-item">
          <view class="item-row item-head">
            <view class="dot-label">
              <text class="blue-dot"></text>
              <text class="item-label">{{ $t('device.maintHandleItems') }}</text>
            </view>
            <text class="item-value">{{ item.name }}</text>
          </view>
          <view class="item-row">
            <text class="item-label">{{ $t('device.maintDetailPosition') }}</text>
            <text class="item-value">{{ item.part }}</text>
          </view>
          <view class="item-row">
            <text class="item-label">{{ $t('device.maintDetailLubePoints') }}</text>
            <text class="item-value">{{ item.pointCount }}</text>
          </view>
          <view
            v-for="(material, materialIndex) in item.materials"
            :key="material.localKey || materialIndex"
            class="material-row"
          >
            <text class="material-label">{{ $t('device.maintenance.materialIndex', { index: materialIndex + 1 }) }}</text>
            <view class="material-content">
              <text :class="['material-name', { muted: !material.name }]">{{ material.name || $t('common.pleaseSelect') }}</text>
              <input
                v-model="material.amount"
                class="material-dose-input"
                type="digit"
                :placeholder="material.unit ? $t('device.maintenance.quantityWithUnit', { unit: material.unit }) : $t('device.maintenance.inputQuantity')"
              />
            </view>
          </view>
        </view>
      </view>
      <view v-else class="empty-items">{{ $t('device.maintDetailNoItems') }}</view>

      <view class="bottom-spacer"></view>
    </scroll-view>

    <view class="bottom-bar">
      <button class="complete-button" :disabled="submitting" @click="completeTask">
        {{ submitting ? $t('device.maintHandleSubmitting') : $t('device.maintHandleCompleteBtn') }}
      </button>
    </view>

    <app-date-time-picker
      v-model:show="finishPickerShow"
      v-model="finishTime"
      mode="datetime"
      precision="second"
      value-type="string"
      format="YYYY-MM-DD HH:mm:ss"
      :max-date="Date.now()"
    />

    <custom-voice-input-popup
      :show="voicePopupShow"
      :title="$t('device.maintHandleRecord')"
      :show-text-section="false"
      :max-record-sec="0"
      @close="closeVoicePopup"
      @confirm="onVoicePopupConfirm"
    />
  </app-page-shell>
  <custom-global-modal />
</template>

<script setup>

import { useI18n } from 'vue-i18n';
import { computed, onUnmounted, ref } from 'vue';
import AppPageShell from '@/components/app-page-shell/app-page-shell.vue';
import { API } from '@/api';
import {
  AppDateTimePicker,
  formatDateValue,
  parseDateValue,
} from '@/components/common/date-picker';
import { uploadScanPhotos } from '@/pages/mine/scan/utils/scan-device.js';
import { uploadBugReportMedia } from '@/pages/hidden-danger-manage/utils/bug-report-attachment.js';
import { createVoiceInputRecorder } from '@/utils/voice-input-recorder.js';
const { t } = useI18n();

const taskId = ref('');
const rawTask = ref({});
const finishTime = ref(formatDateValue(Date.now(), 'YYYY-MM-DD HH:mm:ss'));
const completeDesc = ref('');
const photos = ref([]);
const maintItems = ref([]);
const submitting = ref(false);
const finishPickerShow = ref(false);
const voicePopupShow = ref(false);
const audioItem = ref(null);
const isAudioPlaying = ref(false);
const audioRecorder = createVoiceInputRecorder({
  onPlayStateChange: playing => {
    isAudioPlaying.value = playing;
  },
});

const displayTask = computed(() => normalizeTask(rawTask.value));
const equipmentTitle = computed(() => {
  const code = displayTask.value.equipmentCode;
  const name = displayTask.value.equipmentName;
  if (!code && !name) return '--';
  return code ? `[${code}]  ${name || '--'}` : name;
});
onLoad(options => {
  taskId.value = options?.id || '';
  loadDetail();
});

async function loadDetail() {
  if (!taskId.value) return;
  try {
    const res = await API.maintenance.getMaintTaskDetail(taskId.value);
    const detail = res.data;
    rawTask.value = detail;
    maintItems.value = normalizeTaskItems(detail);
  } catch (error) {
    console.warn('[待完工保养任务] 加载详情失败:', error);
    rawTask.value = {};
    maintItems.value = [];
    showNoticeModal({ title: t('device.maintDetailLoadFail'), icon: 'none' });
  }
}

function normalizeTask(task) {
  return {
    id: task.id,
    code: task.code || '--',
    equipmentCode: task.equipment?.code || '',
    equipmentName: task.equipment?.name || '--',
  };
}

function normalizeTaskItems(task) {
  const rows = task.taskItemList;
  if (!Array.isArray(rows)) return [];
  return rows.map((item, index) => {
    const maintItem = item.maintItem;
    const materials = item.taskMaterialList;
    return {
      localKey: item.id || `item-${index}`,
      raw: item,
      name: maintItem?.name || '--',
      part: item.lubriPosition || '--',
      pointCount: item.lubriPoint ?? '--',
      materials: normalizeMaterials(materials),
    };
  });
}

function normalizeMaterials(rows) {
  if (!Array.isArray(rows) || !rows.length) return [];
  return rows.map((row, index) => {
    const material = row.material;
    return {
      localKey: row.id || `material-${index}`,
      raw: row,
      name: material?.name || '',
      amount: getMaterialAmount(row),
      unit: material?.unit?.name || '',
    };
  });
}

function getMaterialAmount(row) {
  return row.realUsage ?? '';
}

function openFinishTimePicker() {
  finishPickerShow.value = true;
}

function chooseImage() {
  uni.chooseImage({
    count: 9,
    success: res => {
      const tempFiles = Array.isArray(res.tempFiles) ? res.tempFiles : [];
      const paths = tempFiles.length ? tempFiles.map(file => file.path || file.tempFilePath) : res.tempFilePaths || [];
      const selected = paths.filter(Boolean).map((path, index) => ({
        localKey: `${Date.now()}-${index}-${path}`,
        path,
        file: tempFiles[index] || null,
      }));
      photos.value = [...photos.value, ...selected].slice(0, 9);
    },
  });
}

function previewPhoto(index) {
  uni.previewImage({
    current: photos.value[index]?.path,
    urls: photos.value.map(item => item.path),
  });
}

function removePhoto(index) {
  photos.value.splice(index, 1);
}

function recordVoice() {
  if (audioItem.value) {
    showNoticeModal({ title: t('device.maintHandleDeleteVoiceFirst'), icon: 'none' });
    return;
  }
  voicePopupShow.value = true;
}

function closeVoicePopup() {
  voicePopupShow.value = false;
}

function onVoicePopupConfirm({ audioItem: nextAudioItem }) {
  if (nextAudioItem) {
    audioItem.value = nextAudioItem;
  }
  voicePopupShow.value = false;
}

function playVoice() {
  if (!audioItem.value?.url) return;
  audioRecorder.play(audioItem.value.url, audioItem.value.rawFilePath || '');
}

function deleteVoice() {
  uni.showModal({
    title: t('common.tip'),
    content: t('device.maintHandleConfirmDeleteVoice'),
    confirmColor: '#2378ff',
    success: res => {
      if (!res.confirm) return;
      audioRecorder.stopPlayback();
      isAudioPlaying.value = false;
      audioItem.value = null;
    },
  });
}

async function completeTask() {
  if (!taskId.value) {
    showNoticeModal({ title: t('device.maintHandleMissingTaskId'), icon: 'none' });
    return;
  }
  if (!finishTime.value) {
    showNoticeModal({ title: t('device.maintHandleSelectCompleteTime'), icon: 'none' });
    return;
  }
  submitting.value = true;
  try {
    const time = parseDateValue(finishTime.value, new Date()).getTime();
    const uploadedAttachments = photos.value.length
      ? await uploadScanPhotos(
          payload => API.maintenance.submitMaintanceComplete(payload),
          photos.value.map(item => item.path)
        )
      : [];
    await uploadBugReportMedia(
      payload => API.maintenance.submitMaintanceComplete(payload),
      { audio: audioItem.value }
    );
    if (audioItem.value?.attachment?.no) {
      uploadedAttachments.push(audioItem.value.attachment);
    }
    await API.maintenance.updateMaintTask(
      taskId.value,
      buildCompletePayload(time, uploadedAttachments)
    );
    showNoticeModal({ title: t('device.maintHandleCompleteSuccess'), icon: 'success' });
    setTimeout(() => uni.navigateBack(), 500);
  } catch (error) {
    console.error('[待完工保养任务] 完工失败:', error);
    showNoticeModal({ title: error?.message || error?.msg || t('device.maintHandleCompleteFail'), icon: 'none' });
  } finally {
    submitting.value = false;
  }
}

function buildCompletePayload(endTime, uploadedAttachments = []) {
  const attachmentPackage = rawTask.value.attachmentPackage;

  return {
    ...rawTask.value,
    id: rawTask.value.id,
    status: 'YIZHIXING',
    completeDesc: completeDesc.value,
    maintTaskEndDate: endTime,
    attachmentPackage: {
      ...attachmentPackage,
      attachments: [
        ...(attachmentPackage?.attachments || []),
        ...uploadedAttachments,
      ],
    },
    taskItemList: buildTaskItemListPayload(),
  };
}

function buildTaskItemListPayload() {
  const source = rawTask.value.taskItemList;
  if (!Array.isArray(source)) return [];
  return source.map((item, index) => {
    const editableItem = maintItems.value[index];
    return {
      ...item,
      // 对齐旧版完工接口：提交时将保养任务项标记为有效
      maintTaskItemValidStatus: 'YOUXIAO',
      taskMaterialList: buildTaskMaterialListPayload(item.taskMaterialList, editableItem?.materials || []),
      isOpenDetail: true,
    };
  });
}

function buildTaskMaterialListPayload(source, editableRows) {
  if (!Array.isArray(source)) return [];
  return source.map((row, index) => ({
    ...row,
    realUsage: String(editableRows[index]?.amount ?? '').trim(),
  }));
}

function goBack() {
  uni.navigateBack();
}

onUnmounted(() => {
  audioRecorder.destroy();
});
</script>

<style lang="scss" scoped>
:deep(.maintenance-handle-header) {
  padding-bottom: 0;
  background: #ffffff;
}

:deep(.uni-date-x) {
  position: fixed;
  left: -9999px;
  top: -9999px;
  width: 1px;
  height: 1px;
  overflow: hidden;
}

.handle-scroll {
  height: calc(100vh - var(--status-bar-height, 88rpx) - 88rpx);
  background: #f5f6f9;
}

.task-panel {
  background: #ffffff;
  padding: 64rpx 24rpx 22rpx;
}

.equipment-title {
  color: #333333;
  font-size: 30rpx;
  font-weight: 600;
  line-height: 42rpx;
  margin: 0 20rpx 24rpx;
}

.info-row {
  min-height: 96rpx;
  margin: 0 0 0 0;
  padding: 0 8rpx 0 0;
  border-bottom: 1rpx solid #eeeeee;
  display: flex;
  align-items: center;
}

.info-label,
.item-label,
.material-label {
  width: 210rpx;
  color: #777777;
  font-size: 28rpx;
  line-height: 40rpx;
}

.required::before {
  content: "*";
  color: #ff4d4f;
}

.info-value {
  flex: 1;
  color: #444444;
  font-size: 28rpx;
  line-height: 40rpx;
}

.clickable {
  cursor: pointer;
}

.desc-field {
  padding: 36rpx 0 0;
}

.desc-title {
  display: block;
  color: #777777;
  font-size: 28rpx;
  line-height: 40rpx;
  margin-bottom: 14rpx;
}

.desc-textarea {
  width: 100%;
  min-height: 112rpx;
  color: #444444;
  font-size: 28rpx;
  line-height: 44rpx;
}

:deep(.desc-placeholder) {
  color: #a6a6a6;
}

.quick-actions {
  display: flex;
  gap: 16rpx;
  margin-top: 28rpx;
}

.quick-button {
  height: 56rpx;
  min-width: 178rpx;
  margin: 0;
  padding: 0 18rpx;
  border: 0;
  border-radius: 30rpx;
  background: #eaf3ff;
  color: #2378ff;
  font-size: 28rpx;
  line-height: 56rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
}

.quick-button::after,
.complete-button::after {
  border: 0;
}

.audio-chip {
  width: 100%;
  max-width: 520rpx;
  height: 72rpx;
  margin-top: 20rpx;
  padding: 0 12rpx 0 16rpx;
  border-radius: 36rpx;
  background: #edf4ff;
  display: flex;
  align-items: center;
  gap: 12rpx;
  color: #2378ff;
  box-sizing: border-box;
}

.audio-chip--hover {
  opacity: 0.86;
}

.audio-icon {
  width: 44rpx;
  height: 44rpx;
  border-radius: 50%;
  background: #dceaff;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.audio-wave {
  flex: 1;
  min-width: 0;
  height: 32rpx;
  display: flex;
  align-items: center;
  gap: 4rpx;
  justify-content: space-between;
}

.audio-wave-bar {
  width: 4rpx;
  border-radius: 2rpx;
  background: #78a9f7;
  flex-shrink: 0;
}

.audio-wave-bar:nth-child(1),
.audio-wave-bar:nth-child(7) {
  height: 14rpx;
}

.audio-wave-bar:nth-child(2),
.audio-wave-bar:nth-child(9) {
  height: 24rpx;
}

.audio-wave-bar:nth-child(3),
.audio-wave-bar:nth-child(6),
.audio-wave-bar:nth-child(11) {
  height: 18rpx;
}

.audio-wave-bar:nth-child(4),
.audio-wave-bar:nth-child(8) {
  height: 28rpx;
}

.audio-wave-bar:nth-child(5),
.audio-wave-bar:nth-child(10),
.audio-wave-bar:nth-child(12) {
  height: 22rpx;
}

.audio-duration {
  min-width: 48rpx;
  color: #2378ff;
  font-size: 24rpx;
  line-height: 32rpx;
  text-align: right;
  white-space: nowrap;
  flex-shrink: 0;
}

.audio-play {
  width: 44rpx;
  height: 44rpx;
  border-radius: 50%;
  background: #2378ff;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.audio-delete {
  width: 44rpx;
  height: 44rpx;
  border-left: 1rpx solid #c8dcfb;
  padding-left: 8rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  flex-shrink: 0;
}

.photo-list {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
  margin-top: 24rpx;
}

.photo-item {
  position: relative;
  width: 132rpx;
  height: 132rpx;
  border-radius: 8rpx;
  overflow: hidden;
  background: #f5f6f9;
}

.photo-thumb {
  width: 100%;
  height: 100%;
  display: block;
}

.photo-remove {
  position: absolute;
  top: 6rpx;
  right: 6rpx;
  width: 32rpx;
  height: 32rpx;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
}

.section-title {
  height: 92rpx;
  padding: 0 24rpx;
  display: flex;
  align-items: center;
  color: #222222;
  font-size: 28rpx;
  font-weight: 600;
  background: #f5f6f9;
}

.item-list {
  background: #ffffff;
}

.empty-items {
  padding: 48rpx 24rpx;
  background: #ffffff;
  color: #999999;
  font-size: 28rpx;
  text-align: center;
}

.maint-item {
  padding: 0 24rpx;
  background: #ffffff;
}

.maint-item + .maint-item {
  border-top: 1rpx solid #eeeeee;
}

.item-row {
  min-height: 96rpx;
  border-bottom: 1rpx solid #eeeeee;
  display: flex;
  align-items: center;
}

.item-head {
  border-bottom-color: #eeeeee;
}

.dot-label {
  width: 210rpx;
  display: flex;
  align-items: center;
}

.blue-dot {
  width: 12rpx;
  height: 12rpx;
  margin-right: 6rpx;
  border-radius: 50%;
  background: #1688ff;
}

.item-value {
  flex: 1;
  color: #666666;
  font-size: 28rpx;
  line-height: 40rpx;
}

.material-row {
  padding: 22rpx 0 24rpx;
  border-bottom: 1rpx solid #eeeeee;
}

.material-label {
  display: block;
  margin-bottom: 22rpx;
}

.material-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-left: 8rpx;
}

.material-name {
  color: #444444;
  font-size: 28rpx;
  line-height: 40rpx;
}

.material-dose-input {
  width: 220rpx;
  height: 48rpx;
  color: #444444;
  font-size: 28rpx;
  line-height: 48rpx;
  text-align: right;
}

.material-name.muted {
  color: #a6a6a6;
}

.bottom-spacer {
  height: 236rpx;
}

.bottom-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 20;
  padding: 28rpx 24rpx calc(28rpx + env(safe-area-inset-bottom));
  background: #ffffff;
  box-shadow: 0 -8rpx 20rpx rgba(0, 0, 0, 0.04);
  box-sizing: border-box;
  pointer-events: auto;
}

.complete-button {
  position: relative;
  z-index: 1;
  height: 86rpx;
  border-radius: 6rpx;
  background: #2378ff;
  color: #ffffff;
  font-size: 30rpx;
  line-height: 86rpx;
}

.complete-button[disabled] {
  opacity: 0.7;
}
</style>
