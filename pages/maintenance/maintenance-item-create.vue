<template>
  <view class="create-page">
    <custom-nav-bar title="新增保养项目" bg-color="#ffffff" tint-color="#111111" :blur="false" />

    <scroll-view scroll-y class="page-scroll">
      <view class="form-panel">
        <view class="form-row selectable" @tap="openTypePicker">
          <text class="form-label required">保养项目类型</text>
          <view class="form-value-wrap">
            <text class="form-value" :class="{ placeholder: !form.maintItem }">{{ form.maintItem?.name || '请选择' }}</text>
            <uni-icons type="right" size="16" color="#b8b8b8"></uni-icons>
          </view>
        </view>

        <view class="form-row input-row">
          <text class="form-label required">部位</text>
          <input v-model="form.part" class="form-input" placeholder="请输入保养部位" @input="syncDescription" />
        </view>

        <view class="form-row input-row">
          <text class="form-label">保养方式</text>
          <input v-model="form.method" class="form-input" placeholder="请输入润滑/清洗方式" />
        </view>

        <view class="form-row input-row">
          <text class="form-label">保养点数</text>
          <input v-model="form.pointCount" class="form-input" type="number" placeholder="请输入点数" />
        </view>

        <view class="form-row">
          <text class="form-label">首次保养时间</text>
          <text class="readonly-value">{{ firstTimeText }}</text>
        </view>

        <view class="desc-section">
          <text class="desc-title required">描述</text>
          <view class="desc-input-wrap">
            <textarea
              v-model="form.description"
              class="desc-textarea"
              maxlength="300"
              placeholder="自动生成后可手动修改"
              placeholder-class="desc-placeholder"
              :cursor-spacing="120"
              :show-confirm-bar="false"
            />
            <text class="word-count">{{ form.description.length }}/300</text>
          </view>
        </view>
      </view>
    </scroll-view>

    <view class="bottom-actions">
      <button class="action-btn cancel-btn" hover-class="btn-hover" @tap="goBack">取消</button>
      <button class="action-btn confirm-btn" hover-class="confirm-hover" :loading="submitting" :disabled="submitting" @tap="handleSave">保存</button>
    </view>

    <u-popup :show="showTypePicker" mode="bottom" round="20" @close="showTypePicker = false">
      <view class="type-panel">
        <view class="type-header">
          <text class="type-action" @tap="showTypePicker = false">取消</text>
          <text class="type-title">保养项目类型</text>
          <text class="type-action"></text>
        </view>
        <view v-if="catalogLoading" class="type-empty">加载中...</view>
        <view v-else-if="!maintItemCatalog.length" class="type-empty">暂无保养类型</view>
        <view v-for="item in maintItemCatalog" :key="item.id" class="type-row" @tap="selectMaintItem(item)">
          <view>
            <text class="type-name">{{ item.name }}</text>
            <text class="type-sub">{{ getMaterialLabelFromMaintItem(item) }}</text>
          </view>
          <uni-icons v-if="form.maintItem?.id === item.id" type="checkbox-filled" size="18" color="#1778FD"></uni-icons>
        </view>
      </view>
    </u-popup>
  </view>
</template>

<script setup>
import { computed, reactive, ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { API } from '@/api/index.js';
import {
  buildBatchNewMaintItem,
  buildEquipmentMaintItemsQuery,
  buildMaintItemCatalogQuery,
  getCurrentOrgId,
  getMaterialLabelFromMaintItem,
  normalizeEquipmentMaintItem,
  toDayStart,
} from './utils/equipment-maint-item.js';

const ITEM_DRAFT_KEY = 'maintenanceItemDraft';
const CREATED_ITEM_KEY = 'maintenanceCreatedItem';

const draft = uni.getStorageSync(ITEM_DRAFT_KEY) || {};
const equipment = ref(draft.equipment || null);
const major = ref(draft.major || draft.specialty?.id || 'JIXIE');
const submitting = ref(false);
const showTypePicker = ref(false);
const catalogLoading = ref(false);
const maintItemCatalog = ref([]);
const firstMaintTime = ref(Date.now());

const form = reactive({
  maintItem: null,
  part: '',
  method: '',
  pointCount: '',
  description: '',
});

const firstTimeText = computed(() => formatDateTime(firstMaintTime.value));

onLoad(() => {
  loadMaintItemCatalog();
});

function formatDateTime(value) {
  const date = new Date(value);
  const pad = num => String(num).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

async function loadMaintItemCatalog() {
  const orgId = getCurrentOrgId();
  if (!orgId) return;
  catalogLoading.value = true;
  try {
    const res = await API.maintenance.getMaintItemCatalog(buildMaintItemCatalogQuery({ orgId, major: major.value }));
    maintItemCatalog.value = Array.isArray(res.data) ? res.data : [];
  } catch (error) {
    console.warn('[新增保养项目] 保养类型加载失败:', error);
    maintItemCatalog.value = [];
  } finally {
    catalogLoading.value = false;
  }
}

async function openTypePicker() {
  showTypePicker.value = true;
  if (!maintItemCatalog.value.length) {
    await loadMaintItemCatalog();
  }
}

function selectMaintItem(maintItem) {
  form.maintItem = maintItem;
  showTypePicker.value = false;
  syncDescription();
}

function syncDescription() {
  const equipmentCode = equipment.value?.code || '';
  const equipmentName = equipment.value?.name || '';
  const typeName = form.maintItem?.name || '';
  form.description = equipmentCode
    ? `[${equipmentCode}]${equipmentName}${form.part || ''}${typeName}`
    : `${equipmentName}${form.part || ''}${typeName}`;
}

function validateForm() {
  if (!form.maintItem) return '请选择保养项目类型';
  if (!form.part.trim()) return '请输入保养部位';
  if (!form.description.trim()) return '请输入描述';
  return '';
}

async function handleSave() {
  const message = validateForm();
  if (message) {
    uni.showToast({ title: message, icon: 'none' });
    return;
  }

  const orgId = getCurrentOrgId();
  const equipmentId = equipment.value?.id;
  if (!equipmentId || !orgId) {
    uni.showToast({ title: '未获取到设备或组织信息', icon: 'none' });
    return;
  }

  const part = form.part.trim();
  submitting.value = true;
  try {
    const existingRes = await API.maintenance.getEquipmentMaintItems(
      buildEquipmentMaintItemsQuery({ orgId, equipmentId })
    );
    const existingRows = Array.isArray(existingRes.data) ? existingRes.data : [];
    const isDuplicate = existingRows.some(
      row => String(row.maintItem?.id) === String(form.maintItem.id) && row.lubriPosition === part
    );
    if (isDuplicate) {
      uni.showToast({ title: '已存在相同设备保养项目', icon: 'none' });
      return;
    }

    const maxSort = existingRows.reduce((max, row) => Math.max(max, Number(row.sortOrder) || 0), 0);
    const newItem = buildBatchNewMaintItem({
      maintItem: form.maintItem,
      equipment: equipment.value,
      orgId,
      part,
      method: form.method.trim(),
      pointCount: form.pointCount,
      description: form.description.trim(),
      firstMaintDate: toDayStart(firstMaintTime.value),
      sortOrder: maxSort + 1,
    });

    await API.maintenance.batchUpdateEquipmentMaintItems(equipmentId, [...existingRows, newItem]);

    const listRes = await API.maintenance.getEquipmentMaintItems(
      buildEquipmentMaintItemsQuery({
        orgId,
        equipmentId,
        major: major.value,
      })
    );
    const rows = Array.isArray(listRes.data) ? listRes.data : [];
    const created =
      rows.find(row => String(row.maintItem?.id) === String(form.maintItem.id) && row.lubriPosition === part) ||
      newItem;

    uni.setStorageSync(CREATED_ITEM_KEY, {
      item: normalizeEquipmentMaintItem(created),
      time: Date.now(),
    });
    uni.showToast({ title: '新增成功', icon: 'success' });
    setTimeout(() => uni.navigateBack(), 400);
  } catch (error) {
    console.error('[新增保养项目] 保存失败:', error);
    uni.showToast({ title: '新增失败，请稍后重试', icon: 'none' });
  } finally {
    submitting.value = false;
  }
}

function goBack() {
  uni.navigateBack();
}
</script>

<style lang="scss" scoped>
.create-page {
  min-height: 100vh;
  background: #f4f7fb;
  display: flex;
  flex-direction: column;
}

.page-scroll {
  flex: 1;
  min-height: 0;
}

.form-panel {
  margin: 20rpx 24rpx 0;
  background: #ffffff;
  border-radius: 8rpx;
  border: 1rpx solid #e8eef7;
}

.form-row {
  min-height: 96rpx;
  padding: 0 24rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1rpx solid #eef2f7;
}

.form-label {
  width: 220rpx;
  flex-shrink: 0;
  color: #253044;
  font-size: 28rpx;
}

.required::after {
  content: '*';
  color: #e5483f;
  margin-left: 4rpx;
}

.form-value-wrap {
  flex: 1;
  min-width: 0;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 10rpx;
}

.form-value,
.readonly-value {
  color: #1f2a3d;
  font-size: 27rpx;
}

.form-value.placeholder {
  color: #a6b0c0;
}

.form-input {
  flex: 1;
  min-width: 0;
  color: #1f2a3d;
  font-size: 27rpx;
  text-align: right;
}

.desc-section {
  padding: 24rpx;
}

.desc-title {
  color: #253044;
  font-size: 30rpx;
  font-weight: 600;
}

.desc-input-wrap {
  position: relative;
  margin-top: 18rpx;
  background: #f6f8fb;
  border-radius: 8rpx;
  padding: 18rpx;
}

.desc-textarea {
  width: 100%;
  height: 180rpx;
  color: #253044;
  font-size: 27rpx;
  line-height: 1.5;
}

.desc-placeholder,
.word-count {
  color: #a6b0c0;
}

.word-count {
  position: absolute;
  right: 18rpx;
  bottom: 14rpx;
  font-size: 22rpx;
}

.bottom-actions {
  padding: 18rpx 24rpx calc(18rpx + env(safe-area-inset-bottom));
  background: #ffffff;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20rpx;
  box-shadow: 0 -8rpx 24rpx rgba(31, 42, 61, 0.06);
}

.action-btn {
  height: 82rpx;
  border-radius: 8rpx;
  font-size: 30rpx;
  border: 0;
}

.cancel-btn {
  color: #354052;
  background: #f1f4f8;
}

.confirm-btn {
  color: #ffffff;
  background: #1778fd;
}

.type-panel {
  background: #ffffff;
  padding-bottom: env(safe-area-inset-bottom);
}

.type-header {
  height: 92rpx;
  padding: 0 28rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1rpx solid #eef2f7;
}

.type-title {
  color: #1f2a3d;
  font-size: 30rpx;
  font-weight: 600;
}

.type-action {
  min-width: 90rpx;
  color: #1778fd;
  font-size: 27rpx;
}

.type-row {
  min-height: 100rpx;
  padding: 0 28rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1rpx solid #eef2f7;
}

.type-name {
  display: block;
  color: #253044;
  font-size: 28rpx;
}

.type-sub {
  display: block;
  margin-top: 6rpx;
  color: #7b8798;
  font-size: 24rpx;
}

.type-empty {
  padding: 40rpx 0;
  text-align: center;
  color: #98a2b3;
  font-size: 27rpx;
}
</style>
