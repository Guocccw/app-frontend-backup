<template>
  <view class="dispatch-page">
    <custom-nav-bar :title="$t('device.maintenance.maintenanceMaintenanceDispatch.f0a48c')" bg-color="#ffffff" tint-color="#111111" :blur="false" />

    <scroll-view scroll-y class="page-scroll">
      <view class="form-panel">
        <view class="form-row selectable" @tap="showEquipmentPanel = true">
          <text class="form-label required">{{ $t('device.repairTaskEquipment') }}</text>
          <view class="form-value-wrap">
            <text class="form-value" :class="{ placeholder: !selectedEquipment }">{{ equipmentLabel }}</text>
            <view class="scan-corners"></view>
          </view>
        </view>

        <view class="form-row selectable" @tap="showSpecialtyPanel = true">
          <text class="form-label">{{ $t('device.repairTaskSpecialty') }}</text>
          <view class="form-value-wrap">
            <text class="form-value" :class="{ placeholder: !selectedSpecialty }">{{ specialtyLabel }}</text>
            <uni-icons type="right" size="24" color="#b8b8b8"></uni-icons>
          </view>
        </view>

        <view class="form-row selectable" @tap="openTeamPanel">
          <text class="form-label">{{ $t('device.maintenance.maintenanceMaintenanceDispatch.433ac0') }}</text>
          <view class="form-value-wrap">
            <text class="form-value" :class="{ placeholder: !selectedTeam }">{{ teamLabel }}</text>
            <uni-icons type="right" size="16" color="#b8b8b8"></uni-icons>
          </view>
        </view>

        <view class="form-row selectable" @tap="openExecutorPanel">
          <text class="form-label required">{{ $t('device.maintenance.maintenanceMaintenanceDispatch.382dd4') }}</text>
          <view class="form-value-wrap">
            <text class="form-value multi-value" :class="{ placeholder: !selectedExecutors.length }">{{ executorLabel }}</text>
            <uni-icons type="right" size="16" color="#b8b8b8"></uni-icons>
          </view>
        </view>

        <view class="form-row date-row">
          <text class="form-label required">{{ $t('device.maintenance.maintenanceMaintenanceDispatch.0ca9a2') }}</text>
          <view class="date-controls">
            <picker mode="date" :value="planDate" @change="onPlanDateChange">
              <view class="date-control">{{ planDate }}</view>
            </picker>
            <picker mode="time" :value="planTime" @change="onPlanTimeChange">
              <view class="date-control">{{ planTime }}:00</view>
            </picker>
          </view>
        </view>

        <view class="desc-section">
          <text class="desc-title">{{ $t('device.maintenance.maintenanceMaintenanceDetail.ec2fd2') }}</text>
          <view class="desc-input-wrap">
            <textarea v-model="form.remark" class="desc-textarea" maxlength="500"
              :placeholder="$t('device.maintenance.maintenanceMaintenanceDispatch.21f0a3')" placeholder-class="desc-placeholder" :cursor-spacing="120"
              :show-confirm-bar="false" />
          </view>
        </view>
      </view>

      <!-- 保养项目列表 -->
      <MaintenanceItemPanel
        :items="selectedItems"
        :equipment="selectedEquipment"
        @add="openItemSelector"
        @remove-item="removeItem"
        @remove-material="removeMaterial"
        @add-material="openMaterialPanel"
      />

      <view class="safe-bottom"></view>
    </scroll-view>

    <view class="bottom-actions">
      <button class="action-btn confirm-btn" hover-class="confirm-hover" :class="{ disabled: submitting }"
        :loading="submitting" :disabled="submitting" @tap="handleDispatch">
        {{ $t('device.maintenance.maintenanceMaintenanceDispatch.a09b09') }}
      </button>
    </view>

    <!-- 专业选择（轻量，内联保留） -->
    <u-popup :show="showSpecialtyPanel" mode="bottom" round="20" @close="showSpecialtyPanel = false">
      <view class="popup-panel-short">
        <view class="popup-header">
          <text class="popup-cancel" @tap="showSpecialtyPanel = false">{{ $t('device.cancel') }}</text>
          <text class="popup-title">{{ $t('device.maintenance.maintenanceMaintenanceDispatch.b90c58') }}</text>
          <text class="popup-action"></text>
        </view>
        <view class="specialty-list">
          <view v-if="!specialties.length" class="popup-empty">{{ $t('device.maintenance.maintenanceMaintenanceDispatch.d8f292') }}</view>
          <view v-for="item in specialties" :key="item.id || item.value" class="popup-row" @tap="selectSpecialty(item)">
            <view class="popup-row-main">
              <text class="popup-row-title">{{ item.name || item.label }}</text>
            </view>
            <uni-icons v-if="selectedSpecialty?.id === (item.id || item.value)" type="checkbox-filled" size="24"
              color="#1778FD"></uni-icons>
          </view>
        </view>
      </view>
    </u-popup>

    <!-- 班组选择弹窗 -->
    <MaintenanceTeamPopup v-model:show="showTeamPanel" :equipment="selectedEquipment" :selected="selectedTeam" @select="selectTeam" />

    <!-- 设备选择弹窗 -->
    <MaintenanceEquipmentPopup v-model:show="showEquipmentPanel" @select="selectEquipment" />

    <!-- 执行人选择弹窗 -->
    <MaintenanceExecutorPopup v-model:show="showExecutorPopup" :selected-executors="selectedExecutors" @confirm="confirmExecutors" />

    <!-- 保养项目选择弹窗（含新增） -->
    <MaintenanceItemSelectorPopup
      v-model:show="showItemSelectorPanel"
      :equipment="selectedEquipment"
      :specialty="selectedSpecialty"
      :current-items="selectedItems"
      @confirm="confirmItems"
    />

    <!-- 物料选择弹窗 -->
    <MaintenanceMaterialPopup v-model:show="showMaterialPanel" @select="selectMaterial" @create="openCreateMaterial" />

    <!-- 新增物料弹窗 -->
    <MaintenanceMaterialCreatePopup v-model:show="showCreateMaterialPopup" :item-local-key="pendingMaterialItemKey"
      @success="handleCreatedMaterial" />
  </view>
</template>

<script setup>
import { useI18n } from 'vue-i18n';
import { computed, reactive, ref } from 'vue';
import { API } from '@/api/index.js';
import { getCurrentOrgId } from './composables/useOrgInfo.js';
import { buildSubmitMaintTaskPayload, normalizeMaterialOption } from './utils/equipment-maint-item.js';
import MaintenanceMaterialCreatePopup from './components/maintenance-material-create-popup.vue';
import MaintenanceEquipmentPopup from './components/MaintenanceEquipmentPopup.vue';
import MaintenanceExecutorPopup from './components/MaintenanceExecutorPopup.vue';
import MaintenanceItemSelectorPopup from './components/MaintenanceItemSelectorPopup.vue';
import MaintenanceMaterialPopup from './components/MaintenanceMaterialPopup.vue';
import MaintenanceTeamPopup from './components/MaintenanceTeamPopup.vue';
import MaintenanceItemPanel from './components/MaintenanceItemPanel.vue';

const { t } = useI18n();

// ===== 表单状态 =====
const taskId = ref('');
const selectedEquipment = ref(null);
const selectedSpecialty = ref(null);
const selectedTeam = ref(null);
const selectedExecutors = ref([]);
const selectedItems = ref([]);
const submitting = ref(false);
const pendingMaterialItemKey = ref('');

const now = new Date();
const planDate = ref(formatDate(now.getTime()));
const planTime = ref(formatTime(now.getTime()));
const form = reactive({ remark: '' });

// ===== 面板显示控制 =====
const showEquipmentPanel = ref(false);
const showSpecialtyPanel = ref(false);
const showTeamPanel = ref(false);
const showExecutorPopup = ref(false);
const showItemSelectorPanel = ref(false);
const showMaterialPanel = ref(false);
const showCreateMaterialPopup = ref(false);


// ===== 基础选项 =====
const specialties = ref([
  { id: 'JIXIE', name: '机械' },
  { id: 'GONGYI', name: '工艺' },
  { id: 'DIANQI', name: '电气' },
  { id: 'QITA', name: '其他' },
]);

// ===== Storage 消费标记 =====
const ITEM_SELECTION_KEY = 'maintenanceDispatchItemSelection';
const CREATED_MATERIAL_KEY = 'maintenanceCreatedMaterial';
const consumedSelectionTime = ref(0);
const consumedMaterialTime = ref(0);

// ===== 计算属性 =====
const equipmentLabel = computed(() => {
  if (!selectedEquipment.value) return t('device.repairTaskEquipmentPlaceholder');
  return `【${selectedEquipment.value.code || t('device.deviceCode')}】${selectedEquipment.value.name || t('device.deviceName')}`;
});
const specialtyLabel = computed(() => selectedSpecialty.value?.name || selectedSpecialty.value?.label || t('device.repairTaskPleaseSelect'));
const teamLabel = computed(() => selectedTeam.value?.name || selectedTeam.value?.label || t('device.repairTaskPleaseSelect'));
const executorLabel = computed(() => {
  if (!selectedExecutors.value.length) return t('device.repairTaskPleaseSelect');
  return selectedExecutors.value.map(item => item.name).join('，');
});

// ===== 生命周期 =====
onLoad(options => {
  taskId.value = options?.id || '';
});

onShow(() => {
  consumeSelectedItems();
  consumeCreatedMaterial();
});

// ===== 日期工具 =====
function formatDate(value) {
  const date = new Date(value);
  const pad = num => String(num).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function formatTime(value) {
  const date = new Date(value);
  const pad = num => String(num).padStart(2, '0');
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function onPlanDateChange(event) { planDate.value = event.detail.value; }
function onPlanTimeChange(event) { planTime.value = event.detail.value; }

// ===== 设备选择 =====
function selectEquipment(item) {
  selectedEquipment.value = item;
  selectedTeam.value = null;
  selectedExecutors.value = [];
  selectedItems.value = [];
}

// ===== 专业选择 =====
function selectSpecialty(item) {
  selectedSpecialty.value = item;
  showSpecialtyPanel.value = false;
}

// ===== 班组选择 =====
function openTeamPanel() {
  if (!selectedEquipment.value) {
    uni.showToast({ title: t('device.maintenance.maintenanceMaintenanceDispatch.6a6bef'), icon: 'none' });
    return;
  }
  showTeamPanel.value = true;
}

function selectTeam(item) {
  selectedTeam.value = item;
  showTeamPanel.value = false;
}

// ===== 执行人 =====
function openExecutorPanel() {
  if (!selectedEquipment.value) {
    uni.showToast({ title: t('device.maintenance.maintenanceMaintenanceDispatch.6a6bef'), icon: 'none' });
    return;
  }
  showExecutorPopup.value = true;
}

function confirmExecutors(list) {
  selectedExecutors.value = list;
}

// ===== 保养项目 =====
function openItemSelector() {
  if (!selectedEquipment.value) {
    uni.showToast({ title: t('device.maintenance.maintenanceMaintenanceDispatch.6a6bef'), icon: 'none' });
    return;
  }
  showItemSelectorPanel.value = true;
}

function confirmItems(items) {
  selectedItems.value = items;
}

function removeItem(localKey) {
  selectedItems.value = selectedItems.value.filter(item => item.localKey !== localKey);
}

// ===== 物料管理 =====
function openMaterialPanel(localKey) {
  pendingMaterialItemKey.value = localKey;
  showMaterialPanel.value = true;
}

function selectMaterial(material) {
  const item = selectedItems.value.find(row => row.localKey === pendingMaterialItemKey.value);
  if (!item) return;
  const normalized = normalizeMaterialOption(material);
  const isDuplicate = item.materialRows.some(row => String(row.materialId) === String(normalized.materialId));
  if (isDuplicate) {
    uni.showToast({ title: t('device.maintenance.maintenanceMaintenanceDispatch.b5e69c'), icon: 'none' });
    return;
  }
  item.materialRows.push(normalized);
  pendingMaterialItemKey.value = '';
}

function openCreateMaterial() {
  if (!pendingMaterialItemKey.value) {
    uni.showToast({ title: t('device.maintenance.maintenanceMaintenanceDispatch.11f4aa'), icon: 'none' });
    return;
  }
  showMaterialPanel.value = false;
  showCreateMaterialPopup.value = true;
}

function handleCreatedMaterial(payload) {
  if (!payload || !payload.material) return;
  const itemKey = payload.itemLocalKey || pendingMaterialItemKey.value;
  const item = selectedItems.value.find(row => row.localKey === itemKey);
  if (!item) return;
  const normalized = normalizeMaterialOption(payload.material);
  const isDuplicate = item.materialRows.some(row => String(row.materialId) === String(normalized.materialId));
  if (isDuplicate) {
    uni.showToast({ title: t('device.maintenance.maintenanceMaintenanceDispatch.b5e69c'), icon: 'none' });
    return;
  }
  item.materialRows.push(normalized);
  uni.showToast({ title: t('device.maintenance.maintenanceMaintenanceDispatch.854f91'), icon: 'success' });
}

function removeMaterial(localKey, materialIndex) {
  const item = selectedItems.value.find(row => row.localKey === localKey);
  if (!item) return;
  item.materialRows.splice(materialIndex, 1);
}

// ===== Storage 消费（onShow 回调） =====
function consumeSelectedItems() {
  const payload = uni.getStorageSync(ITEM_SELECTION_KEY);
  if (!payload || payload.time === consumedSelectionTime.value) return;
  consumedSelectionTime.value = payload.time;
  selectedItems.value = payload.items || [];
}

function consumeCreatedMaterial() {
  const payload = uni.getStorageSync(CREATED_MATERIAL_KEY);
  if (!payload || payload.time === consumedMaterialTime.value) return;
  consumedMaterialTime.value = payload.time;
  uni.removeStorageSync(CREATED_MATERIAL_KEY);

  const itemKey = payload.itemLocalKey || pendingMaterialItemKey.value;
  const item = selectedItems.value.find(row => row.localKey === itemKey);
  if (!item || !payload.material) return;

  const normalized = normalizeMaterialOption(payload.material);
  const isDuplicate = item.materialRows.some(row => String(row.materialId) === String(normalized.materialId));
  if (isDuplicate) {
    uni.showToast({ title: t('device.maintenance.maintenanceMaintenanceDispatch.b5e69c'), icon: 'none' });
    return;
  }
  item.materialRows.push(normalized);
  uni.showToast({ title: t('device.maintenance.maintenanceMaintenanceDispatch.854f91'), icon: 'success' });
}

// ===== 表单提交 =====
function validateForm() {
  if (!selectedEquipment.value) return t('device.repairTaskValidateEquipment');
  if (!selectedExecutors.value.length) return t('device.maintenance.maintenanceMaintenanceDispatch.4086b8');
  if (!planDate.value || !planTime.value) return t('device.maintenance.maintenanceMaintenanceDispatch.b18f02');
  if (!selectedItems.value.length) return t('device.maintenance.maintenanceMaintenanceDispatch.5b6dde');
  return '';
}

async function handleDispatch() {
  const message = validateForm();
  if (message) {
    uni.showToast({ title: message, icon: 'none' });
    return;
  }
  submitting.value = true;
  try {
    const orgId = getCurrentOrgId();
    const scheduleStartDate = new Date(`${planDate.value} ${planTime.value}:00`).getTime();
    const payload = buildSubmitMaintTaskPayload({
      orgId,
      equipment: selectedEquipment.value,
      major: selectedSpecialty.value?.id || selectedEquipment.value?.major || 'JIXIE',
      team: selectedTeam.value || null,
      accountList: selectedExecutors.value.map(item => item.raw || item),
      scheduleStartDate,
      taskItems: selectedItems.value,
    });
    await API.maintenance.submitMaintTask(payload);
    uni.showToast({ title: t('device.maintenance.maintenanceMaintenanceDispatch.41c913'), icon: 'success' });
    setTimeout(() => { uni.navigateBack(); }, 500);
  } catch (error) {
    console.error('[保养派工] 派工失败:', error);
    uni.showToast({ title: error?.message || error?.msg || t('device.maintenance.maintenanceMaintenanceDispatch.b7703f'), icon: 'none' });
  } finally {
    submitting.value = false;
  }
}
</script>

<style lang="scss" scoped>
@import "@/style/form-layout.scss";

.dispatch-page {
  min-height: 100vh;
  background: #f5f5f5;
  display: flex;
  flex-direction: column;
}

.page-scroll {
  flex: 1;
  min-height: 0;
}

.form-panel {
  margin-top: 24rpx;
  background: #ffffff;
}

.form-row {
  @include app-form-row(100rpx, 0 24rpx, #eeeeee);
}

.form-row:last-child {
  border-bottom: 0;
}

.form-label {
  @include app-form-label(216rpx, #666666, 28rpx);
}

.required::before {
  @include form-required-mark;
}

.form-value-wrap {
  @include app-form-value-wrap;
}

.form-value {
  @include app-form-value(#333333);
}

.multi-value {
  white-space: normal;
  line-height: 1.4;
}

.placeholder {
  color: #999999;
}

.scan-corners {
  position: relative;
  width: 34rpx;
  height: 34rpx;
  flex-shrink: 0;
}

.scan-corners::before,
.scan-corners::after {
  content: '';
  position: absolute;
  inset: 0;
  border: 4rpx solid #1778fd;
}

.scan-corners::before {
  clip-path: polygon(0 0, 42% 0, 42% 14%, 14% 14%, 14% 42%, 0 42%, 0 0, 58% 0, 100% 0, 100% 42%, 86% 42%, 86% 14%, 58% 14%);
}

.scan-corners::after {
  clip-path: polygon(0 58%, 14% 58%, 14% 86%, 42% 86%, 42% 100%, 0 100%, 0 58%, 58% 86%, 86% 86%, 86% 58%, 100% 58%, 100% 100%, 58% 100%);
}

.date-row {
  align-items: center;
}

.date-controls {
  display: flex;
  justify-content: flex-end;
  gap: 8rpx;
}

.date-control {
  height: 100rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #333333;
  font-size: 27rpx;
}

.desc-section {
  padding: 24rpx 24rpx 28rpx;
}

.desc-title {
  color: #333333;
  font-size: 28rpx;
  font-weight: 500;
}

.desc-input-wrap {
  position: relative;
  margin-top: 14rpx;
}

.desc-textarea {
  width: 100%;
  height: 132rpx;
  color: #333333;
  font-size: 27rpx;
  line-height: 1.5;
}

.desc-placeholder {
  color: #999999;
}

.safe-bottom {
  height: 132rpx;
}

.bottom-actions {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 30rpx 24rpx calc(30rpx + env(safe-area-inset-bottom));
  background: #ffffff;
  box-shadow: 0 -4rpx 16rpx rgba(0, 0, 0, 0.04);
}

.action-btn {
  height: 82rpx;
  border-radius: 8rpx;
  font-size: 30rpx;
  border: 0;
}

.confirm-btn {
  color: #ffffff;
  background: #1778fd;
}

.disabled {
  opacity: 0.6;
}

.popup-panel-short {
  background: #ffffff;
  display: flex;
  flex-direction: column;
  max-height: 34vh;
}

.specialty-list {
  padding-bottom: env(safe-area-inset-bottom);
}

.popup-header {
  height: 92rpx;
  padding: 0 28rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1rpx solid #eeeeee;
}

.popup-title {
  color: #111111;
  font-size: 32rpx;
  font-weight: 600;
}

.popup-cancel,
.popup-action {
  min-width: 90rpx;
  color: #1778fd;
  font-size: 27rpx;
}

.popup-action {
  text-align: right;
}

.popup-empty {
  padding: 100rpx 0;
  text-align: center;
  color: #98a2b3;
  font-size: 26rpx;
}

.popup-row {
  padding: 24rpx 28rpx;
  display: flex;
  align-items: center;
  gap: 16rpx;
  border-bottom: 1rpx solid #eef2f7;
}

.popup-row-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}

.popup-row-title {
  color: #333333;
  font-size: 28rpx;
}

</style>
