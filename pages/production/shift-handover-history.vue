<template>
  <view class="history-page">
    <view class="history-header">
      <custom-nav-bar bg-color="#ffffff" tint-color="#111111" :blur="false">
        <template #center>
          <view class="nav-title" @tap.stop="openLineSelector">
            <text v-if="selectedPath.length" class="nav-prefix">{{ selectedPathPrefix }}</text>
            <text v-if="selectedPathPrefix" class="nav-separator">›</text>
            <text class="nav-current">{{ selectedPathCurrent || t('system.shiftHandoverDefaultLine') }}</text>
          </view>
        </template>
      </custom-nav-bar>

      <view class="date-filter" @tap="changeDateRange">
        <uni-icons type="calendar" size="19" color="#4f5661"></uni-icons>
        <text class="date-text">{{ dateRange.start }}</text>
        <text class="date-mid">{{ t('common.to') }}</text>
        <text class="date-text">{{ dateRange.end }}</text>
        <uni-icons type="bottom" size="13" color="#6c737f"></uni-icons>
      </view>
    </view>

    <scroll-view scroll-y class="history-scroll" :scroll-top="scrollTop">
      <view class="history-content">
        <view class="tabs">
          <view
            v-for="tab in tabs"
            :key="tab.key"
            class="tab-item"
            :class="{ active: activeTab === tab.key }"
            @tap="setActiveTab(tab.key)"
          >
            <text>{{ tab.label }}</text>
          </view>
        </view>

        <template v-if="activeTab === 'stats'">
          <view class="section-card">
            <text class="section-title">{{ t('system.shiftHandoverOverview') }}</text>
            <view class="summary-grid">
              <view v-for="item in overviewCards" :key="item.label" class="summary-card">
                <text class="summary-label">{{ item.label }}</text>
                <text class="summary-value">{{ item.value }}</text>
              </view>
            </view>
          </view>

          <view class="section-card">
            <text class="section-title">{{ t('system.shiftHandoverIndicator') }}</text>
            <view v-if="indicatorGroups.length" class="indicator-list">
              <view v-for="group in indicatorGroups" :key="group.title" class="indicator-panel">
                <text class="panel-title">{{ group.title }}</text>
                <view class="bar-list">
                  <view v-for="row in group.rows" :key="row.name" class="bar-row">
                    <text class="bar-name">{{ row.name }}</text>
                    <view class="bar-track">
                      <view class="bar-fill" :style="{ width: `${row.percent}%` }"></view>
                    </view>
                    <text class="bar-value">{{ row.value }}</text>
                  </view>
                </view>
              </view>
            </view>
            <view v-else class="empty-panel">
              <uni-icons type="list" size="26" color="#b7c2d2"></uni-icons>
              <text>{{ loading ? t('system.shiftHandoverLoadingIndicators') : t('system.shiftHandoverNoIndicators') }}</text>
            </view>
          </view>

          <view class="section-card">
            <text class="section-title">{{ t('system.shiftHandoverStopStats') }}</text>
            <view v-for="block in stopStatBlocks" :key="block.title" class="stat-block">
              <text class="stat-title">{{ block.title }}</text>
              <view class="stack-bar">
                <view
                  v-for="item in block.items"
                  :key="item.name"
                  class="stack-segment"
                  :style="{ width: `${item.percent || 0}%`, background: item.color }"
                >
                  <text v-if="item.value">{{ item.value }}</text>
                </view>
              </view>
              <view class="legend-grid">
                <view v-for="item in block.items" :key="item.name" class="legend-item">
                  <view class="legend-dot" :style="{ background: item.color }"></view>
                  <text>{{ item.name }}：{{ item.value }}（{{ item.percent }}%）</text>
                </view>
              </view>
            </view>

            <view v-if="stopTopGroups.length" class="top-list">
              <view v-for="group in stopTopGroups" :key="group.title" class="indicator-panel">
                <text class="panel-title">{{ group.title }}</text>
                <view class="bar-list">
                  <view v-for="row in group.rows" :key="row.name" class="bar-row">
                    <text class="bar-name">{{ row.name }}</text>
                    <view class="bar-track">
                      <view class="bar-fill" :style="{ width: `${row.percent}%` }"></view>
                    </view>
                    <text class="bar-value">{{ row.value }}</text>
                  </view>
                </view>
              </view>
            </view>
          </view>

          <view class="section-card">
            <text class="section-title">{{ t('system.shiftHandoverShiftSection') }}</text>
            <view v-for="block in shiftStatBlocks" :key="block.title" class="stat-block">
              <text class="stat-title">{{ block.title }}</text>
              <view class="stack-bar">
                <view
                  v-for="item in block.items"
                  :key="item.name"
                  class="stack-segment"
                  :style="{ width: `${item.percent || 0}%`, background: item.color }"
                >
                  <text v-if="item.value">{{ item.value }}</text>
                </view>
              </view>
              <view class="legend-grid">
                <view v-for="item in block.items" :key="item.name" class="legend-item">
                  <view class="legend-dot" :style="{ background: item.color }"></view>
                  <text>{{ item.name }}：{{ item.value }}（{{ item.percent }}%）</text>
                </view>
              </view>
            </view>
          </view>

          <view class="section-card">
            <text class="section-title">{{ t('system.shiftHandoverAbnormalSection') }}</text>
            <view v-for="block in abnormalStatBlocks" :key="block.title" class="stat-block">
              <text class="stat-title">{{ block.title }}</text>
              <view class="stack-bar">
                <view
                  v-for="item in block.items"
                  :key="item.name"
                  class="stack-segment"
                  :style="{ width: `${item.percent || 0}%`, background: item.color }"
                >
                  <text v-if="item.value">{{ item.value }}</text>
                </view>
              </view>
              <view class="legend-grid">
                <view v-for="item in block.items" :key="item.name" class="legend-item">
                  <view class="legend-dot" :style="{ background: item.color }"></view>
                  <text>{{ item.name }}：{{ item.value }}（{{ item.percent }}%）</text>
                </view>
              </view>
            </view>
          </view>
        </template>

        <view v-else class="record-section">
          <shift-record-timeline
            :records="currentRecords"
            :loading="loading"
            :empty-text="t('system.shiftHandoverNoTabData', { tab: activeTabLabel })"
            @action="handleRecordAction"
          />
        </view>
      </view>
    </scroll-view>

    <view class="bottom-bar">
      <view class="bottom-item" @tap="goWorkbench">
        <image class="bottom-icon" src="/static/image/production/shift-handover/workbench.png" mode="aspectFit" />
        <text>{{ t('system.shiftHandoverWorkbench') }}</text>
      </view>
      <view class="bottom-add" @tap="createRecord">
        <uni-icons type="plusempty" size="34" color="#ffffff"></uni-icons>
      </view>
      <view class="bottom-item active">
        <image class="bottom-icon" src="/static/image/production/shift-handover/history-active.png" mode="aspectFit" />
        <text>{{ t('system.shiftHandoverHistory') }}</text>
      </view>
    </view>

    <custom-selector-popup v-model:show="showLinePicker" :title="t('system.shiftHandoverSelectLine')">
      <template #prefix>
        <view class="selector-breadcrumb">
          <text class="selector-crumb" :class="{ active: pickerPath.length === 0 }" @tap="pickerPath = []">{{ t('common.all') }}</text>
          <text v-for="(node, index) in pickerPath" :key="node.id" class="selector-crumb" @tap="backToLevel(index)">
            / {{ node.name }}
          </text>
        </view>
      </template>

      <view v-for="node in currentPickerNodes" :key="node.id" class="selector-row" @tap="selectPickerNode(node)">
        <view class="selector-row-main">
          <text class="selector-row-title">{{ node.name }}</text>
          <text class="selector-row-tip">{{ node.children && node.children.length ? t('system.shiftHandoverDeeper') : t('system.shiftHandoverQueryStats') }}</text>
        </view>
        <uni-icons :type="node.children && node.children.length ? 'right' : 'checkbox-filled'" size="18"
          :color="node.children && node.children.length ? '#98a2b3' : '#1778FD'"></uni-icons>
      </view>
    </custom-selector-popup>

    <custom-date-range-picker
      v-model:show="showDatePicker"
      :title="t('system.shiftHandoverSelectDateRange')"
      :start="dateRange.start"
      :end="dateRange.end"
      min-date="2020-01-01"
      :max-date="datePickerMaxDate"
      @confirm="confirmDateRange"
    />

    <custom-global-modal />
  </view>
</template>

<script setup>
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { userInfoStore } from '@/stores/user.js';
import { showConfirmModal } from '@/utils/modal.js';
import ShiftRecordTimeline from './components/shift-record-timeline.vue';
import CustomDateRangePicker from '@/components/custom-date-range-picker/custom-date-range-picker.vue';
import CustomGlobalModal from '@/components/custom-global-modal/custom-global-modal.vue';
const { t } = useI18n();

// Mose 开发
defineOptions({
  inheritAttrs: false,
});

// 存储与上下文常量
const userStore = userInfoStore();

// 页面基础配置
const tabs = [
  { key: 'stats', label: t('system.shiftHandoverStatsTab') },
  { key: 'stop', label: t('system.shiftHandoverStopTab') },
  { key: 'abnormal', label: t('system.shiftHandoverAbnormalTab') },
  { key: 'shift', label: t('system.shiftHandoverShiftTab') },
];

// 页面状态
const activeTab = ref('stats');
const loading = ref(false);
const scrollTop = ref(0);
const pageQuery = ref({});
const shiftTree = ref(null);
const showLinePicker = ref(false);
const showDatePicker = ref(false);
const pickerPath = ref([]);
const selectedPath = ref([]);
const selectedAreaNode = ref(null);
const selectedNodeId = ref('');
const selectedNodeType = ref('AREA');
const orgId = ref('');
const stopRecords = ref([]);
const abnormalRecords = ref([]);
const shiftRecords = ref([]);
const deletingRecordIds = ref([]);
const indicatorGroups = ref([]);
const countSummary = ref({
  defectNum: 0,
  manuNum: 0,
  stopNum: 0,
  sceneNum: 0,
});
const planQuota = ref({});
const stopCountData = ref({});
const stopTopData = ref({});
const hasShownOnce = ref(false);

const DEFAULT_DATE_RANGE_DAYS = 5;

// 工具函数
const padDatePart = value => String(value).padStart(2, '0');

const formatDateOnly = date => `${date.getFullYear()}-${padDatePart(date.getMonth() + 1)}-${padDatePart(date.getDate())}`;

const addDays = (date, days) => {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
};

const createDefaultDateRange = (baseDate = new Date()) => ({
  start: formatDateOnly(addDays(baseDate, 1 - DEFAULT_DATE_RANGE_DAYS)),
  end: formatDateOnly(baseDate),
});

const dateRange = ref(createDefaultDateRange());

// 派生状态
const activeTabLabel = computed(() => tabs.find(item => item.key === activeTab.value)?.label || '');
const selectedPathPrefix = computed(() => selectedPath.value.slice(0, -1).join(' › '));
const selectedPathCurrent = computed(() => selectedPath.value[selectedPath.value.length - 1] || '');
const datePickerMaxDate = computed(() => formatDateOnly(new Date()));

const currentPickerNodes = computed(() => {
  if (!shiftTree.value) return [];
  if (!pickerPath.value.length) return shiftTree.value.children || [];
  const last = pickerPath.value[pickerPath.value.length - 1];
  return last?.children || [];
});

const overviewCards = computed(() => [
  { label: t('system.shiftHandoverShiftTab'), value: countSummary.value.manuNum || 0 },
  { label: t('system.shiftHandoverStopCountShort'), value: countSummary.value.stopNum || 0 },
  { label: t('system.shiftHandoverDefectCount'), value: countSummary.value.defectNum || 0 },
  { label: t('system.shiftHandoverSceneIssueCount'), value: countSummary.value.sceneNum || 0 },
]);

const currentRecords = computed(() => {
  if (activeTab.value === 'stop') return stopRecords.value;
  if (activeTab.value === 'abnormal') return abnormalRecords.value;
  if (activeTab.value === 'shift') return shiftRecords.value;
  return [];
});

const shiftTeamStats = computed(() => buildStatsFromQuota(planQuota.value.tableKeep, '正常记录'));
const shiftTypeStats = computed(() => buildStatsFromQuota(planQuota.value.tablekeepType, '正常类型'));
const abnormalTeamStats = computed(() => buildStatsFromQuota(planQuota.value.tableAnomaly, '异常记录'));
const abnormalTypeStats = computed(() => buildStatsFromQuota(planQuota.value.tableAnomalyType, '异常类型'));
const stopReasonStats = computed(() => buildStopReasonStats(stopCountData.value));
const stopTopGroups = computed(() => buildStopTopGroups(stopTopData.value));
const shiftStatBlocks = computed(() => [
  { title: t('system.shiftHandoverStatByTeam'), items: shiftTeamStats.value },
  { title: t('system.shiftHandoverStatByShiftType'), items: shiftTypeStats.value },
]);
const abnormalStatBlocks = computed(() => [
  { title: t('system.shiftHandoverStatByTeam'), items: abnormalTeamStats.value },
  { title: t('system.shiftHandoverStatByShiftType'), items: abnormalTypeStats.value },
]);
const stopStatBlocks = computed(() => [
  { title: t('system.shiftHandoverStatByStopReason'), items: stopReasonStats.value },
]);

// 业务函数
const resolveOrgId = () => {
  const info = userStore.userInfo || {};
  return (
    pageQuery.value.orgId ||
    info.currentOrgId ||
    info.orgId ||
    info?.orgUnit?.id ||
    info?.orgUnit?.orgId ||
    info?.orgUnit?.parentId ||
    ''
  );
};

const normalizeTree = node => {
  if (!node) return null;
  return {
    id: node.id,
    name: node.name,
    type: node.type || node.data?.type || 'AREA',
    data: node.data || {},
    root: Boolean(node.root),
    children: Array.isArray(node.children) ? node.children.map(normalizeTree).filter(Boolean) : [],
  };
};

const findFirstLeafPath = node => {
  if (!node) return [];
  const children = node.children || [];
  if (!children.length) return [node];
  for (const child of children) {
    const path = findFirstLeafPath(child);
    if (path.length) return [node, ...path];
  }
  return [node];
};

const findNodePath = (node, targetId, path = []) => {
  if (!node || !targetId) return [];
  const nextPath = node.root ? path : [...path, node];
  if (String(node.id) === String(targetId)) return nextPath;
  for (const child of node.children || []) {
    const childPath = findNodePath(child, targetId, nextPath);
    if (childPath.length) return childPath;
  }
  return [];
};

const decodeJsonParam = value => {
  if (!value) return null;
  try {
    return JSON.parse(decodeURIComponent(value));
  } catch (error) {
    console.warn('[统计与历史] 参数解析失败:', error);
    return null;
  }
};

const formatDateTime = value => {
  if (!value && value !== 0) return t('common.notFilled');
  const time = Number(value);
  const date = Number.isFinite(time) ? new Date(time) : new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hour = String(date.getHours()).padStart(2, '0');
  const minute = String(date.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day} ${hour}:${minute}`;
};

const formatDateLabel = value => {
  if (!value && value !== 0) return t('common.unknownTime');
  const time = Number(value);
  const date = Number.isFinite(time) ? new Date(time) : new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hour = String(date.getHours()).padStart(2, '0');
  const minute = String(date.getMinutes()).padStart(2, '0');
  const second = String(date.getSeconds()).padStart(2, '0');
  return `${month}/${day} ${hour}:${minute}:${second}`;
};

const valueOrFallback = (...values) => {
  for (const value of values) {
    if (value !== undefined && value !== null && value !== '') return value;
  }
  return t('common.notFilled');
};

const pickTime = item => (
  item.start ||
  item.shiftTime ||
  item.handoverTime ||
  item.createTime ||
  item.insertTime ||
  item.updateTime ||
  item.createdDate ||
  item.lastModifiedDate ||
  ''
);

const formatDuration = value => {
  if (value === null || value === undefined || value === '') return t('common.notFilled');
  const num = Number(value);
  if (!Number.isFinite(num)) return String(value);
  const totalSeconds = num >= 1000 && num % 1000 === 0 ? Math.floor(num / 1000) : Math.floor(num);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (days > 0) return `${days}d${hours}h${minutes}m`;
  if (hours > 0) return `${hours}h${minutes}m${seconds}s`;
  if (minutes > 0) return `${minutes}m${seconds}s`;
  return `${seconds}s`;
};

const stopTypeMap = {
  exception: t('system.shiftHandoverStopTypeException'),
  normal: t('system.shiftHandoverStopTypeNormal'),
};

const stopReasonTypeMap = {
  MECHANICS: t('system.shiftHandoverReasonMechanics'),
  ELECTRICAL: t('system.shiftHandoverReasonElectrical'),
  SAFETYEP: t('system.shiftHandoverReasonSafetyep'),
  TECHNOLOGY: t('system.shiftHandoverReasonTechnology'),
};

const getDateTimestamp = (value, endOfDay = false) => {
  const date = new Date(`${value}T${endOfDay ? '23:59:59' : '00:00:00'}`);
  return date.getTime();
};

const buildBaseParams = () => ({
  nodeId: selectedNodeId.value,
  nodeType: selectedNodeType.value || 'AREA',
  isTwoShift: true,
  startDate: String(getDateTimestamp(dateRange.value.start)),
  endDate: String(getDateTimestamp(dateRange.value.end, true)),
});

const buildStatParams = () => ({
  startDate: getDateTimestamp(dateRange.value.start),
  endDate: getDateTimestamp(dateRange.value.end, true),
  orgId: orgId.value,
  nodeId: selectedNodeId.value,
  nodeType: selectedNodeType.value || 'AREA',
});

const mapStopRecord = item => {
  const equipment = item.equipmentDTO || {};
  const log = item.lastBoundManuLog || {};
  const time = pickTime(item);
  const stopType = stopTypeMap[log.stopType] || valueOrFallback(log.stopType);
  return {
    id: `stop-${item.id || time}`,
    rawId: item.id || '',
    type: 'stop',
    raw: item,
    title: t('system.shiftHandoverStopRecordTitle'),
    time: formatDateLabel(time),
    desc: valueOrFallback(equipment.name, equipment.code, item.tagCode),
    operator: valueOrFallback(log.insertMan?.personName, log.insertMan?.name, item.operatorName),
    team: valueOrFallback(item.shiftName, item.teamName, log.shiftName),
    typeName: valueOrFallback(stopType, t('system.shiftHandoverStopRecordTitle')),
    fields: [
      { label: t('system.shiftHandoverFieldStopPosition'), value: valueOrFallback(`${equipment.code || ''} ${equipment.name || ''}`.trim(), item.tagCode) },
      { label: t('system.shiftHandoverFieldStartTime'), value: formatDateTime(item.start || time) },
      { label: t('system.shiftHandoverFieldDuration'), value: formatDuration(item.duration) },
      { label: t('system.shiftHandoverFieldStopType'), value: valueOrFallback(stopType) },
      { label: t('system.shiftHandoverFieldStopReason'), value: stopReasonTypeMap[log.stopReasonType] || valueOrFallback(log.stopReasonType) },
      { label: t('system.shiftHandoverFieldStopRemark'), value: valueOrFallback(log.stopRemark) },
      { label: t('system.shiftHandoverFieldOperator'), value: valueOrFallback(log.insertMan?.personName, log.insertMan?.name, item.operatorName) },
    ],
    actions: [t('system.shiftHandoverSplit'), t('system.shiftHandoverAbnormalAction'), t('system.shiftHandoverNormalAction'), t('system.shiftHandoverView')],
  };
};

const formatRecordType = value => {
  const dict = {
    '1': t('system.shiftHandoverShiftTab'),
    '3': t('system.shiftHandoverAbnormalTab'),
  };
  const key = value !== undefined && value !== null ? String(value) : '';
  return dict[key] || valueOrFallback(value);
};

const mapShiftRecord = item => {
  const person = item.insertMan || item.personInfo || {};
  const time = pickTime(item);
  return {
    id: `shift-${item.id || time}`,
    rawId: item.id || '',
    type: 'shift',
    raw: item,
    title: formatRecordType(item.recordType ?? item.logType),
    time: formatDateLabel(time),
    desc: valueOrFallback(item.log, item.remark, item.shiftRemark, item.content, item.description),
    operator: valueOrFallback(person.personName, person.name, item.personName, item.userName),
    team: valueOrFallback(item.shiftName, item.teamName, item.className),
    typeName: formatRecordType(item.recordType ?? item.logType),
    fields: [
      { label: t('system.shiftHandoverFieldNoteTime'), value: formatDateTime(time) },
      { label: t('system.shiftHandoverFieldNoteType'), value: formatRecordType(item.recordType ?? item.logType) },
      { label: t('system.shiftHandoverFieldNoteContent'), value: valueOrFallback(item.log, item.remark, item.shiftRemark, item.content, item.description) },
    ],
    actions: [t('common.delete'), t('common.edit'), t('system.shiftHandoverView')],
  };
};

const mapAbnormalRecord = item => {
  const equipment = item.exceptionPositionEqtDTO || item.equipmentDTO || {};
  const person = item.insertMan || {};
  const time = pickTime(item);
  return {
    id: `abnormal-${item.id || time}`,
    rawId: item.id || '',
    type: 'abnormal',
    raw: item,
    title: t('system.shiftHandoverAbnormalTab'),
    time: formatDateLabel(time),
    desc: valueOrFallback(item.exceptionDesc, item.log, item.abnormalDesc, item.description, equipment.name),
    operator: valueOrFallback(person.personName, person.name, item.operatorName, item.personName),
    team: valueOrFallback(item.shiftName, item.teamName, item.className),
    typeName: t('system.shiftHandoverAbnormalTab'),
    fields: [
      { label: t('system.shiftHandoverFieldAbnormalTime'), value: formatDateTime(time) },
      { label: t('system.shiftHandoverFieldAbnormalEquipment'), value: valueOrFallback(`${equipment.code || ''} ${equipment.name || ''}`.trim(), equipment.name, equipment.code) },
      { label: t('system.shiftHandoverFieldHasStop'), value: item.exceptionCauseStop ? t('common.yes') : t('common.no') },
    ],
    actions: [t('common.delete'), t('common.edit'), t('system.shiftHandoverView')],
  };
};

const getErrorMessage = error => {
  const payload = error?.data || error?.response?.data || error;
  return payload?.errors?.[0]?.errmsg || payload?.message || payload?.errMsg || '';
};

const getNumericValue = value => {
  const num = Number(value);
  return Number.isFinite(num) ? num : 0;
};

const normalizeIndicators = data => {
  const table = Array.isArray(data?.table) ? data.table : [];
  if (table.length) {
    const groupsMap = new Map();
    table.forEach(item => {
      const title = item?.shiftDisplayKpiName || item?.kpiName || item?.name || t('system.shiftHandoverIndicator');
      const currentRows = groupsMap.get(title) || [];
      currentRows.push({
        name: item?.name || item?.shiftName || t('system.shiftHandoverUnGrouped'),
        value: getNumericValue(item?.value),
        unit: item?.shiftDisplayKpiUnitName || '',
      });
      groupsMap.set(title, currentRows);
    });

    return Array.from(groupsMap.entries()).slice(0, 2).map(([title, rows]) => {
      const avg = getNumericValue(table.find(item => (item?.shiftDisplayKpiName || item?.kpiName || item?.name) === title)?.avg);
      const displayRows = avg
        ? [...rows.slice(0, 3), { name: t('system.shiftHandoverAverage'), value: avg, unit: rows[0]?.unit || '' }]
        : rows.slice(0, 4);
      return {
        title,
        rows: normalizeBarRows(displayRows),
      };
    });
  }

  const series = Array.isArray(data?.series) ? data.series : [];
  if (series.length) {
    const rows = series.slice(0, 4).map(item => ({
      name: item?.name || t('system.shiftHandoverIndicator'),
      value: getNumericValue(Array.isArray(item?.data) ? item.data[item.data.length - 1] : item?.value),
    }));
    return rows.length ? [{ title: t('system.shiftHandoverRawMaterialOutput'), rows: normalizeBarRows(rows) }] : [];
  }

  const rawList = Array.isArray(data?.data)
    ? data.data
    : Array.isArray(data?.list)
      ? data.list
      : Array.isArray(data)
        ? data
        : [];

  const groups = rawList.map(group => {
    const rowsSource = Array.isArray(group?.cards)
      ? group.cards
      : Array.isArray(group?.children)
        ? group.children
        : Array.isArray(group?.data)
          ? group.data
          : [group];

    return {
      title: group?.title || group?.name || group?.areaName || t('system.shiftHandoverRawMaterialOutput'),
      rows: normalizeBarRows(rowsSource.slice(0, 4).map(item => ({
        name: item?.title || item?.project || item?.name || item?.kpiName || t('system.shiftHandoverFallbackQuotaName'),
        value: getNumericValue(item?.currentValue ?? item?.value ?? item?.current ?? item?.currentShiftValue),
      }))),
    };
  }).filter(group => group.rows.length);

  return groups.slice(0, 2);
};

const normalizeBarRows = rows => {
  const maxValue = Math.max(...rows.map(item => item.value), 1);
  const filledRows = rows.length ? rows : [];
  return filledRows.map(item => ({
    ...item,
    value: item.value || 0,
    percent: Math.max(4, Math.round(((item.value || 0) / maxValue) * 100)),
  }));
};

const buildStats = (records, getKey) => {
  const counts = new Map();
  records.forEach(item => {
    const key = getKey(item);
    counts.set(key, (counts.get(key) || 0) + 1);
  });

  const entries = Array.from(counts.entries()).slice(0, 3);
  const source = entries.length ? entries : [[t('system.shiftHandoverShiftA'), 0], [t('system.shiftHandoverShiftB'), 0], [t('system.shiftHandoverShiftC'), 0]];
  const total = source.reduce((sum, [, count]) => sum + count, 0);
  const colors = ['#ff7d2a', '#6c68e8', '#5a86f8'];

  return source.map(([name, value], index) => ({
    name,
    value,
    percent: total ? Math.round((value / total) * 100) : 0,
    color: colors[index % colors.length],
  }));
};

const statColors = ['#ff7d2a', '#6c68e8', '#5a86f8', '#33b786', '#f2b84b'];

const reasonTypeMap = {
  MECHANICS: t('system.shiftHandoverReasonMechanics'),
  ELECTRICAL: t('system.shiftHandoverReasonElectrical'),
  SAFETYEP: t('system.shiftHandoverReasonSafetyep'),
  TECHNOLOGY: t('system.shiftHandoverReasonTechnology'),
};

const getQuotaName = item => valueOrFallback(
  item?.name,
  item?.shiftName,
  item?.teamName,
  item?.typeName,
  item?.logTypeName,
  item?.shiftDisplayKpiName
);

const getQuotaValue = item => getNumericValue(
  item?.value ??
  item?.count ??
  item?.num ??
  item?.size ??
  item?.manufacturingLogSize ??
  item?.manufacturingLogAnomalySize
);

const buildStatsFromEntries = entries => {
  const filtered = entries
    .filter(([name, value]) => name && name !== t('common.notFilled') && Number.isFinite(Number(value)) && Number(value) > 0)
    .slice(0, 5);
  const source = filtered.length ? filtered : [[t('system.shiftHandoverShiftA'), 0], [t('system.shiftHandoverShiftB'), 0], [t('system.shiftHandoverShiftC'), 0]];
  const total = source.reduce((sum, [, value]) => sum + getNumericValue(value), 0);

  return source.map(([name, value], index) => {
    const numericValue = getNumericValue(value);
    return {
      name,
      value: numericValue,
      percent: total ? Math.round((numericValue / total) * 100) : 0,
      color: statColors[index % statColors.length],
    };
  });
};

const buildStatsFromQuota = (value, fallbackName) => {
  if (Array.isArray(value)) {
    return buildStatsFromEntries(value.map(item => [getQuotaName(item) || fallbackName, getQuotaValue(item)]));
  }

  if (value && typeof value === 'object') {
    return buildStatsFromEntries(Object.entries(value));
  }

  return buildStatsFromEntries([]);
};

const buildStopReasonStats = data => {
  const entries = [];
  Object.entries(data?.exception || {}).forEach(([key, value]) => {
    entries.push([`${t('system.shiftHandoverAbnormalPrefix')}${reasonTypeMap[key] || key}`, value]);
  });
  Object.entries(data?.normal || {}).forEach(([key, value]) => {
    entries.push([`${t('system.shiftHandoverNormalPrefix')}${reasonTypeMap[key] || key}`, value]);
  });
  return buildStatsFromEntries(entries);
};

const formatStopTopName = key => {
  const match = String(key).match(/^\[([^\]]+)\]([^\]]+)/);
  if (match) return `${match[1]} ${match[2]}`.trim();
  return String(key).split(']').filter(Boolean).slice(0, 2).join(' ');
};

const sumObjectValues = value => Object.values(value || {}).reduce((sum, item) => sum + getNumericValue(item), 0);

const buildStopTopGroupRows = value => normalizeBarRows(
  Object.entries(value || {})
    .map(([key, reasonMap]) => ({
      name: formatStopTopName(key),
      value: sumObjectValues(reasonMap),
    }))
    .filter(item => item.value > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, 5)
);

const buildStopTopGroups = data => [
  { title: t('system.shiftHandoverStopTopException'), rows: buildStopTopGroupRows(data?.exception) },
  { title: t('system.shiftHandoverStopTopNormal'), rows: buildStopTopGroupRows(data?.normal) },
].filter(group => group.rows.length);

const loadTree = async () => {
  if (!orgId.value) return;
  try {
    const res = await uni.$API.shiftHandover.getShiftTree(orgId.value);
    if (res?.status === 'success' && res.data) {
      shiftTree.value = normalizeTree(res.data);
      const queryPath = findNodePath(shiftTree.value, selectedNodeId.value);
      if (queryPath.length) {
        await selectPickerPath(queryPath, false);
        return;
      }
      if (selectedNodeId.value && selectedAreaNode.value?.id) return;
      const defaultPath = findFirstLeafPath(shiftTree.value).slice(1);
      if (defaultPath.length) await selectPickerPath(defaultPath, false);
    }
  } catch (error) {
    console.error('[统计与历史] 加载班组排班树失败:', error);
  }
};

const loadData = async () => {
  if (!selectedNodeId.value) return;
  loading.value = true;
  try {
    const statParams = buildStatParams();
    const [stopRes, shiftRes, abnormalRes, countRes, quotaRes, stopCountRes, stopTopRes] = await Promise.all([
      uni.$API.shiftHandover.getStopList({ ...buildBaseParams(), isPaged: false }),
      uni.$API.shiftHandover.getShiftList({ ...buildBaseParams(), logType: '1', isPaged: true, pageNumber: 1, pageSize: 50 }),
      uni.$API.shiftHandover.getShiftList({ ...buildBaseParams(), logType: '3', isPaged: true, pageNumber: 1, pageSize: 50 }),
      uni.$API.shiftHandover.getHandoverCountNum(statParams),
      uni.$API.shiftHandover.getPlanThingsQuota(statParams),
      uni.$API.shiftHandover.getStopCount(statParams),
      uni.$API.shiftHandover.getStopTop(statParams),
    ]);

    stopRecords.value = Array.isArray(stopRes?.data) ? stopRes.data.map(mapStopRecord) : [];
    shiftRecords.value = Array.isArray(shiftRes?.data) ? shiftRes.data.map(mapShiftRecord) : [];
    abnormalRecords.value = Array.isArray(abnormalRes?.data) ? abnormalRes.data.map(mapAbnormalRecord) : [];
    countSummary.value = {
      defectNum: getNumericValue(countRes?.data?.defectNum),
      manuNum: getNumericValue(countRes?.data?.manuNum),
      stopNum: getNumericValue(countRes?.data?.stopNum),
      sceneNum: getNumericValue(countRes?.data?.sceneNum),
    };
    planQuota.value = quotaRes?.data || {};
    stopCountData.value = stopCountRes?.data || {};
    stopTopData.value = stopTopRes?.data || {};
    indicatorGroups.value = normalizeIndicators(planQuota.value);
  } catch (error) {
    console.error('[统计与历史] 加载统计数据失败:', error);
    uni.showToast({ title: t('system.shiftHandoverLoadStatsFail'), icon: 'none' });
  } finally {
    loading.value = false;
  }
};

const selectPickerPath = async (path, shouldLoad = true) => {
  if (!path.length) return;
  const leaf = path[path.length - 1];
  selectedNodeId.value = leaf.id;
  selectedNodeType.value = leaf.type || 'AREA';
  selectedAreaNode.value = leaf;
  selectedPath.value = path.map(item => item.name);
  pickerPath.value = path.slice(0, Math.max(path.length - 1, 0));
  showLinePicker.value = false;
  if (shouldLoad) await loadData();
};

const openLineSelector = () => {
  showLinePicker.value = true;
};

const closeLineSelector = () => {
  showLinePicker.value = false;
};

const backToLevel = index => {
  pickerPath.value = pickerPath.value.slice(0, index + 1);
};

const selectPickerNode = async node => {
  const nextPath = [...pickerPath.value, node];
  if (node.children && node.children.length) {
    pickerPath.value = nextPath;
    return;
  }
  await selectPickerPath(nextPath);
};

const setActiveTab = key => {
  activeTab.value = key;
  scrollTop.value = scrollTop.value === 0 ? 1 : 0;
};

const changeDateRange = () => {
  showDatePicker.value = true;
};

const confirmDateRange = async range => {
  dateRange.value = {
    start: range.start,
    end: range.end,
  };
  await loadData();
};

const removeDeletingRecordId = id => {
  deletingRecordIds.value = deletingRecordIds.value.filter(item => item !== id);
};

const deleteManufacturingRecord = async record => {
  const recordId = String(record.rawId || record.raw?.id || '');
  if (!recordId) {
    uni.showToast({ title: t('system.shiftHandoverNoRecordId'), icon: 'none' });
    return;
  }
  if (deletingRecordIds.value.includes(recordId)) return;
  const recordName = record.type === 'shift' ? t('system.shiftHandoverShiftTab') : t('system.shiftHandoverAbnormalTab');

  const res = await showConfirmModal({
    title: t('common.confirmDelete'),
    content: t('system.shiftHandoverDeleteConfirm', { recordName }),
    cancelText: t('common.cancel'),
    confirmText: t('common.delete'),
    confirmColor: '#e5484d',
  });
  if (!res.confirm) return;

  deletingRecordIds.value = [...deletingRecordIds.value, recordId];
  uni.showLoading({ title: t('common.deleting'), mask: true });
  try {
    await uni.$API.shiftHandover.deleteManufacturingLog(recordId);
    uni.hideLoading();
    uni.showToast({ title: t('common.deleteSuccess'), icon: 'success' });
    await loadData();
  } catch (error) {
    console.error(`[统计与历史] 删除${recordName}失败:`, error);
    uni.hideLoading();
    uni.showToast({ title: getErrorMessage(error) || t('common.deleteFail'), icon: 'none' });
  } finally {
    removeDeletingRecordId(recordId);
  }
};

const editAbnormalRecord = record => {
  if (!orgId.value) {
    uni.showToast({ title: t('system.shiftHandoverNoOrg'), icon: 'none' });
    return;
  }
  uni.setStorageSync('abnormalReportEditRecord', {
    record: record.raw || {},
    path: selectedPath.value,
  });
  uni.navigateTo({
    url: `/pages/production/abnormal-report-create?mode=edit&id=${record.rawId || ''}&orgId=${orgId.value}`,
  });
};

const editShiftRecord = record => {
  if (!orgId.value) {
    uni.showToast({ title: t('system.shiftHandoverNoOrg'), icon: 'none' });
    return;
  }
  uni.setStorageSync('manufacturingLogEditRecord', {
    record: record.raw || {},
    path: selectedPath.value,
  });
  uni.navigateTo({
    url: `/pages/production/manufacturing-log-create?mode=edit&id=${record.rawId || ''}&orgId=${orgId.value}`,
  });
};

const handleRecordAction = async (record, action) => {
  if (record.type === 'stop' && action === t('system.shiftHandoverSplit')) {
    goStopSplitPage(record);
    return;
  }

  if (record.type === 'stop' && action === t('system.shiftHandoverView')) {
    goStopViewPage(record);
    return;
  }

  if (record.type === 'stop' && (action === t('system.shiftHandoverNormalAction') || action === t('system.shiftHandoverAbnormalAction'))) {
    goStopRecordPage(record, action);
    return;
  }
  if ((record.type === 'abnormal' || record.type === 'shift') && action === t('common.delete')) {
    await deleteManufacturingRecord(record);
    return;
  }
  if (record.type === 'abnormal' && action === t('common.edit')) {
    editAbnormalRecord(record);
    return;
  }
  if (record.type === 'abnormal' && action === t('system.shiftHandoverView')) {
    goAbnormalViewPage(record);
    return;
  }
  if (record.type === 'shift' && action === t('common.edit')) {
    editShiftRecord(record);
    return;
  }
  if (record.type === 'shift' && action === t('system.shiftHandoverView')) {
    goShiftViewPage(record);
    return;
  }
  uni.showToast({ title: `${action}功能待接入`, icon: 'none' });
};

const goStopRecordPage = (record, action) => {
  if (!orgId.value) {
    uni.showToast({ title: t('system.shiftHandoverNoOrg'), icon: 'none' });
    return;
  }

  const storageKey = `stopRecordCreate:${Date.now()}`;
  uni.setStorageSync(storageKey, {
    record: record.raw || {},
    area: selectedAreaNode.value || {},
    path: selectedPath.value,
  });

  const query = {
    type: action === t('system.shiftHandoverNormalAction') ? 'normal' : 'exception',
    orgId: orgId.value,
    nodeId: selectedNodeId.value,
    nodeType: selectedNodeType.value || 'AREA',
    storageKey,
  };
  const queryString = Object.entries(query)
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join('&');

  uni.navigateTo({
    url: `/pages/production/stop-record-create?${queryString}`,
  });
};

const goStopSplitPage = record => {
  if (!orgId.value) {
    uni.showToast({ title: t('system.shiftHandoverNoOrg'), icon: 'none' });
    return;
  }

  const storageKey = `stopRecordSplit:${Date.now()}`;
  uni.setStorageSync(storageKey, {
    record: record.raw || {},
    area: selectedAreaNode.value || {},
    path: selectedPath.value,
  });

  const query = {
    orgId: orgId.value,
    nodeId: selectedNodeId.value,
    nodeType: selectedNodeType.value || 'AREA',
    storageKey,
  };
  const queryString = Object.entries(query)
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join('&');

  uni.navigateTo({
    url: `/pages/production/stop-record-split?${queryString}`,
  });
};

const goStopViewPage = record => {
  if (!orgId.value) {
    uni.showToast({ title: t('system.shiftHandoverNoOrg'), icon: 'none' });
    return;
  }

  const storageKey = `stopRecordView:${Date.now()}`;
  uni.setStorageSync(storageKey, {
    record: record.raw || {},
    area: selectedAreaNode.value || {},
    path: selectedPath.value,
  });

  const query = {
    orgId: orgId.value,
    nodeId: selectedNodeId.value,
    nodeType: selectedNodeType.value || 'AREA',
    storageKey,
  };
  const queryString = Object.entries(query)
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join('&');

  uni.navigateTo({
    url: `/pages/production/stop-record-view?${queryString}`,
  });
};

const goShiftViewPage = record => {
  if (!orgId.value) {
    uni.showToast({ title: t('system.shiftHandoverNoOrg'), icon: 'none' });
    return;
  }

  const storageKey = `manufacturingLogView:${Date.now()}`;
  uni.setStorageSync(storageKey, {
    record: record.raw || {},
    path: selectedPath.value,
  });

  const queryString = Object.entries({
    orgId: orgId.value,
    storageKey,
  })
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join('&');

  uni.navigateTo({
    url: `/pages/production/manufacturing-log-view?${queryString}`,
  });
};

const goAbnormalViewPage = record => {
  if (!orgId.value) {
    uni.showToast({ title: t('system.shiftHandoverNoOrg'), icon: 'none' });
    return;
  }

  const storageKey = `abnormalReportView:${Date.now()}`;
  uni.setStorageSync(storageKey, {
    record: record.raw || {},
    path: selectedPath.value,
  });

  const queryString = Object.entries({
    orgId: orgId.value,
    storageKey,
  })
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join('&');

  uni.navigateTo({
    url: `/pages/production/abnormal-report-view?${queryString}`,
  });
};

const createRecord = () => {
  if (!selectedNodeId.value || !selectedAreaNode.value) {
    uni.showToast({ title: t('system.shiftHandoverChooseSection'), icon: 'none' });
    return;
  }
  const query = {
    orgId: orgId.value,
    area: encodeURIComponent(JSON.stringify(selectedAreaNode.value)),
    path: encodeURIComponent(JSON.stringify(selectedPath.value)),
  };
  const queryString = Object.entries(query).map(([key, value]) => `${key}=${value}`).join('&');
  uni.showActionSheet({
    itemList: [t('system.shiftHandoverAbnormalTab'), t('system.shiftHandoverShiftTab')],
    success: res => {
      const targetUrl = res.tapIndex === 0
        ? '/pages/production/abnormal-report-create'
        : '/pages/production/manufacturing-log-create';
      uni.navigateTo({ url: `${targetUrl}?${queryString}` });
    },
  });
};

const goWorkbench = () => {
  uni.navigateBack({
    delta: 1,
    fail: () => {
      uni.redirectTo({ url: '/pages/production/shift-handover' });
    },
  });
};

// 生命周期
onLoad(async options => {
  pageQuery.value = options || {};
  orgId.value = resolveOrgId();

  const area = decodeJsonParam(pageQuery.value.area);
  const path = decodeJsonParam(pageQuery.value.path);
  selectedNodeId.value = pageQuery.value.nodeId || '';
  selectedNodeType.value = pageQuery.value.nodeType || 'AREA';
  if (area?.id) {
    selectedAreaNode.value = area;
    selectedNodeId.value = selectedNodeId.value || area.id;
    selectedNodeType.value = pageQuery.value.nodeType || area.type || 'AREA';
  }
  if (Array.isArray(path)) selectedPath.value = path;

  await loadTree();
  await loadData();
});

onShow(() => {
  if (!hasShownOnce.value) {
    hasShownOnce.value = true;
    return;
  }

  const shouldRefresh = uni.getStorageSync('manufacturingLogCreated');
  if (shouldRefresh) {
    uni.removeStorageSync('manufacturingLogCreated');
  }
  if (selectedNodeId.value && !loading.value) {
    loadData();
  }
});
</script>

<style lang="scss" scoped>
.history-page {
  --history-header-height: calc(var(--status-bar-height, 44px) + 176rpx);
  --history-bottom-height: calc(112rpx + env(safe-area-inset-bottom));
  position: relative;
  min-height: 100vh;
  overflow: hidden;
  background: #f5f5f5;
  color: #2f2f2f;
  font-family: "PingFang SC", sans-serif;
}

.history-header {
  position: fixed;
  top: 0;
  right: 0;
  left: 0;
  z-index: 20;
  height: var(--history-header-height);
  background: #ffffff;
}

.nav-title {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 0;
  width: 100%;
  gap: 10rpx;
  color: #40444c;
  font-size: 28rpx;
  line-height: 44rpx;
}

.nav-prefix,
.nav-current {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.nav-prefix {
  max-width: 300rpx;
}

.nav-current {
  max-width: 156rpx;
  font-weight: 600;
}

.nav-separator {
  flex: 0 0 auto;
  color: #7a818c;
}

.date-filter {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto minmax(0, 1fr) auto;
  align-items: center;
  column-gap: 28rpx;
  height: 80rpx;
  padding: 0 32rpx;
  color: #4f5661;
  font-size: 28rpx;
  line-height: 40rpx;
  box-sizing: border-box;
}

.date-text,
.date-mid {
  text-align: center;
}

.history-scroll {
  position: fixed;
  top: var(--history-header-height);
  right: 0;
  bottom: var(--history-bottom-height);
  left: 0;
  height: auto;
  box-sizing: border-box;
}

.history-content {
  min-height: 100%;
  box-sizing: border-box;
  padding: 24rpx 24rpx 32rpx;
}

.tabs {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  align-items: center;
  column-gap: 20rpx;
  margin-bottom: 24rpx;
}

.tab-item {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 0;
  height: 56rpx;
  border-radius: 999rpx;
  color: #4a4f57;
  font-size: 24rpx;
  line-height: 34rpx;
}

.tab-item text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tab-item.active {
  background: #e5f1ff;
  color: #1778fd;
}

.section-card {
  width: 100%;
  box-sizing: border-box;
  margin-bottom: 24rpx;
  padding: 24rpx;
  border-radius: 16rpx;
  background: #ffffff;
}

.section-title {
  display: block;
  color: #2f2f2f;
  font-size: 28rpx;
  font-weight: 600;
  line-height: 44rpx;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16rpx;
  margin-top: 18rpx;
}

.summary-card {
  min-height: 124rpx;
  padding: 20rpx 22rpx;
  box-sizing: border-box;
  border: 1rpx solid rgba(20, 86, 240, 0.08);
  border-radius: 10rpx;
  background: linear-gradient(180deg, rgba(22, 119, 255, 0.08) 0%, rgba(255, 255, 255, 0.14) 100%);
}

.summary-label {
  display: block;
  color: #4f5661;
  font-size: 26rpx;
  line-height: 36rpx;
}

.summary-value {
  display: block;
  margin-top: 10rpx;
  color: #2f2f2f;
  font-size: 34rpx;
  font-weight: 600;
  line-height: 42rpx;
}

.indicator-list {
  margin-top: 18rpx;
}

.indicator-panel {
  margin-bottom: 24rpx;
  padding: 24rpx;
  border-radius: 12rpx;
  background: #f4f7fb;
}

.indicator-panel:last-child {
  margin-bottom: 0;
}

.panel-title {
  display: block;
  color: #3d4757;
  font-size: 28rpx;
  line-height: 40rpx;
}

.bar-list {
  margin-top: 18rpx;
}

.bar-row {
  display: grid;
  grid-template-columns: minmax(0, 184rpx) minmax(0, 1fr) auto;
  align-items: center;
  column-gap: 14rpx;
  min-height: 48rpx;
}

.bar-name {
  min-width: 0;
  overflow: hidden;
  display: -webkit-box;
  line-clamp: 2;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  color: #4f5661;
  font-size: 24rpx;
  line-height: 30rpx;
}

.bar-track {
  position: relative;
  height: 16rpx;
  overflow: hidden;
  background: #d8e4f6;
}

.bar-fill {
  height: 100%;
  background: linear-gradient(90deg, #58b7ff 0%, #1778fd 100%);
}

.bar-value {
  min-width: 48rpx;
  color: #747b87;
  font-size: 24rpx;
  line-height: 34rpx;
}

.stat-block {
  margin-top: 28rpx;
}

.stat-title {
  display: block;
  color: #3d4757;
  font-size: 28rpx;
  font-weight: 600;
  line-height: 40rpx;
}

.stack-bar {
  display: flex;
  width: 100%;
  height: 32rpx;
  margin-top: 16rpx;
  overflow: hidden;
  border-radius: 10rpx;
  background: #edf1f7;
}

.stack-segment {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 0;
  color: #ffffff;
  font-size: 24rpx;
  line-height: 32rpx;
}

.legend-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12rpx 24rpx;
  margin-top: 18rpx;
  padding: 0 34rpx;
  box-sizing: border-box;
}

.legend-item {
  display: flex;
  align-items: flex-start;
  min-width: 0;
  gap: 10rpx;
  color: #5f6673;
  font-size: 22rpx;
  line-height: 30rpx;
}

.legend-item text {
  min-width: 0;
  white-space: normal;
  word-break: break-word;
}

.legend-dot {
  flex: 0 0 auto;
  width: 16rpx;
  height: 16rpx;
  margin-top: 7rpx;
}

.record-section {
  min-height: 720rpx;
}

.empty-panel {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 240rpx;
  gap: 18rpx;
  color: #8b95a5;
  font-size: 26rpx;
}

.record-empty {
  min-height: 560rpx;
}

.bottom-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 30;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  min-height: 122rpx;
  height: var(--history-bottom-height);
  padding: 0 48rpx env(safe-area-inset-bottom);
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 -1rpx 12rpx rgba(31, 45, 61, 0.08);
}

.bottom-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #5f6673;
  font-size: 22rpx;
  line-height: 32rpx;
}

.bottom-item.active {
  color: #1778fd;
}

.bottom-icon {
  width: 24px;
  height: 24px;
  margin-bottom: 8rpx;
}

.bottom-add {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 96rpx;
  height: 96rpx;
  justify-self: center;
  border-radius: 50%;
  background: #1778fd;
  box-shadow: 0 8rpx 18rpx rgba(23, 120, 253, 0.34);
}

.selector-breadcrumb {
  display: flex;
  flex-wrap: wrap;
  gap: 10rpx;
  margin-top: 24rpx;
  color: #667085;
  font-size: 24rpx;
}

.selector-crumb.active {
  color: #1778fd;
}

.selector-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20rpx;
  min-height: 96rpx;
  border-bottom: 1rpx solid #edf0f5;
}

.selector-row-main {
  min-width: 0;
}

.selector-row-title,
.selector-row-tip {
  display: block;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.selector-row-title {
  color: #303744;
  font-size: 28rpx;
  line-height: 40rpx;
}

.selector-row-tip {
  margin-top: 4rpx;
  color: #98a2b3;
  font-size: 22rpx;
  line-height: 30rpx;
}
</style>
