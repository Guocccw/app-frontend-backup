<template>
  <view class="sm-page">
    <custom-nav-bar
      :title="$t('device.repairTaskSelectMaterialTitle')"
      :show-back="true"
      bg-color="#ffffff"
      :blur="false"
    />

    <view class="sm-search-wrap">
      <view class="sm-search">
        <u-icon name="search" size="32rpx" color="#999999" />
        <input
          v-model="keyword"
          class="sm-search-input"
          type="text"
          :placeholder="$t('device.repairTaskSelectMaterialSearchPh')"
          placeholder-class="sm-search-ph"
          confirm-type="search"
          @confirm="loadList"
          @input="onSearchInput"
        />
      </view>
    </view>

    <scroll-view
      class="sm-list"
      scroll-y
      :show-scrollbar="false"
      :lower-threshold="120"
      refresher-enabled
      :refresher-triggered="isRefreshing"
      @refresherrefresh="onRefresh"
      @refresherrestore="onRefreshRestore"
      @scrolltolower="loadMore"
    >
      <view v-if="listLoading && !list.length" class="sm-empty">{{
        $t('common.loading')
      }}</view>
      <view v-else-if="!list.length" class="sm-empty">{{
        $t('device.repairTaskSelectMaterialEmpty')
      }}</view>

      <template v-else>
        <view
          v-for="item in list"
          :key="item.id"
          class="sm-card"
          hover-class="sm-card--hover"
          :hover-stay-time="100"
          @click="onSelectItem(item)"
        >
          <view
            class="sm-card-row"
            :class="{ 'sm-card-row--active': isSelected(item) }"
          >
            <view class="sm-col">
              <text class="sm-main">{{ item.code || '—' }}</text>
              <text class="sm-sub">{{
                $t('device.repairTaskSelectMaterialCode')
              }}</text>
            </view>
            <view class="sm-col sm-col--right">
              <text class="sm-main">{{ item.name || '—' }}</text>
              <text class="sm-sub">{{
                $t('device.repairTaskSelectMaterialName')
              }}</text>
            </view>
          </view>
        </view>

        <view v-if="list.length" class="sm-load-more">
          <text v-if="noMore" class="sm-load-more-txt">{{
            $t('device.repairTaskSelectMaterialNoMore')
          }}</text>
          <text v-else-if="loadMoreLoading" class="sm-load-more-txt">{{
            $t('common.loading')
          }}</text>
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
import { userInfoStore } from '@/stores/user';

const { t: $t } = useI18n();

/** 与维修项目弹框约定：选择结果写入本地缓存后 navigateBack */
const MATERIAL_SELECTION_KEY = 'repairTaskMaterialSelection';

const userStore = userInfoStore();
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

const resolveOrgId = () => {
  const info = userStore.userInfo || {};
  return (
    info.currentOrgId ||
    info.orgId ||
    info.orgUnit?.id ||
    info.orgUnit?.orgId ||
    ''
  );
};

const isSelected = item => item?.id && item.id === selectedId.value;

const buildParams = () => {
  const children = [
    {
      property: 'orgId',
      value: [orgId.value],
      operator: 'EQ',
      connect: 'SINGLE',
      children: null,
    },
    {
      property: 'idDelete',
      value: [0],
      operator: 'EQ',
      connect: 'SINGLE',
      children: null,
    },
    // 与旧版 listsearch type=material 一致：仅润滑/设备类物料
    {
      property: 'materialProperty',
      value: ['MAINT', 'EQUIPMENT'],
      operator: 'IN',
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
  return {
    page: {
      orders: [{ property: 'id', direction: 'ASC' }],
      page: currentPage.value,
      size: pageSize,
    },
    condition: {
      property: null,
      value: null,
      type: null,
      operator: null,
      connect: 'AND',
      children,
    },
    addition: {
      id: orgId.value,
      type: 'ORG',
    },
  };
};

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
    const res = await API.repair.searchMaterials(buildParams());
    const rows = Array.isArray(res?.data) ? res.data : [];
    if (isRefresh || currentPage.value === 0) {
      list.value = rows;
    } else {
      list.value = [...list.value, ...rows];
    }
    const pageable = res.pageable || {};
    const totalPages = pageable.totalPages ?? 0;
    noMore.value =
      pageable.last === true ||
      rows.length < pageSize ||
      (totalPages > 0 && currentPage.value >= totalPages - 1);
    if (Number.isFinite(Number(pageable.number))) {
      currentPage.value = Number(pageable.number) + 1;
    } else if (rows.length >= pageSize) {
      currentPage.value += 1;
    }
  } catch (error) {
    console.error('[选择物料] 加载失败:', error);
    if (isRefresh) {
      list.value = [];
      noMore.value = true;
    }
    uni.showToast({
      title: $t('device.repairTaskSelectMaterialLoadFail'),
      icon: 'none',
    });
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

const onRefreshRestore = () => {
  isRefreshing.value = false;
};

const loadMore = async () => {
  if (noMore.value || loadMoreLoading.value || listLoading.value) {
    return;
  }
  await fetchList(false);
};

const onSearchInput = () => {
  if (searchTimer) {
    clearTimeout(searchTimer);
  }
  searchTimer = setTimeout(() => {
    loadList();
  }, 300);
};

const formatMaterialLabel = item => {
  const code = item?.code || '';
  const name = item?.name || '';
  if (code && name) {
    return `【${code}】${name}`;
  }
  return code || name || '';
};

const onSelectItem = item => {
  if (!item?.id) {
    return;
  }
  selectedId.value = item.id;
  uni.setStorageSync(MATERIAL_SELECTION_KEY, {
    matIndex: matIndex.value,
    item,
    label: formatMaterialLabel(item),
    time: Date.now(),
  });
  uni.navigateBack();
};

function initSelectMaterialPage(options) {
  orgId.value = options?.orgId || resolveOrgId();
  selectedId.value = options?.selectedId || '';
  matIndex.value = options?.matIndex ?? '';
  loadList();
}

selectMaterialPageApi.initSelectMaterialPage = initSelectMaterialPage;
</script>

<script>
/** script setup 与选项式生命周期作用域隔离，通过桥接对象注册页面回调 */
const selectMaterialPageApi = {};

export default {
  onLoad(options) {
    selectMaterialPageApi.initSelectMaterialPage?.(options);
  },
};
</script>

<style lang="scss" scoped>
.sm-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f5f5f5;
  box-sizing: border-box;
}

.sm-search-wrap {
  flex-shrink: 0;
  padding: 16rpx 24rpx;
  background-color: #ffffff;
  box-sizing: border-box;
}

.sm-search {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12rpx;
  height: 72rpx;
  padding: 0 24rpx;
  background-color: #f5f5f5;
  border-radius: 36rpx;
  box-sizing: border-box;
}

.sm-search-input {
  flex: 1;
  min-width: 0;
  font-size: 28rpx;
  color: $textColor;
  line-height: 40rpx;
}

.sm-search-ph {
  color: $textLighterColor;
  font-size: 28rpx;
}

.sm-list {
  flex: 1;
  min-height: 0;
  box-sizing: border-box;
}

.sm-empty {
  padding: 120rpx 24rpx;
  text-align: center;
  font-size: 28rpx;
  color: $textLighterColor;
  line-height: 40rpx;
}

.sm-card {
  margin: 16rpx 24rpx 0;
  background-color: #ffffff;
  border-radius: 12rpx;
  overflow: hidden;
  box-sizing: border-box;
}

.sm-card--hover {
  opacity: 0.96;
}

.sm-card-row {
  display: flex;
  flex-direction: row;
  padding: 24rpx;
  box-sizing: border-box;
}

.sm-card-row--active {
  background-color: rgba($mainColor, 0.06);
}

.sm-col {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.sm-col--right {
  align-items: flex-end;
  text-align: right;
}

.sm-main {
  font-size: 28rpx;
  color: $textColor;
  line-height: 40rpx;
  word-break: break-all;
}

.sm-sub {
  font-size: 24rpx;
  color: $textLighterColor;
  line-height: 34rpx;
}

.sm-load-more {
  padding: 24rpx;
  text-align: center;
  box-sizing: border-box;
}

.sm-load-more-txt {
  font-size: 24rpx;
  color: $textLighterColor;
  line-height: 34rpx;
}

.sm-list-bottom {
  height: 32rpx;
}
</style>
