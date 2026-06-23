<template>
  <view class="eqt-page">
    <custom-nav-bar
      :title="$t('ehs.hiddenDanger.hiddenDangerManageSelectEquitment.5a29c5')"
      :show-back="true"
      bg-color="#ffffff"
      :blur="false"
    />

    <view class="eqt-search-wrap">
      <view class="eqt-search">
        <u-icon name="search" size="32rpx" color="#999999" />
        <input
          v-model="keyword"
          class="eqt-search-input"
          type="text"
          :placeholder="$t('ehs.hiddenDanger.hiddenDangerManageHiddenDangerManage.2b3946')"
          placeholder-class="eqt-search-ph"
          confirm-type="search"
          @confirm="loadList"
          @input="onSearchInput"
        />
      </view>
    </view>

    <!-- 仅列表区域滚动；搜索框固定在导航栏下方 -->
    <scroll-view
      class="eqt-list"
      scroll-y
      :show-scrollbar="true"
      :lower-threshold="120"
      refresher-enabled
      :refresher-triggered="isRefreshing"
      @refresherrefresh="onRefresh"
      @refresherrestore="onRefreshRestore"
      @scrolltolower="loadMore"
    >
      <view v-if="listLoading && !list.length" class="eqt-empty">{{
        $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.469f76')
      }}</view>
      <view v-else-if="!list.length" class="eqt-empty">{{
        $t('ehs.hiddenDanger.hiddenDangerManageSelectEquitment.b79f50')
      }}</view>

      <template v-else>
        <view
          v-for="item in list"
          :key="item.id"
          class="eqt-card"
          hover-class="eqt-card--hover"
          :hover-stay-time="100"
          @click="onSelectItem(item)"
        >
          <view
            class="eqt-card-row"
            :class="{ 'eqt-card-row--active': isSelected(item) }"
          >
            <view class="eqt-col">
              <text class="eqt-main">{{ item.code || '—' }}</text>
              <text class="eqt-sub">{{ $t('ehs.hiddenDanger.hiddenDangerManageSelectEquitment.f6f715') }}</text>
            </view>
            <view class="eqt-col eqt-col--right">
              <text class="eqt-main">{{ item.name || '—' }}</text>
              <text class="eqt-sub">{{ item.areaName || '—' }}</text>
            </view>
          </view>
        </view>

        <view v-if="list.length" class="eqt-load-more">
          <text v-if="noMore" class="eqt-load-more-text">{{
            $t('ehs.hiddenDanger.hiddenDangerManageComponentsFaultInfoPickerPopup.dd5147')
          }}</text>
          <text v-else-if="loadMoreLoading" class="eqt-load-more-text">{{
            $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.469f76')
          }}</text>
        </view>
      </template>

      <view class="eqt-list-bottom" />
    </scroll-view>
  </view>
</template>

<script setup>
import { ref } from 'vue';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user';
import { $t } from '@/locale';

// 与隐患登记页约定：选择结果写入本地缓存后 navigateBack
const SELECTION_KEY = 'hiddenDangerEquipmentSelection';

const userStore = userInfoStore();
const pageSize = 10;

const keyword = ref('');
const list = ref([]);
const currentPage = ref(0);
const noMore = ref(false);
const listLoading = ref(false);
const loadMoreLoading = ref(false);
const isRefreshing = ref(false);
const selectedId = ref('');
const orgId = ref('');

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

const normalizeItem = row => ({
  ...row,
  areaName: row.areaName || row.area?.name || '',
});

const buildEquipmentParams = () => {
  const children = [
    {
      property: 'orgId',
      value: [orgId.value],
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

/** @param {boolean} isRefresh true：首屏/搜索/下拉刷新；false：触底加载下一页 */
const fetchList = async (isRefresh = false) => {
  if (!orgId.value) {
    uni.showToast({
      title: $t('ehs.hiddenDanger.hiddenDangerManageSelectEquitment.4e7769'),
      icon: 'none',
    });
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
    const res = await API.shiftHandover.getChildEquipmentsOfTreeNode(
      buildEquipmentParams()
    );
    const rows = (Array.isArray(res?.data) ? res.data : []).map(normalizeItem);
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
    // 用接口返回的当前页同步下一页，避免 loadMore 预自增导致跳页/重复
    if (Number.isFinite(Number(pageable.number))) {
      currentPage.value = Number(pageable.number) + 1;
    } else if (rows.length >= pageSize) {
      currentPage.value += 1;
    }
  } catch (error) {
    console.error('[选择设备] 加载失败:', error);
    if (isRefresh) {
      list.value = [];
      noMore.value = true;
    }
    uni.showToast({
      title: $t('ehs.hiddenDanger.hiddenDangerManageSelectEquitment.d291b7'),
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

const formatEquipmentLabel = item => {
  const code = item.code || '';
  const name = item.name || '';
  if (code && name) {
    return `【${code}】${name}`;
  }
  return code || name || '';
};

const onSelectItem = item => {
  selectedId.value = item.id;

  uni.setStorageSync(SELECTION_KEY, {
    item: item,
    label: formatEquipmentLabel(item),
    time: Date.now(),
  });
  uni.navigateBack();
};

function initSelectEquipmentPage(options) {
  orgId.value = options?.orgId || resolveOrgId();
  selectedId.value = options?.selectedId || '';
  if (!orgId.value) {
    uni.showToast({
      title: $t('ehs.hiddenDanger.hiddenDangerManageSelectEquitment.4e7769'),
      icon: 'none',
    });
    return;
  }
  fetchList(true);
}

selectEquipmentPageApi.initSelectEquipmentPage = initSelectEquipmentPage;
</script>

<script>
/** script setup 与选项式生命周期作用域隔离，通过桥接对象注册页面回调 */
const selectEquipmentPageApi = {};

export default {
  onLoad(options) {
    selectEquipmentPageApi.initSelectEquipmentPage?.(options);
  },
};
</script>

<style lang="scss" scoped>
.eqt-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  background-color: #f5f5f5;
  box-sizing: border-box;
}

.eqt-search-wrap {
  flex-shrink: 0;
  padding: 24rpx;
  box-sizing: border-box;
}

.eqt-search {
  display: flex;
  align-items: center;
  gap: 16rpx;
  height: 72rpx;
  padding: 0 24rpx;
  border-radius: 12rpx;
  background-color: #ffffff;
  box-sizing: border-box;
}

.eqt-search-input {
  flex: 1;
  min-width: 0;
  height: 72rpx;
  color: #333333;
  font-size: 28rpx;
}

.eqt-search-ph {
  color: #999999;
  font-size: 28rpx;
}

.eqt-list {
  flex: 1;
  height: 0;
  min-height: 0;
  padding: 0 24rpx;
  box-sizing: border-box;
}

.eqt-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 320rpx;
  color: #999999;
  font-size: 28rpx;
}

.eqt-card {
  margin-bottom: 16rpx;
}

.eqt-card:last-child {
  margin-bottom: 0;
}

.eqt-card--hover {
  opacity: 0.92;
}

.eqt-card-row {
  display: flex;
  align-items: stretch;
  padding: 28rpx 24rpx;
  border-radius: 12rpx;
  background-color: #ffffff;
  box-sizing: border-box;
}

.eqt-col {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.eqt-col--right {
  align-items: flex-end;
  text-align: right;
}

.eqt-main {
  color: #333333;
  font-size: 32rpx;
  font-weight: 600;
  line-height: 44rpx;
  word-break: break-all;
}

.eqt-sub {
  color: #999999;
  font-size: 24rpx;
  line-height: 34rpx;
}

/* 选中态：卡片内文案统一为主题蓝 */
.eqt-card-row--active .eqt-main,
.eqt-card-row--active .eqt-sub {
  color: #006fff;
}

.eqt-load-more {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24rpx 0 8rpx;
}

.eqt-load-more-text {
  color: #999999;
  font-size: 24rpx;
}

.eqt-list-bottom {
  height: calc(24rpx + env(safe-area-inset-bottom));
}
</style>
