<template>
  <view class="selector-page">
    <custom-nav-bar :title="$t('device.maintenance.maintenanceMaintenanceItemSelector.01a05d')" bg-color="#ffffff" tint-color="#111111" :blur="false" />

    <view class="equipment-bar">
      <text class="equipment-title">{{ equipmentLabel }}</text>
      <view class="create-btn" @tap="openCreate">
        <uni-icons type="plus" size="16" color="#1778FD"></uni-icons>
        <text>{{ $t('device.maintenance.maintenanceMaintenanceDispatch.73d131') }}</text>
      </view>
    </view>

    <view class="search-box">
      <uni-icons type="search" size="16" color="#98a2b3"></uni-icons>
      <input v-model="keyword" class="search-input" :placeholder="$t('device.maintenance.maintenanceMaintenanceItemSelector.995b6e')" confirm-type="search" />
    </view>

    <scroll-view scroll-y class="item-scroll">
      <view v-if="loading" class="empty-state">{{ $t('device.loading') }}</view>
      <view v-else-if="!filteredItems.length" class="empty-state">{{ $t('device.maintenance.maintenanceMaintenanceDetail.655426') }}</view>

      <view v-for="item in filteredItems" :key="item.localKey" class="item-row" @tap="toggleItem(item)">
        <view class="item-main">
          <view class="item-head">
            <text class="item-part">{{ item.part || $t('device.maintenance.maintenanceMaintenanceItemSelector.f23a11') }}</text>
            <text class="item-type">{{ item.typeLabel }}</text>
          </view>
          <text class="item-desc">{{ item.description || buildItemDescription(item) }}</text>
          <text class="item-meta">{{ item.method || $t('device.maintenance.maintenanceMaintenanceItemSelector.2d62ce') }} · {{ item.materialLabel }} · {{ item.pointCount || 0 }} 点</text>
        </view>
        <uni-icons :type="isChecked(item) ? 'checkbox-filled' : 'circle'" size="20" :color="isChecked(item) ? '#1778FD' : '#c6ceda'"></uni-icons>
      </view>
    </scroll-view>

    <view class="bottom-actions">
      <button class="action-btn reset-btn" hover-class="btn-hover" @tap="resetSelection">{{ $t('device.reset') }}</button>
      <button class="action-btn confirm-btn" hover-class="confirm-hover" @tap="confirmSelection">{{ $t('device.confirm') }}</button>
    </view>
  </view>
</template>

<script setup>
import { useI18n } from 'vue-i18n';
import { computed, ref } from 'vue';
import { API } from '@/api/index.js';
import {
  buildEquipmentMaintItemsQuery,
  buildMaintItemDescription,
  getCurrentOrgId,
  normalizeEquipmentMaintItem,
} from './utils/equipment-maint-item.js';
const { t } = useI18n();

const ITEM_DRAFT_KEY = 'maintenanceItemDraft';
const ITEM_SELECTION_KEY = 'maintenanceDispatchItemSelection';
const CREATED_ITEM_KEY = 'maintenanceCreatedItem';

const equipment = ref(null);
const major = ref('JIXIE');
const keyword = ref('');
const items = ref([]);
const selectedItems = ref([]);
const loading = ref(false);
const consumedCreatedTime = ref(0);

const equipmentLabel = computed(() => {
  if (!equipment.value) return t('device.maintenance.maintenanceMaintenanceItemSelector.3de89d');
  return `【${equipment.value.code || t('device.deviceCode')}】${equipment.value.name || t('device.deviceName')}`;
});

const filteredItems = computed(() => {
  const kw = keyword.value.trim().toLowerCase();
  if (!kw) return items.value;
  return items.value.filter(item =>
    `${item.part || ''} ${item.method || ''} ${item.description || ''} ${item.typeLabel || ''}`.toLowerCase().includes(kw)
  );
});

onLoad(() => {
  const draft = uni.getStorageSync(ITEM_DRAFT_KEY) || {};
  equipment.value = draft.equipment || null;
  major.value = draft.major || draft.specialty?.id || 'JIXIE';
  selectedItems.value = (draft.selectedItems || []).map(normalizeItem);
  loadItems();
});

onShow(() => {
  consumeCreatedItem();
});

async function loadItems() {
  if (!equipment.value) return;
  const orgId = getCurrentOrgId();
  if (!orgId) {
    uni.showToast({ title: t('device.repairTaskOrgMissing'), icon: 'none' });
    return;
  }
  loading.value = true;
  try {
    const res = await API.maintenance.getEquipmentMaintItems(
      buildEquipmentMaintItemsQuery({
        orgId,
        equipmentId: equipment.value.id,
        major: major.value,
      })
    );
    const rows = Array.isArray(res.data) ? res.data : [];
    const remoteItems = rows.map(normalizeItem);
    const merged = [...remoteItems];
    selectedItems.value.forEach(item => {
      if (!merged.some(row => row.localKey === item.localKey || row.id === item.id)) {
        merged.push(item);
      }
    });
    items.value = merged;
  } catch (error) {
    console.warn('[保养项目选择] 远程项目加载失败:', error);
    items.value = selectedItems.value.slice();
  } finally {
    loading.value = false;
  }
}

function consumeCreatedItem() {
  const payload = uni.getStorageSync(CREATED_ITEM_KEY);
  if (!payload || payload.time === consumedCreatedTime.value) return;
  consumedCreatedTime.value = payload.time;
  const item = normalizeItem(payload.item);
  if (!items.value.some(row => row.localKey === item.localKey)) {
    items.value = [item, ...items.value];
  }
  if (!selectedItems.value.some(row => row.localKey === item.localKey)) {
    selectedItems.value = [item, ...selectedItems.value];
  }
}

function normalizeItem(item) {
  if (item.maintItem || item.lubriPosition !== undefined || item.raw) {
    return normalizeEquipmentMaintItem(item.raw || item);
  }
  return {
    ...item,
    id: item.id,
    localKey: item.localKey || item.id || `${item.type || 'item'}-${item.part || ''}-${Date.now()}`,
    typeLabel: item.typeLabel || item.maintItem?.name || '',
    part: item.part || item.position || '',
    method: item.method || item.maintenanceMethod || '',
    pointCount: item.pointCount || item.maintenancePointCount || 0,
    description: item.description || item.desc || '',
    materialLabel: item.materialLabel || '',
  };
}

function buildItemDescription(item) {
  return buildMaintItemDescription(equipment.value || {}, item);
}

function isChecked(item) {
  return selectedItems.value.some(row => row.localKey === item.localKey);
}

function toggleItem(item) {
  if (isChecked(item)) {
    selectedItems.value = selectedItems.value.filter(row => row.localKey !== item.localKey);
  } else {
    selectedItems.value = [...selectedItems.value, item];
  }
}

function resetSelection() {
  selectedItems.value = [];
}

function confirmSelection() {
  uni.setStorageSync(ITEM_SELECTION_KEY, {
    items: selectedItems.value,
    time: Date.now(),
  });
  uni.navigateBack();
}

function openCreate() {
  if (!equipment.value) {
    uni.showToast({ title: t('device.maintenance.maintenanceMaintenanceDispatch.6a6bef'), icon: 'none' });
    return;
  }
  uni.setStorageSync(ITEM_DRAFT_KEY, {
    equipment: equipment.value,
    major: major.value,
    selectedItems: selectedItems.value,
  });
  uni.navigateTo({
    url: '/pages/maintenance/maintenance-item-create',
  });
}
</script>

<style lang="scss" scoped>
.selector-page {
  min-height: 100vh;
  background: #f4f7fb;
  display: flex;
  flex-direction: column;
}

.equipment-bar {
  margin: 18rpx 24rpx 0;
  padding: 20rpx 22rpx;
  background: #ffffff;
  border-radius: 8rpx;
  border: 1rpx solid #e8eef7;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 18rpx;
}

.equipment-title {
  min-width: 0;
  flex: 1;
  color: #253044;
  font-size: 28rpx;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.create-btn {
  display: flex;
  align-items: center;
  gap: 6rpx;
  color: #1778fd;
  font-size: 26rpx;
  flex-shrink: 0;
}

.search-box {
  margin: 18rpx 24rpx 0;
  height: 70rpx;
  padding: 0 18rpx;
  border-radius: 8rpx;
  background: #ffffff;
  border: 1rpx solid #e8eef7;
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.search-input {
  flex: 1;
  min-width: 0;
  color: #1f2a3d;
  font-size: 26rpx;
}

.item-scroll {
  flex: 1;
  min-height: 0;
  margin-top: 18rpx;
}

.empty-state {
  padding-top: 160rpx;
  text-align: center;
  color: #98a2b3;
  font-size: 27rpx;
}

.item-row {
  margin: 0 24rpx 16rpx;
  padding: 22rpx;
  background: #ffffff;
  border-radius: 8rpx;
  border: 1rpx solid #e8eef7;
  display: flex;
  align-items: center;
  gap: 18rpx;
}

.item-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.item-head {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.item-part {
  color: #1f2a3d;
  font-size: 30rpx;
  font-weight: 600;
}

.item-type {
  padding: 4rpx 12rpx;
  border-radius: 6rpx;
  color: #1677ff;
  background: #edf5ff;
  font-size: 23rpx;
}

.item-desc,
.item-meta {
  color: #647084;
  font-size: 24rpx;
  line-height: 1.35;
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

.reset-btn {
  color: #354052;
  background: #f1f4f8;
}

.confirm-btn {
  color: #ffffff;
  background: #1778fd;
}
</style>
