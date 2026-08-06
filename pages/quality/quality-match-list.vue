<template>
  <view class="match-task-page">
    <custom-nav-bar
      :title="t('quality.matchTaskTitle')"
      :show-back="true"
      bg-color="transparent"
      tint-color="#1f1f1f"
      :blur="false"
    />

    <view class="search-row">
      <view class="search-box">
        <u-icon name="search" size="36rpx" color="#222222" />
        <input
          v-model="keyword"
          class="search-input"
          confirm-type="search"
          :placeholder="t('quality.matchTaskSearchPlaceholder')"
          placeholder-class="search-placeholder"
          @confirm="reloadList"
        />
        <u-icon v-if="keyword" name="close-circle" size="30rpx" color="#a6b0c0" @tap="clearSearch" />
      </view>
    </view>

    <view class="status-tabs">
      <view
        v-for="tab in statusTabs"
        :key="tab.value"
        class="status-tab"
        :class="{ 'status-tab--active': activeStatus === tab.value }"
        @tap="switchStatus(tab.value)"
      >
        <view class="status-tab__label-wrap">
          <text class="status-tab__label">{{ tab.label }}</text>
          <text v-if="tab.value === 'TORECEIVE' && pendingCount" class="status-tab__badge">
            {{ pendingCount > 99 ? '99+' : pendingCount }}
          </text>
        </view>
      </view>
    </view>

    <view class="list-body">
      <z-paging
        ref="pagingRef"
        v-model="taskList"
        class="task-paging"
        :fixed="false"
        :auto="false"
        :default-page-size="PAGE_SIZE"
        :empty-view-text="t('quality.matchTaskEmpty')"
        @query="queryList"
      >
        <view class="task-list">
          <view
            v-for="item in taskList"
            :key="item.id"
            class="task-card"
            hover-class="task-card--hover"
            :hover-stay-time="100"
            @tap="openDetail(item)"
          >
            <view class="task-card__main">
              <view class="task-title">
                <text class="task-title__code">[{{ item.code }}]</text>
                <text class="task-title__name">{{ item.equipmentName }}</text>
              </view>
              <view class="status-tag" :class="item.isPending ? 'status-tag--pending' : 'status-tag--received'">
                {{ item.statusText }}
              </view>
            </view>

            <view class="task-meta">
              <view class="task-meta__row">
                <text class="task-meta__label">{{ t('quality.matchNoticeTime') }}</text>
                <text class="task-meta__value">{{ item.noticeTime }}</text>
              </view>
              <view class="task-meta__row task-meta__row--details">
                <view class="task-meta__item">
                  <text class="task-meta__label">{{ t('quality.matchNoticeNoticer') }}</text>
                  <text class="task-meta__value">{{ item.noticerName }}</text>
                </view>
                <view class="task-meta__item">
                  <text class="task-meta__label">{{ t('quality.matchNoticeOperator') }}</text>
                  <text class="task-meta__value">{{ item.operatorName }}</text>
                </view>
                <view class="task-meta__item task-meta__item--end">
                  <text class="task-meta__label">{{ t('quality.matchTaskWarehouse') }}</text>
                  <text class="task-meta__value">{{ item.warehouseName }}</text>
                </view>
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

import { nextTick, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api';
import { userInfoStore } from '@/stores/user.js';
import zPaging from '@/uni_modules/z-paging/components/z-paging/z-paging.vue';
import { MESSAGE_MENU_REFRESH_EVENT } from '@/config/message-route-registry.js';

const { t } = useI18n();
const userStore = userInfoStore();

const PAGE_SIZE = 10;
const pagingRef = ref(null);
const taskList = ref([]);
const keyword = ref('');
const activeStatus = ref('ALL');
const pendingCount = ref(0);
const hasLoaded = ref(false);

const statusTabs = [
  { value: 'ALL', label: t('quality.matchTaskAll') },
  { value: 'TORECEIVE', label: t('quality.matchTaskPending') },
  { value: 'RECEIVED', label: t('quality.matchTaskReceived') },
];

onLoad(async () => {
  uni.$on(MESSAGE_MENU_REFRESH_EVENT, handleMessageMenuRefresh);
  await nextTick();
  pagingRef.value?.reload();
});

onUnload(() => {
  uni.$off(MESSAGE_MENU_REFRESH_EVENT, handleMessageMenuRefresh);
});

onShow(() => {
  if (hasLoaded.value) pagingRef.value?.reload();
});

function getCurrentOrgId() {
  const info = userStore.userInfo || {};
  return info.currentOrgId;
}

function buildSingleCondition(property, value, operator = 'EQ') {
  return {
    property,
    value: [value],
    operator,
    connect: 'SINGLE',
    children: null,
  };
}

function buildKeywordCondition() {
  const value = keyword.value.trim();
  if (!value) return null;
  return {
    property: null,
    value: null,
    operator: null,
    connect: 'OR',
    children: [
      buildSingleCondition('code', value, 'LIKE'),
      buildSingleCondition('qualityMaterial.sampleTypeEqt.eqtName', value, 'LIKE'),
    ],
  };
}

function buildListRequest(pageNo, pageSize, status = activeStatus.value) {
  const conditions = [buildSingleCondition('isDelete', false)];
  const orgId = getCurrentOrgId();
  if (orgId) conditions.unshift(buildSingleCondition('orgId', orgId));
  if (status !== 'ALL') conditions.push(buildSingleCondition('receiveStatus', status));
  const keywordCondition = buildKeywordCondition();
  if (keywordCondition) conditions.push(keywordCondition);

  return {
    page: {
      orders: [{ property: 'noticeTime', direction: 'DESC' }],
      page: pageNo - 1,
      size: pageSize,
    },
    condition: {
      property: null,
      value: null,
      operator: null,
      connect: 'AND',
      children: conditions,
    },
    addition: null,
  };
}

function extractRows(response) {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.content)) return response.content;
  if (Array.isArray(response?.records)) return response.records;
  return [];
}

function extractTotal(response, rows) {
  const value = response?.pageable?.totalElements
    ?? response?.totalElements
    ?? response?.total
    ?? response?.data?.pageable?.totalElements;
  return Number.isFinite(Number(value)) ? Number(value) : rows.length;
}

function displayValue(value, fallback = '--') {
  return value === undefined || value === null || value === '' ? fallback : String(value);
}

function formatDateTime(value) {
  if (value === undefined || value === null || value === '') return '--';
  const numericValue = Number(value);
  const date = Number.isFinite(numericValue) ? new Date(numericValue) : new Date(value);
  if (Number.isNaN(date.getTime())) return displayValue(value);
  const pad = number => String(number).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function normalizeTask(row) {
  const isPending = row?.receiveStatus === 'TORECEIVE';
  return {
    id: displayValue(row?.id, ''),
    code: displayValue(row?.code),
    noticerName: displayValue(row?.noticer?.personName),
    noticeTime: formatDateTime(row?.noticeTime),
    operatorName: displayValue(row?.operator?.personName),
    equipmentName: displayValue(row?.qualityMaterial?.sampleTypeEqt?.eqtName),
    warehouseName: displayValue(row?.warehouse?.warehouseName),
    isPending,
    statusText: isPending ? t('quality.matchTaskPending') : t('quality.matchTaskReceived'),
  };
}

async function loadPendingCount() {
  try {
    const response = await API.quality.searchProportionNotices(buildListRequest(1, 1, 'TORECEIVE'));
    const rows = extractRows(response);
    pendingCount.value = extractTotal(response, rows);
  } catch (error) {
    console.warn('[配比通知] 加载待接收数量失败:', error);
    pendingCount.value = 0;
  }
}

async function queryList(pageNo, pageSize) {
  try {
    const [response] = await Promise.all([
      API.quality.searchProportionNotices(buildListRequest(pageNo, pageSize)),
      pageNo === 1 ? loadPendingCount() : Promise.resolve(),
    ]);
    const rows = extractRows(response).map(normalizeTask).filter(item => item.id);
    const total = extractTotal(response, rows);
    hasLoaded.value = true;
    pagingRef.value?.completeByTotal(rows, total);
  } catch (error) {
    console.error('[配比通知] 加载列表失败:', error);
    showNoticeModal({ title: error?.message || error?.msg || t('quality.matchTaskLoadFail'), icon: 'none' });
    pagingRef.value?.complete(false);
  }
}

function reloadList() {
  pagingRef.value?.reload();
}

function handleMessageMenuRefresh(payload) {
  if (payload?.menuNo !== 'qualityProportionRecord') return;
  reloadList();
}

function clearSearch() {
  keyword.value = '';
  reloadList();
}

function switchStatus(status) {
  if (activeStatus.value === status) return;
  activeStatus.value = status;
  reloadList();
}

function openDetail(item) {
  if (!item.id) return;
  uni.navigateTo({
    url: `/pages/quality/quality-match-detail?id=${encodeURIComponent(item.id)}&code=${encodeURIComponent(item.code === '--' ? '' : item.code)}`,
  });
}
</script>

<style lang="scss" scoped>
.match-task-page {
  --app-page-bg: #f2f6fb;
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  color: #132037;
  font-family: 'PingFang SC', sans-serif;
  background-color: #f5f5f5;
  background-image: url('/static/image/maintenance/page-bg@2x.png');
  background-repeat: no-repeat;
  background-position: top center;
  background-size: 100% 608rpx;
  box-sizing: border-box;
}

.search-row {
  display: flex;
  align-items: center;
  gap: 24rpx;
  height: 106rpx;
  padding: 20rpx 24rpx 20rpx;
  background: transparent;
  border-bottom: 1rpx solid #eeeeee;
  box-sizing: border-box;
}

.search-box {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 8rpx;
  height: 64rpx;
  padding: 0 24rpx;
  background: #f5f6fa;
  border-radius: 12rpx;
}

.search-input {
  flex: 1;
  min-width: 0;
  color: #1f2a3d;
  font-size: 28rpx;
}

.search-placeholder {
  color: #9a9a9a;
}

.status-tabs {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  gap: 14rpx;
  height: 90rpx;
  padding: 12rpx 24rpx 0;
  background: #f5f5f5;
  box-sizing: border-box;
}

.status-tab {
  position: relative;
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  height: 62rpx;
  padding: 0;
  color: #5f5f5f;
  font-size: 28rpx;
  border-radius: 46rpx;
  box-sizing: border-box;
}

.status-tab--active {
  color: #1778fd;
  font-weight: 600;
  background: rgba(38, 58, 95, 0.05);
}

.status-tab__label-wrap {
  position: relative;
}

.status-tab__badge {
  position: absolute;
  top: -8rpx;
  right: -28rpx;
  min-width: 36rpx;
  height: 28rpx;
  padding: 0 8rpx;
  color: #ffffff;
  font-size: 20rpx;
  font-weight: 500;
  line-height: 28rpx;
  text-align: center;
  background: #ff5252;
  border-radius: 16rpx;
}

.list-body,
.task-paging {
  flex: 1;
  min-height: 0;
}

.task-list {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
  padding: 18rpx 24rpx 24rpx;
}

.task-card {
  display: flex;
  min-height: 204rpx;
  padding: 34rpx 32rpx 28rpx;
  flex-direction: column;
  justify-content: center;
  gap: 12rpx;
  background: url('@/static/image/todo/item_bg.png') no-repeat center center;
  background-size: 100% 100%;
  border-radius: 8px;
  box-shadow: 0 4px 10px 0 #00000008;
  box-sizing: border-box;
}

.task-card--hover {
  opacity: 0.88;
}

.task-card__main,
.task-title {
  display: flex;
  align-items: center;
}

.task-card__main {
  justify-content: space-between;
  gap: 20rpx;
}

.task-title {
  flex: 1;
  min-width: 0;
  gap: 14rpx;
  overflow: hidden;
  white-space: nowrap;
  font-size: 29rpx;
  font-weight: 700;
  line-height: 1.25;
}

.task-title__code {
  flex-shrink: 0;
  color: #132037;
}

.task-title__name {
  min-width: 0;
  overflow: hidden;
  color: #132037;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.status-tag {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 52px;
  height: 24px;
  padding: 0;
  font-size: 12px;
  font-weight: 400;
  line-height: 16px;
  border-radius: 2px;
  box-sizing: border-box;
}

.status-tag--pending {
  color: #ff8a00;
  background: #fff5e8;
}

.status-tag--received {
  color: #7d8592;
  background: #7d85921f;
}

.task-meta {
  display: flex;
  flex-direction: column;
  gap: 18rpx;
  margin-top: 24rpx;
  font-size: 24rpx;
  line-height: 1.2;
}

.task-meta__row,
.task-meta__item {
  display: flex;
  align-items: center;
  min-width: 0;
}

.task-meta__row--details {
  gap: 20rpx;
}

.task-meta__item {
  flex: 1;
}

.task-meta__item--end {
  justify-content: flex-end;
}

.task-meta__label {
  flex-shrink: 0;
  margin-right: 10rpx;
  color: #667085;
}

.task-meta__value {
  min-width: 0;
  overflow: hidden;
  color: #344054;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
