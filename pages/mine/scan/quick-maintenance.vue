<template>
  <scan-action-shell :title="$t('mine.quickMaintenance')" :loading="deviceLoading || pageLoading">
    <template #device>
      <scan-device-card
        :title="deviceTitle"
        :model="device.model"
        :image-url="device.imageUrl"
        :status-text="runningStatusText"
        :status-class="runningStatusClass"
      />
    </template>

    <scan-section-head :title="$t('mine.maintenanceItems')" />

    <view v-if="!maintItems.length" class="empty-card">{{ $t('mine.noExecutableMaintenanceItem') }}</view>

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
        <text class="detail-label">{{ $t('mine.maintenancePart') }}</text>
        <text class="detail-value">{{ item.part }}</text>
      </view>
      <view class="detail-row detail-row--link" hover-class="detail-row--hover" :hover-stay-time="100" @tap="showMaterialPicker(index)">
        <text class="detail-label">{{ $t('mine.maintenanceMaterial') }}</text>
        <view class="detail-right">
          <text class="detail-value">{{ item.material }}</text>
          <u-icon name="arrow-right" size="28rpx" color="#b5b5b5" />
        </view>
      </view>
    </view>

    <scan-complete-card
      v-model="completeDesc"
      :photos="photos"
      :time-label="$t('mine.completeTime')"
      :time-value="finishTime"
      @time-tap="openFinishTimePicker"
      @preview-photo="previewPhoto"
      @remove-photo="removePhoto"
      @choose-image="chooseImage"
      @record-voice="recordVoice"
    />

    <template #overlay>
      <app-date-time-picker
        v-model:show="finishPickerShow"
        v-model="finishTime"
        mode="datetime"
        precision="second"
        value-type="string"
        format="YYYY-MM-DD HH:mm:ss"
        :max-date="Date.now()"
      />
    </template>

    <template #footer>
      <scan-submit-bar :text="submitting ? $t('mine.scanSubmitting') : $t('common.submit')" :disabled="submitting" @submit="submitMaint" />
    </template>
  </scan-action-shell>
  <custom-global-modal />
</template>

<script setup>

import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api';
import { AppDateTimePicker, parseDateValue } from '@/components/common/date-picker';
import ScanActionShell from './components/scan-action-shell.vue';
import ScanCompleteCard from './components/scan-complete-card.vue';
import ScanDeviceCard from './components/scan-device-card.vue';
import ScanSectionHead from './components/scan-section-head.vue';
import ScanSubmitBar from './components/scan-submit-bar.vue';
import {
  formatDateTime,
  getUserContext,
  pickFirst,
  showVoiceUnavailable,
  uploadScanPhotos,
  unwrapData,
  useScanPhotos,
  useScanDevice,
} from './utils/scan-device.js';

const { t } = useI18n();

const MATERIAL_SELECTION_KEY = 'maintenanceTaskMaterialSelection';
const SCAN_RESULT_MAINTENANCE_REFRESH_KEY = 'scanResultMaintenanceNeedRefresh';

const {
  loading: deviceLoading,
  device,
  deviceTitle,
  runningStatusText,
  runningStatusClass,
  init,
} = useScanDevice();
const finishPickerShow = ref(false);
const finishTime = ref(formatDateTime(Date.now()));
const completeDesc = ref('');
const maintItems = ref([]);
const pageLoading = ref(false);
const submitting = ref(false);
const {
  photos,
  chooseImage,
  previewPhoto,
  removePhoto,
} = useScanPhotos(9);
const recordVoice = showVoiceUnavailable;

onLoad(async options => {
  await init(options);
  consumeMaterialSelection();
  await loadMaintItems();
});

onShow(() => {
  consumeMaterialSelection();
});

async function loadMaintItems() {
  if (!device.id) return;
  pageLoading.value = true;
  try {
    const res = await API.maintenance.getEquipmentMaintItemsByEqtId(device.id);
    maintItems.value = normalizeMaintItems(unwrapData(res));
    if (!maintItems.value.length) {
      toastAndBack(t('mine.noExecutableMaintenanceItem'));
    }
  } catch (error) {
    showNoticeModal({ title: error?.message || error?.msg || t('mine.maintenanceLoadFailed'), icon: 'none' });
  } finally {
    pageLoading.value = false;
  }
}

function removeItem(index) {
  maintItems.value.splice(index, 1);
}

function showMaterialPicker(index) {
  const item = maintItems.value[index];
  if (!item) return;
  const firstMaterial = item.materials?.[0] || {};
  const selectedId = firstMaterial?.material?.id || firstMaterial?.materialDTO?.id || firstMaterial?.id || '';
  const orgId = resolveOrgId();
  uni.navigateTo({
    url: `/pages/maintenance/select-material?orgId=${encodeURIComponent(String(orgId))}&matIndex=${index}&selectedId=${encodeURIComponent(String(selectedId))}`,
    fail() {
      showNoticeModal({ title: t('mine.materialPickerOpenFailed'), icon: 'none' });
    },
  });
}

function openFinishTimePicker() {
  finishPickerShow.value = true;
}

async function submitMaint() {
  if (submitting.value) return;
  if (!device.id) {
    showNoticeModal({ title: t('mine.deviceInfoMissing'), icon: 'none' });
    return;
  }
  if (!maintItems.value.length) {
    showNoticeModal({ title: t('mine.noSubmittableMaintenanceItem'), icon: 'none' });
    return;
  }
  submitting.value = true;
  try {
    const user = getUserContext();
    const attachments = await uploadPhotos();
    await API.maintenance.quickMaintenance({
      equipment: { id: device.id },
      maintTaskEndDate: parseDateValue(finishTime.value, new Date()).getTime(),
      completeDesc: completeDesc.value,
      taskItemList: maintItems.value.map(buildTaskItemPayload),
      attachmentPackage: {
        id: null,
        orgId: user.orgId,
        attachments,
      },
    });
    markScanResultMaintenanceNeedRefresh();
    showNoticeModal({ title: t('common.submitSuccess'), icon: 'success' });
    setTimeout(() => uni.navigateBack(), 500);
  } catch (error) {
    showNoticeModal({ title: error?.message || error?.msg || t('common.submitFail'), icon: 'none' });
  } finally {
    submitting.value = false;
  }
}

async function uploadPhotos() {
  return uploadScanPhotos(payload => API.maintenance.submitMaintanceComplete(payload), photos.value);
}

function markScanResultMaintenanceNeedRefresh() {
  uni.setStorageSync(SCAN_RESULT_MAINTENANCE_REFRESH_KEY, JSON.stringify({
    id: device.id,
    code: device.code,
    time: Date.now(),
  }));
}

function normalizeMaintItems(data) {
  const rows = Array.isArray(data) ? data : Array.isArray(data?.records) ? data.records : [];
  return rows.map((row, index) => {
    const maintItem = row.maintItem || row.maintenanceItem || row.equipmentMaintItem || {};
    const materials = row.eqtMaintItemMaterialList || row.taskMaterialList || row.materials || [];
    return {
      id: String(row.id || row.itemId || row.equipmentMaintItemId || `maint-${index}`),
      raw: row,
      title: [pickFirst(maintItem, ['name', 'code']) || row.maintItemName || row.name || t('mine.maintenanceFallback'), row.lubriTypeName || row.lubriTypeText || row.lubriType].filter(Boolean).join(' '),
      part: row.lubriPosition || row.part || row.position || '',
      material: formatMaterial(materials[0]),
      materials: normalizeMaterials(materials),
    };
  });
}

function formatMaterial(row = {}) {
  const material = row.material || row.materialDTO || row;
  const name = pickFirst(material, ['name', 'code']) || row.materialName || t('mine.greaseFallback');
  const amount = row.realUsage || row.standardUsage || row.amount || row.quantity || 1;
  const unit = row.unitName || row.unit || row.dosageUnit || material.unit?.name || 'g';
  return [`${amount}${unit}`, name].filter(Boolean).join(' ');
}

function normalizeMaterials(rows = []) {
  if (!Array.isArray(rows)) return [];
  return rows.map(row => ({
    ...row,
    material: row.material || row.materialDTO || row,
  }));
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

function consumeMaterialSelection() {
  const payload = uni.getStorageSync(MATERIAL_SELECTION_KEY);
  if (!payload) return;
  uni.removeStorageSync(MATERIAL_SELECTION_KEY);
  const index = Number(payload.matIndex);
  if (!Number.isInteger(index) || index < 0 || index >= maintItems.value.length) return;
  const item = maintItems.value[index];
  if (!item) return;
  const rows = normalizeMaterialPayload(item.materials);
  const selected = payload.item || {};
  const selectedId = String(selected.id || '');
  const nextMaterial = {
    material: selected,
    realUsage: Number(payload.amount || selected.amount || 1),
    standardUsage: Number(payload.amount || selected.amount || 1),
  };
  const existingIndex = rows.findIndex(row => String(row.material?.id || row.materialId || '') === selectedId);
  if (existingIndex >= 0) {
    rows.splice(existingIndex, 1, nextMaterial);
  } else if (selectedId) {
    rows.push(nextMaterial);
  }
  item.materials = rows;
  item.material = formatMaterial(nextMaterial);
}

function resolveOrgId() {
  const user = getUserContext();
  return user.orgId || uni.getStorageSync('currentOrgId') || uni.getStorageSync('orgId') || '';
}

function toastAndBack(title) {
  showNoticeModal({ title, icon: 'none' });
  setTimeout(() => {
    if (getCurrentPages().length > 1) {
      uni.navigateBack();
    }
  }, 800);
}
</script>

<style lang="scss" scoped>
.maint-card,
.empty-card {
  background: #ffffff;
  border-radius: 14rpx;
  box-shadow: 0 6rpx 18rpx rgba(31, 67, 124, 0.08);
  box-sizing: border-box;
}

.detail-row--link {
  min-width: 0;
}

.detail-right {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex: 1;
  min-width: 0;
  padding-left: 20rpx;
  box-sizing: border-box;
}

.detail-right .detail-value {
  flex: 0 1 auto;
  min-width: 0;
  max-width: calc(100% - 36rpx);
  margin-right: 8rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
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
  padding: 32rpx 28rpx 34rpx 32rpx;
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
.detail-row--hover {
  opacity: 0.86;
}

.detail-row {
  height: 74rpx;
  margin-top: 12rpx;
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

.detail-value {
  min-width: 0;
  color: #333333;
  font-size: 28rpx;
  line-height: 40rpx;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

</style>
