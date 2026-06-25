<template>
  <u-popup :show="show" mode="bottom" round="20" @close="$emit('update:show', false)">
    <view class="popup-panel">
      <view class="popup-header">
        <text class="popup-cancel" @tap="$emit('update:show', false)">{{ $t('device.cancel') }}</text>
        <text class="popup-title">{{ $t('device.repairTaskSelectMaterialTitle') }}</text>
        <text class="popup-action" @tap="handleCreate">{{ $t('device.maintenance.maintenanceComponentsMaintenanceMaterialCreatePopup.cd6d03') }}</text>
      </view>
      <view class="popup-search">
        <uni-icons type="search" size="16" color="#98a2b3"></uni-icons>
        <input v-model="keyword" class="popup-search-input" :placeholder="$t('device.maintenance.maintenanceMaintenanceDispatch.e7b002')" confirm-type="search"
          @confirm="loadList({ reset: true })" />
      </view>
      <scroll-view scroll-y class="popup-list" lower-threshold="80" @scrolltolower="loadMore">
        <view v-if="loading && !list.length" class="popup-empty">{{ $t('device.loading') }}</view>
        <view v-else-if="!list.length" class="popup-empty">{{ $t('device.repairTaskSelectMaterialEmpty') }}</view>
        <view v-for="item in list" :key="item.id" class="popup-row" @tap="handleSelect(item)">
          <view class="popup-row-main">
            <text class="popup-row-title">{{ item.name }}</text>
            <text v-if="item.code || item.unit?.name" class="popup-row-sub">
              {{ [item.code, item.unit?.name].filter(Boolean).join(' · ') }}
            </text>
          </view>
          <uni-icons type="right" size="16" color="#c6ceda"></uni-icons>
        </view>
        <view v-if="loading && list.length" class="load-more">{{ $t('device.loading') }}</view>
        <view v-else-if="!hasMore && list.length" class="load-more">{{ $t('device.repairNoMore') }}</view>
      </scroll-view>
    </view>
  </u-popup>
</template>

<script setup>
import { ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { getCurrentOrgId } from '../composables/useOrgInfo.js';
import { buildMaterialsQuery } from '../utils/equipment-maint-item.js';

const { t } = useI18n();

const props = defineProps({
  show: { type: Boolean, default: false },
});
const emit = defineEmits(['update:show', 'select', 'create']);

const keyword = ref('');
const list = ref([]);
const page = ref(0);
const pageSize = ref(20);
const hasMore = ref(true);
const loading = ref(false);

watch(() => props.show, (val) => {
  if (val) {
    keyword.value = '';
    loadList({ reset: true });
  }
});

async function loadList({ reset = false } = {}) {
  const orgId = getCurrentOrgId();
  if (!orgId) {
    list.value = [];
    uni.showToast({ title: t('device.repairTaskOrgMissing'), icon: 'none' });
    return;
  }
  if (loading.value) return;
  if (reset) { page.value = 0; hasMore.value = true; list.value = []; }
  if (!hasMore.value && !reset) return;

  loading.value = true;
  try {
    const res = await API.maintenance.getMaterials(
      buildMaterialsQuery({ orgId, keyword: keyword.value, page: page.value, size: pageSize.value })
    );
    const rows = Array.isArray(res.data) ? res.data : [];
    list.value = reset ? rows : [...list.value, ...rows];
    const pageable = res.pageable || {};
    hasMore.value = pageable.last === undefined ? rows.length >= pageSize.value : !pageable.last;
    if (hasMore.value) page.value += 1;
  } catch (error) {
    console.error('[保养派工] 加载物料失败:', error);
    if (reset) list.value = [];
    uni.showToast({ title: t('device.repairTaskSelectMaterialLoadFail'), icon: 'none' });
  } finally {
    loading.value = false;
  }
}

async function loadMore() {
  if (loading.value || !hasMore.value) return;
  await loadList();
}

function handleSelect(material) {
  emit('select', material);
  emit('update:show', false);
}

function handleCreate() {
  emit('create');
}
</script>

<style lang="scss" scoped>
.popup-panel {
  height: 76vh;
  background: #ffffff;
  display: flex;
  flex-direction: column;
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

.popup-search {
  margin: 18rpx 24rpx;
  height: 68rpx;
  padding: 0 18rpx;
  border-radius: 8rpx;
  background: #f4f5f8;
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.popup-search-input {
  flex: 1;
  min-width: 0;
  color: #1f2a3d;
  font-size: 26rpx;
}

.popup-list {
  flex: 1;
  min-height: 0;
}

.popup-empty {
  padding: 100rpx 0;
  text-align: center;
  color: #98a2b3;
  font-size: 26rpx;
}

.load-more {
  padding: 24rpx 0 32rpx;
  text-align: center;
  color: #98a2b3;
  font-size: 24rpx;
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
</style>
