<template>
  <view class="scan-action-page">
    <custom-nav-bar title="快速保养" bg-color="transparent" tint-color="#111111" :blur="false" />

    <view v-if="deviceLoading || pageLoading" class="loading-wrap">
      <u-loading-icon mode="circle" size="40" />
    </view>

    <scroll-view v-else class="page-scroll" scroll-y :show-scrollbar="false">
      <view class="content-wrap">
        <scan-device-card
          :title="deviceTitle"
          :model="device.model"
          :image-url="device.imageUrl"
          :status-text="runningStatusText"
          :status-class="runningStatusClass"
        />

        <view class="section-head">
          <view class="section-bar" />
          <text class="section-title">保养项目</text>
        </view>

        <view v-if="!maintItems.length" class="empty-card">没有可执行的保养项目！</view>

        <view v-for="(item, index) in maintItems" :key="item.id" class="maint-card">
          <view class="item-head">
            <view class="item-title">
              <text class="blue-dot" />
              <text class="item-title-text">{{ item.title }}</text>
            </view>
            <view class="delete-btn" hover-class="delete-btn--hover" :hover-stay-time="100" @tap.stop="removeItem(index)">
              <u-icon name="trash" size="36rpx" color="#ff4d4f" />
            </view>
          </view>
          <view class="detail-row">
            <text class="detail-label">保养部位</text>
            <text class="detail-value">{{ item.part }}</text>
          </view>
          <view class="detail-row detail-row--link" hover-class="detail-row--hover" :hover-stay-time="100" @tap="showMaterialPicker">
            <text class="detail-label">保养物料</text>
            <view class="detail-right">
              <text class="detail-value">{{ item.material }}</text>
              <u-icon name="arrow-right" size="28rpx" color="#b5b5b5" />
            </view>
          </view>
        </view>

        <view class="complete-card">
          <view class="time-row" hover-class="time-row--hover" :hover-stay-time="100" @tap="openFinishTimePicker">
            <text class="time-label">完工时间</text>
            <view class="time-right">
              <text class="time-value">{{ finishTime }}</text>
              <u-icon name="arrow-right" size="28rpx" color="#b5b5b5" />
            </view>
          </view>

          <view class="desc-block">
            <text class="field-title">完工说明</text>
            <textarea
              v-model="completeDesc"
              class="desc-textarea"
              placeholder="请描述隐患情况，如：设备异响、料斗卡料，支持文字、图片、录音上报"
              placeholder-class="desc-placeholder"
              maxlength="200"
              :show-confirm-bar="false"
              :auto-height="false"
            />
          </view>

          <view v-if="photos.length" class="photo-list">
            <view v-for="(photo, index) in photos" :key="photo" class="photo-item">
              <image class="photo-thumb" :src="photo" mode="aspectFill" @tap="previewPhoto(index)" />
              <view class="photo-remove" @tap.stop="removePhoto(index)">
                <u-icon name="close" size="20rpx" color="#ffffff" />
              </view>
            </view>
          </view>

          <view class="media-actions">
            <view class="media-btn" hover-class="media-btn--hover" :hover-stay-time="100" @tap="chooseImage">
              <u-icon name="camera-fill" size="32rpx" color="#1677ff" />
              <text class="media-text">上传照片</text>
            </view>
            <view class="media-btn" hover-class="media-btn--hover" :hover-stay-time="100" @tap="recordVoice">
              <u-icon name="mic" size="32rpx" color="#1677ff" />
              <text class="media-text">语音录入</text>
            </view>
          </view>
        </view>
      </view>
    </scroll-view>

    <view class="bottom-bar">
      <button class="submit-btn" :disabled="submitting" hover-class="submit-btn--hover" @tap="submitMaint">
        {{ submitting ? '提交中...' : '提交' }}
      </button>
    </view>

    <uni-datetime-picker
      ref="finishPickerRef"
      v-model="finishTime"
      type="datetime"
      :clear-icon="false"
      return-type="string"
    />
  </view>
</template>

<script setup>
import { ref } from 'vue';
import { API } from '@/api';
import ScanDeviceCard from './components/scan-device-card.vue';
import {
  buildUploadFiles,
  formatDateTime,
  getUserContext,
  normalizeUploadAttachments,
  pickFirst,
  unwrapData,
  useScanDevice,
} from './utils/scan-device.js';

const {
  loading: deviceLoading,
  device,
  deviceTitle,
  runningStatusText,
  runningStatusClass,
  init,
} = useScanDevice();
const finishPickerRef = ref(null);
const finishTime = ref(formatDateTime(Date.now()));
const completeDesc = ref('');
const photos = ref([]);
const maintItems = ref([]);
const pageLoading = ref(false);
const submitting = ref(false);

onLoad(async options => {
  await init(options);
  await loadMaintItems();
});

async function loadMaintItems() {
  if (!device.id) return;
  pageLoading.value = true;
  try {
    const res = await API.maintenance.getEquipmentMaintItemsByEqtId(device.id);
    maintItems.value = normalizeMaintItems(unwrapData(res));
    if (!maintItems.value.length) {
      toastAndBack('没有可执行的保养项目！');
    }
  } catch (error) {
    uni.showToast({ title: error?.message || error?.msg || '保养项目加载失败', icon: 'none' });
  } finally {
    pageLoading.value = false;
  }
}

function removeItem(index) {
  maintItems.value.splice(index, 1);
}

function showMaterialPicker() {
  uni.showToast({ title: '保养物料暂未开放', icon: 'none' });
}

function openFinishTimePicker() {
  finishPickerRef.value?.show?.();
}

function chooseImage() {
  uni.chooseImage({
    count: Math.max(1, 9 - photos.value.length),
    sizeType: ['compressed'],
    sourceType: ['album', 'camera'],
    success: res => {
      const paths = Array.isArray(res.tempFilePaths) ? res.tempFilePaths : [];
      photos.value = photos.value.concat(paths.filter(Boolean)).slice(0, 9);
    },
  });
}

function previewPhoto(index) {
  uni.previewImage({
    current: photos.value[index],
    urls: photos.value,
  });
}

function removePhoto(index) {
  photos.value.splice(index, 1);
}

function recordVoice() {
  uni.showToast({ title: '语音录入暂未开放', icon: 'none' });
}

async function submitMaint() {
  if (submitting.value) return;
  if (!device.id) {
    uni.showToast({ title: '设备信息缺失', icon: 'none' });
    return;
  }
  if (!maintItems.value.length) {
    uni.showToast({ title: '没有可提交的保养项目', icon: 'none' });
    return;
  }
  submitting.value = true;
  try {
    const user = getUserContext();
    const attachments = await uploadPhotos();
    await API.maintenance.quickMaintenance({
      equipment: { id: device.id },
      maintTaskEndDate: parseDateTime(finishTime.value),
      completeDesc: completeDesc.value,
      taskItemList: maintItems.value.map(buildTaskItemPayload),
      attachmentPackage: {
        id: null,
        orgId: user.orgId,
        attachments,
      },
    });
    uni.showToast({ title: '提交成功', icon: 'success' });
    setTimeout(() => uni.navigateBack(), 500);
  } catch (error) {
    uni.showToast({ title: error?.message || error?.msg || '提交失败', icon: 'none' });
  } finally {
    submitting.value = false;
  }
}

async function uploadPhotos() {
  if (!photos.value.length) return [];
  const res = await API.maintenance.submitMaintanceComplete({
    files: buildUploadFiles(photos.value),
    formData: {
      name: '附件包',
      filename: '附件包',
    },
  });
  return normalizeUploadAttachments(res, photos.value);
}

function normalizeMaintItems(data) {
  const rows = Array.isArray(data) ? data : Array.isArray(data?.records) ? data.records : [];
  return rows.map((row, index) => {
    const maintItem = row.maintItem || row.maintenanceItem || row.equipmentMaintItem || {};
    const materials = row.eqtMaintItemMaterialList || row.taskMaterialList || row.materials || [];
    return {
      id: String(row.id || row.itemId || row.equipmentMaintItemId || `maint-${index}`),
      raw: row,
      title: [pickFirst(maintItem, ['name', 'code']) || row.maintItemName || row.name || '保养', row.lubriTypeName || row.lubriTypeText || row.lubriType].filter(Boolean).join(' '),
      part: row.lubriPosition || row.part || row.position || 'XXXXXXXXXX',
      material: formatMaterial(materials[0]),
      materials,
    };
  });
}

function formatMaterial(row = {}) {
  const material = row.material || row.materialDTO || row;
  const name = pickFirst(material, ['name', 'code']) || row.materialName || '油脂';
  const amount = row.realUsage || row.standardUsage || row.amount || row.quantity || 1;
  const unit = row.unitName || row.unit || row.dosageUnit || material.unit?.name || 'g';
  return `${amount}${unit}${name}`;
}

function buildTaskItemPayload(item) {
  const row = item.raw || {};
  return {
    maintItem: row.maintItem || row.maintenanceItem || row.equipmentMaintItem || {},
    remark: row.remark || '',
    lubriPoint: row.lubriPoint || '',
    lubriPosition: row.lubriPosition || item.part || '',
    lubriType: row.lubriType || '',
    cycleNumber: row.cycleNumber || 0,
    cycleType: row.cycleType || '',
    cycleUnit: row.cycleUnit || '',
    itemId: row.id || item.id,
    taskMaterialList: normalizeMaterialPayload(item.materials),
  };
}

function normalizeMaterialPayload(rows = []) {
  if (!Array.isArray(rows)) return [];
  return rows.map(row => ({
    material: row.material || row.materialDTO || row,
    realUsage: Number(row.realUsage || row.standardUsage || row.amount || row.quantity || 1),
    standardUsage: Number(row.standardUsage || row.amount || row.quantity || row.realUsage || 1),
  }));
}

function parseDateTime(value) {
  const time = new Date(String(value || '').replace(/-/g, '/')).getTime();
  return Number.isNaN(time) ? Date.now() : time;
}

function toastAndBack(title) {
  uni.showToast({ title, icon: 'none' });
  setTimeout(() => {
    if (getCurrentPages().length > 1) {
      uni.navigateBack();
    }
  }, 800);
}
</script>

<style lang="scss" scoped>
.scan-action-page {
  min-height: 100vh;
  background:
    linear-gradient(180deg, #dceeff 0%, rgba(238, 243, 247, 0) 300rpx),
    $appBgColor;
  box-sizing: border-box;
  font-family: "PingFang SC", sans-serif;
  overflow: hidden;
}

.loading-wrap {
  height: 70vh;
  display: flex;
  align-items: center;
  justify-content: center;
}

.page-scroll {
  height: calc(100vh - 88rpx);
  box-sizing: border-box;
}

.content-wrap {
  padding: 24rpx 24rpx 150rpx;
  box-sizing: border-box;
}

.section-head {
  height: 96rpx;
  display: flex;
  align-items: center;
}

.section-bar {
  width: 6rpx;
  height: 30rpx;
  border-radius: 3rpx;
  background: #1677ff;
  flex-shrink: 0;
}

.section-title {
  margin-left: 12rpx;
  color: #111111;
  font-size: 32rpx;
  font-weight: 600;
  line-height: 44rpx;
}

.maint-card,
.complete-card,
.empty-card {
  background: #ffffff;
  border-radius: 14rpx;
  box-shadow: 0 6rpx 18rpx rgba(31, 67, 124, 0.08);
  box-sizing: border-box;
}

.empty-card {
  margin-bottom: 30rpx;
  padding: 40rpx 32rpx;
  color: #999999;
  font-size: 28rpx;
  line-height: 40rpx;
  text-align: center;
}

.maint-card {
  margin-bottom: 30rpx;
  padding: 32rpx 28rpx 32rpx 32rpx;
}

.item-head {
  height: 40rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.item-title {
  display: flex;
  align-items: center;
  min-width: 0;
}

.blue-dot {
  width: 10rpx;
  height: 10rpx;
  margin-right: 12rpx;
  border-radius: 5rpx;
  background: #1677ff;
  flex-shrink: 0;
}

.item-title-text {
  min-width: 0;
  color: #1677ff;
  font-size: 28rpx;
  font-weight: 600;
  line-height: 40rpx;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.delete-btn {
  width: 48rpx;
  height: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.delete-btn--hover,
.detail-row--hover,
.time-row--hover,
.media-btn--hover {
  opacity: 0.86;
}

.detail-row {
  height: 72rpx;
  margin-top: 10rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.detail-label {
  color: #333333;
  font-size: 28rpx;
  line-height: 40rpx;
  flex-shrink: 0;
}

.detail-right {
  min-width: 0;
  display: flex;
  align-items: center;
}

.detail-value {
  min-width: 0;
  color: #333333;
  font-size: 28rpx;
  line-height: 40rpx;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.complete-card {
  padding: 0 32rpx 32rpx;
}

.time-row {
  height: 92rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.time-label,
.field-title {
  color: #333333;
  font-size: 28rpx;
  line-height: 40rpx;
}

.time-right {
  min-width: 0;
  display: flex;
  align-items: center;
}

.time-value {
  max-width: 420rpx;
  color: #333333;
  font-size: 28rpx;
  line-height: 40rpx;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.desc-block {
  padding-top: 6rpx;
}

.field-title {
  display: block;
}

.desc-textarea {
  width: 100%;
  height: 106rpx;
  margin-top: 12rpx;
  color: #333333;
  font-size: 26rpx;
  line-height: 38rpx;
  box-sizing: border-box;
}

.desc-placeholder {
  color: #999999;
  font-size: 26rpx;
  line-height: 38rpx;
}

.photo-list {
  margin-top: 12rpx;
  display: flex;
  flex-wrap: wrap;
}

.photo-item {
  position: relative;
  width: 112rpx;
  height: 112rpx;
  margin-right: 16rpx;
  margin-bottom: 16rpx;
  border-radius: 8rpx;
}

.photo-thumb {
  width: 112rpx;
  height: 112rpx;
  border-radius: 8rpx;
  background: #eef3f7;
}

.photo-remove {
  position: absolute;
  right: -8rpx;
  top: -8rpx;
  width: 32rpx;
  height: 32rpx;
  border-radius: 16rpx;
  background: rgba(0, 0, 0, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
}

.media-actions {
  margin-top: 22rpx;
  display: flex;
  align-items: center;
}

.media-btn {
  height: 56rpx;
  margin-right: 18rpx;
  padding: 0 18rpx;
  border-radius: 28rpx;
  background: rgba(22, 119, 255, 0.1);
  display: flex;
  align-items: center;
  box-sizing: border-box;
}

.media-text {
  margin-left: 6rpx;
  color: #1677ff;
  font-size: 26rpx;
  line-height: 36rpx;
}

.bottom-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 18rpx 24rpx calc(18rpx + env(safe-area-inset-bottom));
  background: rgba(239, 246, 252, 0.96);
  box-sizing: border-box;
}

.submit-btn {
  height: 88rpx;
  border-radius: 44rpx;
  background: #1677ff;
  color: #ffffff;
  font-size: 32rpx;
  line-height: 88rpx;
}

.submit-btn::after {
  border: 0;
}

.submit-btn--hover {
  opacity: 0.9;
}
</style>
