<template>
  <view class="status-detail-page">
    <view class="status-detail-bg" />
    <view class="status-detail-header app-gradient-header">
      <custom-nav-bar
        :title="$t('device.alarm.deviceAlarmDeviceStatusDetail.2c89c9')"
        :show-back="true"
        bg-color="transparent"
        tint-color="#111111"
        :blur="false"
        title-align="left"
        body-padding-left="24rpx"
        body-padding-right="24rpx"
      >
        <template #center>
          <text class="status-detail-nav-title">{{ $t('device.alarm.deviceAlarmDeviceStatusDetail.2c89c9') }}</text>
        </template>
        <template #right>
          <view
            class="status-detail-date"
            hover-class="status-detail-date--hover"
            :hover-stay-time="100"
            @click="showDatePicker = true"
          >
            <text class="status-detail-date__text">{{ dateSelectionText }}</text>
            <u-icon name="arrow-down" size="28rpx" color="#111111" />
          </view>
        </template>
      </custom-nav-bar>

      <view class="status-detail-search-row">
        <view
          class="status-detail-search"
          hover-class="status-detail-search--hover"
          :hover-stay-time="100"
          @click="openObjectSelector"
        >
          <u-icon name="search" size="34rpx" color="#999999" />
          <text class="status-detail-search__text" :class="{ 'status-detail-search__text--placeholder': !currentNode.name }">
            {{ currentNode.name || $t('device.taskStatSelectObject') }}
          </text>
          <view v-if="currentNode.id" class="status-detail-search__clear" @click.stop="clearObjectFilter">
            <u-icon name="close-circle" size="28rpx" color="#b5b5b5" />
          </view>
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
      <z-paging
        ref="pagingRef"
        v-model="deviceRows"
        class="status-detail-scroll"
        :fixed="false"
        :auto="false"
        :default-page-size="PAGE_SIZE"
        :empty-view-text="$t('device.alarm.deviceAlarmDeviceStatusDetail.c72aab')"
        :empty-view-center="false"
        :empty-view-style="emptyViewStyle"
        :empty-view-img-style="emptyViewImgStyle"
        :empty-view-title-style="emptyViewTitleStyle"
        @query="queryList"
      >
        <view class="status-detail-list">
          <view v-if="listLoadError && !deviceRows.length" class="status-detail-empty">
            <text class="status-detail-error">{{ listErrorMessage || $t('device.alarm.deviceAlarmDeviceStatusDetail.95fdc7') }}</text>
            <text class="status-detail-retry" @click="reloadList">{{ $t('device.alarm.deviceAlarmDeviceAlarm.dd2a1a') }}</text>
          </view>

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
        </view>
      </z-paging>
    </view>

    <view class="status-detail-fab" hover-class="status-detail-fab--hover" :hover-stay-time="100" @click="handleFabClick">
      <u-icon name="plus" color="#ffffff" size="52rpx" />
    </view>

    <custom-date-single-picker
      v-model:show="showDatePicker"
      :title="$t('device.alarm.deviceAlarmDeviceAlarm.8f0ffc')"
      :type="dateSelection.type"
      :date="dateSelection.date"
      min-date="2020-01-01"
      :max-date="datePickerMaxDate"
      @confirm="confirmDateSelection"
    />
  </view>
</template>

<script setup>
import { useI18n } from 'vue-i18n';
import { computed, nextTick, reactive, ref } from 'vue';
import { API } from '@/api';
import { userInfoStore } from '@/stores/user';
import CustomDateSinglePicker from '@/components/custom-date-single-picker/custom-date-single-picker.vue';
import zPaging from '@/uni_modules/z-paging/components/z-paging/z-paging.vue';
const { t } = useI18n();

const NODE_SELECTION_KEY = 'energyNodeSelection';
const DEFAULT_NODE_TYPE = 'ORG';
const PAGE_SIZE = 10;
const emptyViewStyle = {
  marginTop: '220rpx',
};
const emptyViewImgStyle = {
  width: '180rpx',
  height: '180rpx',
};
const emptyViewTitleStyle = {
  marginTop: '8rpx',
  color: '#999999',
  fontSize: '24rpx',
};

const STATUS_ORDER = ['NORMAL', 'WARNING', 'ALARM', 'STOP'];
const statusTabs = [
  { key: 'ALL', label: t('device.all') },
  { key: 'NORMAL', label: t('device.alarm.deviceAlarmDeviceAlarmDetail.9f8f00') },
  { key: 'WARNING', label: t('device.alarm.deviceAlarmDeviceAlarm.d0f2e0') },
  { key: 'ALARM', label: t('device.taskStatTabAlarm') },
  { key: 'STOP', label: t('device.alarm.deviceAlarmDeviceAlarm.11f480') },
];

const STATUS_META = {
  NORMAL: { label: t('device.alarm.deviceAlarmDeviceAlarmDetail.9f8f00'), severity: 0 },
  WARNING: { label: t('device.alarm.deviceAlarmDeviceAlarm.d0f2e0'), severity: 1 },
  ALARM: { label: t('device.taskStatTabAlarm'), severity: 2 },
  STOP: { label: t('device.alarm.deviceAlarmDeviceAlarm.11f480'), severity: 3 },
};

const userStore = userInfoStore();
const routeOrgId = ref('');
const routeOrgName = ref('');
const activeStatus = ref('NORMAL');
const deviceRows = ref([]);
const showDatePicker = ref(false);
const pagingRef = ref(null);
const listLoadError = ref(false);
const listErrorMessage = ref('');

const currentNode = reactive({
  id: '',
  type: DEFAULT_NODE_TYPE,
  name: '',
});

const pageState = reactive({
  pageSize: PAGE_SIZE,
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
    uni.showToast({ title: t('device.repairTaskOrgMissing'), icon: 'none' });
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
  uni.showToast({ title: t('device.alarm.deviceAlarmDeviceStatusDetail.9a969e'), icon: 'none' });
}

async function queryList(pageNo, pageSize) {
  const org = getOrgNode();
  if (!org.id) {
    listLoadError.value = true;
    listErrorMessage.value = t('device.repairTaskOrgMissing');
    pagingRef.value?.complete(false);
    return;
  }

  const targetPageNo = pageNo - 1;
  const currentSeq = requestSeq + 1;
  requestSeq = currentSeq;
  listLoadError.value = false;
  listErrorMessage.value = '';

  try {
    const result = activeStatus.value === 'ALL'
      ? await requestAllStatusPage(targetPageNo, pageSize)
      : await requestSingleStatusPage(activeStatus.value, targetPageNo, pageSize);
    if (currentSeq !== requestSeq) return;
    pagingRef.value?.complete(result.rows);
  } catch (error) {
    if (currentSeq !== requestSeq) return;
    console.error('[设备状态明细] 列表加载失败:', error);
    listLoadError.value = true;
    listErrorMessage.value = t('device.alarm.deviceAlarmDeviceStatusDetail.95fdc7');
    uni.showToast({ title: t('device.alarm.deviceAlarmDeviceStatusDetail.95fdc7'), icon: 'none' });
    pagingRef.value?.complete(false);
  }
}

function reloadList() {
  pagingRef.value?.reload();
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

async function requestAllStatusPage(pageNo, pageSize = pageState.pageSize) {
  const mergedPageSize = (pageNo + 1) * pageSize;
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
  const start = pageNo * pageSize;
  const end = start + pageSize;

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

onLoad(async options => {
  initFromRoute(options);
  await nextTick();
  pagingRef.value?.reload();
});
</script>

<style lang="scss" scoped>
.status-detail-page {
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  background: #f5f5f5;
  color: #132037;
  font-family: "PingFang SC", sans-serif;
  box-sizing: border-box;
}

.status-detail-bg {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 0;
  width: 100%;
  height: 808rpx;
  background: linear-gradient(188deg, #1da2ff -2.12%, rgba(164, 222, 255, 0.6) 43.58%, rgba(255, 255, 255, 0) 83.03%);
  pointer-events: none;
}

.status-detail-header {
  position: relative;
  z-index: 1;
  flex-shrink: 0;
  padding-bottom: 18rpx;
  background: transparent;
  box-sizing: border-box;
}

.status-detail-nav-title {
  color: #111111;
  font-size: 34rpx;
  font-weight: 600;
  line-height: 48rpx;
  white-space: nowrap;
}

.status-detail-search-row {
  padding: 24rpx 24rpx 22rpx;
  box-sizing: border-box;
}

.status-detail-search {
  height: 64rpx;
  display: flex;
  align-items: center;
  padding: 0 20rpx 0 24rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.9);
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
  gap: 16rpx;
  max-width: 330rpx;
  justify-content: flex-end;
}

.status-detail-date__text {
  color: #111111;
  font-size: 30rpx;
  line-height: 44rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.status-detail-tabs {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 88rpx;
  padding: 0 24rpx 0;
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
  color: #666666;
  font-size: 30rpx;
  line-height: 42rpx;
  white-space: nowrap;
}

.status-detail-tab--active .status-detail-tab__text {
  color: #222222;
  font-weight: 600;
}

.status-detail-tab--active::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 0;
  width: 140rpx;
  height: 6rpx;
  transform: translateX(-50%);
  border-radius: 999rpx;
  background: #333333;
}

.status-detail-body {
  position: relative;
  z-index: 1;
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
  border: 1px solid rgba(255, 255, 255, 0.9);
  border-radius: 16rpx;
  background-color: #ffffff;
  background-image: url(/static/image/todo/item_bg.png);
  background-repeat: no-repeat;
  background-size: 100% 100%;
  background-position: center 2rpx;
  box-shadow: 0 4rpx 22rpx rgba(28, 47, 77, 0.04);
  box-sizing: border-box;
  overflow: hidden;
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
  border-radius: 4rpx;
}

.health-tag__text {
  font-size: 26rpx;
  line-height: 34rpx;
  white-space: nowrap;
}

.health-tag--normal {
  background: #dcebff;

  .health-tag__text {
    color: #1677ff;
  }
}

.health-tag--warning {
  background: #fff0e8;

  .health-tag__text {
    color: #ff7a00;
  }
}

.health-tag--alarm {
  background: #ffe7e7;

  .health-tag__text {
    color: #ff4d4f;
  }
}

.health-tag--stop {
  background: #eef1f4;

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
  bottom: calc(48rpx + env(safe-area-inset-bottom));
  z-index: 20;
  width: 112rpx;
  height: 112rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(180deg, #5aa7ff 0%, #2588ff 100%);
  box-shadow: 0 10rpx 30rpx rgba(25, 119, 255, 0.34);
}
</style>
