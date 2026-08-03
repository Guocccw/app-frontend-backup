<template>
  <u-popup
    :show="show"
    mode="bottom"
    round="0"
    :close-on-click-overlay="true"
    @close="onCancel"
  >
    <view class="ipp">
      <view class="ipp-search">
        <u-icon name="search" size="32rpx" :color="HIDDEN_DANGER_THEME.iconArrow" />
        <input
          v-model="searchKeyword"
          class="ipp-search-input"
          type="text"
          confirm-type="search"
          :placeholder="$t('ehs.inspectPlanPickerSearchPlaceholder')"
          placeholder-class="ipp-search-ph"
          @input="onSearchInput"
          @confirm="onSearchConfirm"
        />
      </view>

      <scroll-view
        class="ipp-list-scroll"
        scroll-y
        :show-scrollbar="false"
        :lower-threshold="120"
        @scrolltolower="loadMore"
      >
        <view class="ipp-list-pad">
          <view v-if="loading && !list.length" class="ipp-loading">
            <u-loading-icon mode="circle" size="40" />
          </view>
          <view v-else-if="!list.length && finished" class="ipp-empty">
            <u-empty
              mode="list"
              :text="$t('ehs.inspectPlanPickerEmpty')"
              margin-top="80"
            />
          </view>
          <template v-else>
            <view
              v-for="item in list"
              :key="item.id"
              class="ipp-row"
              hover-class="ipp-row--hover"
              :hover-stay-time="100"
              @click="onSelectItem(item)"
            >
              <view class="ipp-row-main">
                <text
                  class="ipp-code"
                  :class="{ 'ipp-code--active': isSelected(item.id) }"
                >
                  {{ item.code || '—' }}
                </text>
                <text v-if="item.inspectPlanExplain || item.name" class="ipp-desc">
                  {{ item.inspectPlanExplain || item.name }}
                </text>
              </view>
            </view>
            <view v-if="list.length" class="ipp-load-more">
              <text v-if="loadMoreLoading" class="ipp-load-more-txt">{{
                $t('common.loadingMore')
              }}</text>
              <text v-else-if="finished" class="ipp-load-more-txt">{{
                $t('common.noMore')
              }}</text>
            </view>
          </template>
        </view>
      </scroll-view>
    </view>
  </u-popup>
</template>

<script setup>

import { HIDDEN_DANGER_THEME } from '../utils/hidden-danger-theme.js';
import { useI18n } from 'vue-i18n';
import { computed, ref, watch } from 'vue';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user';

const { t } = useI18n();
const userStore = userInfoStore();

const props = defineProps({
  show: {
    type: Boolean,
    default: false,
  },
  /** 设备区域，对齐旧版 listSingle areaId → bugReportAreaFilter */
  areaId: {
    type: [String, Number],
    default: '',
  },
  /** 当前已选检修计划，用于高亮 */
  defaultSelected: {
    type: Object,
    default: null,
  },
});

const emit = defineEmits(['close', 'confirm']);

const PAGE_SIZE = 15;
const SEARCH_DEBOUNCE_MS = 300;

const searchKeyword = ref('');
const list = ref([]);
const loading = ref(false);
const loadMoreLoading = ref(false);
const finished = ref(false);
const currentPage = ref(0);
let searchTimer = null;

const orgId = computed(
  () =>
    userStore.userInfo?.currentOrgId || userStore.userInfo?.orgUnit?.id || ''
);

const selectedId = computed(() => props.defaultSelected?.id || '');

const isSelected = id => String(id) === String(selectedId.value);

const resetListState = () => {
  list.value = [];
  currentPage.value = 0;
  finished.value = false;
};

const parsePlanRows = res => {
  if (Array.isArray(res?.data)) {
    return res.data;
  }
  if (Array.isArray(res?.data?.content)) {
    return res.data.content;
  }
  if (Array.isArray(res)) {
    return res;
  }
  return [];
};

/** 查询条件对齐旧版 listSingle bizCode=plan */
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
      // 仅可选「新建」状态的检修计划，与旧版 BugReportStatus=新建 一致
      property: 'status',
      value: ['XINJIAN'],
      operator: 'EQ',
      connect: 'SINGLE',
      children: null,
    },
  ];
  const kw = (searchKeyword.value || '').trim();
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
          property: 'inspectPlanExplain',
          value: [kw],
          operator: 'LIKE',
          connect: 'SINGLE',
          children: null,
        },
      ],
    });
  }
  return children;
};

const fetchPlanList = async (isRefresh = false) => {
  if (!orgId.value) {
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
    const addition = {};
    if (props.areaId) {
      addition.bugReportAreaFilter = props.areaId;
    }
    const params = {
      page: {
        orders: [{ property: 'code', direction: 'DESC' }],
        page: currentPage.value,
        size: PAGE_SIZE,
      },
      addition,
      condition: {
        property: null,
        value: null,
        type: null,
        operator: null,
        connect: 'AND',
        children: buildConditionChildren(),
      },
    };
    const res = await API.hiddenDanger.getInspectPlans(params);
    const rows = parsePlanRows(res);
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
    console.error('[inspect-plan-picker] load failed', err);
    showNoticeModal({
      title: t('ehs.inspectPlanPickerLoadFailed'),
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
  if (searchTimer) {
    clearTimeout(searchTimer);
    searchTimer = null;
  }
  fetchPlanList(true);
};

const onSearchInput = () => {
  if (searchTimer) {
    clearTimeout(searchTimer);
  }
  searchTimer = setTimeout(() => {
    searchTimer = null;
    fetchPlanList(true);
  }, SEARCH_DEBOUNCE_MS);
};

const loadMore = () => {
  fetchPlanList(false);
};

const onCancel = () => {
  emit('close');
};

/** 单选：点击即选中并回传，对齐旧版 listSingle */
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
    fetchPlanList(true);
  }
);
</script>

<style lang="scss" scoped>
.ipp {
  display: flex;
  flex-direction: column;
  height: 88vh;
  background-color: $uni-bg-color-grey;
  box-sizing: border-box;
}

.ipp-search {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin: 24rpx 24rpx 16rpx;
  padding: 0 24rpx;
  height: 72rpx;
  background-color: $appLightBgColor;
  border-radius: 8rpx;
  box-sizing: border-box;
}

.ipp-search-input {
  flex: 1;
  height: 72rpx;
  font-size: 28rpx;
  color: $textColor;
}

.ipp-search-ph {
  color: $disabledColor;
  font-size: 28rpx;
}

.ipp-list-scroll {
  flex: 1;
  min-height: 0;
}

.ipp-list-pad {
  padding: 0 24rpx 24rpx;
  box-sizing: border-box;
}

.ipp-loading,
.ipp-empty {
  padding-top: 80rpx;
}

.ipp-row {
  display: flex;
  align-items: center;
  min-height: 96rpx;
  margin-bottom: 16rpx;
  padding: 24rpx 28rpx;
  background-color: $appLightBgColor;
  border-radius: 8rpx;
  box-sizing: border-box;
}

.ipp-row--hover {
  opacity: 0.92;
}

.ipp-row-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.ipp-code {
  font-size: 30rpx;
  color: $textColor;
}

.ipp-code--active {
  color: $mainColor;
}

.ipp-desc {
  font-size: 24rpx;
  color: $textLighterColor;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ipp-load-more {
  padding: 16rpx 0 8rpx;
  text-align: center;
}

.ipp-load-more-txt {
  font-size: 24rpx;
  color: $textLighterColor;
}
</style>
