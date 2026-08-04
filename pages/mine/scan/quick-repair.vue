<template>
  <scan-action-shell :title="$t('mine.quickRepair')" :loading="deviceLoading">
    <template #device>
      <scan-device-card
        :title="deviceTitle"
        :model="device.model"
        :image-url="device.imageUrl"
        :status-text="runningStatusText"
        :status-class="runningStatusClass"
      />
    </template>

    <scan-section-head :title="$t('mine.repairItems')" />
    <scan-complete-card
      v-model="completeDesc"
      :photos="photos"
      @preview-photo="previewPhoto"
      @remove-photo="removePhoto"
      @choose-image="chooseImage"
      @record-voice="recordVoice"
    />

    <template #footer>
      <scan-submit-bar :text="submitting ? $t('mine.scanSubmitting') : $t('common.submit')" :disabled="submitting" @submit="submitRepair" />
    </template>
  </scan-action-shell>
  <custom-global-modal />
</template>

<script setup>

import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api';
import ScanActionShell from './components/scan-action-shell.vue';
import ScanCompleteCard from './components/scan-complete-card.vue';
import ScanDeviceCard from './components/scan-device-card.vue';
import ScanSectionHead from './components/scan-section-head.vue';
import ScanSubmitBar from './components/scan-submit-bar.vue';
import {
  getUserContext,
  showVoiceUnavailable,
  uploadScanPhotos,
  useScanPhotos,
  useScanDevice,
} from './utils/scan-device.js';

const { t } = useI18n();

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
    showNoticeModal({ title: t('mine.deviceInfoMissing'), icon: 'none' });
    return;
  }
  if (!description) {
    showNoticeModal({ title: t('mine.hazardDescRequired'), icon: 'none' });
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
    showNoticeModal({ title: t('common.submitSuccess'), icon: 'success' });
    setTimeout(() => uni.navigateBack(), 500);
  } catch (error) {
    showNoticeModal({ title: error?.message || error?.msg || t('common.submitFail'), icon: 'none' });
  } finally {
    submitting.value = false;
  }
}

async function uploadPhotos() {
  return uploadScanPhotos(payload => API.hiddenDanger.uploadBugReportAttachments(payload), photos.value);
}
</script>
