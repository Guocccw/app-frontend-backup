<template>
  <u-popup
    :show="show"
    mode="bottom"
    round="20"
    @close="$emit('update:show', false)"
  >
    <view class="popup-panel">
      <view class="popup-header">
        <text class="popup-cancel" @tap="$emit('update:show', false)">{{
          $t('common.cancel')
        }}</text>
        <text class="popup-title">{{
          $t('device.maintDispatchSelectEquipment')
        }}</text>
        <text class="popup-action" @tap="scanEquipment">{{
          $t('device.maintDispatchScan')
        }}</text>
      </view>
      <view class="popup-search">
        <uni-icons type="search" size="16" color="#98a2b3"></uni-icons>
        <input
          v-model="keyword"
          class="popup-search-input"
          :placeholder="$t('device.searchPlaceholder')"
          confirm-type="search"
          @confirm="loadList({ reset: true })"
        />
      </view>
      <scroll-view
        scroll-y
        class="popup-list"
        lower-threshold="80"
        @scrolltolower="loadMore"
      >
        <view v-if="loading && !list.length" class="popup-empty">{{
          $t('common.loadingMore')
        }}</view>
        <view v-else-if="!list.length" class="popup-empty">{{
          $t('device.maintDispatchNoEquipment')
        }}</view>
        <view
          v-for="item in list"
          :key="item.id"
          class="popup-row"
          @tap="handleSelect(item)"
        >
          <view class="popup-row-main">
            <text class="popup-row-title"
              >【{{ item.code || $t('device.deviceCode') }}】{{
                item.name || $t('device.deviceName')
              }}</text
            >
            <text
              v-if="item.area?.name || item.equipmentCategory?.name"
              class="popup-row-sub"
              >{{ item.area?.name || item.equipmentCategory?.name }}</text
            >
          </view>
          <uni-icons
            type="checkbox-filled"
            size="24"
            color="#1778FD"
          ></uni-icons>
        </view>
        <view v-if="loading && list.length" class="load-more">{{
          $t('common.loadingMore')
        }}</view>
        <view v-else-if="!hasMore && list.length" class="load-more">{{
          $t('common.noMore')
        }}</view>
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
});
const emit = defineEmits(['update:show', 'select']);

const keyword = ref('');
const list = ref([]);
const page = ref(0);
const pageSize = ref(20);
const hasMore = ref(true);
const loading = ref(false);

// 打开面板时重新加载
watch(
  () => props.show,
  val => {
    if (val) loadList({ reset: true });
  }
);

async function loadList({ reset = false } = {}) {
  const orgId = getCurrentOrgId();
  if (!orgId) {
    list.value = [];
    showNoticeModal({ title: t('common.orgMissing'), icon: 'none' });
    return;
  }
  if (loading.value) return;
  if (reset) {
    page.value = 0;
    hasMore.value = true;
    list.value = [];
  }
  if (!hasMore.value && !reset) return;

  loading.value = true;
  try {
    const children = [
      {
        property: 'orgId',
        value: [orgId],
        operator: 'EQ',
        connect: 'SINGLE',
        children: null,
      },
      {
        property: 'isDelete',
        value: [false],
        operator: 'EQ',
        connect: 'SINGLE',
        children: null,
      },
    ];
    const kw = keyword.value.trim();
    if (kw) {
      children.push({
        property: null,
        value: null,
        type: null,
        operator: null,
        connect: 'OR',
        children: [
          {
            property: 'code',
            value: [kw],
            operator: 'LIKE',
            connect: 'SINGLE',
            children: null,
          },
          {
            property: 'name',
            value: [kw],
            operator: 'LIKE',
            connect: 'SINGLE',
            children: null,
          },
        ],
      });
    }
    const res = await API.maintenance.getChildEquipmentsOfTreeNode({
      page: {
        orders: [{ property: 'id', direction: 'ASC' }],
        page: page.value,
        size: pageSize.value,
      },
      condition: {
        property: null,
        value: null,
        type: null,
        operator: null,
        connect: 'AND',
        children,
      },
      addition: { id: String(orgId || ''), type: 'ORG' },
    });
    const rows = Array.isArray(res.data) ? res.data : [];
    list.value = reset ? rows : [...list.value, ...rows];
    const pageable = res.pageable || {};
    hasMore.value =
      pageable.last === undefined
        ? rows.length >= pageSize.value
        : !pageable.last;
    if (hasMore.value) page.value += 1;
  } catch (error) {
    console.error('[保养派工] 加载设备失败:', error);
    if (reset) list.value = [];
    showNoticeModal({
      title: t('device.maintDispatchLoadEquipmentFail'),
      icon: 'none',
    });
  } finally {
    loading.value = false;
  }
}

async function loadMore() {
  if (loading.value || !hasMore.value) return;
  await loadList();
}

function handleSelect(item) {
  emit('select', item);
  emit('update:show', false);
}

function scanEquipment() {
  uni.scanCode({
    success: result => {
      keyword.value = result.result || '';
      loadList({ reset: true });
    },
    fail: () =>
      showNoticeModal({
        title: t('device.maintDispatchScanFail'),
        icon: 'none',
      }),
  });
}
</script>

<style lang="scss" scoped>
@import '@/style/form-layout.scss';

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
