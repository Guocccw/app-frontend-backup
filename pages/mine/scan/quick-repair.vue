<template>
  <scan-action-shell title="快速报修" :loading="deviceLoading">
    <template #device>
      <scan-device-card
        :title="deviceTitle"
        :model="device.model"
        :image-url="device.imageUrl"
        :status-text="runningStatusText"
        :status-class="runningStatusClass"
      />
    </template>

    <scan-section-head title="报修项目" />
    <scan-complete-card
      v-model="completeDesc"
      :photos="photos"
      @preview-photo="previewPhoto"
      @remove-photo="removePhoto"
      @choose-image="chooseImage"
      @record-voice="recordVoice"
    />

    <template #footer>
      <scan-submit-bar :text="submitting ? '提交中...' : '提交'" :disabled="submitting" @submit="submitRepair" />
    </template>
  </scan-action-shell>
</template>

<script setup>
import { ref } from 'vue';
import { API } from '@/api';
import ScanActionShell from './components/scan-action-shell.vue';
import ScanCompleteCard from './components/scan-complete-card.vue';
import ScanDeviceCard from './components/scan-device-card.vue';
import ScanSectionHead from './components/scan-section-head.vue';
import ScanSubmitBar from './components/scan-submit-bar.vue';
import {
  buildUploadFiles,
  getUserContext,
  normalizeUploadAttachments,
  showVoiceUnavailable,
  useScanPhotos,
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
const submitting = ref(false);
const {
  photos,
  chooseImage,
  previewPhoto,
  removePhoto,
} = useScanPhotos(9);
const recordVoice = showVoiceUnavailable;

onLoad(options => {
  init(options);
});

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
