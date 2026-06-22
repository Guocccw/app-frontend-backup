<template>
  <u-popup
    :show="show"
    mode="bottom"
    round="0"
    :close-on-click-overlay="true"
    @close="onCancel"
  >
    <view class="mlp">
      <view class="mlp-search">
        <u-icon name="search" size="32rpx" color="#98a2b3" />
        <input
          v-model="searchKeyword"
          class="mlp-search-input"
          type="text"
          confirm-type="search"
          :placeholder="
            $t(
              'ehs.hiddenDanger.hiddenDangerManageComponentsMaintLeaderPickerPopup.5de19d'
            )
          "
          placeholder-class="mlp-search-ph"
          @input="onSearchInput"
          @confirm="onSearchConfirm"
        />
      </view>

      <scroll-view
        class="mlp-list-scroll"
        scroll-y
        :show-scrollbar="false"
        :lower-threshold="120"
        @scrolltolower="loadMore"
      >
        <view class="mlp-list-pad">
          <view v-if="loading && !list.length" class="mlp-loading">
            <u-loading-icon mode="circle" size="40" />
          </view>
          <view v-else-if="!list.length && finished" class="mlp-empty">
            <u-empty
              mode="list"
              :text="
                $t(
                  'ehs.hiddenDanger.hiddenDangerManageComponentsMaintLeaderPickerPopup.9f1741'
                )
              "
              margin-top="80"
            />
          </view>
          <template v-else>
            <view
              v-for="item in list"
              :key="item.id"
              class="mlp-row"
              hover-class="mlp-row--hover"
              :hover-stay-time="100"
              @click="onSelectItem(item)"
            >
              <text
                class="mlp-name"
                :class="{ 'mlp-name--active': isSelected(item.id) }"
              >
                {{ item.personName || item.name || '—' }}
              </text>
            </view>
            <view v-if="list.length" class="mlp-load-more">
              <text v-if="loadMoreLoading" class="mlp-load-more-txt">{{
                $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.469f76')
              }}</text>
              <text v-else-if="finished" class="mlp-load-more-txt">{{
                $t(
                  'ehs.hiddenDanger.hiddenDangerManageComponentsFaultInfoPickerPopup.dd5147'
                )
              }}</text>
            </view>
          </template>
        </view>
      </scroll-view>
    </view>
  </u-popup>
</template>

<script setup>
import { useI18n } from 'vue-i18n';
import { computed, ref, watch } from 'vue';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user';
const { t } = useI18n();

const props = defineProps({
  show: {
    type: Boolean,
    default: false,
  },
  /** 当前已选维修负责人，用于高亮 */
  defaultSelected: {
    type: Object,
    default: null,
  },
});

const emit = defineEmits(['close', 'confirm']);

const userStore = userInfoStore();
const orgUuid = computed(() => userStore.userInfo?.currentOrgUuid);
const orgId = computed(() => userStore.userInfo?.currentOrgId || '');

const PAGE_SIZE = 15;
const SEARCH_DEBOUNCE_MS = 300;

const searchKeyword = ref('');
const list = ref([]);
const loading = ref(false);
const loadMoreLoading = ref(false);
const finished = ref(false);
const currentPage = ref(0);
let searchTimer = null;

const selectedId = computed(() => props.defaultSelected?.id ?? null);

const isSelected = id => selectedId.value != null && selectedId.value === id;

const resetListState = () => {
  list.value = [];
  currentPage.value = 0;
  finished.value = false;
};

/** 与 wx-test listsingle bizCode=handler + from=bugverify 一致：维修岗位负责人 */
const buildConditionChildren = () => {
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
    {
      property: 'id',
      value: [],
      operator: 'IS_NOT_NULL',
      connect: 'SINGLE',
      children: null,
    },
    {
      property: 'posts.any().post',
      value: ['REPAIR'],
      operator: 'IN',
      connect: 'SINGLE',
      children: null,
    },
    {
      property: 'posts.any().postDetails',
      value: ['REPAIR_MANAGER'],
      operator: 'IN',
      connect: 'SINGLE',
      children: null,
    },
  ];
  const kw = (searchKeyword.value || '').trim();
  if (kw) {
    children.push({
      property: 'personName',
      value: [kw],
      operator: 'LIKE',
      connect: 'SINGLE',
      children: null,
    });
  }
  return children;
};

const parseAccountRows = res => {
  if (Array.isArray(res?.data)) {
    return res.data;
  }
  if (Array.isArray(res)) {
    return res;
  }
  if (Array.isArray(res?.data?.content)) {
    return res.data.content;
  }
  return [];
};

const fetchAccountList = async (isRefresh = false) => {
  if (!orgUuid.value) {
    list.value = [];
    finished.value = true;
    return;
  }
  if (isRefresh) {
    resetListState();
  } else if (loading.value || loadMoreLoading.value || finished.value) {
    return;
  }

  if (currentPage.value === 0) {
    loading.value = true;
  } else {
    loadMoreLoading.value = true;
  }

  try {
    const payload = {
      page: {
        orders: [{ property: 'id', direction: 'ASC' }],
        page: currentPage.value,
        size: PAGE_SIZE,
      },
      addition: {
        orgUuid: orgUuid.value,
      },
      condition: {
        property: null,
        value: null,
        type: null,
        operator: null,
        connect: 'AND',
        children: buildConditionChildren(),
      },
    };

    const res = await API.common.getChildAccountsByMainAccIdOrOrgUuid(payload);
    const rows = parseAccountRows(res);
    if (isRefresh || currentPage.value === 0) {
      list.value = rows;
    } else {
      list.value = [...list.value, ...rows];
    }
    if (rows.length < PAGE_SIZE) {
      finished.value = true;
    } else {
      currentPage.value += 1;
    }
  } catch (err) {
    console.error('[maint-leader-picker] load failed', err);
    uni.showToast({
      title: t(
        'ehs.hiddenDanger.hiddenDangerManageComponentsMaintLeaderPickerPopup.24a97b'
      ),
      icon: 'none',
    });
    if (currentPage.value === 0) {
      list.value = [];
    }
    finished.value = true;
  } finally {
    loading.value = false;
    loadMoreLoading.value = false;
  }
};

const onSearchConfirm = () => {
  fetchAccountList(true);
};

const onSearchInput = () => {
  if (searchTimer) {
    clearTimeout(searchTimer);
  }
  searchTimer = setTimeout(() => {
    fetchAccountList(true);
  }, SEARCH_DEBOUNCE_MS);
};

const loadMore = () => {
  fetchAccountList(false);
};

const onCancel = () => {
  emit('close');
};

/** 单选：点击即选中并回传，与旧版 listSingle.clickItem 一致 */
const onSelectItem = item => {
  if (!item?.id) {
    return;
  }
  emit('confirm', item);
};

watch(
  () => props.show,
  visible => {
    if (!visible) {
      if (searchTimer) {
        clearTimeout(searchTimer);
        searchTimer = null;
      }
      return;
    }
    searchKeyword.value = '';
    fetchAccountList(true);
  }
);
</script>

<style lang="scss" scoped>
.mlp {
  display: flex;
  flex-direction: column;
  height: 88vh;
  background-color: #f4f6f8;
  box-sizing: border-box;
}

.mlp-search {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin: 24rpx 24rpx 16rpx;
  padding: 0 24rpx;
  height: 72rpx;
  background-color: #ffffff;
  border-radius: 8rpx;
  box-sizing: border-box;
}

.mlp-search-input {
  flex: 1;
  height: 72rpx;
  font-size: 28rpx;
  color: #333333;
}

.mlp-search-ph {
  color: #cccccc;
  font-size: 28rpx;
}

.mlp-list-scroll {
  flex: 1;
  min-height: 0;
}

.mlp-list-pad {
  padding: 0 24rpx 24rpx;
  box-sizing: border-box;
}

.mlp-loading,
.mlp-empty {
  padding-top: 80rpx;
}

.mlp-row {
  display: flex;
  align-items: center;
  min-height: 96rpx;
  margin-bottom: 16rpx;
  padding: 24rpx 28rpx;
  background-color: #ffffff;
  border-radius: 8rpx;
  box-sizing: border-box;
}

.mlp-row--hover {
  opacity: 0.92;
}

.mlp-name {
  flex: 1;
  font-size: 30rpx;
  color: #333333;
}

.mlp-name--active {
  color: #006fff;
}

.mlp-load-more {
  padding: 16rpx 0 8rpx;
  text-align: center;
}

.mlp-load-more-txt {
  font-size: 24rpx;
  color: #999999;
}
</style>
