<template>
  <view class="sm-page">
    <custom-nav-bar
      :title="$t('device.repairTaskSelectMaterialTitle')"
      :show-back="true"
      :bg-color="REPAIR_THEME.navBg"
      :blur="false"
    />

    <view class="sm-search-wrap">
      <view class="sm-search">
        <u-icon name="search" size="32rpx" :color="REPAIR_THEME.iconSub" />
        <input
          v-model="keyword"
          class="sm-search-input"
          type="text"
          :placeholder="$t('device.repairTaskSelectMaterialSearchPh')"
          placeholder-class="sm-search-ph"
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
      class="sm-list-paging"
      :fixed="false"
      :auto="true"
      :default-page-size="pageSize"
      :safe-area-inset-bottom="true"
      :loading-more-default-text="$t('common.loading')"
      :loading-more-no-more-text="$t('device.repairTaskSelectMaterialNoMore')"
      @query="queryList"
    >
      <template #empty>
        <view class="sm-empty">{{
          $t('device.repairTaskSelectMaterialEmpty')
        }}</view>
      </template>

      <view class="sm-list-pad">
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
      </view>
    </z-paging>
  </view>
</template>

<script setup>
import { REPAIR_THEME } from './utils/repair-theme.js';
import { nextTick, ref } from 'vue';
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
const listReady = ref(false);
const pagingKey = ref(0);
const pagingRef = ref(null);
const selectedId = ref('');
const orgId = ref('');
const matIndex = ref('');
const itemIndex = ref('');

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

const buildParams = pageNo => {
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

const queryList = async (pageNo, pageSizeParam) => {
  if (!orgId.value) {
    uni.showToast({ title: $t('device.repairTaskOrgMissing'), icon: 'none' });
    completePaging([]);
    return;
  }

  try {
    const params = buildParams(pageNo - 1);
    const res = await API.repair.searchMaterials({
      ...params,
      page: {
        ...params.page,
        size: pageSizeParam || pageSize,
      },
    });
    const rows = Array.isArray(res?.data) ? res.data : [];
    completePaging(rows);
  } catch (error) {
    console.error('[选择物料] 加载失败:', error);
    uni.showToast({
      title: $t('device.repairTaskSelectMaterialLoadFail'),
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
    itemIndex: itemIndex.value,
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
  itemIndex.value = options?.itemIndex ?? '';
  listReady.value = true;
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
  background-color: $uni-bg-color-grey;
  box-sizing: border-box;
}

.sm-search-wrap {
  flex-shrink: 0;
  padding: 16rpx 24rpx;
  background-color: $appLightBgColor;
  box-sizing: border-box;
}

.sm-search {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12rpx;
  height: 72rpx;
  padding: 0 24rpx;
  background-color: $uni-bg-color-grey;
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

.sm-list-paging {
  flex: 1;
  width: 100%;
  min-height: 0;
  height: 0;
  box-sizing: border-box;
}

.sm-list-pad {
  padding-bottom: calc(32rpx + env(safe-area-inset-bottom));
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
  background-color: $appLightBgColor;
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

</style>
