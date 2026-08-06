<template>
  <view
    class="device-alarm-page"
    :class="{ 'device-alarm-page--batch': isEditMode }"
  >
    <view class="alarm-header" />
    <custom-nav-bar
      :title="$t('device.alarmTitle')"
      :show-back="true"
      bg-color="transparent"
      tint-color="#111111"
      :blur="false"
      title-align="left"
      body-padding-left="24rpx"
      body-padding-right="24rpx"
    >
      <template #center>
        <text class="alarm-nav-title">{{ $t('device.alarmTitle') }}</text>
      </template>
      <template #right>
        <view
          class="alarm-nav-select"
          :class="{ 'alarm-nav-select--disabled': isEditMode }"
          hover-class="alarm-nav-select--hover"
          :hover-stay-time="100"
          @click="openObjectSelector"
        >
          <text class="alarm-nav-select__icon iconfont icon-fuhao-dagangshu" />
          <text class="alarm-nav-select__text">
            {{ query.search_value || $t('device.alarmAllObjects') }}
          </text>
          <u-icon
            class="alarm-nav-select__arrow"
            name="arrow-down"
            size="24rpx"
            color="#2f2f2f"
          />
        </view>
      </template>
    </custom-nav-bar>
    <DeviceAlarmStatsCard
      :stats="stats"
      @status-click="openHealthStatusDetail"
    />

    <view class="alarm-content">
      <DeviceAlarmFilterPanel
        :date-text="dateSelectionText"
        :level-text="levelText"
        :include-children="query.includeChildren"
        :status-text="statusText"
        :is-edit-mode="isEditMode"
        @select-date="openDateRangePicker"
        @select-level="openLevelPicker"
        @select-status="openStatusPicker"
        @toggle-children="toggleIncludeChildren"
      />

      <view class="alarm-content__body">
        <z-paging
          ref="pagingRef"
          v-model="rawAlarmList"
          class="alarm-content__scroll"
          :fixed="false"
          :auto="false"
          :default-page-size="PAGE_SIZE"
          :refresher-enabled="!isEditMode"
          :empty-view-text="$t('device.alarmEmpty')"
          @query="queryList"
        >
          <view
            v-if="listLoadError && !displayRows.length"
            class="alarm-content__empty"
          >
            <text class="alarm-content__error-text">{{
              listErrorMessage || $t('device.alarmLoadFail')
            }}</text>
            <text class="alarm-content__retry" @click="reloadList">{{
              $t('device.alarmRetry')
            }}</text>
          </view>

          <view
            v-for="item in visibleDisplayRows"
            :key="item.id"
            class="alarm-content__group"
          >
            <view
              v-if="item.showObjectTitle"
              class="alarm-content__object-title"
              hover-class="alarm-content__object-title--hover"
              :hover-stay-time="100"
              @click="toggleObjectCollapse(item.objectId)"
            >
              <text class="alarm-content__object-name">{{
                item.objectTitle
              }}</text>
              <view
                class="alarm-content__object-toggle"
                :class="{
                  'alarm-content__object-toggle--collapsed': item.collapsed,
                }"
              >
                <image
                  class="alarm-content__object-toggle-icon"
                  src="/static/image/device-alarm/down-circle.png"
                  mode="aspectFit"
                />
              </view>
            </view>
            <view
              v-if="!item.collapsed"
              class="alarm-content__row alarm-content__row--editable"
            >
              <view
                class="alarm-content__selector"
                hover-class="alarm-content__selector--hover"
                :hover-stay-time="100"
                @click.stop="toggleAlarmSelection(item)"
              >
                <view
                  class="alarm-content__checkbox-round"
                  :class="{
                    'alarm-content__checkbox-round--on': isSelected(item.id),
                  }"
                >
                  <u-icon
                    v-if="isSelected(item.id)"
                    name="checkmark"
                    size="20rpx"
                    color="#ffffff"
                  />
                </view>
              </view>
              <DeviceAlarmListCard
                class="alarm-content__card"
                :item="item"
                :is-edit-mode="isEditMode"
                :selected="isSelected(item.id)"
                :processable="canProcessAlarm(item)"
                @card-click="handleAlarmItemClick"
                @process="processAlarm"
              />
            </view>
          </view>
        </z-paging>
      </view>
    </view>

    <DeviceAlarmBatchFooter
      :selected-count="selectedCount"
      :all-selected="allProcessableSelected"
      @select-all="toggleSelectAll"
      @confirm="batchProcess"
    />

    <app-date-single-picker
      v-model:show="showDatePicker"
      :title="$t('device.alarmSelectDate')"
      :type="dateSelection.type"
      :allowed-types="['year', 'month', 'day']"
      :model-value="dateSelection.date"
      value-type="string"
      format="YYYY-MM-DD"
      min-date="2020-01-01"
      :max-date="datePickerMaxDate"
      @confirm="confirmDateSelection"
    />
  </view>
  <custom-global-modal />
</template>

<script setup>

import { useI18n } from 'vue-i18n';
import { computed, nextTick, reactive, ref } from 'vue';
import { API } from '@/api';
import {
  AppDateSinglePicker,
  formatDateValue,
  getPeriodRange,
  parseDateValue,
} from '@/components/common/date-picker';
import zPaging from '@/uni_modules/z-paging/components/z-paging/z-paging.vue';
import DeviceAlarmBatchFooter from './components/DeviceAlarmBatchFooter.vue';
import DeviceAlarmFilterPanel from './components/DeviceAlarmFilterPanel.vue';
import DeviceAlarmListCard from './components/DeviceAlarmListCard.vue';
import DeviceAlarmStatsCard from './components/DeviceAlarmStatsCard.vue';
import {
  resolveAlarmSourceLabel,
  normalizeAlarmSourceCode,
} from './utils/alarmSource.js';
import { STAT_ALARM_LIST_CONTEXT_KEY } from '@/pages/stat-analysis/composables/use-stat-query.js';
const { t } = useI18n();

const NODE_SELECTION_KEY = 'energyNodeSelection';
const DETAIL_STORAGE_KEY = 'deviceAlarmDetail';
const PROCESS_STORAGE_KEY = 'deviceAlarmProcessItems';
const PROCESS_RESULT_KEY = 'deviceAlarmProcessDone';
const DEFAULT_NODE_TYPE = 'ORG';
const PAGE_SIZE = 20;

const STAT_SPAN_TO_DATE_TYPE = {
  DAY: 'day',
  MONTH: 'month',
  YEAR: 'year',
};

const statusTabs = [
  { key: 'ALL', label: t('common.all') },
  { key: 'PENDING', label: t('device.alarmDetailPending') },
  { key: 'PROCESSING', label: t('common.processing') },
  { key: 'COMPLETED', label: t('device.alarmClosed') },
];

const STATUS_API_MAP = {
  ALL: null,
  PENDING: 'PENDING',
  PROCESSING: 'PROCESSING',
  COMPLETED: 'COMPLETED',
};

const STATUS_LABEL_MAP = {
  PENDING: t('device.alarmDetailPending'),
  PROCESSING: t('common.processing'),
  COMPLETED: t('device.alarmClosed'),
};

const levelOptions = [
  { key: 'all', label: t('device.alarmLevel') },
  { key: 'level1', label: t('device.alarmDetailLevel1') },
  { key: 'level2', label: t('device.alarmDetailLevel2') },
  { key: 'level3', label: t('device.alarmDetailLevel3') },
  { key: 'level4', label: t('device.alarmDetailLevel4') },
];

const LEVEL_META_MAP = {
  LEVEL1: {
    key: 'level1',
    label: t('device.alarmDetailLevel1'),
    className: 'level-tip one-level',
    icon: '/static/image/device-alarm/level-1.png',
    color: '#ff6b6b',
  },
  LEVEL2: {
    key: 'level2',
    label: t('device.alarmDetailLevel2'),
    className: 'level-tip two-level',
    icon: '/static/image/device-alarm/level-2.png',
    color: '#ff8a30',
  },
  LEVEL3: {
    key: 'level3',
    label: t('device.alarmDetailLevel3'),
    className: 'level-tip three-level',
    icon: '/static/image/device-alarm/level-3.png',
    color: '#21d3bd',
  },
  LEVEL4: {
    key: 'level4',
    label: t('device.alarmDetailLevel4'),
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
// 中文说明：记录被折叠的工厂对象分组，按 objectId 维度控制其下报警卡片的展开/收起。
const collapsedObjectMap = ref({});
const healthStats = ref(createDefaultHealthStats());

const query = reactive({
  search_obj: { id: null, type: DEFAULT_NODE_TYPE, name: '' },
  search_value: '',
  level: 'all',
  status: 'ALL',
  includeChildren: true,
});

const createDefaultDateSelection = (baseDate = new Date()) => ({
  type: 'month',
  date: formatDateValue(
    new Date(baseDate.getFullYear(), baseDate.getMonth(), 1),
    'YYYY-MM-DD'
  ),
});
const dateSelection = ref(createDefaultDateSelection());

const dateSelectionText = computed(() =>
  formatDateByType(dateSelection.value.date, dateSelection.value.type)
);
const datePickerMaxDate = computed(() =>
  formatDateValue(new Date(), 'YYYY-MM-DD')
);
const levelText = computed(
  () =>
    levelOptions.find(item => item.key === query.level)?.label ||
    t('device.alarmLevel')
);
const statusText = computed(() => {
  if (query.status === 'ALL')
    return t('device.alarm.deviceAlarmDeviceAlarm.statusFilter');
  return (
    statusTabs.find(item => item.key === query.status)?.label ||
    t('common.normal')
  );
});
const selectedCount = computed(
  () => Object.keys(selectedAlarmMap.value).length
);
const processableRows = computed(() =>
  displayRows.value.filter(canProcessAlarm)
);
const allProcessableSelected = computed(
  () =>
    processableRows.value.length > 0 &&
    processableRows.value.every(item => isSelected(item.id))
);

const stats = computed(() => {
  const summary = healthStats.value;
  return {
    monitorCount: summary.total,
    items: [
      {
        key: 'alarm',
        label: t('device.taskStatTabAlarm'),
        value: summary.alarm,
        color: '#ff5555',
        status: 'ALARM',
      },
      {
        key: 'warning',
        label: t('device.alarmWarning'),
        value: summary.warning,
        color: '#ff7a1a',
        status: 'WARNING',
      },
      {
        key: 'normal',
        label: t('common.normal'),
        value: summary.normal,
        color: '#333333',
        status: 'NORMAL',
      },
      {
        key: 'stop',
        label: t('device.alarmShutdown'),
        value: summary.stop,
        color: '#333333',
        status: 'STOP',
      },
    ],
  };
});

const displayRows = computed(() => {
  const rows = rawAlarmList.value.filter(
    item => query.level === 'all' || item.levelKey === query.level
  );
  return rows.map((item, index) => {
    const prevItem = rows[index - 1];
    return {
      ...item,
      showObjectTitle: index === 0 || prevItem?.objectId !== item.objectId,
      collapsed: Boolean(collapsedObjectMap.value[item.objectId]),
    };
  });
});
const visibleDisplayRows = computed(() =>
  displayRows.value.filter(item => item.showObjectTitle || !item.collapsed)
);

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
  const date = parseDateValue(dateText);
  if (!date) return '';
  if (type === 'year') return formatDateValue(date, 'YYYY年');
  if (type === 'month') return formatDateValue(date, 'YYYY-MM');
  return formatDateValue(date, 'YYYY-MM-DD');
}
function openHealthStatusDetail(item) {
  if (!item?.status) return;
  const orgNode = resolveOrgNode();
  if (!orgNode.id) {
    showNoticeModal({ title: t('common.orgMissing'), icon: 'none' });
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
    .filter(
      ([, value]) => value !== undefined && value !== null && value !== ''
    )
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join('&');
  uni.navigateTo({
    url: `/pages/device-alarm/device-status-detail?${queryString}`,
  });
}

function ensureEditableAction() {
  if (!isEditMode.value) return true;
  showNoticeModal({ title: t('device.alarmEditFilterLocked'), icon: 'none' });
  return false;
}

function openObjectSelector() {
  if (!ensureEditableAction()) return;
  const orgNode = resolveOrgNode();
  if (!orgNode.id) {
    showNoticeModal({ title: t('common.orgMissing'), icon: 'none' });
    return;
  }
  uni.navigateTo({
    url: `/pages/energy/energy-node-selector?source=equipment&orgId=${encodeURIComponent(orgNode.id)}&orgName=${encodeURIComponent(orgNode.name || '')}&currentNodeId=${encodeURIComponent(query.search_obj.id || '')}`,
  });
}

function consumeObjectSelection() {
  const selection = uni.getStorageSync(NODE_SELECTION_KEY);
  if (!selection) return;
  uni.removeStorageSync(NODE_SELECTION_KEY);

  if (selection.clear) {
    const hadSelection = Boolean(query.search_obj.id || query.search_value);
    query.search_obj = { id: null, type: DEFAULT_NODE_TYPE, name: '' };
    query.search_value = '';
    if (hadSelection) reloadList();
    return;
  }

  if (!selection.id) return;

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
  const text = String(value || '')
    .trim()
    .toUpperCase();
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

function openStatusPicker() {
  if (!ensureEditableAction()) return;
  uni.showActionSheet({
    itemList: statusTabs.map(item => item.label),
    success: ({ tapIndex }) => {
      const selected = statusTabs[tapIndex];
      if (!selected || query.status === selected.key) return;
      query.status = selected.key;
      reloadList();
    },
  });
}

function toggleIncludeChildren() {
  if (!ensureEditableAction()) return;
  query.includeChildren = !query.includeChildren;
  reloadList();
}

function toggleObjectCollapse(objectId) {
  const key = String(objectId || '');
  if (!key) return;
  const nextMap = { ...collapsedObjectMap.value };
  if (nextMap[key]) {
    delete nextMap[key];
  } else {
    nextMap[key] = true;
  }
  collapsedObjectMap.value = nextMap;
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
  return isSameBatchScope(first, item);
}

function normalizeBatchKey(value) {
  return String(value || '').trim();
}

function isSameBatchScope(first, item) {
  return (
    resolveBatchSourceKey(first) === resolveBatchSourceKey(item) &&
    resolveBatchObjectKey(first) === resolveBatchObjectKey(item)
  );
}

function resolveBatchSourceKey(item) {
  return normalizeBatchKey(item?.batchSourceKey || item?.alarmSource);
}

function resolveBatchObjectKey(item) {
  return normalizeBatchKey(item?.batchObjectKey || item?.objectId);
}

function toggleAlarmSelection(item) {
  if (isSelected(item.id)) {
    const nextMap = { ...selectedAlarmMap.value };
    delete nextMap[item.id];
    selectedAlarmMap.value = nextMap;
    return;
  }
  if (!canProcessAlarm(item)) {
    showNoticeModal({ title: t('device.alarmClosedCannotProcess'), icon: 'none' });
    return;
  }
  if (!canSelectForBatch(item)) {
    showNoticeModal({ title: t('device.alarmBatchSourceMismatch'), icon: 'none' });
    return;
  }
  selectedAlarmMap.value = {
    ...selectedAlarmMap.value,
    [item.id]: item,
  };
}

function toggleSelectAll() {
  if (allProcessableSelected.value) {
    clearSelection();
    return;
  }
  const nextMap = {};
  processableRows.value.forEach(item => {
    if (!Object.keys(nextMap).length || canSelectWithMap(item, nextMap)) {
      nextMap[item.id] = item;
    }
  });
  selectedAlarmMap.value = nextMap;
}

function canSelectWithMap(item, selectedMap) {
  const selectedItems = Object.values(selectedMap);
  if (!selectedItems.length) return true;
  const first = selectedItems[0];
  return isSameBatchScope(first, item);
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
    showNoticeModal({ title: t('device.alarmClosedCannotProcess'), icon: 'none' });
    return;
  }
  openAlarmProcess([item]);
}

function batchProcess() {
  if (!selectedCount.value) {
    showNoticeModal({ title: t('device.alarmSelectFirst'), icon: 'none' });
    return;
  }
  const processableItems = Object.values(selectedAlarmMap.value).filter(
    canProcessAlarm
  );
  if (!processableItems.length) {
    showNoticeModal({ title: t('device.alarmClosedCannotProcess'), icon: 'none' });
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
    showNoticeModal({ title: t('device.alarmProcessMissingEvent'), icon: 'none' });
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
    listErrorMessage.value = t('common.orgMissing');
    showNoticeModal({ title: t('common.orgMissing'), icon: 'none' });
    pagingRef.value?.complete(false);
    return;
  }

  const reset = pageNo === 1;
  const targetPageNo = pageNo - 1;
  const range = getPeriodRange(
    dateSelection.value.date,
    dateSelection.value.type
  );
  const startDate = range.startTimestamp;
  const endDate = range.endTimestamp;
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
    uni.showLoading({ title: t('common.loadingMore') });
  }

  try {
    const res = await API.deviceAlarm.getAlarmEventList(params);
    if (currentSeq !== requestSeq) return;
    const pageRows = normalizeAlarmRows(
      extractAlarmRows(res),
      targetPageNo * pageSize
    );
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
    listErrorMessage.value = t('device.alarmLoadFail');
    if (reset) {
      healthStats.value = createDefaultHealthStats();
    }
    showNoticeModal({ title: t('device.alarmLoadFail'), icon: 'none' });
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
    date: payload.text,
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
  const source =
    payload && typeof payload === 'object' ? payload.data || payload : {};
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
  const statusKey = normalizeStatusKey(
    pickFirst(row, ['status', 'processStatus', 'alarmStatus'])
  );
  const alarmSource = normalizeAlarmSourceCode(
    pickFirst(row, ['alarmSource', 'source', 'eventSource'])
  );
  return {
    id: String(idSeed || `${objectMeta.id || 'alarm'}-${index}`),
    objectId: String(objectMeta.id || `unknown-object-${index}`),
    batchObjectKey: String(
      objectMeta.batchId || objectMeta.id || `unknown-object-${index}`
    ),
    objectCode: objectMeta.code,
    objectName: objectMeta.name,
    objectTitle: objectMeta.code
      ? `${objectMeta.code} ${objectMeta.name || objectMeta.code}`
      : objectMeta.name,
    alarmSource,
    alarmSourceLabel: resolveAlarmSourceLabel(alarmSource, t),
    batchSourceKey: alarmSource,
    levelKey: levelMeta.key,
    level: levelMeta.label,
    levelClass: levelMeta.className,
    levelIcon: levelMeta.icon,
    levelColor: levelMeta.color,
    time: formatDateTime(
      pickFirst(row, ['alarmTime', 'eventTime', 'createdDate', 'insertTime'])
    ),
    duration: formatDuration(
      pickFirst(row, [
        'duration',
        'alarmDuration',
        'continueDuration',
        'durationMs',
      ])
    ),
    description: String(
      pickFirst(row, [
        'description',
        'alarmDesc',
        'alarmContent',
        'alarmReason',
        'remark',
      ]) || '--'
    ),
    statusKey,
    statusLabel: STATUS_LABEL_MAP[statusKey] || STATUS_LABEL_MAP.PENDING,
    raw: row,
  };
}

function resolveFactoryObject(row) {
  const objectId = pickFirst(row, [
    'factoryObject.obj.id',
    'obj.id',
    'objId',
    'equipmentId',
    'nodeId',
    'orgId',
    'factoryObject.id',
    'factoryObjectId',
  ]);
  const batchObjectId = pickFirst(row, [
    'factoryObject.id',
    'factoryObjectId',
    'factoryObject.obj.id',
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
    batchId: String(batchObjectId || ''),
    code: String(objectCode || ''),
    name: String(objectName || t('device.alarmUnnamedObject')),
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
  const text = String(normalized || '')
    .trim()
    .toUpperCase();
  if (LEVEL_META_MAP[text]) return text;
  if (text === '1' || text.includes('LEVEL1') || text.includes('一级'))
    return 'LEVEL1';
  if (text === '2' || text.includes('LEVEL2') || text.includes('二级'))
    return 'LEVEL2';
  if (text === '3' || text.includes('LEVEL3') || text.includes('三级'))
    return 'LEVEL3';
  if (text === '4' || text.includes('LEVEL4') || text.includes('四级'))
    return 'LEVEL4';
  return 'LEVEL2';
}

function normalizeStatusKey(statusValue) {
  const value = String(statusValue || '').toUpperCase();
  if (value.includes('PROCESS')) return 'PROCESSING';
  if (
    value.includes('COMPLETE') ||
    value.includes('CLOSE') ||
    value.includes('DONE')
  )
    return 'COMPLETED';
  return 'PENDING';
}

function extractAlarmRows(res) {
  const payload = parseJsonObject(res?.data ?? res);
  const source =
    payload?.data && typeof payload.data === 'object' ? payload.data : payload;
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
  const source =
    payload?.data && typeof payload.data === 'object' ? payload.data : payload;
  if (source && typeof source === 'object') {
    const totalPages = toFiniteNumber(
      source.totalPages ??
        source.pages ??
        source.pageCount ??
        source.pageable?.totalPages
    );
    if (totalPages !== null) return pageNo < totalPages - 1;
    const total = toFiniteNumber(
      source.total ??
        source.totalElements ??
        source.totalCount ??
        source.pageable?.totalElements
    );
    if (total !== null) return (pageNo + 1) * pageSize < total;
    if (typeof source.last === 'boolean') return !source.last;
    if (typeof source.pageable?.last === 'boolean')
      return !source.pageable.last;
  }
  return currentLength >= pageSize;
}

function resolveOrgNode() {
  const userInfo = readStorageObject('userInfo');
  const orgUnit = userInfo?.orgUnit || userInfo?.org || {};
  const orgId =
    pickFirst(userInfo, ['currentOrgId', 'orgId']) ||
    pickFirst(orgUnit, ['id', 'orgId']);
  const orgName =
    pickFirst(userInfo, ['currentOrgName', 'orgName']) ||
    pickFirst(orgUnit, ['name', 'orgName']);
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
    if (
      current === null ||
      current === undefined ||
      typeof current !== 'object'
    ) {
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
  return formatDateValue(value, 'YYYY.MM.DD HH:mm:ss') || String(value);
}

function formatDuration(value) {
  if (value === null || value === undefined || value === '') return '--';
  const numberValue = toFiniteNumber(value);
  if (numberValue === null) return String(value);
  if (numberValue <= 0) return '--';
  const totalSeconds =
    numberValue > 100000
      ? Math.floor(numberValue / 1000)
      : Math.floor(numberValue);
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

/** 对齐 eqtAlarmList(type=stats)：消费统计分析下钻上下文 */
function applyStatAlarmListContext() {
  const cached = uni.getStorageSync(STAT_ALARM_LIST_CONTEXT_KEY);
  if (!cached || typeof cached !== 'object' || !cached.time) return false;
  uni.removeStorageSync(STAT_ALARM_LIST_CONTEXT_KEY);

  const search = cached.search || {};
  if (search.objId != null && search.objId !== '') {
    const name = search.objName || search.objCode || '';
    query.search_obj = {
      id: search.objId,
      type: search.objType || DEFAULT_NODE_TYPE,
      name,
    };
    query.search_value = name;
  }

  if (typeof cached.hasChild === 'boolean') {
    query.includeChildren = cached.hasChild;
  }

  // 统计下钻默认停留在「待处理」
  query.status = 'PENDING';

  const spanId = String(cached.curSpan?.id || 'MONTH').toUpperCase();
  const dateType = STAT_SPAN_TO_DATE_TYPE[spanId] || 'month';
  const baseDate = parseDateValue(cached.currentDate) || new Date();
  dateSelection.value = {
    type: dateType,
    date: formatDateValue(baseDate, 'YYYY-MM-DD'),
  };

  return true;
}

onLoad(async () => {
  applyStatAlarmListContext();
  await nextTick();
  pagingRef.value?.reload();
});
</script>

<style lang="scss" scoped>
.device-alarm-page {
  height: 100vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  background-color: #ffffff;
  font-family: 'PingFang SC', sans-serif;
  box-sizing: border-box;

  .alarm-header {
    width: 100%;
    height: calc(var(--status-bar-height) + 430rpx);
    flex-shrink: 0;
    background: linear-gradient(
      180deg,
      #34a4ff 0%,
      #82ceff 43%,
      #ffffff00 100%
    );
    box-sizing: border-box;
    position: absolute;
    z-index: 1;
    top: 0;
    left: 0;
  }

  .alarm-nav-title {
    color: #111111;
    font-size: 34rpx;
    font-weight: 600;
    line-height: 48rpx;
  }

  .alarm-nav-select {
    display: flex;
    align-items: center;
    width: 300rpx;
    padding: 12rpx 0 12rpx 8rpx;
    box-sizing: border-box;
    max-width: 300rpx;

    &--hover {
      opacity: 0.8;
    }

    &--disabled {
      opacity: 0.58;
    }

    &__icon {
      width: 34rpx;
      height: 34rpx;
      margin-right: 10rpx;
      flex-shrink: 0;
      color: #2f2f2f;
      font-size: 34rpx;
      line-height: 34rpx;
    }

    &__text {
      flex: 1;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      color: #2f2f2f;
      font-size: 28rpx;
    }

    &__arrow {
      flex-shrink: 0;
      margin-left: 8rpx;
    }
  }

  .alarm-content {
    position: relative;
    z-index: 2;
    display: flex;
    flex: 1;
    min-height: 0;
    flex-direction: column;
    top: -24rpx;
    padding: 22rpx 24rpx calc(160rpx + env(safe-area-inset-bottom));
    align-items: stretch;
    gap: 24rpx;
    border-radius: 32rpx 32rpx 0 0;
    background: #ffffff;
    box-shadow: none;

    &__body {
      width: 100%;
      box-sizing: border-box;
      display: flex;
      flex: 1;
      min-height: 0;
      flex-direction: column;
      gap: 0;
    }

    &__scroll {
      flex: 1;
      height: 0;
      min-height: 0;
      overflow: hidden;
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
      gap: 18rpx;
      margin-bottom: 16rpx;
    }

    &__object-title {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16rpx;
    }

    &__object-title--hover {
      opacity: 0.78;
    }

    &__object-name {
      flex: 1;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      color: #2f2f2f;
      font-family: 'PingFang SC', sans-serif;
      font-size: 30rpx;
      font-style: normal;
      font-weight: 600;
      line-height: 44rpx;
    }

    &__object-toggle {
      flex-shrink: 0;
      width: 40rpx;
      height: 40rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      box-sizing: border-box;
      transition: transform 0.2s ease;
      will-change: transform;
    }

    &__object-toggle-icon {
      width: 32rpx;
      height: 32rpx;
      display: block;
    }

    &__object-toggle--collapsed {
      transform: rotate(-180deg);
    }

    // 中文说明：编辑态下选择框置于卡片左侧外部，卡片本身保持白底不被选中态着色。
    &__row {
      display: flex;
      align-items: stretch;
    }

    &__row--editable {
      gap: 16rpx;
    }

    &__selector {
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    &__selector--hover {
      opacity: 0.78;
    }

    &__checkbox-round {
      width: 40rpx;
      height: 40rpx;
      border: 2rpx solid #c8d0da;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #ffffff;
      box-sizing: border-box;
    }

    &__checkbox-round--on {
      border-color: #1677ff;
      background: #1677ff;
    }

    &__card {
      flex: 1;
      min-width: 0;
    }
  }
}
</style>
