<template>
  <u-popup :show="show" mode="bottom" round="20" @close="$emit('update:show', false)">
    <view class="popup-panel short">
      <view class="popup-header">
        <text class="popup-cancel" @tap="$emit('update:show', false)">{{ $t('device.cancel') }}</text>
        <text class="popup-title">{{ $t('device.maintenance.maintenanceMaintenanceDispatch.0f2871') }}</text>
        <text class="popup-action"></text>
      </view>
      <scroll-view scroll-y class="popup-list">
        <view v-if="loading" class="popup-empty">{{ $t('device.loading') }}</view>
        <view v-else-if="!teams.length" class="popup-empty">{{ $t('device.maintenance.maintenanceMaintenanceDispatch.d8f292') }}</view>
        <view v-for="item in teams" :key="item.id || item.value" class="popup-row" @tap="handleSelect(item)">
          <view class="popup-row-main">
            <text class="popup-row-title">{{ item.name || item.label }}</text>
            <text v-if="item.areaName || item.code" class="popup-row-sub">
              {{ [item.areaName, item.code].filter(Boolean).join(' · ') }}
            </text>
          </view>
          <uni-icons v-if="selected?.id === (item.id || item.value)" type="checkbox-filled" size="24"
            color="#1778FD"></uni-icons>
        </view>
      </scroll-view>
    </view>
  </u-popup>
</template>

<script setup>
import { ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { getCurrentOrgId } from '../composables/useOrgInfo.js';

const { t } = useI18n();

const props = defineProps({
  show: { type: Boolean, default: false },
  equipment: { type: Object, default: null },
  selected: { type: Object, default: null },
});
const emit = defineEmits(['update:show', 'select']);

const teams = ref([]);
const loading = ref(false);

watch(() => props.show, (val) => {
  if (val) loadTeams();
});

async function loadTeams() {
  const orgId = props.equipment?.orgId || getCurrentOrgId();
  if (!orgId) {
    teams.value = [];
    uni.showToast({ title: t('device.maintenance.maintenanceMaintenanceDispatch.6a6bef'), icon: 'none' });
    return;
  }
  loading.value = true;
  try {
    const res = await API.maintenance.getAnalysisTeam({
      condition: {
        property: null, value: null, type: null, operator: null, connect: 'AND',
        children: [
          { property: 'orgId', value: [String(orgId || '')], operator: 'EQ', connect: 'SINGLE', children: null },
          { property: 'isDelete', value: [false], operator: 'EQ', connect: 'SINGLE', children: null },
        ],
      },
    });
    const rows = Array.isArray(res.data) ? res.data : [];
    teams.value = rows.map(item => ({
      ...item,
      id: item.id || item.value || item.code || item.name,
      name: item.name || item.label || item.text || item.code,
      code: item.code || '',
      areaName: item.area?.name || '',
    }));
  } catch (error) {
    console.warn('[保养派工] 获取分析班组失败:', error);
    teams.value = [];
    uni.showToast({ title: t('device.maintenance.maintenanceMaintenanceDispatch.ed1ce1'), icon: 'none' });
  } finally {
    loading.value = false;
  }
}

function handleSelect(item) {
  emit('select', item);
  emit('update:show', false);
}
</script>

<style lang="scss" scoped>
.popup-panel {
  background: #ffffff;
  display: flex;
  flex-direction: column;
}

.popup-panel.short {
  height: 34vh;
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
