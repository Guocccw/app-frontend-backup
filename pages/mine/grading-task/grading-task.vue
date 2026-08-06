<template>
  <view class="page">
    <custom-nav-bar
      :title="$t('gradingTask.pageTitle')"
      :show-back="true"
      bg-color="#ffffff"
      :blur="false"
    />

    <view class="toolbar">
      <view class="search-box">
        <uni-icons
          class="search-icon"
          type="search"
          size="18"
          color="#b8c1cc"
        />
        <input
          class="search-input"
          type="text"
          confirm-type="search"
          :placeholder="$t('gradingTask.searchNamePh')"
          placeholder-class="search-placeholder"
          v-model="keyword"
          @confirm="onSearchConfirm"
        />
        <view
          v-if="keyword.trim()"
          class="search-clear"
          hover-class="search-clear--active"
          @tap="keyword = ''"
        >
          <uni-icons type="clear" size="18" color="#b8c1cc" />
        </view>
      </view>
    </view>

    <view class="tabs">
      <!-- activeTab = 'pending' -->
      <view
        class="tab-item"
        :class="{ 'tab-item--active': activeTab === 'pending' }"
        @tap="activeTabClick('pending')"
      >
        <text class="tab-text">{{ $t('gradingTask.tabPending') }}</text>
        <view v-if="pendingTotal > 0" class="tab-badge">{{
          pendingTotal > 99 ? '99+' : pendingTotal
        }}</view>
      </view>
      <!-- activeTab = 'done -->
      <view
        class="tab-item"
        :class="{ 'tab-item--active': activeTab === 'done' }"
        @tap="activeTabClick('done')"
      >
        <text class="tab-text">{{ $t('gradingTask.tabDone') }}</text>
        <uni-icons
          v-if="gradedTotal > 0"
          class="tab-side-icon"
          type="checkbox-filled"
          size="16"
          color="#3278ee"
        />
      </view>
    </view>

    <view class="list-body">
      <z-paging
        v-if="listReady && activeTab === 'pending'"
        ref="pendingPagingRef"
        v-model="pendingList"
        class="list-paging"
        :fixed="false"
        :auto="true"
        :default-page-size="pageSize"
        :safe-area-inset-bottom="true"
        :empty-view-fixed="true"
        :empty-view-text="emptyHint"
        :loading-more-default-text="$t('common.loadingMore')"
        :loading-more-no-more-text="$t('common.noMore')"
        @query="queryPendingList"
      >
        <view class="list-pad">
          <view
            v-for="item in pendingList"
            :key="item.id"
            class="task-card"
            hover-class="task-card--active"
          >
            <view class="task-main">
              <view class="info-row">
                <text class="info-label">{{ $t('gradingTask.examName') }}</text>
                <text class="info-value">{{ item.examName }}</text>
              </view>
              <view class="info-row">
                <text class="info-label">{{ $t('gradingTask.name') }}</text>
                <text class="info-value">{{ item.name }}</text>
              </view>
              <view class="info-row">
                <text class="info-label">{{ $t('gradingTask.dept') }}</text>
                <text class="info-value">{{ item.dept }}</text>
              </view>
              <view class="info-row">
                <text class="info-label">{{
                  $t('gradingTask.submitTime')
                }}</text>
                <text class="info-value info-value--time">{{
                  item.submitTime
                }}</text>
              </view>
            </view>
            <view class="task-aside">
              <view class="status-pill status-pill--pending">
                <text class="status-pill-text">{{
                  $t('gradingTask.statusPending')
                }}</text>
              </view>
              <view
                class="btn-primary"
                hover-class="btn-primary--active"
                @tap="onPrimaryAction(item)"
              >
                <text class="btn-primary-text">{{
                  $t('gradingTask.actionMark')
                }}</text>
              </view>
            </view>
          </view>
        </view>
      </z-paging>

      <z-paging
        v-if="listReady && activeTab === 'done'"
        ref="gradedPagingRef"
        v-model="gradedList"
        class="list-paging"
        :fixed="false"
        :auto="true"
        :default-page-size="pageSize"
        :safe-area-inset-bottom="true"
        :empty-view-fixed="true"
        :empty-view-text="emptyHint"
        :loading-more-default-text="$t('common.loadingMore')"
        :loading-more-no-more-text="$t('common.noMore')"
        @query="queryGradedList"
      >
        <view class="list-pad">
          <view
            v-for="item in gradedList"
            :key="item.id"
            class="task-card"
            hover-class="task-card--active"
          >
            <view class="task-main">
              <view class="info-row">
                <text class="info-label">{{ $t('gradingTask.examName') }}</text>
                <text class="info-value">{{ item.examName }}</text>
              </view>
              <view class="info-row">
                <text class="info-label">{{ $t('gradingTask.name') }}</text>
                <text class="info-value">{{ item.name }}</text>
              </view>
              <view class="info-row">
                <text class="info-label">{{ $t('gradingTask.dept') }}</text>
                <text class="info-value">{{ item.dept }}</text>
              </view>
              <view class="info-row">
                <text class="info-label">{{
                  $t('gradingTask.submitTime')
                }}</text>
                <text class="info-value info-value--time">{{
                  item.submitTime
                }}</text>
              </view>
              <view v-if="item.judgeTime" class="info-row">
                <text class="info-label">{{
                  $t('gradingTask.judgeTime')
                }}</text>
                <text class="info-value info-value--time">{{
                  item.judgeTime
                }}</text>
              </view>
            </view>
            <view class="task-aside">
              <view class="status-pill status-pill--done">
                <text class="status-pill-text">{{
                  $t('gradingTask.statusDone')
                }}</text>
              </view>
              <view
                class="btn-primary"
                hover-class="btn-primary--active"
                @tap="onPrimaryAction(item)"
              >
                <text class="btn-primary-text">{{
                  $t('gradingTask.actionView')
                }}</text>
              </view>
            </view>
          </view>
        </view>
      </z-paging>
    </view>
  </view>
  <custom-global-modal />
</template>

<script setup>

import { ref, computed, onMounted, nextTick } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user';
import {
  GRADING_PAGE_SIZE,
  GRADING_TASK_LIST_REFRESH_KEY,
  buildJudgeListCondition,
  mapGradedTask,
  mapPendingTask,
} from '@/utils/grading-task.js';
const { t } = useI18n();
const userStore = userInfoStore();
const orgId = computed(
  () =>
    userStore.userInfo?.currentOrgId || userStore.userInfo?.orgUnit?.id || ''
);
const judgeId = computed(
  () => userStore.userInfo?.accountId || userStore.userInfo?.id || ''
);

const keyword = ref('');
const activeTab = ref('pending');
const listReady = ref(false);
const pendingPagingRef = ref(null);
const gradedPagingRef = ref(null);
const pageSize = GRADING_PAGE_SIZE;

const pendingList = ref([]);
const gradedList = ref([]);

const pendingTotal = ref(0);
const gradedTotal = ref(0);

const listCondition = computed(() =>
  buildJudgeListCondition(orgId.value, judgeId.value, keyword.value)
);

const emptyHint = computed(() => {
  if (keyword.value.trim()) return t('gradingTask.emptyNameNotFound');
  return activeTab.value === 'pending'
    ? t('gradingTask.emptyPending')
    : t('gradingTask.emptyDone');
});

function getActivePagingRef() {
  return activeTab.value === 'pending'
    ? pendingPagingRef.value
    : gradedPagingRef.value;
}

function completePaging(pagingRef, rows, total) {
  const paging = pagingRef.value;
  if (!paging) return;
  if (total >= 0 && typeof paging.completeByTotal === 'function') {
    paging.completeByTotal(rows, total);
    return;
  }
  if (typeof paging.complete === 'function') {
    paging.complete(rows);
  }
}

function reloadPaging() {
  nextTick(() => {
    const paging = getActivePagingRef();
    if (paging && typeof paging.reload === 'function') {
      paging.reload().catch(() => {});
    }
  });
}

/** 阅卷提交返回：切回待阅卷并刷新列表与角标 */
function refreshListIfNeeded() {
  const needRefresh = uni.getStorageSync(GRADING_TASK_LIST_REFRESH_KEY);
  if (!needRefresh) return;
  uni.removeStorageSync(GRADING_TASK_LIST_REFRESH_KEY);
  activeTab.value = 'pending';
  nextTick(() => {
    const paging = pendingPagingRef.value;
    if (paging && typeof paging.reload === 'function') {
      paging.reload().catch(() => {});
    }
  });
}

async function queryPendingList(pageNo, pageSizeParam) {
  if (!orgId.value) {
    pendingPagingRef.value?.complete([]);
    return;
  }
  try {
    const res = await API.gradingTask.searchPostUnFinish({
      page: { page: pageNo - 1, size: pageSizeParam || pageSize },
      condition: listCondition.value,
      addition: null,
    });
    if (res.status !== 'success') throw new Error('request failed');
    const rows = (res.data || []).map(mapPendingTask);
    const total = res.pageable?.totalElements ?? 0;
    pendingTotal.value = total;
    completePaging(pendingPagingRef, rows, total);
  } catch (e) {
    showNoticeModal({
      title: t('gradingTask.pendingListLoadFail'),
      icon: 'none',
    });
    pendingPagingRef.value?.complete(false);
  }
}

async function queryGradedList(pageNo, pageSizeParam) {
  if (!orgId.value) {
    gradedPagingRef.value?.complete([]);
    return;
  }
  try {
    const res = await API.gradingTask.searchPostFinish({
      page: { page: pageNo - 1, size: pageSizeParam || pageSize },
      condition: listCondition.value,
      addition: null,
    });
    if (res.status !== 'success') throw new Error('request failed');
    const rows = (res.data || []).map(mapGradedTask);
    const total = res.pageable?.totalElements ?? 0;
    gradedTotal.value = total;
    completePaging(gradedPagingRef, rows, total);
  } catch (e) {
    showNoticeModal({
      title: t('gradingTask.gradedListLoadFail'),
      icon: 'none',
    });
    gradedPagingRef.value?.complete(false);
  }
}

const activeTabClick = tab => {
  if (activeTab.value === tab) return;
  activeTab.value = tab;
};

const onSearchConfirm = () => reloadPaging();

onMounted(() => {
  listReady.value = true;
});

const goMarkingPage = (item, isMark) => {
  const q = [
    `taskId=${encodeURIComponent(item.id)}`,
    `examName=${encodeURIComponent(item.examName)}`,
    `studentName=${encodeURIComponent(item.name)}`,
    `dept=${encodeURIComponent(item.dept)}`,
    `isMark=${isMark ? '1' : '0'}`,
  ].join('&');
  uni.navigateTo({ url: `/pages/mine/grading-task/marking/marking?${q}` });
};

const onPrimaryAction = async item => {
  if (item.status === 'graded') {
    goMarkingPage(item, false);
    return;
  }
  try {
    const res = await API.gradingTask.checkJudgePaperStatus(item.id);
    const locked = res.status === 'success' && !!res.data;
    if (locked) {
      uni.showModal({
        title: t('gradingTask.checkTitle'),
        content: t('gradingTask.checkLocked'),
        showCancel: false,
      });
      return;
    }
    goMarkingPage(item, true);
  } catch (e) {
    showNoticeModal({ title: t('gradingTask.checkFail'), icon: 'none' });
  }
};

gradingTaskPageApi.refreshListIfNeeded = refreshListIfNeeded;
</script>

<script>
/** script setup 与选项式生命周期作用域隔离，通过桥接对象注册页面回调 */
const gradingTaskPageApi = {};

export default {
  onShow() {
    // 从阅卷页提交返回时刷新待阅卷列表
    gradingTaskPageApi.refreshListIfNeeded?.();
  },
};
</script>

<style lang="scss" scoped>
.page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: $appBgColor;
  box-sizing: border-box;
}

.toolbar {
  padding: 16rpx 24rpx 8rpx;
  background: #ffffff;
}

.search-box {
  display: flex;
  align-items: center;
  height: 72rpx;
  padding: 0 24rpx;
  background: #f2f4f7;
  border-radius: 36rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.04);
}

.search-icon {
  margin-right: 12rpx;
  flex-shrink: 0;
}

.search-input {
  flex: 1;
  height: 72rpx;
  font-size: 28rpx;
  color: #1a1a1a;
  min-width: 0;
}

.search-placeholder {
  color: #b8c1cc;
}

.search-clear {
  padding: 8rpx;
  margin-right: -8rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.search-clear--active {
  opacity: 0.65;
}

.tabs {
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  padding: 12rpx 24rpx 20rpx;
  gap: 100rpx;
  background: #ffffff;
}

.tab-item {
  position: relative;
  display: flex;
  flex-direction: row;
  align-items: center;
  padding-bottom: 12rpx;
}

.tab-text {
  font-size: 30rpx;
  color: #8c8c8c;
}

.tab-item--active .tab-text {
  color: #3278ee;
  font-weight: 600;
}

.tab-item--active::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 0;
  transform: translateX(-50%);
  width: 48rpx;
  height: 6rpx;
  background: #3278ee;
  border-radius: 3rpx;
}

.tab-badge {
  margin-left: 8rpx;
  min-width: 32rpx;
  height: 32rpx;
  padding: 0 8rpx;
  background: #ff4d4f;
  border-radius: 16rpx;
  font-size: 20rpx;
  color: #ffffff;
  line-height: 32rpx;
  text-align: center;
}

.tab-side-icon {
  margin-left: 6rpx;
}

.list-body {
  flex: 1;
  min-height: 0;
  height: 0;
  display: flex;
  flex-direction: column;
}

.list-paging {
  flex: 1;
  width: 100%;
  height: 100%;
  min-height: 0;
}

.list-pad {
  padding: 10rpx 24rpx;
  box-sizing: border-box;
}
.task-card {
  display: flex;
  flex-direction: row;
  align-items: stretch;
  background: #ffffff;
  border-radius: 16rpx;
  padding: 28rpx 24rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 4rpx 24rpx rgba(0, 0, 0, 0.06);
}

.task-card--active {
  opacity: 0.96;
}

.task-main {
  flex: 1;
  min-width: 0;
  padding-right: 20rpx;
}

.info-row {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  margin-bottom: 16rpx;
}

.info-row:last-child {
  margin-bottom: 0;
}

.info-label {
  width: 136rpx;
  flex-shrink: 0;
  font-size: 26rpx;
  color: #8c8c8c;
  line-height: 40rpx;
}

.info-label::after {
  content: '：';
}

.info-value {
  flex: 1;
  font-size: 26rpx;
  color: #1a1a1a;
  line-height: 40rpx;
  word-break: break-all;
}

.info-value--time {
  font-variant-numeric: tabular-nums;
}

.task-aside {
  flex-shrink: 0;
  width: 144rpx;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  justify-content: space-between;
}

.status-pill {
  align-self: flex-end;
  padding: 6rpx 14rpx;
  border-radius: 8rpx;
}

.status-pill--pending {
  background: rgba(50, 120, 238, 0.1);
}

.status-pill--done {
  background: #f5f5f5;
}

.status-pill-text {
  font-size: 22rpx;
  line-height: 1.2;
}

.status-pill--pending .status-pill-text {
  color: #3278ee;
}

.status-pill--done .status-pill-text {
  color: #8c8c8c;
}

.btn-primary {
  margin-top: 20rpx;
  height: 64rpx;
  border-radius: 12rpx;
  background: #3278ee;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-primary--active {
  opacity: 0.88;
}

.btn-primary-text {
  font-size: 28rpx;
  color: #ffffff;
  font-weight: 500;
}
</style>
