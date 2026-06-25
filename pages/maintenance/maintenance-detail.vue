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
          <text class="info-label">{{ $t('device.maintenance.maintenanceMaintenanceDetail.5e4bb9') }}</text>
          <text class="info-value">{{ displayTask.code }}</text>
        </view>
        <view class="info-row">
          <text class="info-label">{{ $t('device.maintenance.maintenanceMaintenanceDetail.ec2fd2') }}</text>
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
              <view v-for="(audio, index) in audioList" :key="audio.localKey || index" class="audio-chip">
                <uni-icons type="sound-filled" size="22" color="#2378ff" />
                <text class="audio-wave">||||||||||||||||||||</text>
                <text class="audio-duration">{{ audio.duration }}</text>
                <view class="audio-play">
                  <uni-icons type="right" size="15" color="#ffffff" />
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
            <text class="item-label">{{ $t('device.maintenance.maintenanceMaintenanceDetail.da8058') }}</text>
            <text class="item-value">{{ item.part }}</text>
          </view>
          <view class="item-row">
            <text class="item-label">{{ $t('device.maintenance.maintenanceMaintenanceDetail.0e3cd8') }}</text>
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
      <view v-else class="empty-items">{{ $t('device.maintenance.maintenanceMaintenanceDetail.655426') }}</view>

      <view class="bottom-spacer"></view>
    </scroll-view>
  </app-page-shell>
</template>

<script setup>
import { useI18n } from 'vue-i18n';
import { computed, ref } from 'vue';
import AppPageShell from '@/components/app-page-shell/app-page-shell.vue';
import { API } from '@/api';
import { buildOssDownloadUrl } from '@/utils/attachment.js';
import {
  MAINTENANCE_OVERDUE_STAMP_SRC,
} from '@/pages/maintenance/utils/maintenance-assets.js';
const { t } = useI18n();

const STATUS_MAP = {
  DAIZHIXING: { text: t('device.maintenance.maintenanceMaintenanceDetail.c787fa'), group: 'todo' },
  DAIWANCHENG: { text: t('device.maintenance.maintenanceMaintenanceDetail.c787fa'), group: 'todo' },
  YIZHIXING: { text: t('device.maintenance.maintenanceComponentsMaintenanceReportPanel.266b8f'), group: 'done' },
  YIWANCHENG: { text: t('device.maintenance.maintenanceComponentsMaintenanceReportPanel.266b8f'), group: 'done' },
  FINISHED: { text: t('device.maintenance.maintenanceComponentsMaintenanceReportPanel.266b8f'), group: 'done' },
  OVERDUE: { text: t('device.maintenance.maintenanceMaintenanceDetail.c787fa'), group: 'expired' },
  EXPIRED: { text: t('device.maintenance.maintenanceMaintenanceDetail.c787fa'), group: 'expired' },
};

const taskId = ref('');
const statusGroup = ref('');
const rawTask = ref({});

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
    rawTask.value = unwrapResponse(res);
  } catch (error) {
    console.warn('[保养详情] 加载详情失败:', error);
    rawTask.value = {};
    uni.showToast({ title: t('device.maintenance.maintenanceMaintenanceDetail.594599'), icon: 'none' });
  }
}

function normalizeTask(task) {
  const equipment = task.equipment || task.equipmentDTO || task.eqt || {};
  return {
    id: task.id || task.taskId || taskId.value,
    code: task.code || task.taskCode || '--',
    equipmentCode: equipment.code || task.equipmentCode || '',
    equipmentName: equipment.name || task.equipmentName || '--',
    maintDesc: task.maintDesc || task.description || task.taskDesc || '--',
    planTime: formatDateTime(task.scheduleStartDate || task.planTime || task.maintTaskStartDate || task.startTime),
    finishTime: formatDateTime(task.maintTaskEndDate || task.finishTime || task.completeTime || task.endTime),
    completeDesc: task.completeDesc || task.finishDesc || task.completeRemark || task.remark || '--',
  };
}

function resolveStatus(task) {
  if (statusGroup.value === 'expired') return { text: t('device.maintenance.maintenanceMaintenanceDetail.c787fa'), group: 'expired' };
  if (statusGroup.value === 'done') return { text: t('device.maintenance.maintenanceComponentsMaintenanceReportPanel.266b8f'), group: 'done' };
  const rawStatus = task.status || task.statusCode || task.maintTaskStatus || task.taskStatus || '';
  const mapped = STATUS_MAP[String(rawStatus).toUpperCase()];
  if (mapped) return mapped;
  return { text: t('device.maintenance.maintenanceComponentsMaintenanceReportPanel.266b8f'), group: 'done' };
}

function normalizeTaskItems(task) {
  const rows = task.taskItemList || task.taskItems || task.maintTaskItemList || task.items || [];
  if (!Array.isArray(rows)) return [];
  return rows.map((item, index) => {
    const maintItem = item.maintItem || item.maintenanceItem || item.equipmentMaintItem || {};
    const materials = item.taskMaterialList || item.taskItemMaterialList || item.materials || item.materialRows || item.eqtMaintItemMaterialList || [];
    return {
      localKey: item.id || item.taskItemId || `item-${index}`,
      name: maintItem.name || item.maintItemName || item.name || item.typeLabel || '--',
      part: item.lubriPosition || item.part || item.position || item.maintPosition || '--',
      pointCount: item.lubriPoint || item.pointCount || item.maintenancePointCount || '--',
      materials: normalizeMaterials(materials),
    };
  });
}

function normalizeMaterials(rows) {
  if (!Array.isArray(rows) || !rows.length) return [];
  return rows.map((row, index) => {
    const material = row.material || row.materialDTO || {};
    return {
      localKey: row.id || row.materialId || `material-${index}`,
      name: material.name || row.materialName || row.name || '--',
      amount: formatAmount(row),
    };
  });
}

function normalizeAttachments(task, type) {
  const packageRows = getAttachmentRows(task);
  if (!packageRows.length) return [];
  return packageRows
    .map((row, index) => {
      const no = row.no || row.fileNo || row.ossNo || row.attachmentNo || '';
      const url = row.url || row.path || row.fileUrl || row.fullPath || row.attachmentUrl || buildOssDownloadUrl(no);
      const name = row.name || row.fileName || row.originalName || '';
      const mime = row.mimeType || row.contentType || row.fileType || '';
      const isAudio = /^audio\//.test(mime) || /\.(mp3|wav|m4a|amr|aac)$/i.test(url || name);
      const isImage = /^image\//.test(mime) || /\.(png|jpe?g|gif|webp|bmp)$/i.test(url || name) || (!isAudio && type === 'image');
      return {
        localKey: row.id || row.attachmentId || `${type}-${index}`,
        url,
        duration: formatDuration(row.duration || row.audioDuration || row.seconds),
        isAudio,
        isImage,
      };
    })
    .filter(item => item.url && (type === 'audio' ? item.isAudio : item.isImage));
}

function getAttachmentRows(task) {
  const sources = [
    task.attachmentPackage?.attachments,
    task.photo?.attachments,
    task.images?.attachments,
    task.imagePackage?.attachments,
    task.completeAttachmentPackage?.attachments,
    task.finishAttachmentPackage?.attachments,
    task.attachments,
    task.attachmentList,
    task.imageList,
    task.photoList,
  ];
  return sources.reduce((rows, source) => {
    if (Array.isArray(source)) return rows.concat(source);
    if (source && typeof source === 'object') return rows.concat(source);
    return rows;
  }, []);
}

function formatAmount(row) {
  const material = row.material || row.materialDTO || {};
  const value = row.realUsage ?? row.amount ?? row.quantity ?? row.dosage ?? row.useAmount;
  if (value === undefined || value === null || value === '') return '--';
  const unit = material.unit?.name || row.unit?.name || row.unitName || row.unit || row.dosageUnit || '';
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

function unwrapResponse(res) {
  if (res?.data?.data) return res.data.data;
  if (res?.data) return res.data;
  return res || {};
}

function previewPhoto(index) {
  uni.previewImage({
    current: photoList.value[index]?.url,
    urls: photoList.value.map(item => item.url),
  });
}

function goBack() {
  uni.navigateBack();
}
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
  width: 266rpx;
  height: 52rpx;
  padding: 0 8rpx 0 16rpx;
  border-radius: 8rpx;
  background: #e7f0ff;
  display: flex;
  align-items: center;
  gap: 8rpx;
  color: #2378ff;
}

.audio-wave {
  max-width: 118rpx;
  overflow: hidden;
  color: #2378ff;
  font-size: 22rpx;
  line-height: 52rpx;
}

.audio-duration {
  color: #2378ff;
  font-size: 24rpx;
  line-height: 52rpx;
}

.audio-play {
  width: 36rpx;
  height: 36rpx;
  border-radius: 50%;
  background: #2378ff;
  display: flex;
  align-items: center;
  justify-content: center;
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
