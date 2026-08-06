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

      <scroll-view class="tabs-scroll" scroll-x :show-scrollbar="false">
        <view class="tabs">
          <view class="tab-item" v-for="(tab, index) in tabs" :key="tab.key"
            :class="{ active: currentTab === index }" hover-class="tab-item-hover" :hover-start-time="0"
            :hover-stay-time="100" @click="handleTabChange(index)">
            <text class="tab-text">{{ tab.name }}</text>
            <view v-if="tab.badge" class="tab-badge">{{ tab.badge }}</view>
          </view>
        </view>
      </scroll-view>
    </view>

    <z-paging ref="pagingRef" v-model="todoList" class="list-container" :fixed="false" :auto="false"
      :default-page-size="pageSize" :empty-view-text="t('system.todoNoTodo')"
      :refresher-default-text="t('system.todoPagingRefresherDefault')"
      :refresher-pulling-text="t('system.todoPagingRefresherPulling')"
      :refresher-refreshing-text="t('system.todoPagingRefresherRefreshing')"
      :refresher-complete-text="t('system.todoPagingRefresherComplete')"
      :loading-more-default-text="t('system.todoPagingLoadingMoreDefault')"
      :loading-more-no-more-text="t('common.noMore')"
      :loading-more-loading-text="t('system.todoPagingLoadingMoreLoading')"
      :loading-more-fail-text="t('system.todoPagingLoadingMoreFail')" @query="queryList">
      <view class="list-content">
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
      </view>
    </z-paging>
  </view>
  <custom-global-modal />
</template>

<script setup>

import { computed, nextTick, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import zPaging from '@/uni_modules/z-paging/components/z-paging/z-paging.vue';

const { t } = useI18n();

// 当前选中的 tab
const currentTab = ref(0);
const pagingRef = ref(null);
const pageSize = 10;
const opening = ref(false);
const needRefreshOnShow = ref(false);

// Tab 配置
const tabs = computed(() => [
  { key: 'pending', wfKey: 'waitForMeNum', name: t('system.todoTabsPending'), processType: 0, timeField: 'taskToTime' },
  { key: 'created', wfKey: 'inewlyCreatedNum', name: t('system.todoTabsCreated'), processType: 1, timeField: 'startTime' },
  { key: 'processed', wfKey: 'ihaveDealtWithNum', name: t('system.todoTabsProcessed'), processType: 2, timeField: 'actualTime' },
  { key: 'copied', wfKey: 'makeACopyForMeNum', name: t('system.todoTabsCopied'), processType: 3, timeField: 'taskToTime' }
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
  time: formatTime(item?.[tabs.value[currentTab.value]?.timeField] || item?.startTime || item?.createDate),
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

const getResponseData = (res) => res?.data ?? res ?? null;
const getStatusCode = (status) => {
  if (status && typeof status === 'object') {
    return String(status.code || status.value || status.name || status.label || '').toUpperCase();
  }
  return String(status || '').toUpperCase();
};
const getStatusText = (status) => {
  if (status && typeof status === 'object') {
    return status.name || status.label || status.text || status.value || status.code || '';
  }
  return String(status || '');
};
const encodeParam = (value) => encodeURIComponent(JSON.stringify(value));
const openUrl = (url) => {
  uni.navigateTo({
    url,
    success: () => {
      needRefreshOnShow.value = true;
    },
    fail: () => showNoticeModal({ title: t('system.todoPageNotReady'), icon: 'none' }),
  });
};

const navigateRepair = (bizData, activeTab) => {
  const needWf = activeTab === 'waitForMeNum' ? '1' : '0';
  const tab = encodeURIComponent(activeTab);
  const id = bizData?.id || '';
  const statusCode = getStatusCode(bizData?.status);
  const statusText = getStatusText(bizData?.status);
  const query = `id=${id}&needWf=${needWf}&tab=${tab}`;

  if (statusText === '已完工' || ['YIZHIXING', 'YIWANGONG', 'YIWANCHENG'].includes(statusCode)) {
    openUrl(`/pages/repair/repair-pending-acceptance?${query}&type=check`);
    return;
  }
  if (statusCode === 'DAIZHIXING') {
    openUrl(`/pages/repair/repair-pending-execution?${query}`);
    return;
  }
  openUrl(`/pages/repair/repair-info?${query}`);
};

const navigateMaintenance = (bizData) => {
  const id = bizData?.id || '';
  const statusCode = getStatusCode(bizData?.status);

  if (statusCode === 'XINJIAN') {
    openUrl(`/pages/maintenance/maintenance-dispatch?id=${id}`);
    return;
  }
  if (statusCode === 'YIZHIXING') {
    openUrl(`/pages/maintenance/maintenance-detail?id=${id}`);
    return;
  }
  openUrl(`/pages/maintenance/maintenance-handle?id=${id}`);
};

const navigateBugReport = (bizData, activeTab) => {
  const id = bizData?.id || '';
  const status = getStatusCode(bizData?.status);
  const needWf = activeTab === 'waitForMeNum';
  const baseParam = {
    bug: { id, status: bizData?.status },
    task: null,
    tab: activeTab,
    needWf,
  };
  const extra = `&param=${encodeParam(baseParam)}`;

  if (['XINJIAN', 'TUIHUI'].includes(status)) {
    openUrl(`/pages/hidden-danger-manage/add-hidden-danger?id=${id}${extra}`);
    return;
  }
  if (status === 'DAISHENHE') {
    const iCreate = activeTab === 'inewlyCreatedNum' ? '1' : '0';
    openUrl(
      `/pages/hidden-danger-manage/hidden-danger-review?id=${id}&status=${status}&needWf=${needWf ? '1' : '0'}&iCreate=${iCreate}${extra}`
    );
    return;
  }
  openUrl(`/pages/hidden-danger-manage/hidden-danger-information?id=${id}&status=${status}${extra}`);
};

const navigateHiddenDangerMgt = async (bizData, activeTab) => {
  const id = bizData?.id || '';
  const status = String(bizData?.status || '').toUpperCase();
  const isWaitForMe = activeTab === 'waitForMeNum';

  if (status === 'ESTABLISH' || status === 'GOBACK') {
    openUrl(`/pages/hidden-danger-manage/add-hidden-danger?id=${id}`);
    return;
  }

  if (isWaitForMe) {
    if (status === 'PREAUDIT' || status === 'AUDIT') {
      openUrl(`/pages/hidden-danger-manage/hidden-danger-review?id=${id}&needWf=1`);
      return;
    }
    if (status === 'REVIEWED' || status === 'COMPLETE') {
      openUrl(`/pages/hidden-danger-manage/hidden-danger-processing?id=${id}&needWf=1`);
      return;
    }
  }

  openUrl(`/pages/hidden-danger-manage/hidden-danger-information?id=${id}`);
};

const navigateByBusiness = async (bizData, activeTab) => {
  if (bizData?.businessKey === 'inspectWork' && bizData?.taskType === 'BAOYANG') {
    navigateMaintenance(bizData);
    return;
  }
  if (bizData?.businessKey === 'inspectWork' && bizData?.taskType === 'WEIXIU') {
    navigateRepair(bizData, activeTab);
    return;
  }
  if (bizData?.businessKey === 'bugReport') {
    navigateBugReport(bizData, activeTab);
    return;
  }
  if (bizData?.businessKey === 'hiddenDangerMgt') {
    await navigateHiddenDangerMgt(bizData, activeTab);
    return;
  }
  showNoticeModal({ title: t('system.todoPageNotReady'), icon: 'none' });
};

// z-paging 分页查询：后端 page 从 0 起，z-paging pageNo 从 1 起
const queryList = async (pageNo, pageSize) => {
  try {
    const currentTabData = tabs.value[currentTab.value];
    const processType = currentTabData?.processType ?? 0;

    const res = await API.todo.getTodoTaskList({
      page: pageNo - 1,
      size: pageSize,
      processType,
    });

    const payload = getTodoResponsePayload(res);
    const dataList = getTodoResponseList(payload);
    const transformedList = dataList.map(transformTaskData);
    pagingRef.value?.complete(transformedList);
  } catch (error) {
    console.error('获取待办列表失败:', error);
    showNoticeModal({ title: t('system.homeTaskRefreshFail'), icon: 'none' });
    pagingRef.value?.complete(false);
  }
};

// 切换 tab
const handleTabChange = (index) => {
  if (currentTab.value === index) return;
  currentTab.value = index;
  pagingRef.value?.reload();
};

// 卡片点击
const handleCardClick = async (item) => {
  if (opening.value) return;
  const raw = item?.raw || item || {};
  const processInstId = raw.processInstanceId || raw.processInstId || raw.procInsId;
  const taskId = raw.taskId || item?.id;
  if (!processInstId || !taskId) {
    showNoticeModal({ title: t('system.todoParamMissing'), icon: 'none' });
    return;
  }
  opening.value = true;
  uni.showLoading({ title: t('system.todoLoading'), mask: true });
  try {
    const wfData = getResponseData(await API.todo.getFormVariable({ processInstId, taskId }));
    if (!wfData) return;
    let bizData = wfData;
    if (wfData.businessKey === 'inspectWork' && wfData.taskType === 'WEIXIU') {
      bizData = {
        ...getResponseData(await API.todo.getRepairDetail(wfData.id)),
        businessKey: 'inspectWork',
        taskType: 'WEIXIU',
      };
    } else if (wfData.businessKey === 'bugReport') {
      bizData = {
        ...getResponseData(await API.todo.getBugDetail(wfData.id)),
        businessKey: 'bugReport',
      };
    } else if (wfData.businessKey === 'hiddenDangerMgt') {
      bizData = {
        ...getResponseData(await API.todo.getHiDangerDetail(wfData.id)),
        businessKey: 'hiddenDangerMgt',
      };
    }
    await navigateByBusiness(bizData, tabs.value[currentTab.value]?.wfKey);
  } catch (error) {
    console.error('打开待办失败:', error);
    showNoticeModal({
      title: error?.errors?.[0]?.errmsg || t('system.todoOpenFailed'),
      icon: 'none',
    });
  } finally {
    uni.hideLoading();
    opening.value = false;
  }
};

onShow(() => {
  if (needRefreshOnShow.value && pagingRef.value) {
    needRefreshOnShow.value = false;
    pagingRef.value.reload();
  }
});

// 首屏待办列表依赖页面生命周期，避免 App/小程序端早于页面参数就绪。
onLoad(async () => {
  await nextTick();
  pagingRef.value?.reload();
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
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 0;
  background: linear-gradient(180deg, #E6F0FF 0%, $appBgColor 100%);
  background: url("/static/image/todo/bg.png") no-repeat center center;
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
.tabs-scroll {
  position: relative;
  z-index: 1;
  width: 100%;
  height: 80rpx;
  flex-shrink: 0;
  white-space: nowrap;
}

.tabs {
  position: relative;
  display: inline-flex;
  min-width: 100%;
  height: 100%;
  padding: 0 $left-right-gap;
  box-sizing: border-box;
  vertical-align: top;

  &::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: $left-right-gap;
    right: $left-right-gap;
    height: 1rpx;
    background-color: rgba(0, 0, 0, 0.06);
  }
}

/* #ifdef H5 */
.tabs-scroll {
  height: 44px;
}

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
  flex: 1 0 auto;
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
      width: 58rpx;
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

/* 卡片样式 */
.card {
  border-radius: 24rpx;
  box-shadow: 0 4rpx 24rpx 0 rgba(0, 0, 0, 0.04);
  margin-bottom: 24rpx;
  padding: 28rpx;
  box-sizing: border-box;
  overflow: hidden;
  transition: transform 0.1s ease;
  background-color: $appLightBgColor;
  background-image: url("~@/static/image/todo/item_bg.png");
  background-repeat: no-repeat;
  background-size: 100% 100%;
  background-position: center center;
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
</style>
