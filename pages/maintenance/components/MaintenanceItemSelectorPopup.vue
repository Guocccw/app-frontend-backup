<template>
  <!-- 保养项目选择面板 -->
  <custom-selector-popup v-model:show="visible" v-model:keyword="itemKeyword" :title="$t('device.maintenance.maintenanceMaintenanceDispatch.04e9f2')" searchable
    :search-placeholder="$t('device.maintenance.maintenanceMaintenanceDispatch.ea8836')" content-fit>
    <template #search-extra>
      <view class="inline-add" @tap="openCreatePanel">{{ $t('device.maintenance.maintenanceMaintenanceDispatch.3d302f') }}</view>
    </template>

    <view v-if="itemLoading" class="popup-empty">{{ $t('device.loading') }}</view>
    <view v-else-if="!filteredItems.length" class="popup-empty">{{ $t('device.maintenance.maintenanceMaintenanceDetail.655426') }}</view>
    <view v-for="item in filteredItems" :key="item.localKey" class="selector-row" @tap="toggleItem(item)">
      <text class="selector-name">{{ item.description || buildDesc(item) }}</text>
      <view class="selector-check" :class="{ checked: isItemChecked(item) }">
        <uni-icons v-if="isItemChecked(item)" type="checkmarkempty" size="16" color="#ffffff"></uni-icons>
      </view>
    </view>

    <template #footer>
      <view class="sheet-actions selector-footer-actions">
        <button class="action-btn reset-btn" hover-class="btn-hover" @tap="resetSelection">{{ $t('device.reset') }}</button>
        <button class="action-btn confirm-btn" hover-class="confirm-hover" @tap="confirmSelection">{{ $t('device.confirm') }}</button>
      </view>
    </template>
  </custom-selector-popup>

  <!-- 新增保养项目面板 -->
  <custom-selector-popup v-model:show="showCreatePanel" :title="$t('device.maintenance.maintenanceMaintenanceDispatch.73d131')" content-fit>
    <template #head-left>
      <view class="selector-back" @tap="showCreatePanel = false">
        <uni-icons type="left" size="22" color="#111111"></uni-icons>
      </view>
    </template>

    <view class="form-panel sheet-form create-selector-form">
      <view class="form-row selectable" @tap="openTypePicker">
        <text class="form-label required">{{ $t('device.maintenance.maintenanceMaintenanceDispatch.e4b920') }}</text>
        <view class="form-value-wrap">
          <text class="form-value" :class="{ placeholder: !createForm.maintItem }">{{
            createForm.maintItem?.name || $t('device.repairTaskPleaseSelect')
          }}</text>
        </view>
      </view>
      <view class="form-row input-row">
        <text class="form-label">{{ $t('device.maintenance.maintenanceMaintenanceDetail.da8058') }}</text>
        <input v-model="createForm.part" class="form-input" :placeholder="$t('device.repairTaskCooperateStaffPh')" @input="syncCreateDescription" />
      </view>
      <view class="form-row input-row">
        <text class="form-label">{{ $t('device.maintenance.maintenanceMaintenanceDispatch.d57756') }}</text>
        <input v-model="createForm.method" class="form-input" :placeholder="$t('device.repairTaskCooperateStaffPh')" />
      </view>
      <view class="form-row input-row">
        <text class="form-label">{{ $t('device.maintenance.maintenanceMaintenanceDispatch.c2d8a8') }}</text>
        <input v-model="createForm.pointCount" class="form-input" type="number" :placeholder="$t('device.repairTaskCooperateStaffPh')"
          @input="handlePointCountInput" />
      </view>
      <view class="form-row">
        <text class="form-label">{{ $t('device.maintenance.maintenanceMaintenanceDispatch.b77fe8') }}</text>
        <text class="readonly-value">{{ firstTimeText }}</text>
      </view>
      <view class="desc-section create-desc">
        <text class="desc-title required">{{ $t('device.maintenance.maintenanceMaintenanceDispatch.49ba9d') }}</text>
        <view class="desc-input-wrap">
          <textarea v-model="createForm.description" class="desc-textarea" maxlength="300"
            :placeholder="$t('device.maintenance.maintenanceMaintenanceDispatch.21f0a3')" placeholder-class="desc-placeholder" :cursor-spacing="120"
            :show-confirm-bar="false" />
        </view>
      </view>
    </view>

    <template #footer>
      <view class="sheet-actions selector-footer-actions">
        <button class="action-btn reset-btn" hover-class="btn-hover" @tap="resetCreateForm">{{ $t('device.reset') }}</button>
        <button class="action-btn confirm-btn" hover-class="confirm-hover" :loading="creatingItem"
          :disabled="creatingItem" @tap="handleCreateItem">{{ $t('device.confirm') }}</button>
      </view>
    </template>
  </custom-selector-popup>

  <!-- 保养类型选择器 -->
  <u-popup :show="showTypePicker" mode="bottom" round="12" @close="showTypePicker = false">
    <view class="type-panel">
      <view class="popup-header">
        <text class="popup-cancel" @tap="showTypePicker = false">{{ $t('device.cancel') }}</text>
        <text class="popup-title">{{ $t('device.maintenance.maintenanceMaintenanceDispatch.e4b920') }}</text>
        <text class="popup-action"></text>
      </view>
      <view v-if="catalogLoading" class="popup-empty">{{ $t('device.loading') }}</view>
      <view v-else-if="!catalog.length" class="popup-empty">{{ $t('device.maintenance.maintenanceMaintenanceDispatch.808e82') }}</view>
      <view v-for="item in catalog" :key="item.id" class="popup-row" @tap="selectType(item)">
        <view class="popup-row-main">
          <text class="popup-row-title">{{ item.name }}</text>
          <text class="popup-row-sub">{{ getMaterialLabel(item) }}</text>
        </view>
        <uni-icons v-if="createForm.maintItem?.id === item.id" type="checkbox-filled" size="24"
          color="#1778FD"></uni-icons>
      </view>
    </view>
  </u-popup>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { getCurrentOrgId } from '../composables/useOrgInfo.js';
import {
  buildBatchNewMaintItem,
  buildEquipmentMaintItemsQuery,
  buildMaintItemCatalogQuery,
  buildMaintItemDescription,
  getMaterialLabelFromMaintItem,
  normalizeEquipmentMaintItem,
  normalizeMaterialOption,
  toDayStart,
} from '../utils/equipment-maint-item.js';

const { t } = useI18n();
const MAX_POINT_COUNT = 2147483647;

const props = defineProps({
  show: { type: Boolean, default: false },
  equipment: { type: Object, default: null },
  specialty: { type: Object, default: null },
  currentItems: { type: Array, default: () => [] },
});
const emit = defineEmits(['update:show', 'confirm']);

const visible = ref(false);
const itemKeyword = ref('');
const itemLoading = ref(false);
const maintItems = ref([]);
const pendingItems = ref([]);
const showCreatePanel = ref(false);
const showTypePicker = ref(false);
const catalog = ref([]);
const catalogLoading = ref(false);
const creatingItem = ref(false);
const firstMaintTime = ref(Date.now());

const createForm = reactive({
  maintItem: null,
  part: '',
  method: '',
  pointCount: '',
  description: '',
});

const filteredItems = computed(() => {
  const kw = itemKeyword.value.trim().toLowerCase();
  if (!kw) return maintItems.value;
  return maintItems.value.filter(item =>
    `${item.part || ''} ${item.method || ''} ${item.description || ''} ${item.typeLabel || ''}`.toLowerCase().includes(kw)
  );
});

const firstTimeText = computed(() => {
  const pad = num => String(num).padStart(2, '0');
  const d = new Date(firstMaintTime.value);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:00`;
});

watch(() => props.show, (val) => {
  visible.value = val;
  if (val) {
    pendingItems.value = props.currentItems.map(cloneItem);
    loadMaintItems();
  }
});
watch(visible, (val) => {
  if (!val && props.show) emit('update:show', false);
});

// ===== 保养项目列表加载 =====
async function loadMaintItems() {
  if (!props.equipment) return;
  const orgId = getCurrentOrgId();
  if (!orgId) {
    uni.showToast({ title: t('device.repairTaskOrgMissing'), icon: 'none' });
    return;
  }
  itemLoading.value = true;
  try {
    const res = await API.maintenance.getEquipmentMaintItems(
      buildEquipmentMaintItemsQuery({
        orgId,
        equipmentId: props.equipment.id,
        major: props.specialty?.id || 'JIXIE',
      })
    );
    const rows = Array.isArray(res.data) ? res.data : [];
    const remoteItems = rows.map(normalizeItem);
    const merged = [...remoteItems];
    pendingItems.value.forEach(item => {
      if (!merged.some(row => row.localKey === item.localKey || row.id === item.id)) {
        merged.push(item);
      }
    });
    maintItems.value = merged;
  } catch (error) {
    console.warn('[保养派工] 保养项目加载失败:', error);
    maintItems.value = pendingItems.value.slice();
  } finally {
    itemLoading.value = false;
  }
}

function isItemChecked(item) {
  return pendingItems.value.some(row => row.localKey === item.localKey);
}

function toggleItem(item) {
  if (isItemChecked(item)) {
    pendingItems.value = pendingItems.value.filter(row => row.localKey !== item.localKey);
  } else {
    pendingItems.value = [...pendingItems.value, normalizeItem(item)];
  }
}

function resetSelection() {
  pendingItems.value = [];
}

function confirmSelection() {
  emit('confirm', pendingItems.value.map(cloneItem));
  emit('update:show', false);
}

function buildDesc(item) {
  return buildMaintItemDescription(props.equipment || {}, item);
}

function getMaterialLabel(item) {
  return getMaterialLabelFromMaintItem(item);
}

// ===== 新增保养项目 =====
function openCreatePanel() {
  resetCreateForm();
  showCreatePanel.value = true;
  loadCatalog();
}

async function openTypePicker() {
  showTypePicker.value = true;
  if (!catalog.value.length) await loadCatalog();
}

async function loadCatalog() {
  const orgId = getCurrentOrgId();
  const major = props.specialty?.id || 'JIXIE';
  if (!orgId) { catalog.value = []; return; }
  catalogLoading.value = true;
  try {
    const res = await API.maintenance.getMaintItemCatalog(buildMaintItemCatalogQuery({ orgId, major }));
    catalog.value = Array.isArray(res.data) ? res.data : [];
  } catch (error) {
    console.warn('[保养派工] 保养类型加载失败:', error);
    catalog.value = [];
  } finally {
    catalogLoading.value = false;
  }
}

function selectType(item) {
  createForm.maintItem = item;
  showTypePicker.value = false;
  syncCreateDescription();
}

function syncCreateDescription() {
  const code = props.equipment?.code || '';
  const name = props.equipment?.name || '';
  const typeName = createForm.maintItem?.name || '';
  createForm.description = code
    ? `[${code}]${name}${createForm.part || ''}${typeName}`
    : `${name}${createForm.part || ''}${typeName}`;
}

function resetCreateForm() {
  firstMaintTime.value = Date.now();
  createForm.maintItem = null;
  createForm.part = '';
  createForm.method = '';
  createForm.pointCount = '';
  createForm.description = '';
}

function handlePointCountInput(e) {
  const raw = String(e?.detail?.value ?? '');
  const digits = raw.replace(/[^\d]/g, '');
  if (!digits) { createForm.pointCount = ''; return; }
  const trimmed = digits.length > 10 ? digits.slice(0, 10) : digits;
  const num = Number(trimmed);
  if (Number.isNaN(num)) { createForm.pointCount = ''; return; }
  if (num > MAX_POINT_COUNT) { createForm.pointCount = String(MAX_POINT_COUNT); return; }
  createForm.pointCount = trimmed;
}

function validateCreateForm() {
  if (!createForm.maintItem) return t('device.maintenance.maintenanceMaintenanceDispatch.777bb1');
  if (!createForm.description.trim()) return t('device.maintenance.maintenanceMaintenanceDispatch.28ea5e');
  if (createForm.pointCount !== '' && createForm.pointCount !== null && createForm.pointCount !== undefined) {
    const raw = String(createForm.pointCount).trim();
    if (raw && !/^\d+$/.test(raw)) return t('device.maintenance.maintenanceMaintenanceDispatch.307115');
    const num = raw ? Number(raw) : null;
    if (num !== null && (!Number.isSafeInteger(num) || num < 0)) return t('device.maintenance.maintenanceMaintenanceDispatch.307115');
    if (num !== null && num > MAX_POINT_COUNT) return `保养点数最大为${MAX_POINT_COUNT}`;
  }
  return '';
}

async function handleCreateItem() {
  const message = validateCreateForm();
  if (message) { uni.showToast({ title: message, icon: 'none' }); return; }

  const orgId = getCurrentOrgId();
  const equipmentId = props.equipment?.id;
  if (!equipmentId || !orgId) {
    uni.showToast({ title: t('device.maintenance.maintenanceMaintenanceDispatch.e70cbe'), icon: 'none' });
    return;
  }

  const part = createForm.part.trim();
  const isDuplicate = maintItems.value.some(
    item => String(item.maintItem?.id) === String(createForm.maintItem.id) && item.part === part
  );
  if (isDuplicate) {
    uni.showToast({ title: t('device.maintenance.maintenanceMaintenanceDispatch.128297'), icon: 'none' });
    return;
  }

  creatingItem.value = true;
  try {
    const existingRes = await API.maintenance.getEquipmentMaintItems(
      buildEquipmentMaintItemsQuery({ orgId, equipmentId })
    );
    const existingRows = Array.isArray(existingRes.data) ? existingRes.data : [];
    const maxSort = existingRows.reduce((max, row) => Math.max(max, Number(row.sortOrder) || 0), 0);
    const newItem = buildBatchNewMaintItem({
      maintItem: createForm.maintItem,
      equipment: props.equipment,
      orgId,
      part,
      method: createForm.method.trim(),
      pointCount: createForm.pointCount,
      description: createForm.description.trim(),
      firstMaintDate: toDayStart(firstMaintTime.value),
      sortOrder: maxSort + 1,
    });

    await API.maintenance.batchUpdateEquipmentMaintItems(equipmentId, [...existingRows, newItem]);
    await loadMaintItems();

    // 新增项自动勾选
    const created = maintItems.value.find(
      item => String(item.maintItem?.id) === String(createForm.maintItem.id) && item.part === part
    );
    const target = created || normalizeItem({
      ...newItem,
      maintItem: createForm.maintItem,
      lubriPosition: part,
      lubriType: createForm.method.trim(),
      lubriPoint: createForm.pointCount,
      remark: createForm.description.trim(),
    });
    const normalized = normalizeItem(target);
    maintItems.value = [normalized, ...maintItems.value.filter(row => row.localKey !== normalized.localKey)];
    pendingItems.value = [normalized, ...pendingItems.value.filter(row => row.localKey !== normalized.localKey)];
    showCreatePanel.value = false;
    uni.showToast({ title: t('device.maintenance.maintenanceComponentsMaintenanceMaterialCreatePopup.026178'), icon: 'success' });
  } catch (error) {
    console.error('[新增保养项目] 保存失败:', error);
    uni.showToast({ title: t('device.maintenance.maintenanceComponentsMaintenanceMaterialCreatePopup.49c251'), icon: 'none' });
  } finally {
    creatingItem.value = false;
  }
}

// ===== 数据规范化 =====
function normalizeItem(item) {
  if (item.maintItem || item.lubriPosition !== undefined || item.raw) {
    return normalizeEquipmentMaintItem(item.raw || item);
  }
  const materialRows = normalizeMaterialRows(item);
  return {
    ...item,
    localKey: item.localKey || item.id || `${item.type || 'item'}-${item.part || item.position}-${Date.now()}`,
    typeLabel: item.typeLabel || item.maintItem?.name || '',
    part: item.part || item.position || '',
    method: item.method || item.maintenanceMethod || '',
    pointCount: item.pointCount || item.maintenancePointCount || 0,
    description: item.description || item.desc || '',
    materialLabel: item.materialLabel || getMaterialLabelFromMaintItem(item.maintItem),
    materialRows,
  };
}

function normalizeMaterialRows(item) {
  const rows = item.materialRows || item.materials || item.maintenanceMaterials || item.eqtMaintItemMaterialList || [];
  if (!Array.isArray(rows) || !rows.length) return [];
  return rows.map(row => {
    if (row.materialId || row.material) return normalizeMaterialOption(row.raw || row.material || row, row);
    return normalizeMaterialOption(null, row);
  });
}

function cloneItem(item) {
  return normalizeItem({
    ...item,
    materialRows: (item.materialRows || []).map(row => ({ ...row })),
  });
}
</script>

<style lang="scss" scoped>
@import "@/style/form-layout.scss";

.popup-empty {
  padding: 100rpx 0;
  text-align: center;
  color: #98a2b3;
  font-size: 26rpx;
}

.inline-add {
  color: #1778fd;
  font-size: 28rpx;
  white-space: nowrap;
  line-height: 72rpx;
}

.selector-row {
  min-height: 68rpx;
  padding: 16rpx 24rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20rpx;
}

.selector-row:last-child {
  margin-bottom: 30rpx;
}

.selector-name {
  min-width: 0;
  flex: 1;
  color: #333333;
  font-size: 28rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.selector-check {
  width: 32rpx;
  height: 32rpx;
  border: 2rpx solid #d8d8d8;
  border-radius: 6rpx;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.selector-check.checked {
  border-color: #1778fd;
  background: #1778fd;
}

.selector-back {
  width: 64rpx;
  height: 64rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.form-panel {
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

.placeholder {
  color: #999999;
}

.form-input {
  min-width: 0;
  flex: 1;
  color: #333333;
  font-size: 28rpx;
  text-align: right;
}

.readonly-value {
  color: #333333;
  font-size: 28rpx;
}

.sheet-form {
  margin-top: 0;
}

.create-selector-form {
  margin: 0;
}

.create-selector-form .form-row {
  padding: 0;
}

.create-selector-form .desc-section {
  padding: 24rpx 0 0;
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

.create-desc {
  min-height: 210rpx;
}

.type-panel {
  background: #ffffff;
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

.popup-row-sub {
  color: #7b8798;
  font-size: 24rpx;
}

.sheet-actions {
  padding: 20rpx 24rpx 22rpx;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16rpx;
  background: #ffffff;
}

.selector-footer-actions {
  width: 100%;
  padding: 8rpx 0 0;
  box-sizing: border-box;
}

.selector-footer-actions .action-btn {
  width: 100%;
  margin: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.action-btn {
  height: 82rpx;
  border-radius: 8rpx;
  font-size: 30rpx;
  border: 0;
}

.reset-btn {
  color: #333333;
  background: #ffffff;
  border: 1rpx solid #dddddd;
}

.confirm-btn {
  color: #ffffff;
  background: #1778fd;
}
</style>
