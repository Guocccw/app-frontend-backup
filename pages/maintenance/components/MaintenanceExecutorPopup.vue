<template>
  <custom-selector-popup v-model:show="visible" v-model:keyword="keyword" :title="$t('device.maintenance.maintenanceMaintenanceDispatch.382dd4')" searchable
    :search-placeholder="$t('device.maintenance.maintenanceMaintenanceDispatch.f77a6d')" :lower-threshold="80" @search="loadList({ reset: true })"
    @scrolltolower="loadMore">
    <view v-if="loading && !list.length" class="popup-empty">{{ $t('device.loading') }}</view>
    <view v-else-if="!list.length" class="popup-empty">{{ $t('device.orgAccountPickerEmpty') }}</view>
    <view v-for="item in list" :key="item.id" class="selector-row" @tap="toggle(item)">
      <view class="popup-row-main executor-row-main">
        <text class="popup-row-title">{{ item.name }}</text>
        <text v-if="item.teamName" class="popup-row-sub">{{ item.teamName }}</text>
      </view>
      <view class="selector-check" :class="{ checked: isChecked(item) }">
        <uni-icons v-if="isChecked(item)" type="checkmarkempty" size="16" color="#ffffff"></uni-icons>
      </view>
    </view>
    <view v-if="loading && list.length" class="load-more">{{ $t('device.loading') }}</view>
    <view v-else-if="!hasMore && list.length" class="load-more">{{ $t('device.repairNoMore') }}</view>

    <template #footer>
      <view class="sheet-actions selector-footer-actions">
        <button class="action-btn reset-btn" hover-class="btn-hover" @tap="reset">{{ $t('device.reset') }}</button>
        <button class="action-btn confirm-btn" hover-class="confirm-hover" @tap="confirm">{{ $t('device.confirm') }}</button>
      </view>
    </template>
  </custom-selector-popup>
</template>

<script setup>
import { ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { getCurrentOrgUuid } from '../composables/useOrgInfo.js';

const { t } = useI18n();

const props = defineProps({
  show: { type: Boolean, default: false },
  selectedExecutors: { type: Array, default: () => [] },
});
const emit = defineEmits(['update:show', 'confirm']);

const visible = ref(false);
const keyword = ref('');
const list = ref([]);
const page = ref(0);
const pageSize = ref(10);
const hasMore = ref(true);
const loading = ref(false);
const pending = ref([]);

// 同步外部 show 状态
watch(() => props.show, (val) => {
  visible.value = val;
  if (val) {
    pending.value = props.selectedExecutors.slice();
    loadList({ reset: true });
  }
});
watch(visible, (val) => {
  if (!val && props.show) emit('update:show', false);
});

function normalizeAccount(item) {
  return {
    ...item,
    raw: item,
    id: item.id,
    name: item.personName || item.accountName || item.loginName || '',
    teamName: item.dept?.depName || item.dept?.name || item.org?.orgName || '',
    personUuid: item.personUuid,
  };
}

function buildPayload(pageNo) {
  const children = [
    { property: 'isDelete', value: [false], operator: 'EQ', connect: 'SINGLE', children: null },
    { property: 'id', value: [], operator: 'IS_NOT_NULL', connect: 'SINGLE', children: null },
  ];
  const kw = keyword.value.trim();
  if (kw) {
    children.push({ property: 'personName', value: [kw], operator: 'LIKE', connect: 'SINGLE', children: null });
  }
  return {
    page: { orders: [{ property: 'id', direction: 'ASC' }], page: pageNo, size: pageSize.value },
    addition: { orgUuid: String(getCurrentOrgUuid() || '') },
    condition: { property: null, value: null, type: null, operator: null, connect: 'AND', children },
  };
}

function uniqueRows(rows) {
  const map = new Map();
  rows.forEach(item => { if (item?.id && !map.has(item.id)) map.set(item.id, item); });
  return Array.from(map.values());
}

async function loadList({ reset = false } = {}) {
  const orgUuid = getCurrentOrgUuid();
  if (!orgUuid) {
    list.value = [];
    uni.showToast({ title: t('device.repairTaskOrgMissing'), icon: 'none' });
    return;
  }
  if (loading.value) return;
  if (reset) { page.value = 0; hasMore.value = true; list.value = []; }
  if (!hasMore.value && !reset) return;

  loading.value = true;
  try {
    const res = await API.maintenance.getChildAccountsByMainAccIdOrOrgUuid(buildPayload(page.value));
    const rows = (Array.isArray(res.data) ? res.data : [])
      .map(normalizeAccount)
      .filter(item => item.id && item.name);
    list.value = reset ? rows : uniqueRows([...list.value, ...rows]);
    const pageable = res.pageable || {};
    hasMore.value = pageable.last === undefined ? rows.length >= pageSize.value : !pageable.last;
    if (hasMore.value) page.value += 1;
  } catch (error) {
    console.error('[保养派工] 加载执行计划人失败:', error);
    if (reset) list.value = [];
    uni.showToast({ title: t('device.orgAccountPickerLoadFail'), icon: 'none' });
  } finally {
    loading.value = false;
  }
}

async function loadMore() {
  if (loading.value || !hasMore.value) return;
  await loadList();
}

function isChecked(item) {
  return pending.value.some(row => row.id === item.id);
}

function toggle(item) {
  if (isChecked(item)) {
    pending.value = pending.value.filter(row => row.id !== item.id);
  } else {
    pending.value = [...pending.value, item];
  }
}

function reset() {
  pending.value = [];
}

function confirm() {
  emit('confirm', pending.value.slice());
  emit('update:show', false);
}
</script>

<style lang="scss" scoped>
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

.popup-row-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}

.executor-row-main {
  padding: 2rpx 0;
}

.popup-row-title {
  color: #333333;
  font-size: 28rpx;
}

.popup-row-sub {
  color: #7b8798;
  font-size: 24rpx;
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
