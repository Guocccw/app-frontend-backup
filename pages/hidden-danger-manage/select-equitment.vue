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
          @confirm="reloadPaging"
          @input="onSearchInput"
        />
      </view>
    </view>

    <z-paging
      v-if="listReady"
      :key="pagingKey"
      ref="pagingRef"
      v-model="list"
      class="eqt-list-paging"
      :fixed="false"
      :auto="true"
      :default-page-size="pageSize"
      :safe-area-inset-bottom="true"
      :loading-more-default-text="
        $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.469f76')
      "
      :loading-more-no-more-text="
        $t('ehs.hiddenDanger.hiddenDangerManageComponentsFaultInfoPickerPopup.dd5147')
      "
      @query="queryList"
    >
      <template #empty>
        <view class="eqt-empty">{{
          $t('ehs.hiddenDanger.hiddenDangerManageSelectEquitment.b79f50')
        }}</view>
      </template>

      <view class="eqt-list-pad">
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
              <text class="eqt-sub">{{
                $t('ehs.hiddenDanger.hiddenDangerManageSelectEquitment.f6f715')
              }}</text>
            </view>
            <view class="eqt-col eqt-col--right">
              <text class="eqt-main">{{ item.name || '—' }}</text>
              <text class="eqt-sub">{{ item.areaName || '—' }}</text>
            </view>
          </view>
        </view>
      </view>
    </z-paging>
  </view>
</template>

<script setup>
import { nextTick, ref } from 'vue';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user';
import { $t } from '@/locale';

// 与隐患登记页约定：选择结果写入本地缓存后 navigateBack
const SELECTION_KEY = 'hiddenDangerEquipmentSelection';

const userStore = userInfoStore();
const pageSize = 10;

const keyword = ref('');
const list = ref([]);
const listReady = ref(false);
const pagingKey = ref(0);
const pagingRef = ref(null);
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

const getPagingInstance = () => {
  const paging = pagingRef.value;
  return paging && typeof paging.reload === 'function' ? paging : null;
};

const reloadPaging = () => {
  nextTick(() => {
    const paging = getPagingInstance();
    if (paging) {
      paging.reload().catch(() => {});
      return;
    }
    pagingKey.value += 1;
  });
};

const completePaging = rows => {
  const paging = pagingRef.value;
  if (!paging || typeof paging.complete !== 'function') return;
  paging.complete(rows);
};

const buildEquipmentParams = pageNo => {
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
      page: pageNo,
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

const queryList = async (pageNo, pageSizeParam) => {
  if (!orgId.value) {
    completePaging([]);
    return;
  }

  try {
    const params = buildEquipmentParams(pageNo - 1);
    const res = await API.shiftHandover.getChildEquipmentsOfTreeNode({
      ...params,
      page: {
        ...params.page,
        size: pageSizeParam || pageSize,
      },
    });
    const rows = (Array.isArray(res?.data) ? res.data : []).map(normalizeItem);
    completePaging(rows);
  } catch (error) {
    console.error('[选择设备] 加载失败:', error);
    uni.showToast({
      title: $t('ehs.hiddenDanger.hiddenDangerManageSelectEquitment.d291b7'),
      icon: 'none',
    });
    const paging = pagingRef.value;
    if (paging && typeof paging.complete === 'function') {
      paging.complete(false);
    }
  }
};

const onSearchInput = () => {
  if (searchTimer) {
    clearTimeout(searchTimer);
  }
  searchTimer = setTimeout(() => {
    reloadPaging();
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
  listReady.value = true;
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

.eqt-list-paging {
  flex: 1;
  width: 100%;
  height: 0;
  min-height: 0;
}

.eqt-list-pad {
  padding: 0 24rpx calc(24rpx + env(safe-area-inset-bottom));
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
</style>
