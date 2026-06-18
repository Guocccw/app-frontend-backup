<template>
  <view class="scan-action-page">
    <custom-nav-bar title="快速报修" bg-color="transparent" tint-color="#111111" :blur="false" />

    <view v-if="deviceLoading" class="loading-wrap">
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
          <text class="section-title">报修项目</text>
        </view>

        <view class="form-card">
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
      <button class="submit-btn" :disabled="submitting" hover-class="submit-btn--hover" @tap="submitRepair">
        {{ submitting ? '提交中...' : '提交' }}
      </button>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue';
import { API } from '@/api';
import ScanDeviceCard from './components/scan-device-card.vue';
import {
  buildUploadFiles,
  getUserContext,
  normalizeUploadAttachments,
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
const completeDesc = ref('');
const photos = ref([]);
const submitting = ref(false);

onLoad(options => {
  init(options);
});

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

async function submitRepair() {
  if (submitting.value) return;
  const description = completeDesc.value.trim();
  if (!device.id) {
    uni.showToast({ title: '设备信息缺失', icon: 'none' });
    return;
  }
  if (!description) {
    uni.showToast({ title: '隐患说明不能为空', icon: 'none' });
    return;
  }
  submitting.value = true;
  try {
    const user = getUserContext();
    const attachments = await uploadPhotos();
    await API.hiddenDanger.createBugReport({
      orgId: user.orgId,
      equipment: { id: device.id, name: device.name },
      description,
      findDate: Date.now(),
      findAreaName: null,
      faultPosition: null,
      major: null,
      status: 'DAISHENHE',
      isAuditorCheck: false,
      finderAccount: { id: user.accountId, name: user.accountName },
      attachmentPackage: {
        id: null,
        orgId: user.orgId,
        attachments,
      },
    });
    uni.setStorageSync('hiddenDangerListNeedRefresh', true);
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
  const res = await API.hiddenDanger.uploadBugReportAttachments({
    files: buildUploadFiles(photos.value),
    formData: {
      name: '附件包',
      filename: '附件包',
    },
  });
  return normalizeUploadAttachments(res, photos.value);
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

.form-card {
  min-height: 328rpx;
  padding: 34rpx 32rpx 32rpx;
  background: #ffffff;
  border-radius: 14rpx;
  box-shadow: 0 6rpx 18rpx rgba(31, 67, 124, 0.08);
  box-sizing: border-box;
}

.field-title {
  display: block;
  color: #333333;
  font-size: 28rpx;
  line-height: 40rpx;
}

.desc-textarea {
  width: 100%;
  height: 120rpx;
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

.media-btn--hover {
  opacity: 0.86;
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
