<template>
  <z-paging
    ref="pagingRef"
    v-model="innerList"
    @query="handleQuery"
    :fixed="fixed"
    :auto="auto"
    :safe-area-inset-bottom="safeAreaInsetBottom"
    :refresher-default-text="resolvedRefresherDefaultText"
    :refresher-pulling-text="resolvedRefresherPullingText"
    :refresher-refreshing-text="resolvedRefresherRefreshingText"
    :refresher-complete-text="resolvedRefresherCompleteText"
    :loading-more-default-text="resolvedLoadingMoreDefaultText"
    :loading-more-loading-text="resolvedLoadingMoreLoadingText"
    :loading-more-no-more-text="resolvedLoadingMoreNoMoreText"
    :loading-more-fail-text="resolvedLoadingMoreFailText"
  >
    <template #top>
      <view class="tab-nav">
        <u-tabs
          :list="tabs"
          key-name="label"
          :current="innerActiveTab"
          :scrollable="false"
          :line-width="40"
          :line-height="3"
          line-color="#1677ff"
          :active-style="{ color: '#1677ff', fontSize: '28rpx', fontWeight: 700 }"
          :inactive-style="{ color: '#6d7280', fontSize: '28rpx', fontWeight: 500 }"
          @change="handleTabChange"
        />
      </view>
    </template>
    <view class="content">
      <slot :list="innerList" :active-tab="innerActiveTab" :active-tab-key="activeTabKey" />
    </view>
    <template #empty>
      <slot name="empty">
        <view class="empty">
          <text class="empty-text">{{ resolvedEmptyText }}</text>
        </view>
      </slot>
    </template>
  </z-paging>
</template>

<script setup>
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';

const props = defineProps({
  tabs: {
    type: Array,
    default: () => []
  },
  list: {
    type: Array,
    default: () => []
  },
  activeTab: {
    type: Number,
    default: 0
  },
  fixed: {
    type: Boolean,
    default: true
  },
  auto: {
    type: Boolean,
    default: true
  },
  safeAreaInsetBottom: {
    type: Boolean,
    default: true
  },
  emptyText: {
    type: String,
    default: ''
  },
  refresherDefaultText: {
    type: String,
    default: ''
  },
  refresherPullingText: {
    type: String,
    default: ''
  },
  refresherRefreshingText: {
    type: String,
    default: ''
  },
  refresherCompleteText: {
    type: String,
    default: ''
  },
  loadingMoreDefaultText: {
    type: String,
    default: ''
  },
  loadingMoreLoadingText: {
    type: String,
    default: ''
  },
  loadingMoreNoMoreText: {
    type: String,
    default: ''
  },
  loadingMoreFailText: {
    type: String,
    default: ''
  }
});

const emit = defineEmits(['update:list', 'update:activeTab', 'query', 'tabChange']);
const { t } = useI18n();

const pagingRef = ref(null);

const innerList = computed({
  get: () => props.list,
  set: (val) => emit('update:list', val)
});

const innerActiveTab = computed({
  get: () => props.activeTab,
  set: (val) => emit('update:activeTab', val)
});

const activeTabKey = computed(() => props.tabs[innerActiveTab.value]?.key);
const resolvedEmptyText = computed(() => props.emptyText || t('todo.noTodo'));
const resolvedRefresherDefaultText = computed(() => props.refresherDefaultText || t('todo.paging.refresherDefault'));
const resolvedRefresherPullingText = computed(() => props.refresherPullingText || t('todo.paging.refresherPulling'));
const resolvedRefresherRefreshingText = computed(() => props.refresherRefreshingText || t('todo.paging.refresherRefreshing'));
const resolvedRefresherCompleteText = computed(() => props.refresherCompleteText || t('todo.paging.refresherComplete'));
const resolvedLoadingMoreDefaultText = computed(() => props.loadingMoreDefaultText || t('todo.paging.loadingMoreDefault'));
const resolvedLoadingMoreLoadingText = computed(() => props.loadingMoreLoadingText || t('todo.paging.loadingMoreLoading'));
const resolvedLoadingMoreNoMoreText = computed(() => props.loadingMoreNoMoreText || t('todo.paging.loadingMoreNoMore'));
const resolvedLoadingMoreFailText = computed(() => props.loadingMoreFailText || t('todo.paging.loadingMoreFail'));

const handleTabChange = (item, index) => {
  const nextIndex = typeof index === 'number' ? index : item?.index;
  if (typeof nextIndex !== 'number' || innerActiveTab.value === nextIndex) {
    return;
  }
  innerActiveTab.value = nextIndex;
  emit('tabChange', props.tabs[nextIndex], nextIndex);
  pagingRef.value?.reload();
};

const handleQuery = (pageNo, pageSize) => {
  emit('query', pageNo, pageSize, {
    tabIndex: innerActiveTab.value,
    tabKey: activeTabKey.value,
    tab: props.tabs[innerActiveTab.value]
  });
};

defineExpose({
  reload: () => pagingRef.value?.reload(),
  complete: (list) => pagingRef.value?.complete(list),
  completeByTotal: (list, total) => pagingRef.value?.completeByTotal(list, total),
  completeByNoMore: (list, noMore) => pagingRef.value?.completeByNoMore(list, noMore),
  completeError: () => pagingRef.value?.complete(false)
});
</script>

<style lang="scss" scoped>
.tab-nav {
  height: 96rpx;
  padding: 0 8rpx;
  background-color: #fff;
  border-bottom: 1rpx solid #ebedf1;
}

.content {
  padding: 32rpx;
}

.empty {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 100rpx 0;
}

.empty-text {
  font-size: 28rpx;
  color: #999;
}
</style>
