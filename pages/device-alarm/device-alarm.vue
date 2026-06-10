<template>
  <view class="device-alarm-page" :class="{ 'device-alarm-page--batch': isEditMode }">
    <view class="alarm-header" />
    <custom-nav-bar :title="$t('device.alarm.deviceAlarmDeviceAlarm.8ddbb5')" :show-back="true" bg-color="transparent" tint-color="#111111" :blur="false" />
    <view class="alarm-statistics-card">
      <view class="alarm-statistics-card__header">
        <text class="alarm-statistics-card__title">{{ $t('device.alarm.deviceAlarmDeviceAlarm.352603') }}</text>
        <view class="alarm-statistics-card__monitor" hover-class="alarm-statistics-card__monitor--hover"
          :hover-stay-time="100">
          <text class="alarm-statistics-card__monitor-text">{{ $t('device.alarm.monitorObjectCount', { count: stats.monitorCount }) }}</text>
        </view>
      </view>
      <view class="alarm-statistics-card__body">
        <view v-for="item in stats.items" :key="item.key" class="alarm-statistics-card__item"
          hover-class="alarm-statistics-card__item--hover" :hover-stay-time="100" @click="openHealthStatusDetail(item)">
          <text class="alarm-statistics-card__value" :style="{ color: item.color }">{{ item.value }}</text>
          <text class="alarm-statistics-card__label">{{ item.label }}</text>
        </view>
      </view>
    </view>

    <view class="alarm-content">
      <view class="alarm-content__header">
        <view class="alarm-content__search" :class="{ 'alarm-content__search--disabled': isEditMode }"
          hover-class="alarm-content__search--hover" :hover-stay-time="100" @click="openObjectSelector">
          <view class="alarm-content__search-main">
            <image class="alarm-content__search-icon" src="/static/image/device-alarm/search.png" mode="aspectFit" />
            <text class="alarm-content__search-text"
              :class="{ 'alarm-content__search-text--placeholder': !query.search_value }">
              {{ query.search_value || $t('device.alarm.deviceAlarmDeviceAlarm.de0ada') }}
            </text>
          </view>
          <view class="alarm-content__search-btn" hover-class="alarm-content__search-btn--hover" :hover-stay-time="100">
            <text class="alarm-content__search-btn-text">{{ $t('device.taskStatSelectCurrent') }}</text>
          </view>
        </view>

        <view class="alarm-content__filters">
          <view class="alarm-content__filter-item" :class="{ 'alarm-content__filter-item--disabled': isEditMode }"
            hover-class="alarm-content__filter-item--hover" :hover-stay-time="100" @click="openDateRangePicker">
            <text class="alarm-content__filter-text">{{ dateSelectionText }}</text>
            <u-icon name="arrow-down" size="24rpx" color="#8c8c8c" />
          </view>
          <view class="alarm-content__filter-item" :class="{ 'alarm-content__filter-item--disabled': isEditMode }"
            hover-class="alarm-content__filter-item--hover" :hover-stay-time="100" @click="openLevelPicker">
            <text class="alarm-content__filter-text">{{ levelText }}</text>
            <u-icon name="arrow-down" size="24rpx" color="#8c8c8c" />
          </view>
          <view class="alarm-content__include" :class="{ 'alarm-content__include--disabled': isEditMode }"
            hover-class="alarm-content__include--hover" :hover-stay-time="100" @click="toggleIncludeChildren">
            <view class="alarm-content__checkbox" :class="{ 'alarm-content__checkbox--on': query.includeChildren }">
              <u-icon v-if="query.includeChildren" name="checkmark" size="20rpx" color="#ffffff" />
            </view>
            <text class="alarm-content__include-text">{{ $t('device.alarmStatIncludeChildren') }}</text>
          </view>
        </view>

        <view class="alarm-content__tabs-row">
          <view class="alarm-content__tabs">
            <view v-for="tab in statusTabs" :key="tab.key" class="alarm-content__tab" :class="{
              'alarm-content__tab--active': query.status === tab.key,
              'alarm-content__tab--disabled': isEditMode
            }" hover-class="alarm-content__tab--hover" :hover-stay-time="100" @click="handleStatusChange(tab.key)">
              <text class="alarm-content__tab-text">{{ tab.label }}</text>
            </view>
          </view>
          <view v-if="!isEditMode" class="alarm-content__actions">
            <text class="alarm-content__batch" hover-class="alarm-content__batch--hover" :hover-stay-time="100"
              @click="toggleEditMode">
              {{ $t('device.alarm.deviceAlarmDeviceAlarm.f0239b') }}
            </text>
          </view>
        </view>
      </view>

      <view class="alarm-content__body">
        <z-paging
          ref="pagingRef"
          v-model="rawAlarmList"
          class="alarm-content__scroll"
          :fixed="false"
          :auto="false"
          :default-page-size="PAGE_SIZE"
          :refresher-enabled="!isEditMode"
          :empty-view-text="$t('device.alarm.deviceAlarmDeviceAlarm.b3f93e')"
          @query="queryList"
        >
          <view v-if="listLoadError && !displayRows.length" class="alarm-content__empty">
            <text class="alarm-content__error-text">{{ listErrorMessage || $t('device.alarm.deviceAlarmDeviceAlarm.e50c40') }}</text>
            <text class="alarm-content__retry" @click="reloadList">{{ $t('device.alarm.deviceAlarmDeviceAlarm.dd2a1a') }}</text>
          </view>

          <view v-for="item in displayRows" :key="item.id" class="alarm-content__group">
            <view v-if="item.showObjectTitle" class="alarm-content__object-title">
              <text class="alarm-content__object-name">{{ item.objectTitle }}</text>
            </view>
            <view class="alarm-card" :class="{
              'alarm-card--editable': isEditMode,
              'alarm-card--selected': isSelected(item.id)
            }" @click="handleAlarmItemClick(item)">
              <view v-if="isEditMode" class="alarm-card__selector">
                <view class="alarm-card__selector-checkbox"
                  :class="{ 'alarm-card__selector-checkbox--on': isSelected(item.id) }">
                  <u-icon v-if="isSelected(item.id)" name="checkmark" size="20rpx" color="#ffffff" />
                </view>
              </view>

              <view class="alarm-card__content">
                <view class="alarm-card__head">
                  <view class="alarm-card__level">
                    <image class="alarm-card__level-icon" :src="item.levelIcon" mode="aspectFit" />
                    <text class="alarm-card__level-text" :class="item.levelClass">{{ item.level }}</text>
                  </view>
                  <text class="alarm-card__time">{{ item.time }}</text>
                  <view class="alarm-card__status">
                    <text class="alarm-card__status-text">{{ item.statusLabel }}</text>
                  </view>
                </view>

                <view class="alarm-card__divider" />

                <view class="alarm-card__body">
                  <view class="alarm-card__row">
                    <text class="alarm-card__label">{{ $t('device.alarm.deviceAlarmDeviceAlarm.1e4bc0') }}</text>
                    <text class="alarm-card__value">{{ item.duration }}</text>
                  </view>
                  <view class="alarm-card__row">
                    <text class="alarm-card__label">{{ $t('device.alarm.deviceAlarmDeviceAlarm.d30d83') }}</text>
                    <text class="alarm-card__value">{{ item.alarmSource || '--' }}</text>
                  </view>
                  <view class="alarm-card__row alarm-card__row--desc">
                    <text class="alarm-card__label">{{ $t('device.alarm.deviceAlarmDeviceAlarmDetail.8a81ed') }}</text>
                    <text class="alarm-card__value alarm-card__value--desc">{{ item.description }}</text>
                  </view>
                </view>

                <view v-if="!isEditMode && canProcessAlarm(item)" class="alarm-card__foot">
                  <text class="alarm-card__action" hover-class="alarm-card__action--hover" :hover-stay-time="100"
                    @click.stop="processAlarm(item)">
                    {{ $t('device.alarm.deviceAlarmDeviceAlarm.9890ec') }}
                  </text>
                </view>
              </view>
            </view>
          </view>
        </z-paging>
      </view>
    </view>

    <view v-if="isEditMode" class="alarm-batch-footer">
      <view class="alarm-batch-footer__info">
        <text class="alarm-batch-footer__count">{{ $t('device.alarm.selectedCount', { count: selectedCount }) }}</text>
        <text class="alarm-batch-footer__tip">{{ $t('device.alarm.deviceAlarmDeviceAlarm.392f3f') }}</text>
      </view>
      <view class="alarm-batch-footer__actions">
        <view class="alarm-batch-footer__btn alarm-batch-footer__btn--cancel"
          hover-class="alarm-batch-footer__btn--hover" :hover-stay-time="100" @click="toggleEditMode">
          <text class="alarm-batch-footer__btn-text alarm-batch-footer__btn-text--cancel">{{ $t('device.cancel') }}</text>
        </view>
        <view class="alarm-batch-footer__btn alarm-batch-footer__btn--confirm"
          :class="{ 'alarm-batch-footer__btn--disabled': !selectedCount }" hover-class="alarm-batch-footer__btn--hover"
          :hover-stay-time="100" @click="batchProcess">
          <text class="alarm-batch-footer__btn-text alarm-batch-footer__btn-text--confirm">确认({{ selectedCount
            }})</text>
        </view>
      </view>
    </view>

    <custom-date-single-picker v-model:show="showDatePicker" :title="$t('device.alarm.deviceAlarmDeviceAlarm.8f0ffc')" :type="dateSelection.type"
      :date="dateSelection.date" min-date="2020-01-01" :max-date="datePickerMaxDate" @confirm="confirmDateSelection" />
  </view>
</template>

<script setup>
import { useI18n } from 'vue-i18n';
import { computed, nextTick, reactive, ref } from 'vue';
import { API } from '@/api';
import CustomDateSinglePicker from '@/components/custom-date-single-picker/custom-date-single-picker.vue';
import zPaging from '@/uni_modules/z-paging/components/z-paging/z-paging.vue';
const { t } = useI18n();

const NODE_SELECTION_KEY = 'energyNodeSelection';
const DETAIL_STORAGE_KEY = 'deviceAlarmDetail';
const PROCESS_STORAGE_KEY = 'deviceAlarmProcessItems';
const PROCESS_RESULT_KEY = 'deviceAlarmProcessDone';
const DEFAULT_NODE_TYPE = 'ORG';
const PAGE_SIZE = 20;

const statusTabs = [
  { key: 'ALL', label: t('device.all') },
  { key: 'PENDING', label: t('device.alarm.deviceAlarmDeviceAlarmDetail.94d467') },
  { key: 'PROCESSING', label: t('device.alarm.deviceAlarmDeviceAlarm.55af21') },
  { key: 'COMPLETED', label: t('device.alarm.deviceAlarmDeviceAlarm.be9a14') },
];

const STATUS_API_MAP = {
  ALL: null,
  PENDING: 'PENDING',
  PROCESSING: 'PROCESSING',
  COMPLETED: 'COMPLETED',
};

const STATUS_LABEL_MAP = {
  PENDING: '待处理',
  PROCESSING: '处理中',
  COMPLETED: '已关闭',
};

const levelOptions = [
  { key: 'all', label: t('device.alarm.deviceAlarmDeviceAlarm.ead4db') },
  { key: 'level1', label: t('device.alarm.deviceAlarmDeviceAlarmDetail.0eb332') },
  { key: 'level2', label: t('device.alarm.deviceAlarmDeviceAlarmDetail.a02ad1') },
  { key: 'level3', label: t('device.alarm.deviceAlarmDeviceAlarmDetail.8cee52') },
  { key: 'level4', label: t('device.alarm.deviceAlarmDeviceAlarmDetail.9a458b') },
];

const LEVEL_META_MAP = {
  LEVEL1: {
    key: 'level1',
    label: t('device.alarm.deviceAlarmDeviceAlarmDetail.0eb332'),
    className: 'level-tip one-level',
    icon: '/static/image/device-alarm/level-1.png',
    color: '#ff6b6b',
  },
  LEVEL2: {
    key: 'level2',
    label: t('device.alarm.deviceAlarmDeviceAlarmDetail.a02ad1'),
    className: 'level-tip two-level',
    icon: '/static/image/device-alarm/level-2.png',
    color: '#ff8a30',
  },
  LEVEL3: {
    key: 'level3',
    label: t('device.alarm.deviceAlarmDeviceAlarmDetail.8cee52'),
    className: 'level-tip three-level',
    icon: '/static/image/device-alarm/level-3.png',
    color: '#21d3bd',
  },
  LEVEL4: {
    key: 'level4',
    label: t('device.alarm.deviceAlarmDeviceAlarmDetail.9a458b'),
    className: 'level-tip four-level',
    icon: '/static/image/device-alarm/level-3.png',
    color: '#4f8bff',
  },
};

const showDatePicker = ref(false);
const isEditMode = ref(false);
const pagingRef = ref(null);
const listLoadError = ref(false);
const listErrorMessage = ref('');
const rawAlarmList = ref([]);
const selectedAlarmMap = ref({});
const healthStats = ref(createDefaultHealthStats());

const query = reactive({
  search_obj: { id: null, type: DEFAULT_NODE_TYPE, name: '' },
  search_value: '',
  level: 'all',
  status: 'ALL',
  includeChildren: true,
});

const padDatePart = value => String(value).padStart(2, '0');
const formatDateOnly = date => `${date.getFullYear()}-${padDatePart(date.getMonth() + 1)}-${padDatePart(date.getDate())}`;
const createDefaultDateSelection = (baseDate = new Date()) => ({
  type: 'month',
  date: formatDateOnly(new Date(baseDate.getFullYear(), baseDate.getMonth(), 1)),
});
const dateSelection = ref(createDefaultDateSelection());

const dateSelectionText = computed(() => formatDateByType(dateSelection.value.date, dateSelection.value.type));
const datePickerMaxDate = computed(() => formatDateOnly(new Date()));
const levelText = computed(() => levelOptions.find(item => item.key === query.level)?.label || t('device.alarm.deviceAlarmDeviceAlarm.ead4db'));
const selectedCount = computed(() => Object.keys(selectedAlarmMap.value).length);

const stats = computed(() => {
  const summary = healthStats.value;
  return {
    monitorCount: summary.total,
    items: [
      { key: 'normal', label: t('device.alarm.deviceAlarmDeviceAlarmDetail.9f8f00'), value: summary.normal, color: '#1da2ff', status: 'NORMAL' },
      { key: 'stop', label: t('device.alarm.deviceAlarmDeviceAlarm.11f480'), value: summary.stop, color: '#7d7d7d', status: 'STOP' },
      { key: 'warning', label: t('device.alarm.deviceAlarmDeviceAlarm.d0f2e0'), value: summary.warning, color: '#ff7a1a', status: 'WARNING' },
      { key: 'alarm', label: t('device.taskStatTabAlarm'), value: summary.alarm, color: '#ff5555', status: 'ALARM' },
    ],
  };
});

const displayRows = computed(() => {
  const rows = rawAlarmList.value.filter(item => query.level === 'all' || item.levelKey === query.level);
  return rows.map((item, index) => {
    const prevItem = rows[index - 1];
    return {
      ...item,
      showObjectTitle: index === 0 || prevItem?.objectId !== item.objectId,
    };
  });
});

let requestSeq = 0;

function createDefaultHealthStats() {
  return {
    total: 0,
    normal: 0,
    warning: 0,
    alarm: 0,
    stop: 0,
  };
}

function formatDateByType(dateText, type) {
  const [year, month, day] = String(dateText || '').split('-').map(item => Number(item));
  if (!year) return '';
  if (type === 'year') return `${year}年`;
  if (type === 'month') return `${year}-${padDatePart(month || 1)}`;
  return `${year}-${padDatePart(month || 1)}-${padDatePart(day || 1)}`;
}
function openHealthStatusDetail(item) {
  if (!item?.status) return;
  const orgNode = resolveOrgNode();
  if (!orgNode.id) {
    uni.showToast({ title: t('device.repairTaskOrgMissing'), icon: 'none' });
    return;
  }

  const params = {
    status: item.status,
    orgId: orgNode.id,
    orgName: orgNode.name || '',
    nodeType: query.search_obj.type || DEFAULT_NODE_TYPE,
    id: query.search_obj.id || '',
    nodeName: query.search_obj.name || '',
  };
  const queryString = Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join('&');
  uni.navigateTo({
    url: `/pages/device-alarm/device-status-detail?${queryString}`,
  });
}

function ensureEditableAction() {
  if (!isEditMode.value) return true;
  uni.showToast({ title: t('device.alarm.deviceAlarmDeviceAlarm.d4181f'), icon: 'none' });
  return false;
}

function openObjectSelector() {
  if (!ensureEditableAction()) return;
  const orgNode = resolveOrgNode();
  if (!orgNode.id) {
    uni.showToast({ title: t('device.repairTaskOrgMissing'), icon: 'none' });
    return;
  }
  uni.navigateTo({
    url: `/pages/energy/energy-node-selector?source=equipment&orgId=${encodeURIComponent(orgNode.id)}&orgName=${encodeURIComponent(orgNode.name || '')}&currentNodeId=${encodeURIComponent(query.search_obj.id || '')}`,
  });
}

function consumeObjectSelection() {
  const selection = uni.getStorageSync(NODE_SELECTION_KEY);
  if (!selection || !selection.id) return;
  uni.removeStorageSync(NODE_SELECTION_KEY);
  const prevId = String(query.search_obj.id || '');
  const prevType = String(query.search_obj.type || DEFAULT_NODE_TYPE);
  const nextObj = {
    id: String(selection.id || ''),
    type: normalizeObjectNodeType(selection.type),
    name: String(selection.name || ''),
  };
  query.search_obj = nextObj;
  query.search_value = nextObj.name;
  if (prevId !== nextObj.id || prevType !== nextObj.type) {
    reloadList();
  }
}

function normalizeObjectNodeType(value) {
  const text = String(value || '').trim().toUpperCase();
  return ['ORG', 'AREA', 'EQT'].includes(text) ? text : DEFAULT_NODE_TYPE;
}

function clearObjectFilter() {
  if (!ensureEditableAction()) return;
  if (!query.search_obj.id && !query.search_value) return;
  query.search_obj = { id: null, type: DEFAULT_NODE_TYPE, name: '' };
  query.search_value = '';
  reloadList();
}

function openDateRangePicker() {
  if (!ensureEditableAction()) return;
  showDatePicker.value = true;
}

function openLevelPicker() {
  if (!ensureEditableAction()) return;
  uni.showActionSheet({
    itemList: levelOptions.map(item => item.label),
    success: ({ tapIndex }) => {
      const selected = levelOptions[tapIndex];
      if (!selected) return;
      if (query.level === selected.key) return;
      query.level = selected.key;
    },
  });
}

function handleStatusChange(statusKey) {
  if (!ensureEditableAction()) return;
  if (query.status === statusKey) return;
  query.status = statusKey;
  reloadList();
}

function toggleIncludeChildren() {
  if (!ensureEditableAction()) return;
  query.includeChildren = !query.includeChildren;
  reloadList();
}

function toggleEditMode() {
  if (!isEditMode.value) {
    isEditMode.value = true;
    clearSelection();
    return;
  }
  isEditMode.value = false;
  clearSelection();
}

function clearSelection() {
  selectedAlarmMap.value = {};
}

function isSelected(id) {
  return Boolean(selectedAlarmMap.value[id]);
}

function canSelectForBatch(item) {
  if (!canProcessAlarm(item)) return false;
  const selectedItems = Object.values(selectedAlarmMap.value);
  if (!selectedItems.length) return true;
  const first = selectedItems[0];
  // 中文说明：批处理必须同来源且同对象，避免把不同工厂对象的数据混入同一个处理动作。
  const sameSource = normalizeBatchKey(first.alarmSource) === normalizeBatchKey(item.alarmSource);
  const sameObject = normalizeBatchKey(first.objectId) === normalizeBatchKey(item.objectId);
  return sameSource && sameObject;
}

function normalizeBatchKey(value) {
  return String(value || '').trim();
}

function toggleAlarmSelection(item) {
  if (isSelected(item.id)) {
    const nextMap = { ...selectedAlarmMap.value };
    delete nextMap[item.id];
    selectedAlarmMap.value = nextMap;
    return;
  }
  if (!canProcessAlarm(item)) {
    uni.showToast({ title: t('device.alarm.deviceAlarmDeviceAlarm.b7f134'), icon: 'none' });
    return;
  }
  if (!canSelectForBatch(item)) {
    uni.showToast({ title: t('device.alarm.deviceAlarmDeviceAlarm.2390a1'), icon: 'none' });
    return;
  }
  selectedAlarmMap.value = {
    ...selectedAlarmMap.value,
    [item.id]: item,
  };
}

function handleAlarmItemClick(item) {
  if (isEditMode.value) {
    toggleAlarmSelection(item);
    return;
  }
  openAlarmDetail(item);
}

function openAlarmDetail(item) {
  if (!item?.id) return;
  uni.setStorageSync(DETAIL_STORAGE_KEY, {
    id: item.id,
    item,
    time: Date.now(),
  });
  uni.navigateTo({
    url: `/pages/device-alarm/device-alarm-detail?id=${encodeURIComponent(item.id)}`,
  });
}

function processAlarm(item) {
  if (!canProcessAlarm(item)) {
    uni.showToast({ title: t('device.alarm.deviceAlarmDeviceAlarm.b7f134'), icon: 'none' });
    return;
  }
  openAlarmProcess([item]);
}

function batchProcess() {
  if (!isEditMode.value) {
    isEditMode.value = true;
    clearSelection();
    return;
  }
  if (!selectedCount.value) {
    uni.showToast({ title: t('device.alarm.deviceAlarmDeviceAlarm.5b89e4'), icon: 'none' });
    return;
  }
  const processableItems = Object.values(selectedAlarmMap.value).filter(canProcessAlarm);
  if (!processableItems.length) {
    uni.showToast({ title: t('device.alarm.deviceAlarmDeviceAlarm.b7f134'), icon: 'none' });
    return;
  }
  openAlarmProcess(processableItems);
}

function canProcessAlarm(item) {
  return normalizeStatusKey(item?.statusKey) !== 'COMPLETED';
}

function openAlarmProcess(items = []) {
  const validItems = items.filter(item => item?.id);
  if (!validItems.length) {
    uni.showToast({ title: t('device.alarm.deviceAlarmAlarmProcess.c91c37'), icon: 'none' });
    return;
  }
  uni.setStorageSync(PROCESS_STORAGE_KEY, {
    items: validItems,
    time: Date.now(),
  });
  uni.navigateTo({
    url: '/pages/device-alarm/alarm-process',
  });
}

function consumeProcessResult() {
  const result = uni.getStorageSync(PROCESS_RESULT_KEY);
  if (!result) return false;
  uni.removeStorageSync(PROCESS_RESULT_KEY);
  isEditMode.value = false;
  clearSelection();
  reloadList();
  return true;
}

async function queryList(pageNo, pageSize) {
  if (isEditMode.value) {
    pagingRef.value?.complete([]);
    return;
  }

  const orgId = resolveOrgId();
  if (!orgId) {
    listLoadError.value = true;
    listErrorMessage.value = t('device.repairTaskOrgMissing');
    uni.showToast({ title: t('device.repairTaskOrgMissing'), icon: 'none' });
    pagingRef.value?.complete(false);
    return;
  }

  const reset = pageNo === 1;
  const targetPageNo = pageNo - 1;
  const { startDate, endDate } = getDateRangeBySelection(dateSelection.value.type, dateSelection.value.date);
  const params = {
    id: query.search_obj.id || null,
    nodeType: query.search_obj.type || DEFAULT_NODE_TYPE,
    hasChild: query.includeChildren,
    status: STATUS_API_MAP[query.status] ?? null,
    startDate,
    endDate,
    pageNo: targetPageNo,
    pageSize,
    orgId,
  };

  const currentSeq = requestSeq + 1;
  requestSeq = currentSeq;
  const shouldShowLoading = reset;
  if (shouldShowLoading) {
    uni.showLoading({ title: t('device.loading') });
  }

  try {
    const res = await API.deviceAlarm.getAlarmEventList(params);
    if (currentSeq !== requestSeq) return;
    const pageRows = normalizeAlarmRows(extractAlarmRows(res), targetPageNo * pageSize);
    if (reset) {
      await loadHealthStatusStats(orgId);
    }
    listLoadError.value = false;
    listErrorMessage.value = '';
    pagingRef.value?.complete(pageRows);
  } catch (error) {
    if (currentSeq !== requestSeq) return;
    console.error('加载设备报警列表失败', error);
    listLoadError.value = true;
    listErrorMessage.value = t('device.alarm.deviceAlarmDeviceAlarm.e50c40');
    if (reset) {
      healthStats.value = createDefaultHealthStats();
    }
    uni.showToast({ title: t('device.alarm.deviceAlarmDeviceAlarm.e50c40'), icon: 'none' });
    pagingRef.value?.complete(false);
  } finally {
    if (shouldShowLoading) {
      uni.hideLoading();
    }
  }
}

function reloadList() {
  clearSelection();
  pagingRef.value?.reload();
}

function confirmDateSelection(payload) {
  if (!payload || !payload.type || !payload.date) return;
  dateSelection.value = {
    type: payload.type,
    date: payload.date,
  };
  reloadList();
}

async function loadHealthStatusStats(orgId) {
  try {
    const res = await API.deviceAlarm.getHealthStatusStats(orgId);
    healthStats.value = normalizeHealthStatusStats(res);
  } catch (error) {
    console.error('加载设备健康状态统计失败', error);
    healthStats.value = createDefaultHealthStats();
  }
}

function normalizeHealthStatusStats(res) {
  const payload = parseJsonObject(res?.data ?? res);
  const source = payload && typeof payload === 'object' ? payload.data || payload : {};
  return {
    total: toCountNumber(source.total),
    normal: toCountNumber(source.normal),
    warning: toCountNumber(source.warning),
    alarm: toCountNumber(source.alarm),
    stop: toCountNumber(source.stop),
  };
}

function normalizeAlarmRows(rows, offset = 0) {
  if (!Array.isArray(rows)) return [];
  return rows
    .map((row, index) => normalizeAlarmRow(row, offset + index))
    .filter(Boolean);
}

function normalizeAlarmRow(row, index) {
  if (!row || typeof row !== 'object') return null;
  const objectMeta = resolveFactoryObject(row);
  const idSeed = pickFirst(row, ['id', 'alarmEventId', 'eventId', 'alarmCode']);
  const levelMeta = resolveLevelMeta(
    pickFirst(row, [
      'alarmLevelDetail.code',
      'alarmLevelDetail.level',
      'alarmLevelDetail.value',
      'alarmLevelDetail',
      'alarmLevel',
      'level',
      'alarmLevelCode',
      'levelCode',
    ])
  );
  const statusKey = normalizeStatusKey(pickFirst(row, ['status', 'processStatus', 'alarmStatus']));
  return {
    id: String(idSeed || `${objectMeta.id || 'alarm'}-${index}`),
    objectId: String(objectMeta.id || `unknown-object-${index}`),
    objectCode: objectMeta.code,
    objectName: objectMeta.name,
    objectTitle: objectMeta.code ? `【${objectMeta.code}】${objectMeta.name || objectMeta.code}` : objectMeta.name,
    alarmSource: String(pickFirst(row, ['alarmSource', 'source', 'eventSource']) || ''),
    levelKey: levelMeta.key,
    level: levelMeta.label,
    levelClass: levelMeta.className,
    levelIcon: levelMeta.icon,
    levelColor: levelMeta.color,
    time: formatDateTime(pickFirst(row, ['alarmTime', 'eventTime', 'createdDate', 'insertTime'])),
    duration: formatDuration(pickFirst(row, ['duration', 'alarmDuration', 'continueDuration', 'durationMs'])),
    description: String(
      pickFirst(row, ['description', 'alarmDesc', 'alarmContent', 'alarmReason', 'remark']) || '--'
    ),
    statusKey,
    statusLabel: STATUS_LABEL_MAP[statusKey] || STATUS_LABEL_MAP.PENDING,
    raw: row,
  };
}

function resolveFactoryObject(row) {
  const objectId = pickFirst(row, [
    'factoryObject.obj.id',
    'factoryObject.id',
    'factoryObjectId',
    'obj.id',
    'objId',
    'equipmentId',
    'nodeId',
    'orgId',
  ]);
  const objectCode = pickFirst(row, [
    'factoryObject.obj.code',
    'factoryObject.code',
    'factoryObjectCode',
    'obj.code',
    'objCode',
    'equipmentCode',
    'nodeCode',
  ]);
  const objectName = pickFirst(row, [
    'factoryObject.obj.name',
    'factoryObject.name',
    'factoryObjectName',
    'obj.name',
    'objName',
    'equipmentName',
    'nodeName',
    'factoryObjectCode',
  ]);
  return {
    id: String(objectId || ''),
    code: String(objectCode || ''),
    name: String(objectName || t('device.alarm.deviceAlarmDeviceAlarm.5df99a')),
  };
}

function resolveLevelMeta(levelValue) {
  const levelCode = normalizeAlarmLevelCode(levelValue);
  return LEVEL_META_MAP[levelCode] || LEVEL_META_MAP.LEVEL2;
}

function normalizeAlarmLevelCode(levelValue) {
  let normalized = levelValue;
  if (normalized && typeof normalized === 'object') {
    normalized = pickFirst(normalized, ['code', 'level', 'value', 'name']);
  }
  const text = String(normalized || '').trim().toUpperCase();
  if (LEVEL_META_MAP[text]) return text;
  if (text === '1' || text.includes('LEVEL1') || text.includes('一级')) return 'LEVEL1';
  if (text === '2' || text.includes('LEVEL2') || text.includes('二级')) return 'LEVEL2';
  if (text === '3' || text.includes('LEVEL3') || text.includes('三级')) return 'LEVEL3';
  if (text === '4' || text.includes('LEVEL4') || text.includes('四级')) return 'LEVEL4';
  return 'LEVEL2';
}

function normalizeStatusKey(statusValue) {
  const value = String(statusValue || '').toUpperCase();
  if (value.includes('PROCESS')) return 'PROCESSING';
  if (value.includes('COMPLETE') || value.includes('CLOSE') || value.includes('DONE')) return 'COMPLETED';
  return 'PENDING';
}

function extractAlarmRows(res) {
  const payload = parseJsonObject(res?.data ?? res);
  const source = payload?.data && typeof payload.data === 'object' ? payload.data : payload;
  if (Array.isArray(source)) return source;
  if (!source || typeof source !== 'object') return [];
  if (Array.isArray(source.records)) return source.records;
  if (Array.isArray(source.content)) return source.content;
  if (Array.isArray(source.list)) return source.list;
  if (Array.isArray(source.rows)) return source.rows;
  if (Array.isArray(source.items)) return source.items;
  if (Array.isArray(source.data)) return source.data;
  return [];
}

function hasNextPage(res, pageNo, pageSize, currentLength) {
  const payload = parseJsonObject(res?.data ?? res);
  const source = payload?.data && typeof payload.data === 'object' ? payload.data : payload;
  if (source && typeof source === 'object') {
    const totalPages = toFiniteNumber(
      source.totalPages ?? source.pages ?? source.pageCount ?? source.pageable?.totalPages
    );
    if (totalPages !== null) return pageNo < totalPages - 1;
    const total = toFiniteNumber(
      source.total ?? source.totalElements ?? source.totalCount ?? source.pageable?.totalElements
    );
    if (total !== null) return (pageNo + 1) * pageSize < total;
    if (typeof source.last === 'boolean') return !source.last;
    if (typeof source.pageable?.last === 'boolean') return !source.pageable.last;
  }
  return currentLength >= pageSize;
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
  if (type === 'day') {
    const fullDate = `${year}-${padDatePart(month)}-${padDatePart(day)}`;
    return {
      startDate: getDateTimestamp(fullDate),
      endDate: getDateTimestamp(fullDate, true),
    };
  }
  const monthDate = `${year}-${padDatePart(month)}-01`;
  return {
    startDate: getDateTimestamp(monthDate),
    endDate: new Date(year, month, 0, 23, 59, 59, 999).getTime(),
  };
}

function resolveOrgNode() {
  const userInfo = readStorageObject('userInfo');
  const orgUnit = userInfo?.orgUnit || userInfo?.org || {};
  const orgId = pickFirst(userInfo, ['currentOrgId', 'orgId']) || pickFirst(orgUnit, ['id', 'orgId']);
  const orgName = pickFirst(userInfo, ['currentOrgName', 'orgName']) || pickFirst(orgUnit, ['name', 'orgName']);
  return {
    id: String(orgId || '').trim(),
    name: String(orgName || '').trim(),
  };
}

function resolveOrgId() {
  return resolveOrgNode().id;
}

function readStorageObject(key) {
  try {
    const raw = uni.getStorageSync(key);
    return parseJsonObject(raw) || {};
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
    if (current === null || current === undefined || typeof current !== 'object') {
      return undefined;
    }
    current = current[segments[i]];
  }
  return current;
}

function toFiniteNumber(value) {
  if (value === '' || value === null || value === undefined) return null;
  const numberValue = Number(value);
  return Number.isFinite(numberValue) ? numberValue : null;
}

function toCountNumber(value) {
  const numberValue = toFiniteNumber(value);
  if (numberValue === null || numberValue <= 0) return 0;
  return Math.floor(numberValue);
}

function formatDateTime(value) {
  if (value === null || value === undefined || value === '') return '--';
  const numberValue = toFiniteNumber(value);
  const timestamp = numberValue !== null && numberValue > 0 && numberValue < 1000000000000
    ? numberValue * 1000
    : numberValue;
  const date = timestamp !== null ? new Date(timestamp) : new Date(String(value).replace(/-/g, '/'));
  if (Number.isNaN(date.getTime())) return String(value);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hour = String(date.getHours()).padStart(2, '0');
  const minute = String(date.getMinutes()).padStart(2, '0');
  const second = String(date.getSeconds()).padStart(2, '0');
  return `${year}.${month}.${day} ${hour}:${minute}:${second}`;
}

function formatDuration(value) {
  if (value === null || value === undefined || value === '') return '--';
  const numberValue = toFiniteNumber(value);
  if (numberValue === null) return String(value);
  if (numberValue <= 0) return '--';
  const totalSeconds = numberValue > 100000 ? Math.floor(numberValue / 1000) : Math.floor(numberValue);
  const days = Math.floor(totalSeconds / (24 * 3600));
  const hours = Math.floor((totalSeconds % (24 * 3600)) / 3600);
  if (days > 0) return `${days}天${hours}小时`;
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  if (hours > 0) return `${hours}小时${minutes}分钟`;
  return `${Math.max(minutes, 1)}分钟`;
}

onShow(() => {
  if (consumeProcessResult()) return;
  consumeObjectSelection();
});

onLoad(async () => {
  await nextTick();
  pagingRef.value?.reload();
});
</script>

<style lang="scss" scoped>
.device-alarm-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: #ffffff;
  font-family: "PingFang SC", sans-serif;
  box-sizing: border-box;

  &.device-alarm-page--batch {
    padding-bottom: calc(132rpx + env(safe-area-inset-bottom));
  }

  .alarm-header {
    width: 100%;
    height: calc(var(--status-bar-height) + 404rpx);
    flex-shrink: 0;
    background: linear-gradient(188deg, #1DA2FF -2.12%, #a4deff99 43.58%, #ffffff00 83.03%);
    box-sizing: border-box;
    position: absolute;
    z-index: 1;
    top: 0;
    left: 0;
  }

  .alarm-statistics-card {
    position: relative;
    z-index: 2;
    display: flex;
    padding: 24rpx 32rpx;
    flex-direction: column;
    border-radius: 24rpx;
    border: 1px solid #FFF;
    background: linear-gradient(95deg, #ffffff99 31.53%, #ebf1ff99 88.27%);
    box-shadow: 0 4rpx 20rpx 0 #00000014;
    height: 232rpx;
    flex-shrink: 0;
    margin: 12rpx 24rpx;

    &__header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 28rpx;
    }

    &__title {
      font-size: 32rpx;
      font-weight: 600;
      color: #111111;
      line-height: 44rpx;
    }

    &__monitor {
      padding: 4rpx 0;
    }

    &__monitor--hover {
      opacity: 0.72;
    }

    &__monitor-text {
      font-size: 26rpx;
      font-weight: 500;
      color: #1da2ff;
      line-height: 36rpx;
    }

    &__body {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
    }

    &__item {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      min-width: 0;
    }

    &__item--hover {
      opacity: 0.78;
    }

    &__value {
      font-size: 48rpx;
      font-weight: 600;
      line-height: 56rpx;
    }

    &__label {
      margin-top: 8rpx;
      font-size: 24rpx;
      color: #8c8c8c;
      line-height: 34rpx;
    }
  }

  .alarm-content {
    position: relative;
    z-index: 2;
    display: flex;
    flex-direction: column;
    gap: 0;
    top: -64rpx;
    padding: 14px 12px;
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
    border-radius: 16px 16px 0 0;
    background: #FFF;
    /* 卡片上移叠在统计区下方，阴影只投向上方，避免压住列表区域 */
    box-shadow: 0 -4rpx 20rpx 0 #00000014;

    &__header,
    &__body {
      width: 100%;
      box-sizing: border-box;
    }

    &__header {
      display: flex;
      flex-direction: column;
      gap: 24rpx;
    }

    &__search {
      display: flex;
      align-items: center;
      width: 100%;
      height: 68rpx;
      padding: 6rpx 8rpx 6rpx 22rpx;
      border: 1rpx solid #e6eaf0;
      border-radius: 999rpx;
      background: #ffffff;
      box-sizing: border-box;
    }

    &__search--hover {
      opacity: 0.92;
    }

    &__search--disabled {
      opacity: 0.58;
    }

    &__search-main {
      flex: 1;
      min-width: 0;
      display: flex;
      align-items: center;
      height: 100%;
    }

    &__search-icon {
      width: 30rpx;
      height: 30rpx;
      flex-shrink: 0;
      margin-right: 12rpx;
    }

    &__search-text {
      flex: 1;
      min-width: 0;
      font-size: 26rpx;
      color: #111111;
      line-height: 36rpx;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    &__search-text--placeholder {
      color: #9b9b9b;
    }

    &__search-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      height: 56rpx;
      min-width: 96rpx;
      padding: 0 24rpx;
      border-radius: 999rpx;
      background: #1da2ff;
      box-sizing: border-box;
    }

    &__search-btn--hover {
      opacity: 0.88;
    }

    &__search-btn-text {
      font-size: 26rpx;
      font-weight: 500;
      color: #ffffff;
      line-height: 36rpx;
    }

    &__filters {
      display: flex;
      align-items: center;
      gap: 16rpx;
      width: 100%;
    }

    &__filter-item {
      display: flex;
      align-items: center;
      gap: 8rpx;
      min-width: 0;
      padding: 8rpx 16rpx;
      border-radius: 12rpx;
      background: #f5f7fa;
      box-sizing: border-box;
    }

    &__filter-item--hover {
      opacity: 0.82;
    }

    &__filter-text {
      font-size: 26rpx;
      color: #333333;
      line-height: 36rpx;
      white-space: nowrap;
    }

    &__include {
      display: flex;
      align-items: center;
      gap: 8rpx;
      margin-left: auto;
      flex-shrink: 0;
    }

    &__include--hover {
      opacity: 0.82;
    }

    &__checkbox {
      width: 32rpx;
      height: 32rpx;
      border-radius: 8rpx;
      border: 2rpx solid #c8c8c8;
      display: flex;
      align-items: center;
      justify-content: center;
      box-sizing: border-box;
      background: #ffffff;
    }

    &__checkbox--on {
      border-color: #1da2ff;
      background: #1da2ff;
    }

    &__include-text {
      font-size: 26rpx;
      color: #333333;
      line-height: 36rpx;
      white-space: nowrap;
    }

    &__tabs-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
      gap: 16rpx;
    }

    &__tabs {
      display: flex;
      align-items: center;
      gap: 12rpx;
      flex: 1;
      min-width: 0;
    }

    &__tab {
      flex-shrink: 0;
      padding: 10rpx 24rpx;
      border-radius: 999rpx;
      background: transparent;
    }

    &__tab--active {
      background: #e8f4ff;
    }

    &__tab--hover {
      opacity: 0.82;
    }

    &__tab-text {
      font-size: 28rpx;
      color: #666666;
      line-height: 40rpx;
      white-space: nowrap;
    }

    &__tab--active &__tab-text {
      color: #1da2ff;
      font-weight: 600;
    }

    &__batch {
      flex-shrink: 0;
      font-size: 28rpx;
      color: #1da2ff;
      line-height: 40rpx;
      white-space: nowrap;
    }

    &__batch--hover {
      opacity: 0.82;
    }

    &__body {
      display: flex;
      flex-direction: column;
      gap: 24rpx;
      padding-bottom: 32rpx;
    }

    &__empty {
      padding: 40rpx 0;
    }

    &__load-more {
      min-height: 64rpx;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    &__load-more-text {
      color: #98a2b3;
      font-size: 24rpx;
      line-height: 34rpx;
    }

    &__load-more-text--retry {
      color: #1677ff;
    }

    &__group {
      display: flex;
      flex-direction: column;
      gap: 16rpx;
      margin-bottom: 16rpx;
    }

    &__object-name {
      color: #2f2f2f;
      font-family: "PingFang SC", sans-serif;
      font-size: 28rpx;
      font-style: normal;
      font-weight: 500;
      line-height: 44rpx;
    }

    &__group-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16rpx;
    }

    &__group-head--hover {
      opacity: 0.82;
    }

    &__group-name {
      flex: 1;
      min-width: 0;
      font-size: 30rpx;
      font-weight: 600;
      color: #111111;
      line-height: 42rpx;
    }

    &__group-toggle {
      width: 48rpx;
      height: 48rpx;
      border-radius: 50%;
      background: #f5f7fa;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      transition: transform 0.2s ease;
    }

    &__group-toggle--collapsed {
      transform: rotate(-90deg);
    }

    &__group-list {
      display: flex;
      flex-direction: column;
      gap: 16rpx;
    }
  }

  .alarm-card {
    padding: 24rpx;
    border: 1rpx solid transparent;
    border-radius: 16rpx;
    background: #f7f8fa;
    box-sizing: border-box;

    &--editable {
      display: flex;
      align-items: flex-start;
      gap: 20rpx;
    }

    &--selected {
      border-color: #b8ddff;
      background: #eef7ff;
    }

    &__selector {
      flex-shrink: 0;
      width: 40rpx;
      padding-top: 2rpx;
      display: flex;
      justify-content: center;
      box-sizing: border-box;
    }

    &__selector-checkbox {
      width: 36rpx;
      height: 36rpx;
      border: 2rpx solid #c8d0da;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #ffffff;
      box-sizing: border-box;
    }

    &__selector-checkbox--on {
      border-color: #1da2ff;
      background: #1da2ff;
    }

    &__content {
      flex: 1;
      min-width: 0;
    }

    &__head {
      display: flex;
      align-items: center;
      gap: 12rpx;
    }

    &__level {
      display: flex;
      align-items: center;
      gap: 8rpx;
      flex-shrink: 0;
    }

    &__level-icon {
      width: 36rpx;
      height: 36rpx;
      flex-shrink: 0;
      display: block;
      /* 与 28rpx 加粗字对齐：图标略上移，抵消素材/字形的视觉下沉 */
      transform: translateY(-3rpx);
    }

    &__level-text {
      font-size: 28rpx;
      font-weight: 600;
      height: 36rpx;
      white-space: nowrap;
    }

    .level-tip {
      font-weight: 600;
    }

    .one-level {
      color: #ff6b6b;
    }

    .two-level {
      color: #ff8a30;
    }

    .three-level {
      color: #21d3bd;
    }

    .four-level {
      color: #4f8bff;
    }

    &__time {
      flex: 1;
      min-width: 0;
      font-size: 24rpx;
      color: #8c8c8c;
      line-height: 34rpx;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    &__status {
      flex-shrink: 0;
      padding: 4rpx 12rpx;
      border-radius: 8rpx;
      background: #e8f4ff;
    }

    &__status-text {
      font-size: 24rpx;
      color: #1da2ff;
      line-height: 34rpx;
      white-space: nowrap;
    }

    &__divider {
      height: 1rpx;
      margin: 20rpx 0;
      background: #e8e8e8;
    }

    &__body {
      display: flex;
      flex-direction: column;
      gap: 16rpx;
    }

    &__row {
      display: flex;
      align-items: flex-start;
      gap: 16rpx;
      font-size: 26rpx;
      line-height: 36rpx;
    }

    &__row--desc {
      align-items: flex-start;
    }

    &__label {
      flex-shrink: 0;
      color: #8c8c8c;
      white-space: nowrap;
    }

    &__value {
      flex: 1;
      min-width: 0;
      color: #333333;
      word-break: break-all;
    }

    &__value--desc {
      line-height: 38rpx;
    }

    &__foot {
      display: flex;
      justify-content: flex-end;
      margin-top: 20rpx;
    }

    &__action {
      font-size: 28rpx;
      color: #1da2ff;
      line-height: 40rpx;
    }

    &__action--hover {
      opacity: 0.82;
    }
  }

  .alarm-batch-footer {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 20;
    display: flex;
    align-items: center;
    gap: 20rpx;
    min-height: 120rpx;
    padding: 16rpx 24rpx calc(16rpx + env(safe-area-inset-bottom));
    background: #ffffff;
    box-shadow: 0 -4rpx 24rpx #00000014;
    box-sizing: border-box;

    &__info {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 4rpx;
    }

    &__count {
      font-size: 30rpx;
      font-weight: 600;
      color: #111111;
      line-height: 42rpx;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    &__tip {
      font-size: 24rpx;
      color: #8c8c8c;
      line-height: 34rpx;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    &__actions {
      flex-shrink: 0;
      display: flex;
      align-items: center;
      gap: 16rpx;
    }

    &__btn {
      min-width: 132rpx;
      height: 72rpx;
      padding: 0 24rpx;
      border-radius: 16rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      box-sizing: border-box;
    }

    &__btn--cancel {
      background: #f5f7fa;
    }

    &__btn--confirm {
      min-width: 164rpx;
      background: #1da2ff;
    }

    &__btn--disabled {
      opacity: 0.45;
    }

    &__btn--hover {
      opacity: 0.82;
    }

    &__btn-text {
      font-size: 28rpx;
      font-weight: 500;
      line-height: 40rpx;
      white-space: nowrap;
    }

    &__btn-text--cancel {
      color: #333333;
    }

    &__btn-text--confirm {
      color: #ffffff;
    }
  }
}
</style>
