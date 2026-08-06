<template>
  <view class="dispatch-page">
    <custom-nav-bar :title="$t('device.maintDispatchPendingTasks')" bg-color="#ffffff" tint-color="#111111" :blur="false" />

    <scroll-view scroll-y class="page-scroll">
      <view class="form-panel">
        <view class="form-row selectable" @tap="showEquipmentPanel = true">
          <text class="form-label required">{{ $t('device.repairTaskEquipment') }}</text>
          <view class="form-value-wrap">
            <text class="form-value" :class="{ placeholder: !selectedEquipment }">{{ equipmentLabel }}</text>
            <image class="scan-icon" src="/static/image/hidden-danger-manage/scan-code.png" mode="aspectFit" />
          </view>
        </view>

        <view class="form-row selectable" @tap="showSpecialtyPanel = true">
          <text class="form-label">{{ $t('device.repairTaskSpecialty') }}</text>
          <view class="form-value-wrap">
            <text class="form-value" :class="{ placeholder: !selectedSpecialty }">{{ specialtyLabel }}</text>
            <uni-icons type="right" size="16" color="#b8b8b8"></uni-icons>
          </view>
        </view>

        <view class="form-row selectable" @tap="openTeamPanel">
          <text class="form-label">{{ $t('device.maintDispatchTeam') }}</text>
          <view class="form-value-wrap">
            <text class="form-value" :class="{ placeholder: !selectedTeam }">{{ teamLabel }}</text>
            <uni-icons type="right" size="16" color="#b8b8b8"></uni-icons>
          </view>
        </view>

        <view class="form-row selectable" @tap="openExecutorPanel">
          <text class="form-label required">{{ $t('device.maintDispatchPlanPerson') }}</text>
          <view class="form-value-wrap">
            <text class="form-value multi-value" :class="{ placeholder: !selectedExecutors.length }">{{ executorLabel }}</text>
            <uni-icons type="right" size="16" color="#b8b8b8"></uni-icons>
          </view>
        </view>

        <view class="form-row date-row">
          <text class="form-label required">{{ $t('device.maintDispatchPlanTime') }}</text>
          <view class="date-controls">
            <view class="date-control" @click="showPlanDatePicker = true">{{ planDate }}</view>
            <view class="date-control" @click="showPlanTimePicker = true">{{ planTime }}:00</view>
          </view>
        </view>

        <view class="desc-section">
          <text class="desc-title">{{ $t('device.maintDetailDesc') }}</text>
          <view class="desc-input-wrap">
            <textarea v-model="form.maintDesc" class="desc-textarea" maxlength="500"
              :placeholder="$t('device.maintDispatchHiddenDangerPh')" placeholder-class="desc-placeholder" :cursor-spacing="120"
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
      <button class="action-btn confirm-btn" hover-class="confirm-hover" :class="{ disabled: submitting || detailLoading }"
        :loading="submitting" :disabled="submitting || detailLoading" @tap="handleDispatch">
        {{ $t('device.maintDispatchBtn') }}
      </button>
    </view>

    <!-- 专业选择（轻量，内联保留） -->
    <u-popup :show="showSpecialtyPanel" mode="bottom" round="20" @close="showSpecialtyPanel = false">
      <view class="popup-panel-short">
        <view class="popup-header">
          <text class="popup-cancel" @tap="showSpecialtyPanel = false">{{ $t('common.cancel') }}</text>
          <text class="popup-title">{{ $t('device.maintDispatchSelectSpecialty') }}</text>
          <text class="popup-action"></text>
        </view>
        <view class="specialty-list">
          <view v-if="!specialties.length" class="popup-empty">{{ $t('device.maintDispatchNoOptions') }}</view>
        <view v-for="item in specialties" :key="item.id" class="popup-row" @tap="selectSpecialty(item)">
          <view class="popup-row-main">
            <text class="popup-row-title">{{ item.name }}</text>
          </view>
          <uni-icons v-if="selectedSpecialty?.id === item.id" type="checkbox-filled" size="24"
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

    <app-date-time-picker v-model:show="showPlanDatePicker" v-model="planDate" mode="date"
      value-type="string" format="YYYY-MM-DD" @confirm="onPlanDateConfirm" />
    <app-date-time-picker v-model:show="showPlanTimePicker" v-model="planTime" mode="time"
      value-type="string" format="HH:mm" :anchor-date="planDate" @confirm="onPlanTimeConfirm" />

    <custom-global-modal />
  </view>
</template>

<script setup>

import { useI18n } from 'vue-i18n';
import { computed, reactive, ref } from 'vue';
import { API } from '@/api/index.js';
import {
  AppDateTimePicker,
  combineDateAndTime,
  formatDateValue,
} from '@/components/common/date-picker';
import { getCurrentOrgId } from './composables/useOrgInfo.js';
import {
  buildSubmitMaintTaskPayload,
  buildTaskItemPayload,
  normalizeMaterialOption,
} from './utils/equipment-maint-item.js';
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
const rawTask = ref({});
const selectedEquipment = ref(null);
const selectedSpecialty = ref(null);
const selectedTeam = ref(null);
const selectedExecutors = ref([]);
const selectedItems = ref([]);
const submitting = ref(false);
const detailLoading = ref(false);
const pendingMaterialItemKey = ref('');

const now = new Date();
const planDate = ref(formatDateValue(now, 'YYYY-MM-DD'));
const planTime = ref(formatDateValue(now, 'HH:mm'));
const form = reactive({ maintDesc: '' });

// ===== 面板显示控制 =====
const showEquipmentPanel = ref(false);
const showSpecialtyPanel = ref(false);
const showTeamPanel = ref(false);
const showExecutorPopup = ref(false);
const showItemSelectorPanel = ref(false);
const showMaterialPanel = ref(false);
const showCreateMaterialPopup = ref(false);
const showPlanDatePicker = ref(false);
const showPlanTimePicker = ref(false);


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
  return `【${selectedEquipment.value.code}】${selectedEquipment.value.name}`;
});
const specialtyLabel = computed(() => selectedSpecialty.value?.name || t('common.pleaseSelect'));
const teamLabel = computed(() => selectedTeam.value?.name || t('common.pleaseSelect'));
const executorLabel = computed(() => {
  if (!selectedExecutors.value.length) return t('common.pleaseSelect');
  return selectedExecutors.value.map(item => item.name).join('，');
});

// ===== 生命周期 =====
onLoad(options => {
  taskId.value = options?.id || '';
  if (taskId.value) loadDetail();
});

onShow(() => {
  consumeSelectedItems();
  consumeCreatedMaterial();
});

function onPlanDateConfirm(payload) { planDate.value = payload.text; }
function onPlanTimeConfirm(payload) { planTime.value = payload.text; }

async function loadDetail() {
  detailLoading.value = true;
  try {
    const res = await API.maintenance.getMaintTaskDetail(taskId.value);
    const detail = res.data;
    rawTask.value = detail;
    selectedEquipment.value = detail.equipment;
    selectedSpecialty.value = specialties.value.find(item => item.id === detail.major)
      || (detail.major ? { id: detail.major, name: detail.major } : null);
    selectedTeam.value = detail.team;
    selectedExecutors.value = normalizeExecutors(detail.accountList);
    planDate.value = formatDateValue(detail.scheduleStartDate, 'YYYY-MM-DD');
    planTime.value = formatDateValue(detail.scheduleStartDate, 'HH:mm');
    form.maintDesc = detail.maintDesc ?? '';
    selectedItems.value = normalizeTaskItems(detail.taskItemList);
  } catch (error) {
    console.warn('[保养派工] 加载待派工详情失败:', error);
    rawTask.value = {};
    showNoticeModal({
      title: error?.errors?.[0]?.errmsg || t('device.maintDetailLoadFail'),
      icon: 'none',
    });
  } finally {
    detailLoading.value = false;
  }
}

function normalizeExecutors(rows) {
  if (!Array.isArray(rows)) return [];
  return rows.map(item => ({
    ...item,
    raw: item,
    id: item.id,
    name: item.personName,
    teamName: item.dept?.depName || '',
    personUuid: item.personUuid,
  }));
}

function normalizeTaskItems(rows) {
  if (!Array.isArray(rows)) return [];
  return rows.map((item, index) => ({
    ...item,
    raw: item,
    id: item.id,
    localKey: item.id || `task-item-${index}`,
    type: item.maintItem?.type,
    typeLabel: item.maintItem?.name,
    part: item.lubriPosition,
    method: item.lubriType,
    pointCount: item.lubriPoint,
    description: item.remark,
    maintItem: item.maintItem,
    materialRows: normalizeTaskMaterials(item.taskMaterialList),
  }));
}

function normalizeTaskMaterials(rows) {
  if (!Array.isArray(rows)) return [];
  return rows.map((row, index) => ({
    localKey: row.id || `task-material-${index}`,
    materialId: row.material.id,
    name: row.material.name,
    code: row.material.code,
    unit: row.material.unit.name,
    unitId: row.material.unit.id,
    amount: row.realUsage ?? row.standardUsage ?? '',
    raw: row.material,
    rawTaskMaterial: row,
  }));
}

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
    showNoticeModal({ title: t('device.maintDispatchSelectEquipmentFirst'), icon: 'none' });
    return;
  }
  showTeamPanel.value = true;
}

function selectTeam(item) {
  selectedTeam.value = item;
  selectedExecutors.value = item.accounts.map(teamAccount => {
    const account = teamAccount.account;
    return {
      ...account,
      raw: account,
      id: account.id,
      name: account.personName,
      teamName: item.name,
      personUuid: account.personUuid,
    };
  });
  showTeamPanel.value = false;
}

// ===== 执行人 =====
function openExecutorPanel() {
  if (!selectedEquipment.value) {
    showNoticeModal({ title: t('device.maintDispatchSelectEquipmentFirst'), icon: 'none' });
    return;
  }
  showExecutorPopup.value = true;
}

function confirmExecutors(list) {
  selectedExecutors.value = list;
  if (selectedTeam.value) {
    const teamAccounts = selectedTeam.value.accounts.map(teamAccount => teamAccount.account);
    const currentIds = list.map(item => String(item.id)).sort();
    const teamIds = teamAccounts.map(item => String(item.id)).sort();
    const isSameAsTeam = currentIds.length === teamIds.length
      && currentIds.every((id, index) => id === teamIds[index]);
    if (!isSameAsTeam) selectedTeam.value = null;
  }
}

// ===== 保养项目 =====
function openItemSelector() {
  if (!selectedEquipment.value) {
    showNoticeModal({ title: t('device.maintDispatchSelectEquipmentFirst'), icon: 'none' });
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
    showNoticeModal({ title: t('device.maintDispatchMaterialDuplicate'), icon: 'none' });
    return;
  }
  item.materialRows.push(normalized);
  pendingMaterialItemKey.value = '';
}

function openCreateMaterial() {
  if (!pendingMaterialItemKey.value) {
    showNoticeModal({ title: t('device.maintDispatchProjectNotFound'), icon: 'none' });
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
    showNoticeModal({ title: t('device.maintDispatchMaterialDuplicate'), icon: 'none' });
    return;
  }
  item.materialRows.push(normalized);
  showNoticeModal({ title: t('device.maintDispatchMaterialAdded'), icon: 'success' });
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
    showNoticeModal({ title: t('device.maintDispatchMaterialDuplicate'), icon: 'none' });
    return;
  }
  item.materialRows.push(normalized);
  showNoticeModal({ title: t('device.maintDispatchMaterialAdded'), icon: 'success' });
}

// ===== 表单提交 =====
function validateForm() {
  if (!selectedEquipment.value) return t('device.repairTaskValidateEquipment');
  if (!selectedTeam.value && !selectedExecutors.value.length) return t('device.maintDispatchSelectPlanPerson');
  if (!planDate.value || !planTime.value) return t('device.maintDispatchSelectPlanTime');
  if (!selectedItems.value.length) return t('device.maintDispatchSelectMinOneHint');
  return '';
}

async function handleDispatch() {
  const message = validateForm();
  if (message) {
    showNoticeModal({ title: message, icon: 'none' });
    return;
  }
  submitting.value = true;
  try {
    const orgId = getCurrentOrgId();
    const scheduleStartDate = combineDateAndTime(planDate.value, planTime.value).getTime();
    const submitPayload = buildSubmitMaintTaskPayload({
      orgId,
      equipment: selectedEquipment.value,
      team: selectedTeam.value || null,
      accountList: selectedTeam.value ? [] : selectedExecutors.value.map(item => item.raw),
      major: selectedSpecialty.value?.id || 'JIXIE',
      scheduleStartDate,
      taskItems: selectedItems.value,
      maintDesc: form.maintDesc,
    });
    const payload = taskId.value
      ? buildExistingTaskPayload(submitPayload, orgId)
      : submitPayload;
    if (taskId.value) {
      await API.maintenance.updateMaintTask(taskId.value, payload);
    } else {
      await API.maintenance.submitMaintTask(payload);
    }
    showNoticeModal({ title: t('device.maintDispatchSuccess'), icon: 'success' });
    setTimeout(() => { uni.navigateBack(); }, 500);
  } catch (error) {
    console.error('[保养派工] 派工失败:', error);
    showNoticeModal({ title: error?.message || error?.msg || t('device.maintDispatchFail'), icon: 'none' });
  } finally {
    submitting.value = false;
  }
}

function buildExistingTaskPayload(submitPayload, orgId) {
  return {
    ...rawTask.value,
    ...submitPayload,
    id: taskId.value,
    taskItemList: selectedItems.value.map(item => buildExistingTaskItemPayload(item, orgId)),
  };
}

function buildExistingTaskItemPayload(item, orgId) {
  const source = item.raw;
  if (!Array.isArray(source?.taskMaterialList)) {
    return buildTaskItemPayload(item, orgId);
  }
  return {
    ...source,
    maintItem: item.maintItem,
    remark: item.description,
    lubriPoint: item.pointCount,
    lubriPosition: item.part,
    lubriType: item.method,
    taskMaterialList: item.materialRows.map(material => ({
      ...material.rawTaskMaterial,
      material: material.raw,
      realUsage: String(material.amount ?? '').trim(),
    })),
    isOpenDetail: true,
  };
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
  flex: 1;
  max-width: none;
  text-align: left;
}

.multi-value {
  white-space: normal;
  line-height: 1.4;
}

.placeholder {
  color: #999999;
}

.scan-icon {
  width: 40rpx;
  height: 40rpx;
  flex-shrink: 0;
}

.date-row {
  align-items: center;
}

.date-controls {
  flex: 1;
  min-width: 0;
  display: flex;
  justify-content: flex-start;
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
  color: #666666;
  font-size: 28rpx;
  font-weight: 400;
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
  z-index: 20;
  padding: 30rpx 24rpx calc(30rpx + env(safe-area-inset-bottom));
  background: #ffffff;
  box-shadow: 0 -4rpx 16rpx rgba(0, 0, 0, 0.04);
  box-sizing: border-box;
  pointer-events: auto;
}

.action-btn {
  position: relative;
  z-index: 1;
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
