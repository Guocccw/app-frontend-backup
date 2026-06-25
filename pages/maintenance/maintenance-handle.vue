<template>
  <app-page-shell
    :title="$t('device.maintenance.maintenanceMaintenanceHandle.25a363')"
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
          <text class="info-label">{{ $t('device.maintenance.maintenanceMaintenanceDetail.5e4bb9') }}</text>
          <text class="info-value">{{ displayTask.code }}</text>
        </view>
        <view class="info-row clickable" @click="openFinishTimePicker">
          <text class="info-label required">{{ $t('device.inspectionFinishTime') }}</text>
          <text class="info-value">{{ finishTime }}</text>
          <uni-icons type="right" size="18" color="#b7b7b7" />
        </view>

        <view class="desc-field">
          <text class="desc-title">{{ $t('device.repairBatchCompleteDesc') }}</text>
          <textarea
            v-model="completeDesc"
            class="desc-textarea"
            :placeholder="$t('device.maintenance.maintenanceMaintenanceDispatch.21f0a3')"
            placeholder-class="desc-placeholder"
            maxlength="500"
            auto-height
          />
        </view>

        <view class="quick-actions">
          <button class="quick-button" @click="chooseImage">
            <uni-icons type="camera-filled" size="18" color="#2378ff" />
            <text>{{ $t('device.repairPendingExecUploadPhoto') }}</text>
          </button>
          <button class="quick-button" @click="recordVoice">
            <uni-icons type="mic-filled" size="18" color="#2378ff" />
            <text>{{ $t('device.repairPendingExecVoiceInput') }}</text>
          </button>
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
              <text class="item-label">{{ $t('device.maintenance.maintenanceMaintenanceHandle.e47549') }}</text>
            </view>
            <text class="item-value">{{ item.name }}</text>
          </view>
          <view class="item-row">
            <text class="item-label">{{ $t('device.maintenance.maintenanceMaintenanceDetail.da8058') }}</text>
            <text class="item-value">{{ item.part }}</text>
          </view>
          <view class="item-row">
            <text class="item-label">{{ $t('device.maintenance.maintenanceMaintenanceDetail.0e3cd8') }}</text>
            <text class="item-value">{{ item.pointCount }}</text>
          </view>
          <view
            v-for="(material, materialIndex) in item.materials"
            :key="material.localKey || materialIndex"
            class="material-row"
          >
            <text class="material-label">{{ $t('device.maintenance.materialIndex', { index: materialIndex + 1 }) }}</text>
            <view class="material-content">
              <text :class="['material-name', { muted: !material.name }]">{{ material.name || $t('device.repairTaskPleaseSelect') }}</text>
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
      <view v-else class="empty-items">{{ $t('device.maintenance.maintenanceMaintenanceDetail.655426') }}</view>

      <view class="bottom-spacer"></view>
    </scroll-view>

    <view class="bottom-bar">
      <button class="complete-button" :disabled="submitting" @click="completeTask">
        {{ submitting ? '提交中...' : '完工' }}
      </button>
    </view>

    <uni-datetime-picker
      ref="finishPickerRef"
      v-model="finishTime"
      type="datetime"
      :clear-icon="false"
      return-type="string"
    />
  </app-page-shell>
</template>

<script setup>
import { useI18n } from 'vue-i18n';
import { computed, ref } from 'vue';
import AppPageShell from '@/components/app-page-shell/app-page-shell.vue';
import { API } from '@/api';
const { t } = useI18n();

const taskId = ref('');
const rawTask = ref({});
const finishTime = ref(formatDateTime(Date.now()));
const completeDesc = ref('');
const photos = ref([]);
const maintItems = ref([]);
const submitting = ref(false);
const finishPickerRef = ref(null);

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
    const detail = unwrapResponse(res);
    rawTask.value = detail;
    maintItems.value = normalizeTaskItems(detail);
  } catch (error) {
    console.warn('[待完工保养任务] 加载详情失败:', error);
    rawTask.value = {};
    maintItems.value = [];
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
  };
}

function normalizeTaskItems(task) {
  const rows = task.taskItemList || task.taskItems || task.maintTaskItemList || task.items || [];
  if (!Array.isArray(rows)) return [];
  return rows.map((item, index) => {
    const maintItem = item.maintItem || item.maintenanceItem || item.equipmentMaintItem || {};
    const materials = item.taskMaterialList || item.taskItemMaterialList || item.materials || item.materialRows || item.eqtMaintItemMaterialList || [];
    return {
      localKey: item.id || item.taskItemId || `item-${index}`,
      raw: item,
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
      raw: row,
      name: material.name || row.materialName || row.name || '',
      amount: getMaterialAmount(row),
      unit: row.unitName || row.unit || row.dosageUnit || material.unit?.name || '',
    };
  });
}

function getMaterialAmount(row) {
  return row.realUsage || row.amount || row.quantity || row.dosage || row.useAmount || '';
}

function unwrapResponse(res) {
  if (res?.data?.data) return res.data.data;
  if (res?.data) return res.data;
  return res || {};
}

function openFinishTimePicker() {
  finishPickerRef.value?.show?.();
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
  uni.showToast({ title: t('device.maintenance.maintenanceMaintenanceHandle.e15cf2'), icon: 'none' });
}

async function completeTask() {
  if (!taskId.value) {
    uni.showToast({ title: t('device.maintenance.maintenanceMaintenanceHandle.bfc92a'), icon: 'none' });
    return;
  }
  if (!finishTime.value) {
    uni.showToast({ title: t('device.maintenance.maintenanceMaintenanceHandle.31d336'), icon: 'none' });
    return;
  }
  submitting.value = true;
  try {
    const time = new Date(finishTime.value.replace(/-/g, '/')).getTime();
    await API.maintenance.updateMaintTask(taskId.value, buildCompletePayload(time));
    if (photos.value.length) {
      await API.maintenance.submitMaintanceComplete({
        files: photos.value.map((item, index) => ({
          name: `form-data${index}`,
          uri: item.path,
          filePath: item.path,
        })),
        formData: {
          name: '附件包',
          filename: '附件包',
        },
      });
    }
    uni.showToast({ title: t('device.maintenance.maintenanceMaintenanceHandle.8f8764'), icon: 'success' });
    setTimeout(() => uni.navigateBack(), 500);
  } catch (error) {
    console.error('[待完工保养任务] 完工失败:', error);
    uni.showToast({ title: error?.message || error?.msg || t('device.maintenance.maintenanceMaintenanceHandle.eace1c'), icon: 'none' });
  } finally {
    submitting.value = false;
  }
}

function buildCompletePayload(endTime) {
  return {
    ...rawTask.value,
    id: rawTask.value.id || taskId.value,
    status: 'YIZHIXING',
    completeDesc: completeDesc.value,
    maintTaskEndDate: endTime,
    attachmentPackage: rawTask.value.attachmentPackage || {
      id: null,
      orgId: rawTask.value.orgId || null,
      attachments: [],
    },
    taskItemList: buildTaskItemListPayload(),
  };
}

function buildTaskItemListPayload() {
  const source = rawTask.value.taskItemList || [];
  return source.map((item, index) => {
    const editableItem = maintItems.value[index] || {};
    return {
      ...item,
      taskMaterialList: buildTaskMaterialListPayload(item.taskMaterialList || [], editableItem.materials || []),
      isOpenDetail: item.isOpenDetail || false,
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

function formatDateTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const pad = number => String(number).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function goBack() {
  uni.navigateBack();
}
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
  padding: 28rpx 24rpx calc(28rpx + env(safe-area-inset-bottom));
  background: #ffffff;
  box-shadow: 0 -8rpx 20rpx rgba(0, 0, 0, 0.04);
}

.complete-button {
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
