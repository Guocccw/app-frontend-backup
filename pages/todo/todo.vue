<template>
  <view class="todo-page">
    <view class="todo-header">
      <view class="header-bg"></view>

      <!-- #ifdef H5 -->
      <view class="todo-dev-status-bar-mock">
        <dev-status-bar-mock />
      </view>
      <!-- #endif -->

      <view class="todo-title-row">
        <view class="header-title">{{ t('system.todoTitle') }}</view>
      </view>

      <view class="tabs">
        <view class="tab-item" v-for="(tab, index) in tabs" :key="tab.key" :class="{ active: currentTab === index }"
          hover-class="tab-item-hover" :hover-start-time="0" :hover-stay-time="100" @click="handleTabChange(index)">
          <text class="tab-text">{{ tab.name }}</text>
          <view v-if="tab.badge" class="tab-badge">{{ tab.badge }}</view>
        </view>
      </view>
    </view>

    <scroll-view scroll-y enable-flex class="list-container" :show-scrollbar="false" :lower-threshold="120"
      :refresher-enabled="!isH5" :refresher-triggered="isRefreshing" @scrolltolower="loadMore"
      @refresherrefresh="onRefresh" @refresherrestore="onRefreshRestore">
      <view class="list-content">
        <!-- 加载态 -->
        <view v-if="loading && safeTodoList.length === 0" class="loading-wrap">
          <u-loading-icon mode="circle" size="40"></u-loading-icon>
        </view>

        <!-- 空态 -->
        <u-empty v-else-if="safeTodoList.length === 0" mode="list" :text="t('system.todoNoTodo')" margin-top="100"></u-empty>

        <!-- 列表内容 -->
        <template v-else>
          <view class="card" v-for="(item, index) in safeTodoList" :key="item.id || index" hover-class="card-hover"
            :hover-start-time="0" :hover-stay-time="100" @click="handleCardClick(item)">
            <view class="card-header">
              <text class="card-title">{{ item.title }}</text>
            </view>

            <view class="card-info">
              <text class="info-text">{{ t('system.todoNode') }} {{ item.node }}</text>
              <text class="info-text initiator">{{ t('system.todoInitiator') }} {{ item.initiator }}</text>
            </view>

            <view class="divider"></view>

            <view class="card-footer">
              <view class="time-wrapper">
                <u-icon name="clock" size="24rpx" color="#999"></u-icon>
                <text class="time-text">{{ item.time }}</text>
              </view>
              <u-icon name="arrow-right" size="28rpx" color="#ccc"></u-icon>
            </view>
          </view>

          <!-- 加载更多 -->
          <view v-if="safeTodoList.length > 0" class="load-more-wrap">
            <text v-if="noMore" class="load-more-text">{{ t('system.todoPagingLoadingMoreNoMore') }}</text>
            <text v-else-if="loadMoreLoading" class="load-more-text">{{ t('system.todoPagingLoadingMoreLoading') }}</text>
          </view>
        </template>
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';

const { t } = useI18n();

// 当前选中的 tab
const currentTab = ref(0);

// 加载状态
const loading = ref(false);
const loadMoreLoading = ref(false);
const noMore = ref(false);
const isRefreshing = ref(false);

// 分页参数
const currentPage = ref(0);
const pageSize = 10;
const totalElements = ref(0);

const isH5 = ref(false);
// #ifdef H5
isH5.value = true;
// #endif

// Tab 配置
const tabs = computed(() => [
  { key: 'pending', name: t('system.todoTabsPending'), processType: 0 },
  { key: 'created', name: t('system.todoTabsCreated'), processType: 1 },
  { key: 'processed', name: t('system.todoTabsProcessed'), processType: 2 },
  { key: 'copied', name: t('system.todoTabsCopied'), processType: 3 }
]);

// 待办列表数据
const todoList = ref([]);
const safeTodoList = computed(() => Array.isArray(todoList.value) ? todoList.value : []);

/**
 * 格式化时间戳为可读时间
 * @param {number} timestamp - 时间戳
 * @returns {string} 格式化后的时间字符串
 */
const formatTime = (timestamp) => {
  if (!timestamp) return '';
  const date = new Date(timestamp);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  return `${year}.${month}.${day} ${hours}:${minutes}:${seconds}`;
};

/**
 * 将API返回的数据转换为页面需要的格式
 * @param {Object} item - API返回的单条数据
 * @returns {Object} 转换后的数据
 */
const transformTaskData = (item) => ({
  id: item?.taskId || item?.id || '',
  title: item?.processName || '',
  node: item?.taskName || '',
  initiator: item?.startUser || '',
  time: formatTime(item?.startTime),
  // 保留原始数据供后续使用
  raw: item
});

const getTodoResponsePayload = (res) => res?.data ?? res ?? {};

const getTodoResponseList = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload.records)) return payload.records;
  if (Array.isArray(payload.content)) return payload.content;
  if (Array.isArray(payload.list)) return payload.list;
  if (Array.isArray(payload.data)) return payload.data;
  return [];
};

const getTodoPageable = (payload, res) => {
  return payload?.pageable || payload?.page || res?.pageable || res?.page || {};
};

// 获取当前 tab 的数据
const fetchTodoList = async (isRefresh = false) => {
  if (isRefresh) {
    currentPage.value = 0;
    todoList.value = [];
    noMore.value = false;
  }

  loading.value = currentPage.value === 0;
  try {
    const currentTabData = tabs.value[currentTab.value];
    const processType = currentTabData?.processType ?? 0;

    const res = await API.todo.getTodoTaskList({
      page: currentPage.value,
      size: pageSize,
      processType
    });

    const payload = getTodoResponsePayload(res);
    const dataList = getTodoResponseList(payload);
    const pageable = getTodoPageable(payload, res);

    // 后端分页结构在不同接口实现间不完全一致，这里统一收敛为页面需要的数组。
    const transformedList = dataList.map(transformTaskData);

    if (isRefresh || currentPage.value === 0) {
      todoList.value = transformedList;
    } else {
      todoList.value = [...todoList.value, ...transformedList];
    }

    totalElements.value = Number(payload?.totalElements ?? res?.totalElements ?? pageable.totalElements ?? 0);

    // 判断是否还有更多数据
    const totalPages = Number(payload?.totalPages ?? res?.totalPages ?? pageable.totalPages ?? 1);
    noMore.value = currentPage.value >= totalPages - 1 || dataList.length < pageSize;

  } catch (error) {
    console.error('获取待办列表失败:', error);
    uni.showToast({ title: t('system.homeTaskRefreshFail'), icon: 'none' });
    // 加载失败时也标记为无更多数据，避免无限重试
    if (currentPage.value === 0) {
      todoList.value = [];
    }
    noMore.value = true;
  } finally {
    loading.value = false;
    loadMoreLoading.value = false;
  }
};

// 切换 tab
const handleTabChange = (index) => {
  if (currentTab.value === index) return;
  currentTab.value = index;
  fetchTodoList(true);
};

// 下拉刷新
const onRefresh = async () => {
  isRefreshing.value = true;
  currentPage.value = 0;
  noMore.value = false;
  await fetchTodoList(true);
  isRefreshing.value = false;
};

// 下拉刷新复位
const onRefreshRestore = () => {
  isRefreshing.value = false;
};

// 加载更多
const loadMore = async () => {
  if (noMore.value || loadMoreLoading.value || loading.value) return;
  loadMoreLoading.value = true;
  currentPage.value++;
  await fetchTodoList();
};

// 卡片点击
const handleCardClick = (item) => {
  console.log('Card clicked:', item);
  // TODO: 跳转到详情页
};

// 首屏待办列表依赖页面生命周期，避免 App/小程序端早于页面参数就绪。
onLoad(() => {
  fetchTodoList();
});
</script>

<style lang="scss" scoped>
.todo-page {
  position: relative;
  height: 100vh;
  min-height: 100vh;
  background-color: $appBgColor;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* 顶部区域 */
.todo-header {
  position: relative;
  padding-bottom: 8rpx;
  flex-shrink: 0;
  height: 128px;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  overflow: hidden;
}

.header-bg {
  position: absolute;
  inset: 0;
  z-index: 0;
  background: linear-gradient(180deg, #E6F0FF 0%, $appBgColor 100%);
  background: url("/static/image/todo/title_bg.png") no-repeat center center;
  background-size: cover;
}

/* #ifdef H5 */
.todo-header {
  height: calc(var(--status-bar-height, 0px) + 88px);
  padding-bottom: 0;
  justify-content: flex-start;
}
/* #endif */

.todo-dev-status-bar-mock {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: 2;
  height: var(--status-bar-height, 0px);
  overflow: hidden;
  pointer-events: none;
}

/* #ifdef H5 */
.todo-title-row {
  position: relative;
  z-index: 1;
  height: 44px;
  margin-top: var(--status-bar-height, 0px);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
/* #endif */

.header-title {
  position: relative;
  z-index: 1;
  text-align: center;
  color: $textColor;
  font-size: 36rpx;
  font-weight: 600;
  margin-bottom: 24rpx;
  letter-spacing: 2rpx;
}

/* #ifdef H5 */
.header-title {
  margin-bottom: 0;
  line-height: 44px;
}
/* #endif */

/* Tab 栏 */
.tabs {
  position: relative;
  z-index: 1;
  display: flex;
  justify-content: space-between;
  padding: 0 32rpx;

  &::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 32rpx;
    right: 32rpx;
    height: 1rpx;
    background-color: rgba(0, 0, 0, 0.06);
  }
}

/* #ifdef H5 */
.tabs {
  height: 44px;
  align-items: center;
}
/* #endif */

.tab-item {
  position: relative;
  padding: 20rpx 16rpx;
  color: $selectColor;
  font-size: 28rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1;
  background-size: cover;

  &.active {
    color: $mainColor;
    font-weight: 600;

    &::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 50%;
      transform: translateX(-50%);
      width: 40rpx;
      height: 6rpx;
      background: linear-gradient(90deg, $mainColor 0%, #40a9ff 100%);
      border-radius: 6rpx;
    }
  }
}

/* #ifdef H5 */
.tab-item {
  height: 44px;
  padding: 0 16rpx;
  box-sizing: border-box;
}
/* #endif */

.tab-item-hover {
  opacity: 0.7;
}

.tab-text {
  line-height: 40rpx;
  white-space: nowrap;
}

.tab-badge {
  position: absolute;
  top: 1rpx;
  right: -20rpx;
  min-width: 36rpx;
  height: 36rpx;
  padding: 0 10rpx;
  background: linear-gradient(135deg, #ff4d4f 0%, #ff7875 100%);
  color: $appLightBgColor;
  font-size: 20rpx;
  border-radius: 18rpx;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2rpx 8rpx rgba(255, 77, 79, 0.3);
}

/* 列表容器 */
.list-container {
  flex: 1;
  height: 0;
  min-height: 0;
  width: 100%;
  overflow: hidden;
  box-sizing: border-box;
}

.list-content {
  padding: 20rpx 32rpx calc(40rpx + env(safe-area-inset-bottom));
  box-sizing: border-box;
}

.loading-wrap {
  display: flex;
  justify-content: center;
  padding-top: 200rpx;
}

/* 卡片样式 */
.card {
  border-radius: 20rpx;
  box-shadow: 0 4rpx 24rpx 0 rgba(0, 0, 0, 0.04);
  margin-bottom: 24rpx;
  padding: 28rpx;
  box-sizing: border-box;
  transition: transform 0.1s ease;
  background-color: $appLightBgColor;
  background-image: url("~@/static/image/todo/item_bg.png");
  background-repeat: no-repeat;
  background-size: 100% 100%;
  background-position: center 2px;
  box-shadow: 4rpx rgba(0, 0, 0, 0.04);
}

.card-hover {
  background-color: #fafafa;
  transform: scale(0.995);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20rpx;
}

.card-title {
  color: $textColor;
  font-size: 30rpx;
  font-weight: 500;
  line-height: 44rpx;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-right: 20rpx;
}

.card-info {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx 32rpx;
}

.info-text {
  color: $selectColor;
  font-size: 26rpx;
  line-height: 40rpx;
}

.divider {
  height: 1rpx;
  background: linear-gradient(90deg, transparent 0%, $borderLightColor 50%, transparent 100%);
  margin: 24rpx 0;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.time-wrapper {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.time-text {
  color: $textLighterColor;
  font-size: 24rpx;
  line-height: 36rpx;
}

.load-more-wrap {
  display: flex;
  justify-content: center;
  padding: 40rpx 0;
}

.load-more-text {
  color: $textLighterColor;
  font-size: 24rpx;
}
</style>
