<template>
  <view class="sm-page">
    <custom-nav-bar :title="$t('device.repairTaskSelectMaterialTitle')" :show-back="true" bg-color="#ffffff" :blur="false" />

    <view class="sm-search-wrap">
      <view class="sm-search">
        <u-icon name="search" size="32rpx" color="#999999" />
        <input v-model="keyword" class="sm-search-input" type="text"
          :placeholder="$t('device.repairTaskSelectMaterialSearchPh')" placeholder-class="sm-search-ph"
          confirm-type="search" @confirm="loadList" @input="onSearchInput" />
      </view>
    </view>

    <scroll-view class="sm-list" scroll-y :show-scrollbar="false" :lower-threshold="120" refresher-enabled
      :refresher-triggered="isRefreshing" @refresherrefresh="onRefresh" @refresherrestore="onRefreshRestore"
      @scrolltolower="loadMore">
      <view v-if="listLoading && !list.length" class="sm-empty">{{ $t('common.loading') }}</view>
      <view v-else-if="!list.length" class="sm-empty">{{ $t('device.repairTaskSelectMaterialEmpty') }}</view>

      <template v-else>
        <view v-for="item in list" :key="item.id" class="sm-card" hover-class="sm-card--hover" :hover-stay-time="100"
          @click="onSelectItem(item)">
          <view class="sm-card-row" :class="{ 'sm-card-row--active': isSelected(item) }">
            <view class="sm-col">
              <text class="sm-main">{{ item.code || '—' }}</text>
              <text class="sm-sub">{{ $t('device.repairTaskSelectMaterialCode') }}</text>
            </view>
            <view class="sm-col sm-col--right">
              <text class="sm-main">{{ item.name || '—' }}</text>
              <text class="sm-sub">{{ $t('device.repairTaskSelectMaterialName') }}</text>
            </view>
          </view>
        </view>

        <view v-if="list.length" class="sm-load-more">
          <text v-if="noMore" class="sm-load-more-txt">{{ $t('device.repairTaskSelectMaterialNoMore') }}</text>
          <text v-else-if="loadMoreLoading" class="sm-load-more-txt">{{ $t('common.loading') }}</text>
        </view>
      </template>

      <view class="sm-list-bottom" />
    </scroll-view>
  </view>
</template>

<script setup>
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { getCurrentOrgId } from './composables/useOrgInfo.js';
import { buildMaterialsQuery } from './utils/equipment-maint-item.js';

const { t: $t } = useI18n();
const MATERIAL_SELECTION_KEY = 'maintenanceTaskMaterialSelection';

const pageSize = 15;
const keyword = ref('');
const list = ref([]);
const currentPage = ref(0);
const noMore = ref(false);
const listLoading = ref(false);
const loadMoreLoading = ref(false);
const isRefreshing = ref(false);
const selectedId = ref('');
const orgId = ref('');
const matIndex = ref('');

let searchTimer = null;

const isSelected = item => item?.id && item.id === selectedId.value;

const fetchList = async (isRefresh = false) => {
  if (!orgId.value) {
    uni.showToast({ title: $t('device.repairTaskOrgMissing'), icon: 'none' });
    return;
  }
  if (isRefresh) {
    currentPage.value = 0;
    noMore.value = false;
  } else if (noMore.value || loadMoreLoading.value || listLoading.value) {
    return;
  }
  if (isRefresh) {
    listLoading.value = !isRefreshing.value;
  } else {
    loadMoreLoading.value = true;
  }

  try {
    const res = await API.maintenance.getMaterials(buildMaterialsQuery({ orgId: orgId.value, keyword: keyword.value, page: currentPage.value, size: pageSize }));
    const rows = Array.isArray(res?.data) ? res.data : [];
    list.value = isRefresh || currentPage.value === 0 ? rows : [...list.value, ...rows];
    const pageable = res.pageable || {};
    const totalPages = pageable.totalPages ?? 0;
    noMore.value = pageable.last === true || rows.length < pageSize || (totalPages > 0 && currentPage.value >= totalPages - 1);
    if (Number.isFinite(Number(pageable.number))) {
      currentPage.value = Number(pageable.number) + 1;
    } else if (rows.length >= pageSize) {
      currentPage.value += 1;
    }
  } catch (error) {
    console.error('[保养物料选择] 加载失败:', error);
    if (isRefresh) {
      list.value = [];
      noMore.value = true;
    }
    uni.showToast({ title: $t('device.repairTaskSelectMaterialLoadFail'), icon: 'none' });
  } finally {
    listLoading.value = false;
    loadMoreLoading.value = false;
  }
};

const loadList = () => fetchList(true);

const onRefresh = async () => {
  isRefreshing.value = true;
  try {
    await fetchList(true);
  } finally {
    isRefreshing.value = false;
  }
};

const onRefreshRestore = () => { isRefreshing.value = false; };

const loadMore = async () => {
  if (noMore.value || loadMoreLoading.value || listLoading.value) return;
  await fetchList(false);
};

const onSearchInput = () => {
  if (searchTimer) clearTimeout(searchTimer);
  searchTimer = setTimeout(() => loadList(), 300);
};

const formatMaterialLabel = item => {
  const code = item?.code || '';
  const name = item?.name || '';
  return code && name ? `【${code}】${name}` : code || name || '';
};

const onSelectItem = item => {
  if (!item?.id) return;
  selectedId.value = item.id;
  uni.setStorageSync(MATERIAL_SELECTION_KEY, {
    matIndex: matIndex.value,
    item,
    label: formatMaterialLabel(item),
    time: Date.now(),
  });
  uni.navigateBack();
};

onLoad(options => {
  orgId.value = options?.orgId || getCurrentOrgId();
  selectedId.value = options?.selectedId || '';
  matIndex.value = options?.matIndex ?? '';
  loadList();
});
</script>

<style lang="scss" scoped>
.sm-page {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  width: 100%;
  overflow-x: hidden;
  background-color: #f5f5f5;
  box-sizing: border-box;
}

.sm-search-wrap {
  width: 100%;
  padding: 24rpx 24rpx 16rpx;
  background: #ffffff;
  box-sizing: border-box;
}

.sm-search {
  width: 100%;
  height: 72rpx;
  padding: 0 20rpx;
  background: #f4f5f8;
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  gap: 16rpx;
  box-sizing: border-box;
}

.sm-search-input {
  flex: 1;
  min-width: 0;
  font-size: 28rpx;
  color: #1f2a3d;
  line-height: 40rpx;
}

.sm-list {
  flex: 1;
  min-height: 0;
  width: 100%;
  padding: 0 24rpx 24rpx;
  box-sizing: border-box;
}

.sm-card {
  width: 100%;
  margin-top: 20rpx;
  background: #ffffff;
  border-radius: 16rpx;
  overflow: hidden;
  box-shadow: 0 6rpx 18rpx rgba(31, 67, 124, 0.08);
  box-sizing: border-box;
}

.sm-card-row {
  width: 100%;
  padding: 28rpx 24rpx;
  display: flex;
  gap: 24rpx;
  align-items: center;
  min-width: 0;
  box-sizing: border-box;
}

.sm-card--hover {
  opacity: 0.96;
}

.sm-card-row--active {
  background: rgba(23, 120, 253, 0.06);
}

.sm-col {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}

.sm-col--right {
  align-items: flex-end;
  text-align: right;
  min-width: 0;
}

.sm-main {
  max-width: 100%;
  font-size: 28rpx;
  color: #1f2a3d;
  line-height: 40rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sm-sub {
  max-width: 100%;
  font-size: 24rpx;
  color: #98a2b3;
  line-height: 34rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sm-empty,
.sm-load-more {
  padding: 80rpx 0 24rpx;
  text-align: center;
  color: #98a2b3;
  font-size: 26rpx;
}

.sm-list-bottom {
  height: 24rpx;
}
</style>
