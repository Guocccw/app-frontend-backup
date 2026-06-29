<template>
  <u-popup
    :show="show"
    mode="bottom"
    round="0"
    :close-on-click-overlay="false"
    @close="onCancel"
  >
    <view class="fip">
      <view class="fip-search">
        <u-icon name="search" size="32rpx" :color="HIDDEN_DANGER_THEME.iconArrow" />
        <input
          v-model="searchKeyword"
          class="fip-search-input"
          type="text"
          confirm-type="search"
          :placeholder="
            $t(
              'ehs.hiddenDanger.faultInfoPickerSearchPlaceholder'
            )
          "
          placeholder-class="fip-search-ph"
          @confirm="onSearchConfirm"
        />
      </view>

      <scroll-view
        class="fip-list-scroll"
        scroll-y
        :show-scrollbar="false"
        :lower-threshold="120"
        @scrolltolower="loadMore"
      >
        <view class="fip-list-pad">
          <view v-if="loading && !list.length" class="fip-loading">
            <u-loading-icon mode="circle" size="40" />
          </view>
          <view v-else-if="!list.length && finished" class="fip-empty">
            <u-empty
              mode="list"
              :text="
                $t(
                  'ehs.hiddenDanger.faultInfoPickerEmpty'
                )
              "
              margin-top="80"
            />
          </view>
          <template v-else>
            <view
              v-for="item in list"
              :key="item.id"
              class="fip-row"
              hover-class="fip-row--hover"
              :hover-stay-time="100"
              @click="toggleItem(item)"
            >
              <text class="fip-name">{{ item.name || '—' }}</text>
              <text class="fip-code">{{ item.code || '—' }}</text>
              <view
                class="fip-check"
                :class="{ 'fip-check--on': isSelected(item.id) }"
              >
                <u-icon
                  v-if="isSelected(item.id)"
                  name="checkmark"
                  size="24rpx"
                  :color="HIDDEN_DANGER_THEME.iconInverse"
                />
              </view>
            </view>
            <view v-if="list.length" class="fip-load-more">
              <text v-if="loadMoreLoading" class="fip-load-more-txt">{{
                $t('ehs.hiddenDanger.addLoading')
              }}</text>
              <text v-else-if="finished" class="fip-load-more-txt">{{
                $t(
                  'ehs.hiddenDanger.faultInfoPickerNoMore'
                )
              }}</text>
            </view>
          </template>
        </view>
      </scroll-view>

      <view class="fip-footer">
        <view
          class="fip-confirm-btn"
          hover-class="fip-confirm-btn--active"
          :hover-stay-time="100"
          @click="onConfirm"
        >
          <text class="fip-confirm-btn-txt">{{
            $t(
              'ehs.hiddenDanger.faultInfoPickerConfirm'
            )
          }}</text>
        </view>
      </view>
    </view>
  </u-popup>
</template>

<script setup>
import { HIDDEN_DANGER_THEME } from '../utils/hidden-danger-theme.js';
import { useI18n } from 'vue-i18n';
import { ref, watch } from 'vue';
import { API } from '@/api/index.js';
const { t } = useI18n();

const props = defineProps({
  show: {
    type: Boolean,
    default: false,
  },
  orgId: {
    type: String,
    default: '',
  },
  /** 已选故障项，与 bugverify.faultList 结构一致 */
  defaultSelected: {
    type: Array,
    default: () => [],
  },
});

const emit = defineEmits(['close', 'confirm']);

const PAGE_SIZE = 15;

const searchKeyword = ref('');
const list = ref([]);
const loading = ref(false);
const loadMoreLoading = ref(false);
const finished = ref(false);
const currentPage = ref(0);
/** id -> 完整故障对象，确认时回传 */
const selectedMap = ref({});

const resetListState = () => {
  list.value = [];
  currentPage.value = 0;
  finished.value = false;
};

const syncDefaultSelection = () => {
  const map = {};
  (props.defaultSelected || []).forEach(item => {
    if (item?.id != null) {
      map[item.id] = item;
    }
  });
  selectedMap.value = map;
};

const isSelected = id => Boolean(selectedMap.value[id]);

const toggleItem = item => {
  if (!item?.id) {
    return;
  }
  const next = { ...selectedMap.value };
  if (next[item.id]) {
    delete next[item.id];
  } else {
    next[item.id] = item;
  }
  selectedMap.value = next;
};

const parseFaultRows = res => {
  if (Array.isArray(res?.data)) {
    return res.data;
  }
  if (Array.isArray(res?.data?.content)) {
    return res.data.content;
  }
  return [];
};

const buildConditionChildren = () => {
  const children = [];
  if (props.orgId) {
    children.push({
      property: 'orgId',
      value: [props.orgId],
      operator: 'EQ',
      connect: 'SINGLE',
      children: null,
    });
  }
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
          property: 'name',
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

const fetchFaultList = async (isRefresh = false) => {
  if (!props.orgId) {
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
    const params = {
      page: {
        orders: [{ property: 'code', direction: 'DESC' }],
        page: currentPage.value,
        size: PAGE_SIZE,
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
    const res = await API.hiddenDanger.getFaults(params);
    const rows = parseFaultRows(res);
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
    console.error('[fault-info-picker] load failed', err);
    uni.showToast({
      title: t(
        'ehs.hiddenDanger.faultInfoPickerLoadFailed'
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
  fetchFaultList(true);
};

const loadMore = () => {
  fetchFaultList(false);
};

const onCancel = () => {
  emit('close');
};

const onConfirm = () => {
  const selected = Object.values(selectedMap.value);
  emit('confirm', selected);
};

watch(
  () => props.show,
  visible => {
    if (!visible) {
      return;
    }
    searchKeyword.value = '';
    syncDefaultSelection();
    fetchFaultList(true);
  }
);
</script>

<style lang="scss" scoped>
.fip {
  display: flex;
  flex-direction: column;
  height: 88vh;
  background-color: $uni-bg-color-grey;
  box-sizing: border-box;
}

.fip-search {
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

.fip-search-input {
  flex: 1;
  height: 72rpx;
  font-size: 28rpx;
  color: $textColor;
}

.fip-search-ph {
  color: $disabledColor;
  font-size: 28rpx;
}

.fip-list-scroll {
  flex: 1;
  min-height: 0;
}

.fip-list-pad {
  padding: 0 24rpx 24rpx;
  box-sizing: border-box;
}

.fip-loading,
.fip-empty {
  padding-top: 80rpx;
}

.fip-row {
  display: flex;
  align-items: center;
  min-height: 96rpx;
  margin-bottom: 16rpx;
  padding: 24rpx 28rpx;
  background-color: $appLightBgColor;
  border-radius: 8rpx;
  box-sizing: border-box;
}

.fip-row--hover {
  opacity: 0.92;
}

.fip-name {
  flex: 1;
  min-width: 0;
  font-size: 30rpx;
  color: $textColor;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.fip-code {
  width: 120rpx;
  margin: 0 24rpx;
  font-size: 30rpx;
  color: $textColor;
  text-align: center;
  flex-shrink: 0;
}

.fip-check {
  width: 40rpx;
  height: 40rpx;
  border: 2rpx solid $borderLightColor;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-sizing: border-box;
}

.fip-check--on {
  background-color: $mainColor;
  border-color: $mainColor;
}

.fip-load-more {
  padding: 16rpx 0 8rpx;
  text-align: center;
}

.fip-load-more-txt {
  font-size: 24rpx;
  color: $textLighterColor;
}

.fip-footer {
  padding: 16rpx 24rpx calc(16rpx + env(safe-area-inset-bottom));
  background-color: $uni-bg-color-grey;
  box-sizing: border-box;
}

.fip-confirm-btn {
  height: 88rpx;
  border-radius: 8rpx;
  background-color: $mainColor;
  display: flex;
  align-items: center;
  justify-content: center;
}

.fip-confirm-btn--active {
  opacity: 0.88;
}

.fip-confirm-btn-txt {
  font-size: 32rpx;
  color: $appLightBgColor;
  font-weight: 500;
}
</style>
