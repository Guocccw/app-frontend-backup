<template>
  <view class="status-detail-page">
    <view class="status-detail-header app-gradient-header">
      <custom-nav-bar title="设备状态明细" :show-back="true" bg-color="transparent" tint-color="#ffffff" :blur="false" />

      <view class="status-detail-toolbar">
        <view
          class="status-detail-search"
          hover-class="status-detail-search--hover"
          :hover-stay-time="100"
          @click="openObjectSelector"
        >
          <u-icon name="search" size="34rpx" color="#999999" />
          <text class="status-detail-search__text" :class="{ 'status-detail-search__text--placeholder': !currentNode.name }">
            {{ currentNode.name || '请选择对象' }}
          </text>
          <view v-if="currentNode.id" class="status-detail-search__clear" @click.stop="clearObjectFilter">
            <u-icon name="close-circle" size="28rpx" color="#b5b5b5" />
          </view>
        </view>

        <view
          class="status-detail-date"
          hover-class="status-detail-date--hover"
          :hover-stay-time="100"
          @click="showDatePicker = true"
        >
          <text class="status-detail-date__text">{{ dateSelectionText }}</text>
          <u-icon name="arrow-down" size="26rpx" color="rgba(255, 255, 255, 0.84)" />
        </view>
      </view>

      <view class="status-detail-tabs">
        <view
          v-for="tab in statusTabs"
          :key="tab.key"
          class="status-detail-tab"
          :class="{ 'status-detail-tab--active': activeStatus === tab.key }"
          hover-class="status-detail-tab--hover"
          :hover-stay-time="100"
          @click="handleStatusChange(tab.key)"
        >
          <text class="status-detail-tab__text">{{ tab.label }}</text>
        </view>
      </view>
    </view>

    <view class="status-detail-body">
      <scroll-view
        class="status-detail-scroll"
        scroll-y
        :show-scrollbar="false"
        :lower-threshold="120"
        refresher-enabled
        :refresher-triggered="refresherTriggered"
        @refresherrefresh="onPullRefresh"
        @refresherrestore="refresherTriggered = false"
        @scrolltolower="loadMore"
      >
        <view class="status-detail-list">
          <view v-if="pageState.loading && !deviceRows.length" class="status-detail-loading">
            <u-loading-icon mode="circle" size="40" />
          </view>

          <view v-else-if="pageState.loadError && !deviceRows.length" class="status-detail-empty">
            <text class="status-detail-error">{{ pageState.errorMessage || '设备状态加载失败' }}</text>
            <text class="status-detail-retry" @click="reloadList">点击重试</text>
          </view>

          <view v-else-if="!deviceRows.length" class="status-detail-empty">
            <u-empty mode="list" text="暂无设备状态数据" margin-top="80" />
          </view>

          <template v-else>
            <view
              v-for="item in deviceRows"
              :key="item.id"
              class="status-device-card"
              hover-class="status-device-card--hover"
              :hover-stay-time="100"
            >
              <view class="status-device-card__main">
                <text class="status-device-card__title">{{ item.title }}</text>
                <view class="health-tag" :class="`health-tag--${item.statusKey.toLowerCase()}`">
                  <text class="health-tag__text">{{ item.statusLabel }}</text>
                </view>
              </view>
            </view>

            <view class="status-detail-load-more">
              <text v-if="pageState.loadingMore" class="status-detail-load-more__text">加载中...</text>
              <text v-else-if="!pageState.hasMore" class="status-detail-load-more__text">没有更多了</text>
              <text
                v-else-if="pageState.loadError"
                class="status-detail-load-more__text status-detail-load-more__text--retry"
                @click="loadMore"
              >
                加载失败，点击重试
              </text>
            </view>
          </template>
        </view>
      </scroll-view>
    </view>

    <view class="status-detail-fab" hover-class="status-detail-fab--hover" :hover-stay-time="100" @click="handleFabClick">
      <u-icon name="plus" color="#ffffff" size="52rpx" />
    </view>

    <custom-date-single-picker
      v-model:show="showDatePicker"
      title="选择日期"
      :type="dateSelection.type"
      :date="dateSelection.date"
      min-date="2020-01-01"
      :max-date="datePickerMaxDate"
      @confirm="confirmDateSelection"
    />
  </view>
</template>

<script setup>
import { computed, reactive, ref } from 'vue';
import { onLoad, onShow } from '@dcloudio/uni-app';
import { API } from '@/api';
import { userInfoStore } from '@/stores/user';
import CustomDateSinglePicker from '@/components/custom-date-single-picker/custom-date-single-picker.vue';

const NODE_SELECTION_KEY = 'energyNodeSelection';
const DEFAULT_NODE_TYPE = 'ORG';
const PAGE_SIZE = 10;

const STATUS_ORDER = ['NORMAL', 'WARNING', 'ALARM', 'STOP'];
const statusTabs = [
  { key: 'ALL', label: '全部' },
  { key: 'NORMAL', label: '正常' },
  { key: 'WARNING', label: '预警' },
  { key: 'ALARM', label: '报警' },
  { key: 'STOP', label: '停机' },
];

const STATUS_META = {
  NORMAL: { label: '正常', severity: 0 },
  WARNING: { label: '预警', severity: 1 },
  ALARM: { label: '报警', severity: 2 },
  STOP: { label: '停机', severity: 3 },
};

const userStore = userInfoStore();
const routeOrgId = ref('');
const routeOrgName = ref('');
const activeStatus = ref('NORMAL');
const deviceRows = ref([]);
const showDatePicker = ref(false);
const refresherTriggered = ref(false);

const currentNode = reactive({
  id: '',
  type: DEFAULT_NODE_TYPE,
  name: '',
});

const pageState = reactive({
  pageNo: 0,
  pageSize: PAGE_SIZE,
  totalElements: 0,
  hasMore: true,
  loading: false,
  loadingMore: false,
  loadError: false,
  errorMessage: '',
});

const padDatePart = value => String(value).padStart(2, '0');
const formatDateOnly = date => `${date.getFullYear()}-${padDatePart(date.getMonth() + 1)}-${padDatePart(date.getDate())}`;
const createDefaultDateSelection = (baseDate = new Date()) => ({
  type: 'day',
  date: formatDateOnly(baseDate),
});
const dateSelection = ref(createDefaultDateSelection());
const datePickerMaxDate = computed(() => formatDateOnly(new Date()));
const dateSelectionText = computed(() => formatDateByType(dateSelection.value.date, dateSelection.value.type));

let requestSeq = 0;

function formatDateByType(dateText, type) {
  const [year, month, day] = String(dateText || '').split('-').map(item => Number(item));
  if (!year) return '';
  if (type === 'year') return `${year}年`;
  if (type === 'month') return `${year}年${month || 1}月`;
  return `${year}年${month || 1}月${day || 1}日`;
}

function normalizeStatus(value, fallback = 'NORMAL') {
  const text = String(value || fallback || '').trim().toUpperCase();
  if (text.includes('STOP') || text.includes('停机')) return 'STOP';
  if (text.includes('ALARM') || text.includes('报警') || text.includes('告警')) return 'ALARM';
  if (text.includes('WARNING') || text.includes('WARN') || text.includes('预警')) return 'WARNING';
  return 'NORMAL';
}

function getOrgNode() {
  const info = userStore.userInfo || readStorageObject('userInfo') || {};
  const orgUnit = info.orgUnit || info.org || {};
  const id =
    routeOrgId.value ||
    pickFirst(info, ['currentOrgId', 'orgId']) ||
    pickFirst(orgUnit, ['id', 'orgId']) ||
    '';
  const name =
    routeOrgName.value ||
    pickFirst(info, ['currentOrgName', 'orgName']) ||
    pickFirst(orgUnit, ['name', 'orgName']) ||
    '';
  return {
    id: String(id || '').trim(),
    name: String(name || '').trim(),
  };
}

function buildRequestParams(status, pageNo, pageSize) {
  const org = getOrgNode();
  const { startDate, endDate } = getDateRangeBySelection(dateSelection.value.type, dateSelection.value.date);
  return {
    id: currentNode.id || null,
    orgId: org.id,
    nodeType: currentNode.type || DEFAULT_NODE_TYPE,
    status,
    startDate,
    endDate,
    pageNo,
    pageSize,
  };
}

function openObjectSelector() {
  const org = getOrgNode();
  if (!org.id) {
    uni.showToast({ title: '未获取到组织信息', icon: 'none' });
    return;
  }
  uni.navigateTo({
    url: `/pages/energy/energy-node-selector?source=equipment&orgId=${encodeURIComponent(org.id)}&orgName=${encodeURIComponent(org.name || '')}&currentNodeId=${encodeURIComponent(currentNode.id || '')}`,
  });
}

function consumeObjectSelection() {
  const selection = uni.getStorageSync(NODE_SELECTION_KEY);
  if (!selection || !selection.id) return;
  uni.removeStorageSync(NODE_SELECTION_KEY);

  const nextId = String(selection.id || '');
  const nextType = normalizeNodeType(selection.type);
  const nextName = String(selection.name || '');
  const changed =
    currentNode.id !== nextId ||
    currentNode.type !== nextType ||
    currentNode.name !== nextName;

  currentNode.id = nextId;
  currentNode.type = nextType;
  currentNode.name = nextName;

  if (changed) {
    reloadList();
  }
}

function clearObjectFilter() {
  if (!currentNode.id && !currentNode.name) return;
  currentNode.id = '';
  currentNode.type = DEFAULT_NODE_TYPE;
  currentNode.name = '';
  reloadList();
}

function normalizeNodeType(value) {
  const text = String(value || '').toUpperCase();
  if (text === 'AREA' || text === 'EQT' || text === 'ORG') return text;
  return DEFAULT_NODE_TYPE;
}

function handleStatusChange(status) {
  if (activeStatus.value === status) return;
  activeStatus.value = status;
  reloadList();
}

function confirmDateSelection(payload) {
  if (!payload || !payload.type || !payload.date) return;
  dateSelection.value = {
    type: payload.type,
    date: payload.date,
  };
  reloadList();
}

function getDateTimestamp(value, endOfDay = false) {
  const date = new Date(`${value}T${endOfDay ? '23:59:59' : '00:00:00'}`);
  return date.getTime();
}

function getDateRangeBySelection(type, dateText) {
  const [yearRaw, monthRaw, dayRaw] = String(dateText || '').split('-').map(item => Number(item));
  const year = yearRaw || new Date().getFullYear();
  const month = monthRaw || 1;
  const day = dayRaw || 1;

  if (type === 'year') {
    return {
      startDate: new Date(year, 0, 1, 0, 0, 0, 0).getTime(),
      endDate: new Date(year, 11, 31, 23, 59, 59, 999).getTime(),
    };
  }
  if (type === 'month') {
    return {
      startDate: new Date(year, month - 1, 1, 0, 0, 0, 0).getTime(),
      endDate: new Date(year, month, 0, 23, 59, 59, 999).getTime(),
    };
  }
  const fullDate = `${year}-${padDatePart(month)}-${padDatePart(day)}`;
  return {
    startDate: getDateTimestamp(fullDate),
    endDate: getDateTimestamp(fullDate, true),
  };
}

function handleFabClick() {
  uni.showToast({ title: '新增功能待接入', icon: 'none' });
}

async function onPullRefresh() {
  refresherTriggered.value = true;
  try {
    await reloadList();
  } finally {
    refresherTriggered.value = false;
  }
}

async function reloadList() {
  await loadHealthDeviceList({ reset: true });
}

async function loadMore() {
  if (!pageState.hasMore || pageState.loading || pageState.loadingMore) return;
  await loadHealthDeviceList({ reset: false });
}

async function loadHealthDeviceList({ reset = false } = {}) {
  const org = getOrgNode();
  if (!org.id) {
    pageState.loadError = true;
    pageState.errorMessage = '未获取到组织信息';
    pageState.hasMore = false;
    deviceRows.value = [];
    return;
  }

  const loadingKey = reset ? 'loading' : 'loadingMore';
  if (pageState[loadingKey]) return;
  if (!reset && !pageState.hasMore) return;

  if (reset) {
    pageState.pageNo = 0;
    pageState.hasMore = true;
  }

  const targetPageNo = reset ? 0 : pageState.pageNo;
  const currentSeq = requestSeq + 1;
  requestSeq = currentSeq;
  pageState[loadingKey] = true;
  pageState.loadError = false;
  pageState.errorMessage = '';

  try {
    const result = activeStatus.value === 'ALL'
      ? await requestAllStatusPage(targetPageNo)
      : await requestSingleStatusPage(activeStatus.value, targetPageNo, pageState.pageSize);
    if (currentSeq !== requestSeq) return;

    deviceRows.value = reset ? result.rows : [...deviceRows.value, ...result.rows];
    pageState.totalElements = result.totalElements;
    pageState.hasMore = result.hasMore;
    pageState.pageNo = targetPageNo + 1;
  } catch (error) {
    if (currentSeq !== requestSeq) return;
    console.error('[设备状态明细] 列表加载失败:', error);
    pageState.loadError = true;
    pageState.errorMessage = '设备状态加载失败';
    if (reset) {
      deviceRows.value = [];
      pageState.hasMore = false;
    }
    uni.showToast({ title: '设备状态加载失败', icon: 'none' });
  } finally {
    pageState[loadingKey] = false;
  }
}

async function requestSingleStatusPage(status, pageNo, pageSize) {
  const res = await API.deviceAlarm.getHealthStatusDeviceList(buildRequestParams(status, pageNo, pageSize));
  const rows = extractHealthRows(res).map((row, index) => normalizeHealthRow(row, index, status)).filter(Boolean);
  const pageable = extractPageable(res);
  const totalElements = toFiniteNumber(pageable.totalElements) ?? rows.length;
  const totalPages = toFiniteNumber(pageable.totalPages);
  const hasMore = typeof pageable.last === 'boolean'
    ? !pageable.last
    : totalPages !== null
      ? pageNo < totalPages - 1
      : rows.length >= pageSize;
  return {
    rows,
    totalElements,
    hasMore,
  };
}

async function requestAllStatusPage(pageNo) {
  const mergedPageSize = (pageNo + 1) * pageState.pageSize;
  const responses = await Promise.all(
    STATUS_ORDER.map(status => API.deviceAlarm.getHealthStatusDeviceList(buildRequestParams(status, 0, mergedPageSize)))
  );

  const groupedRows = responses.map((res, statusIndex) => {
    const status = STATUS_ORDER[statusIndex];
    return extractHealthRows(res).map((row, index) => normalizeHealthRow(row, index, status)).filter(Boolean);
  });
  const totals = responses.map((res, statusIndex) => {
    const pageable = extractPageable(res);
    const total = toFiniteNumber(pageable.totalElements);
    return total ?? groupedRows[statusIndex].length;
  });
  const mergedRows = groupedRows.flat().sort((a, b) => a.severity - b.severity);
  const totalElements = totals.reduce((sum, value) => sum + value, 0);
  const start = pageNo * pageState.pageSize;
  const end = start + pageState.pageSize;

  return {
    rows: mergedRows.slice(start, end),
    totalElements,
    hasMore: end < totalElements,
  };
}

function normalizeHealthRow(row, index, fallbackStatus) {
  if (!row || typeof row !== 'object') return null;
  const statusKey = normalizeStatus(pickFirst(row, ['healthStatus', 'status']), fallbackStatus);
  const code = String(pickFirst(row, ['objCode', 'equipmentCode', 'code']) || '').trim();
  const name = String(pickFirst(row, ['objName', 'equipmentName', 'name']) || '').trim();
  const idSeed = pickFirst(row, ['objId', 'id', 'factoryoyObjId', 'factoryObjId']);
  const title = code ? `[${code}] ${name || code}` : name || '--';
  const meta = STATUS_META[statusKey] || STATUS_META.NORMAL;

  return {
    id: `${statusKey}-${idSeed || code || index}`,
    objId: String(idSeed || ''),
    objCode: code,
    objName: name,
    title,
    statusKey,
    statusLabel: meta.label,
    severity: meta.severity,
    manufacturerName: String(pickFirst(row, ['manufacturerName']) || '').trim(),
    raw: row,
  };
}

function extractHealthRows(res) {
  const payload = parseJsonObject(res?.data ?? res);
  if (Array.isArray(payload)) return payload;
  if (!payload || typeof payload !== 'object') return [];
  if (Array.isArray(payload.data)) return payload.data;
  if (Array.isArray(payload.data?.content)) return payload.data.content;
  if (Array.isArray(payload.records)) return payload.records;
  if (Array.isArray(payload.content)) return payload.content;
  if (Array.isArray(payload.list)) return payload.list;
  return [];
}

function extractPageable(res) {
  const payload = parseJsonObject(res?.data ?? res);
  if (!payload || typeof payload !== 'object') return {};
  if (payload.pageable && typeof payload.pageable === 'object') return payload.pageable;
  if (payload.data?.pageable && typeof payload.data.pageable === 'object') return payload.data.pageable;
  return payload;
}

function readStorageObject(key) {
  try {
    return parseJsonObject(uni.getStorageSync(key)) || {};
  } catch (error) {
    return {};
  }
}

function parseJsonObject(payload) {
  if (typeof payload !== 'string') return payload;
  const text = payload.trim();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch (error) {
    return null;
  }
}

function pickFirst(source, keys = []) {
  if (!source || typeof source !== 'object') return '';
  for (let i = 0; i < keys.length; i += 1) {
    const value = readByPath(source, keys[i]);
    if (value !== undefined && value !== null && value !== '') return value;
  }
  return '';
}

function readByPath(source, path) {
  if (!path || typeof source !== 'object') return undefined;
  const segments = String(path).split('.');
  let current = source;
  for (let i = 0; i < segments.length; i += 1) {
    if (current === null || current === undefined || typeof current !== 'object') return undefined;
    current = current[segments[i]];
  }
  return current;
}

function toFiniteNumber(value) {
  if (value === '' || value === null || value === undefined) return null;
  const numberValue = Number(value);
  return Number.isFinite(numberValue) ? numberValue : null;
}

function initFromRoute(options = {}) {
  routeOrgId.value = decodeURIComponent(options.orgId || '');
  routeOrgName.value = decodeURIComponent(options.orgName || '');
  activeStatus.value = statusTabs.some(tab => tab.key === options.status) ? options.status : 'NORMAL';
  currentNode.id = decodeURIComponent(options.id || '');
  currentNode.type = normalizeNodeType(options.nodeType || DEFAULT_NODE_TYPE);
  currentNode.name = decodeURIComponent(options.nodeName || '');
}

onShow(() => {
  consumeObjectSelection();
});

onLoad(options => {
  initFromRoute(options);
  reloadList();
});
</script>

<style lang="scss" scoped>
.status-detail-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  background: #f5f5f5;
  color: #132037;
  font-family: "PingFang SC", sans-serif;
  box-sizing: border-box;
}

.status-detail-header {
  flex-shrink: 0;
  padding-bottom: 22rpx;
  box-sizing: border-box;
}

.status-detail-toolbar {
  display: flex;
  align-items: center;
  gap: 28rpx;
  padding: 10rpx 24rpx 20rpx;
  box-sizing: border-box;
}

.status-detail-search {
  flex: 1;
  min-width: 0;
  height: 64rpx;
  display: flex;
  align-items: center;
  padding: 0 20rpx 0 24rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.86);
  box-sizing: border-box;
}

.status-detail-search--hover,
.status-detail-date--hover,
.status-detail-tab--hover,
.status-device-card--hover,
.status-detail-fab--hover {
  opacity: 0.88;
}

.status-detail-search__text {
  flex: 1;
  min-width: 0;
  margin-left: 12rpx;
  color: #132037;
  font-size: 28rpx;
  line-height: 40rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.status-detail-search__text--placeholder {
  color: #999999;
}

.status-detail-search__clear {
  flex-shrink: 0;
  margin-left: 10rpx;
}

.status-detail-date {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 12rpx;
  min-width: 220rpx;
  justify-content: flex-end;
}

.status-detail-date__text {
  color: #ffffff;
  font-size: 30rpx;
  line-height: 44rpx;
  white-space: nowrap;
}

.status-detail-tabs {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 88rpx;
  padding: 0 24rpx;
  box-sizing: border-box;
}

.status-detail-tab {
  position: relative;
  flex: 1;
  min-width: 0;
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.status-detail-tab__text {
  color: rgba(255, 255, 255, 0.78);
  font-size: 30rpx;
  line-height: 42rpx;
  white-space: nowrap;
}

.status-detail-tab--active .status-detail-tab__text {
  color: #ffffff;
  font-weight: 600;
}

.status-detail-tab--active::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 5rpx;
  width: 122rpx;
  height: 6rpx;
  transform: translateX(-50%);
  border-radius: 999rpx;
  background: #ffffff;
}

.status-detail-body {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.status-detail-scroll {
  flex: 1;
  height: 0;
  min-height: 0;
  overflow: hidden;
}

.status-detail-list {
  padding: 24rpx 24rpx 200rpx;
  box-sizing: border-box;
}

.status-detail-loading,
.status-detail-empty {
  min-height: 300rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 20rpx;
}

.status-detail-error {
  color: #667085;
  font-size: 28rpx;
  line-height: 40rpx;
}

.status-detail-retry,
.status-detail-load-more__text--retry {
  color: #1677ff;
}

.status-device-card {
  min-height: 128rpx;
  margin-bottom: 24rpx;
  padding: 30rpx 48rpx 30rpx;
  border-radius: 24rpx;
  background-color: #ffffff;
  background-image: url(/static/image/todo/item_bg.png);
  background-repeat: no-repeat;
  background-size: 100% 100%;
  background-position: center 2rpx;
  box-shadow: 0 4rpx 24rpx rgba(0, 0, 0, 0.06);
  box-sizing: border-box;
}

.status-device-card__main {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 22rpx;
  min-height: 68rpx;
}

.status-device-card__title {
  flex: 1;
  min-width: 0;
  color: #132037;
  font-size: 30rpx;
  font-weight: 700;
  line-height: 42rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.health-tag {
  width: 104rpx;
  height: 48rpx;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6rpx;
}

.health-tag__text {
  font-size: 24rpx;
  line-height: 34rpx;
  white-space: nowrap;
}

.health-tag--normal {
  background: #e8f3ff;

  .health-tag__text {
    color: #1677ff;
  }
}

.health-tag--warning {
  background: #fff3e6;

  .health-tag__text {
    color: #fa8c16;
  }
}

.health-tag--alarm {
  background: #fff1f0;

  .health-tag__text {
    color: #ff4d4f;
  }
}

.health-tag--stop {
  background: #eef1f5;

  .health-tag__text {
    color: #7d8592;
  }
}

.status-detail-load-more {
  min-height: 64rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.status-detail-load-more__text {
  color: #98a2b3;
  font-size: 24rpx;
  line-height: 34rpx;
}

.status-detail-fab {
  position: fixed;
  right: 48rpx;
  bottom: calc(44rpx + env(safe-area-inset-bottom));
  z-index: 20;
  width: 112rpx;
  height: 112rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(180deg, #63b4ff 0%, #1677ff 100%);
  box-shadow: 0 8rpx 28rpx rgba(22, 119, 255, 0.36);
}
</style>
