<template>
  <app-page-shell :title="pageTitle" page-class="maintenance-detail-page" header-class="maintenance-detail-header"
    nav-bg-color="#ffffff" nav-tint-color="#111111" @back="goBack">
    <scroll-view scroll-y class="detail-scroll">
      <view class="task-panel">
        <image v-if="showOverdueStamp" class="detail-overdue-stamp" :src="MAINTENANCE_OVERDUE_STAMP_SRC"
          mode="aspectFit" />
        <view class="equipment-line">
          <text class="equipment-title">{{ equipmentTitle }}</text>
          <text :class="['status-tag', `status-tag--${statusClass}`]">{{ statusText }}</text>
        </view>

        <view class="info-row">
          <text class="info-label">{{ $t('device.maintDetailTaskNo') }}</text>
          <text class="info-value">{{ displayTask.code }}</text>
        </view>
        <view class="info-row">
          <text class="info-label">{{ $t('device.maintDetailDesc') }}</text>
          <text class="info-value">{{ displayTask.maintDesc }}</text>
        </view>
        <view class="info-row">
          <text class="info-label">{{ $t('device.inspectionPlannedTime') }}</text>
          <text class="info-value">{{ displayTask.planTime }}</text>
        </view>
        <view class="info-row">
          <text class="info-label">{{ $t('device.inspectionFinishTime') }}</text>
          <text class="info-value">{{ displayTask.finishTime }}</text>
        </view>

        <view class="complete-block">
          <text class="info-label">{{ $t('device.repairBatchCompleteDesc') }}</text>
          <view class="complete-content">
            <text class="complete-desc">{{ displayTask.completeDesc }}</text>
            <view v-if="audioList.length" class="audio-list">
              <view
                v-for="(audio, index) in audioList"
                :key="audio.localKey || index"
                class="audio-chip"
                hover-class="audio-chip--hover"
                @tap.stop="playAudio(audio)"
              >
                <view class="audio-icon">
                  <uni-icons type="sound-filled" size="20" color="#2378ff" />
                </view>
                <view class="audio-wave">
                  <view v-for="n in 12" :key="n" class="audio-wave-bar" />
                </view>
                <text class="audio-duration">{{ audio.duration }}</text>
                <view class="audio-play">
                  <uni-icons
                    :type="currentAudioKey === audio.localKey && isAudioPlaying ? 'pause' : 'right'"
                    size="15"
                    color="#ffffff"
                  />
                </view>
              </view>
            </view>
            <view v-if="photoList.length" class="photo-list">
              <image v-for="(photo, index) in photoList" :key="photo.localKey || index" class="photo-thumb"
                :src="photo.url" mode="aspectFill" @click="previewPhoto(index)" />
            </view>
          </view>
        </view>
      </view>

      <view class="section-title">{{ $t('device.repairTaskMaintItemList') }}</view>

      <view v-if="maintItems.length" class="item-list">
        <view v-for="(item, index) in maintItems" :key="item.localKey || index" class="maint-item">
          <view class="item-head">
            <text class="blue-dot"></text>
            <text class="item-name">{{ item.name }}</text>
          </view>
          <view class="item-row">
            <text class="item-label">{{ $t('device.maintDetailPosition') }}</text>
            <text class="item-value">{{ item.part }}</text>
          </view>
          <view class="item-row">
            <text class="item-label">{{ $t('device.maintDetailLubePoints') }}</text>
            <text class="item-value">{{ item.pointCount }}</text>
          </view>
          <view class="material-list">
            <view v-for="(material, materialIndex) in item.materials" :key="material.localKey || materialIndex"
              class="material-row">
              <text class="material-name">{{ material.name }}</text>
              <text class="material-dose">{{ material.amount }}</text>
            </view>
          </view>
        </view>
      </view>
      <view v-else class="empty-items">{{ $t('device.maintDetailNoItems') }}</view>

      <view class="bottom-spacer"></view>
    </scroll-view>
  </app-page-shell>
  <custom-global-modal />
</template>

<script setup>

import { useI18n } from 'vue-i18n';
import { computed, onUnmounted, ref } from 'vue';
import AppPageShell from '@/components/app-page-shell/app-page-shell.vue';
import { API } from '@/api';
import { buildOssDownloadUrl } from '@/utils/attachment.js';
import { createVoiceInputRecorder } from '@/utils/voice-input-recorder.js';
import {
  MAINTENANCE_OVERDUE_STAMP_SRC,
} from '@/pages/maintenance/utils/maintenance-assets.js';
const { t } = useI18n();

const STATUS_MAP = {
  DAIZHIXING: { text: t('device.maintDetailPendingComplete'), group: 'todo' },
  YIZHIXING: { text: t('device.maintReportCompleted'), group: 'done' },
  OVERDUE: { text: t('device.maintDetailPendingComplete'), group: 'expired' },
  EXPIRED: { text: t('device.maintDetailPendingComplete'), group: 'expired' },
};

const taskId = ref('');
const statusGroup = ref('');
const rawTask = ref({});
const currentAudioKey = ref('');
const isAudioPlaying = ref(false);
let audioPrepareQueue = Promise.resolve();
let preparedAudioUrl = '';
let audioPlayRequestId = 0;
const audioRecorder = createVoiceInputRecorder({
  onPlayStateChange: playing => {
    isAudioPlaying.value = playing;
    if (!playing) {
      currentAudioKey.value = '';
    }
  },
});

const displayTask = computed(() => normalizeTask(rawTask.value));
const statusInfo = computed(() => resolveStatus(rawTask.value));
const statusText = computed(() => statusInfo.value.text);
const statusClass = computed(() => statusInfo.value.group);
const pageTitle = computed(() => `${statusText.value}保养任务`);
const showOverdueStamp = computed(() => statusInfo.value.group === 'expired');
const equipmentTitle = computed(() => {
  const code = displayTask.value.equipmentCode;
  const name = displayTask.value.equipmentName;
  if (!code && !name) return '--';
  return code ? `[${code}]  ${name || '--'}` : name;
});
const maintItems = computed(() => normalizeTaskItems(rawTask.value));
const photoList = computed(() => normalizeAttachments(rawTask.value, 'image'));
const audioList = computed(() => normalizeAttachments(rawTask.value, 'audio'));

onLoad(options => {
  taskId.value = options?.id || '';
  statusGroup.value = options?.statusGroup || '';
  loadDetail();
});

async function loadDetail() {
  if (!taskId.value) return;
  try {
    const res = await API.maintenance.getMaintTaskDetail(taskId.value);
    rawTask.value = res.data;
    const firstAudio = audioList.value[0];
    if (firstAudio) {
      void prepareAudio(firstAudio);
    }
  } catch (error) {
    console.warn('[保养详情] 加载详情失败:', error);
    rawTask.value = {};
    showNoticeModal({
      title: error?.errors?.[0]?.errmsg || t('device.maintDetailLoadFail'),
      icon: 'none',
    });
  }
}

function normalizeTask(task) {
  return {
    id: task.id,
    code: task.code || '--',
    equipmentCode: task.equipment?.code || '',
    equipmentName: task.equipment?.name || '--',
    maintDesc: task.maintDesc || '--',
    planTime: formatDateTime(task.scheduleStartDate),
    finishTime: formatDateTime(task.maintTaskEndDate),
    completeDesc: task.completeDesc || '--',
  };
}

function resolveStatus(task) {
  if (statusGroup.value === 'expired') return { text: t('device.maintDetailPendingComplete'), group: 'expired' };
  if (statusGroup.value === 'done') return { text: t('device.maintReportCompleted'), group: 'done' };
  const rawStatus = task.status;
  const mapped = STATUS_MAP[String(rawStatus).toUpperCase()];
  if (mapped) return mapped;
  return { text: t('device.maintReportCompleted'), group: 'done' };
}

function normalizeTaskItems(task) {
  const rows = task.taskItemList;
  if (!Array.isArray(rows)) return [];
  return rows.map((item, index) => {
    const maintItem = item.maintItem;
    const materials = item.taskMaterialList;
    return {
      localKey: item.id || `item-${index}`,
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
      name: material?.name || '--',
      amount: formatAmount(row),
    };
  });
}

function normalizeAttachments(task, type) {
  const packageRows = getAttachmentRows(task);
  if (!packageRows.length) return [];
  return packageRows
    .map((row, index) => {
      const url = buildOssDownloadUrl(row.no);
      const isAudio = row.type === 'audio';
      const isImage = row.type === 'picture';
      return {
        localKey: row.id || `${type}-${index}`,
        url,
        duration: formatDuration(row.duration),
        isAudio,
        isImage,
      };
    })
    .filter(item => item.url && (type === 'audio' ? item.isAudio : item.isImage));
}

function getAttachmentRows(task) {
  return Array.isArray(task.attachmentPackage?.attachments)
    ? task.attachmentPackage.attachments
    : [];
}

function formatAmount(row) {
  const material = row.material;
  const value = row.realUsage;
  if (value === undefined || value === null || value === '') return '--';
  const unit = material?.unit?.name || '';
  return `${value}${unit}`;
}

function formatDuration(value) {
  const seconds = Number(value);
  if (!Number.isFinite(seconds) || seconds <= 0) return '';
  return `${Math.round(seconds)}'`;
}

function formatDateTime(value) {
  if (value === undefined || value === null || value === '') return '--';
  const date = typeof value === 'number' ? new Date(value) : new Date(String(value).replace(/-/g, '/'));
  if (Number.isNaN(date.getTime())) return String(value);
  const pad = number => String(number).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function previewPhoto(index) {
  uni.previewImage({
    current: photoList.value[index]?.url,
    urls: photoList.value.map(item => item.url),
  });
}

function prepareAudio(audio) {
  const url = String(audio?.url || '').trim();
  if (!url) return Promise.resolve(false);

  const task = audioPrepareQueue
    .then(async () => {
      if (preparedAudioUrl === url) return true;
      const preparedSrc = await audioRecorder.prefetch(url);
      preparedAudioUrl = preparedSrc ? url : '';
      return !!preparedSrc;
    })
    .catch(error => {
      preparedAudioUrl = '';
      console.warn('[保养详情] 音频预热失败:', error);
      return false;
    });
  audioPrepareQueue = task.catch(() => false);
  return task;
}

async function playAudio(audio) {
  if (!audio?.url) return;
  const requestId = ++audioPlayRequestId;
  if (currentAudioKey.value === audio.localKey && isAudioPlaying.value) {
    audioRecorder.stopPlayback();
    return;
  }

  // 点击早于详情预热完成时，先等待播放器就绪，避免首次点击与首次下载竞态。
  await prepareAudio(audio);
  if (requestId !== audioPlayRequestId) return;
  currentAudioKey.value = audio.localKey;
  audioRecorder.play(audio.url);
}

function goBack() {
  uni.navigateBack();
}

onUnmounted(() => {
  audioPlayRequestId += 1;
  audioRecorder.destroy();
});
</script>

<style lang="scss" scoped>
:deep(.maintenance-detail-header) {
  padding-bottom: 0;
  background: #ffffff;
}

.detail-scroll {
  height: calc(100vh - var(--status-bar-height, 88rpx) - 88rpx);
  background: #f5f6f9;
}

.task-panel {
  position: relative;
  padding: 32rpx 24rpx;
  background: #ffffff;
  overflow: hidden;
  margin-top: 40rpx;
}

.detail-overdue-stamp {
  position: absolute;
  top: 96rpx;
  right: 52rpx;
  width: 296rpx;
  height: 288rpx;
  pointer-events: none;
  z-index: 2;
}

.equipment-line {
  position: relative;
  z-index: 3;
  min-height: 64rpx;
  margin: 0 0 24rpx 0;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16rpx;
}

.equipment-title {
  flex: 1;
  color: #333333;
  font-size: 30rpx;
  font-weight: 600;
  line-height: 42rpx;
}

.status-tag {
  width: 62px;
  height: 28px;
  padding: 0;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 2px;
  font-family: "PingFang SC", sans-serif;
  font-size: 12px;
  font-style: normal;
  font-weight: 400;
  line-height: 16px;
  text-align: center;
  box-sizing: border-box;
}

.status-tag--new {
  color: #00b7ff;
  background: #00b7ff1f;
}

.status-tag--todo {
  color: #2378ff;
  background: #1778fd1f;
}

.status-tag--done {
  color: #7d8592;
  background: #7d85921f;
}

.status-tag--expired {
  color: #ff4d4f;
  background: #fff0f0;
}

.status-tag--soon {
  color: #ff8a00;
  background: #fff5e8;
}

.info-row,
.complete-block {
  position: relative;
  z-index: 3;
  min-height: 100rpx;
  border-bottom: 1rpx solid #eeeeee;
  display: flex;
  align-items: center;
}

.info-label,
.item-label {
  width: 216rpx;
  color: #777777;
  font-size: 28rpx;
  line-height: 40rpx;
}

.info-value {
  flex: 1;
  color: #444444;
  font-size: 28rpx;
  line-height: 40rpx;
}

.complete-block {
  align-items: flex-start;
  padding: 34rpx 0 0;
  border-bottom: 0;
}

.complete-content {
  flex: 1;
  min-width: 0;
}

.complete-desc {
  display: block;
  color: #444444;
  font-size: 28rpx;
  line-height: 40rpx;
}

.audio-list {
  margin-top: 20rpx;
}

.audio-chip {
  width: 100%;
  max-width: 520rpx;
  height: 72rpx;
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

.photo-list {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
  margin-top: 16rpx;
}

.photo-thumb {
  width: 140rpx;
  height: 140rpx;
  border-radius: 4rpx;
  background: #f5f6f9;
}

.section-title {
  height: 96rpx;
  padding: 0 24rpx;
  display: flex;
  align-items: center;
  color: #222222;
  font-size: 28rpx;
  font-weight: 600;
  background: #f5f6f9;
}

.item-list,
.empty-items {
  background: #ffffff;
}

.empty-items {
  padding: 48rpx 24rpx;
  color: #999999;
  font-size: 28rpx;
  text-align: center;
}

.maint-item {
  padding: 22rpx 24rpx 24rpx;
  background: #ffffff;
}

.maint-item+.maint-item {
  border-top: 20rpx solid #f5f6f9;
}

.item-head {
  height: 56rpx;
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

.item-name {
  color: #333333;
  font-size: 28rpx;
  font-weight: 600;
  line-height: 40rpx;
}

.item-row {
  min-height: 100rpx;
  border-bottom: 1rpx solid #eeeeee;
  display: flex;
  align-items: center;
}

.item-value {
  flex: 1;
  color: #666666;
  font-size: 28rpx;
  line-height: 40rpx;
}

.material-list {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}

.material-row {
  min-height: 50rpx;
  display: flex;
  align-items: center;
  width: 100%;
  justify-content: space-between;
  gap: 24rpx;
  opacity: 0.8;
}

.material-row:first-of-type {
  margin-top: 32rpx;
}

.material-name,
.material-dose {
  color: #444444;
  font-size: 24rpx;
  line-height: 40rpx;
}

.material-name {
  flex: 1;
}

.material-dose {
  flex: none;
}

.bottom-spacer {
  height: calc(40rpx + env(safe-area-inset-bottom));
}
</style>
