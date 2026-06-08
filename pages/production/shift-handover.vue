<template>
  <view class="shift-handover-page">
    <view class="page-header app-gradient-header">
      <custom-nav-bar :title="pageTitle" tint-color="#ffffff" :blur="false" />

      <view class="line-selector" @tap="openLineSelector">
        <text v-if="selectedPath.length" class="line-path">
          <text v-if="selectedPathPrefix" class="line-path-prefix">{{ selectedPathPrefix }} › </text>
          <text class="line-path-current">{{ selectedPathCurrent }}</text>
        </text>
        <text v-else class="line-placeholder">请选择生产线 / 制备名称</text>
        <uni-icons type="bottom" size="12" color="#ffffff"></uni-icons>
      </view>
    </view>

    <scroll-view scroll-y class="page-scroll" @scrolltolower="loadMoreActivities">
      <view class="content">
        <view class="overview-card">
          <view class="card-title-row">
            <text class="card-title">本班概况</text>
            <text v-if="hasSelectedLine" class="card-subtitle">{{ currentLineLabel }}</text>
          </view>

          <view v-if="hasSelectedLine" class="summary-grid">
            <view v-for="item in summaryCards" :key="item.label" class="summary-item">
              <text class="summary-label">{{ item.label }}</text>
              <text class="summary-value">{{ item.value }}</text>
            </view>
          </view>

          <view v-else class="empty-summary">
            <text class="empty-text">选择制备名称后显示本班概况</text>
          </view>

          <view class="indicator-link" :class="{ disabled: !hasSelectedLine }" @tap="goIndicator">
            <view class="indicator-left">
              <image class="indicator-time-icon" src="/static/image/production/shift-handover/time.png"
                mode="aspectFit" />
              <text>近两班生产指标</text>
            </view>
            <view class="indicator-action">
              <text>{{ hasSelectedLine ? '去查看' : '待选择' }}</text>
              <uni-icons type="right" size="13" :color="hasSelectedLine ? '#1778FD' : '#b8c1d1'"></uni-icons>
            </view>
          </view>
        </view>

        <view class="activity-card">
          <view class="card-title-row">
            <text class="card-title">运行动态</text>
            <text v-if="recordsLoading" class="card-subtitle">加载中</text>
          </view>

          <view class="activity-tabs">
            <view v-for="tab in activityTabs" :key="tab.key" class="activity-tab"
              :class="{ active: activeTab === tab.key }" @tap="activeTab = tab.key">
              <text>{{ tab.label }}</text>
            </view>
          </view>

          <view v-if="filteredActivities.length" class="timeline">
            <view v-for="record in filteredActivities" :key="record.id" class="timeline-item">
              <view class="timeline-marker" :class="record.markerType || record.type"></view>
              <view class="timeline-content">
                <view class="record-head">
                  <text class="record-time">{{ record.dateLabel }}</text>
                  <text class="record-title">{{ record.title }}</text>
                </view>

                <view class="record-detail">
                  <view v-for="field in record.fields" :key="field.label" class="detail-row"
                    :class="{ 'detail-row-stack': isStackDetailField(field) }">
                    <text class="detail-label">{{ field.label }}</text>
                    <text class="detail-value">{{ field.value }}</text>
                  </view>
                </view>

                <view v-if="record.actions && record.actions.length" class="tag-row">
                  <view v-for="action in record.actions" :key="action" class="record-tag"
                    :class="{ disabled: isRecordDeleting(record) }" @tap.stop="handleRecordAction(record, action)">
                    {{ action }}
                  </view>
                </view>
              </view>
            </view>
          </view>

          <view v-else class="empty-activity">
            <uni-icons :type="hasSelectedLine ? 'compose' : 'list'" size="28" color="#b7c2d2"></uni-icons>
            <text>{{ emptyActivityText }}</text>
          </view>

          <view v-if="hasSelectedLine && filteredActivities.length" class="load-more">
            <text>{{ loadMoreText }}</text>
          </view>
        </view>
      </view>
    </scroll-view>

    <view class="bottom-bar">
      <view class="bottom-item active">
        <image class="bottom-icon" src="/static/image/production/shift-handover/workbench-active.png"
          mode="aspectFit" />
        <text>当班工作台</text>
      </view>
      <view class="bottom-add" @tap="createRecord">
        <uni-icons type="plusempty" size="34" color="#ffffff"></uni-icons>
      </view>
      <view class="bottom-item" @tap="goHistory">
        <image class="bottom-icon" src="/static/image/production/shift-handover/history.png" mode="aspectFit" />
        <text>统计与历史</text>
      </view>
    </view>

    <custom-selector-popup v-model:show="showLinePicker" title="选择生产线">
      <template #prefix>
        <view class="selector-breadcrumb">
          <text class="selector-crumb" :class="{ active: pickerPath.length === 0 }" @tap="resetPicker">
            全部
          </text>
          <text v-for="(node, index) in pickerPath" :key="node.id" class="selector-crumb" @tap="backToLevel(index)">
            / {{ node.name }}
          </text>
        </view>
      </template>

      <view v-for="node in currentPickerNodes" :key="node.id" class="selector-row" @tap="selectPickerNode(node)">
        <view class="selector-row-main">
          <text class="selector-row-title">{{ node.name }}</text>
          <text v-if="node.children && node.children.length" class="selector-row-tip">继续选择下一级</text>
          <text v-else class="selector-row-tip">点击查询当班数据</text>
        </view>
        <uni-icons :type="node.children && node.children.length ? 'right' : 'checkbox-filled'" size="18"
          :color="node.children && node.children.length ? '#98a2b3' : '#1778FD'"></uni-icons>
      </view>
    </custom-selector-popup>

    <view v-if="treeLoading || recordsLoading" class="loading-mask">
      <view class="loading-panel">
        <uni-icons type="spinner-cycle" size="24" color="#1778FD"></uni-icons>
        <text>{{ treeLoading ? '加载组织树中' : '加载记录中' }}</text>
      </view>
    </view>

    <custom-global-modal />
  </view>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import { userInfoStore } from '@/stores/user.js';
import { showConfirmModal } from '@/utils/modal.js';
import CustomGlobalModal from '@/components/custom-global-modal/custom-global-modal.vue';

// Mose 开发
// 存储与上下文常量
const userStore = userInfoStore();

// 页面状态
const shiftTree = ref(null);
const showLinePicker = ref(false);
const pickerPath = ref([]);

// 工具函数
const isStackDetailField = field => {
  const label = `${field?.label || ''}`.trim();
  if (!label) return false;
  return (
    label === '停机持续时间' ||
    label === '停机时长' ||
    label === '停机时间' ||
    label === '停机开始时间' ||
    label === '停机结束时间'
  );
};

// 页面状态
const selectedPath = ref([]);
const selectedAreaNode = ref(null);
const selectedNodeId = ref('');
const selectedNodeType = ref('AREA');
const pageTitle = ref('交接班');
const activeTab = ref('all');
const treeLoading = ref(false);
const recordsLoading = ref(false);
const recordsLoadingMore = ref(false);
const stopRecords = ref([]);
const abnormalRecords = ref([]); // 异常填报列表接口待确认，先保留占位
const shiftRecords = ref([]);
const deletingRecordIds = ref([]);
const recordPageSize = 10;
const hasShownOnce = ref(false);

// 分页状态工厂
const createPageState = () => ({
  pageNumber: 1,
  pageSize: recordPageSize,
  hasMore: true,
  total: 0,
});

const recordPages = ref({
  stop: createPageState(),
  abnormal: createPageState(),
  shift: createPageState(),
});

// 页面标签配置
const activityTabs = [
  { key: 'all', label: '全部' },
  { key: 'stop', label: '停机记录' },
  { key: 'abnormal', label: '异常填报' },
  { key: 'shift', label: '生产记事' },
];

// 派生状态
const hasSelectedLine = computed(() => Boolean(selectedNodeId.value));
const selectedPathPrefix = computed(() => selectedPath.value.slice(0, -1).join(' › '));
const selectedPathCurrent = computed(() => selectedPath.value[selectedPath.value.length - 1] || '');
const currentLineLabel = computed(() => selectedPath.value.join(' / '));

const summaryCards = computed(() => {
  const stopCount = recordPages.value.stop.total || stopRecords.value.length;
  const abnormalCount = recordPages.value.abnormal.total || abnormalRecords.value.length;
  const shiftCount = recordPages.value.shift.total || shiftRecords.value.length;
  return [
    { label: '近两班停机记录', value: stopCount },
    { label: '近两班异常填报', value: abnormalCount },
    { label: '近两班生产记事', value: shiftCount },
  ];
});

const allActivities = computed(() => {
  const combined = [...stopRecords.value, ...abnormalRecords.value, ...shiftRecords.value];
  return combined.sort((a, b) => (b.sortTime || 0) - (a.sortTime || 0));
});

const filteredActivities = computed(() => {
  if (!hasSelectedLine.value) return [];
  if (activeTab.value === 'all') return allActivities.value;
  if (activeTab.value === 'abnormal') return abnormalRecords.value;
  return allActivities.value.filter(item => item.type === activeTab.value);
});

const currentPickerNodes = computed(() => {
  if (!shiftTree.value) return [];
  if (!pickerPath.value.length) return shiftTree.value.children || [];
  const last = pickerPath.value[pickerPath.value.length - 1];
  return (last && last.children) || [];
});

const emptyActivityText = computed(() => {
  if (!hasSelectedLine.value) return '选择制备名称后显示运行动态';
  const tab = activityTabs.find(item => item.key === activeTab.value);
  return `暂无${(tab && tab.label) || ''}数据`;
});

const activeRecordTypes = computed(() => {
  if (activeTab.value === 'all') return ['stop', 'abnormal', 'shift'];
  return [activeTab.value];
});

const hasMoreActivities = computed(() =>
  activeRecordTypes.value.some(type => recordPages.value[type]?.hasMore)
);

const loadMoreText = computed(() => {
  if (recordsLoadingMore.value) return '加载中...';
  return hasMoreActivities.value ? '上拉加载更多' : '没有更多了';
});

// 业务函数
const resolveOrgId = () => {
  const info = userStore.userInfo || {};
  return (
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

const formatDateTime = value => {
  if (!value && value !== 0) return '未填写';
  const time = Number(value);
  const date = Number.isFinite(time) ? new Date(time) : new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hour = String(date.getHours()).padStart(2, '0');
  const minute = String(date.getMinutes()).padStart(2, '0');
  const second = String(date.getSeconds()).padStart(2, '0');
  return `${year}-${month}-${day} ${hour}:${minute}:${second}`;
};

const formatDateLabel = value => {
  if (!value && value !== 0) return '未知时间';
  const time = Number(value);
  const date = Number.isFinite(time) ? new Date(time) : new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return `${date.getMonth() + 1}/${date.getDate()} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
};

const formatMinuteTime = value => {
  if (!value && value !== 0) return '未填写';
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

const formatDuration = value => {
  if (value === null || value === undefined || value === '') return '未填写';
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

const valueOrFallback = (...values) => {
  for (const value of values) {
    if (value !== undefined && value !== null && value !== '') return value;
  }
  return '未填写';
};

const getErrorMessage = error => {
  const payload = error?.data || error?.response?.data || error;
  return payload?.errors?.[0]?.errmsg || payload?.message || payload?.errMsg || '';
};

const pickTime = (item, keys = []) => {
  for (const key of keys) {
    const value = key.split('.').reduce((acc, part) => (acc ? acc[part] : undefined), item);
    if (value !== undefined && value !== null && value !== '') return value;
  }
  return '';
};

const stopTypeMap = {
  exception: '异常停机',
  normal: '正常停机',
};

const stopReasonTypeMap = {
  MECHANICS: '机械',
  ELECTRICAL: '电气',
  SAFETYEP: '安环',
  TECHNOLOGY: '工艺',
};

const formatEquipmentName = equipment => {
  if (!equipment) return '未填写';
  return valueOrFallback(
    `${equipment.code || ''}${equipment.name ? ` ${equipment.name}` : ''}`.trim(),
    equipment.name,
    equipment.code
  );
};

const formatBracketEquipmentName = equipment => {
  if (!equipment) return '未填写';
  return valueOrFallback(
    `${equipment.code ? `【${equipment.code}】` : ''}${equipment.name || ''}`.trim(),
    equipment.name,
    equipment.code
  );
};

const mapStopRecord = item => {
  const equipment = item.equipmentDTO || {};
  const log = item.lastBoundManuLog || {};
  const sortTime = Number(item.start || item.createTime || item.updateTime || 0);
  const stopType = log.stopType === 'normal' ? 'normal' : 'exception';
  return {
    id: `stop-${item.id || sortTime}`,
    rawId: item.id || '',
    type: 'stop',
    markerType: `stop-${stopType}`,
    raw: item,
    sortTime,
    dateLabel: formatDateLabel(sortTime || item.start),
    title: '停机记录',
    fields: [
      { label: '停机位置', value: valueOrFallback(formatEquipmentName(equipment), item.tagCode) },
      { label: '停机时间', value: formatDateTime(item.start) },
      { label: '停机持续时间', value: formatDuration(item.duration) },
      { label: '停机分类', value: stopTypeMap[log.stopType] || valueOrFallback(log.stopType) },
      { label: '停机原因', value: stopReasonTypeMap[log.stopReasonType] || valueOrFallback(log.stopReasonType) },
      { label: '停机说明', value: valueOrFallback(log.stopRemark) },
      { label: '操作员', value: valueOrFallback(log.insertMan?.personName, log.insertMan?.name) },
      { label: '时间', value: formatDateTime(sortTime || item.start) },
    ],
    tags: [
      stopTypeMap[log.stopType] || '停机',
      stopReasonTypeMap[log.stopReasonType] || '原因待确认',
    ].filter(Boolean),
    actions: ['拆分', '异常', '正常'],
  };
};

const formatYesNo = value => {
  if (typeof value === 'boolean') return value ? '是' : '否';
  if (value === 1 || value === '1' || value === 'true' || value === 'YES' || value === 'Y') return '是';
  if (value === 0 || value === '0' || value === 'false' || value === 'NO' || value === 'N') return '否';
  return valueOrFallback(value);
};

const parseRecordBoolean = value => {
  if (typeof value === 'boolean') return value;
  if (value === 1 || value === '1' || value === 'true' || value === 'YES' || value === 'Y') return true;
  return false;
};

const formatRecordType = value => {
  const dict = {
    '1': '生产记事',
    '3': '异常填报',
  };
  const key = value !== undefined && value !== null ? String(value) : '';
  return dict[key] || valueOrFallback(value);
};

const mapAbnormalRecord = item => {
  const equipment = item.exceptionPositionEqtDTO || item.equipmentDTO || {};
  const duration = item.dwhStatDurationDTO || {};
  const log = duration.lastBoundManuLog || item.lastBoundManuLog || {};
  const stopReasonType = item.stopReasonType || log.stopReasonType;
  const stopRemark = item.stopRemark || log.stopRemark;
  const abnormalTime = pickTime(item, ['insertTime', 'createdDate', 'lastModifiedDate', 'createdTime', 'reportTime']) ||
    pickTime(log, ['createdDate', 'lastModifiedDate', 'insertTime']);
  const stopTime = pickTime(duration, ['start', 'stopTime', 'stopDateTime', 'haltTime', 'shutdownTime']) ||
    pickTime(item, ['start', 'stopTime', 'stopDateTime', 'haltTime', 'shutdownTime']);
  const hasStop = parseRecordBoolean(item.exceptionCauseStop);
  const hazardLabel = valueOrFallback(item.exceptionFaultCode, item.exceptionFaultId);
  const sortTime = Number(abnormalTime || stopTime || 0);
  const fields = [
    { label: '异常时间', value: formatMinuteTime(abnormalTime || sortTime) },
    { label: '异常设备', value: valueOrFallback(formatBracketEquipmentName(equipment), item.tagCode) },
  ];

  if (hazardLabel) {
    fields.push({ label: '隐患单号', value: hazardLabel });
  }

  fields.push({ label: '是否停机', value: formatYesNo(hasStop) });

  if (hasStop) {
    fields.push({ label: '停机时间', value: formatDateTime(stopTime) });
    fields.push({
      label: '停机原因',
      value: valueOrFallback(
        stopRemark,
        item.stopReason,
        item.reason,
        item.stopCause,
        stopReasonTypeMap[stopReasonType],
        stopReasonType
      ),
    });
  }

  fields.push(
    { label: '异常描述', value: valueOrFallback(item.exceptionDesc, item.log, item.abnormalDesc, item.description, item.content, item.remark) },
    {
      label: '操作员',
      value: valueOrFallback(
        item.insertMan?.personName,
        item.insertMan?.name,
        log.insertMan?.personName,
        log.insertMan?.name,
        item.operatorName,
        item.personName,
        item.createdByName
      ),
    }
  );

  return {
    id: `abnormal-${item.id || sortTime}`,
    rawId: item.id || '',
    type: 'abnormal',
    raw: item,
    sortTime,
    dateLabel: formatDateLabel(sortTime || abnormalTime || stopTime),
    title: '异常填报',
    fields,
    actions: ['删除', '编辑'],
  };
};

const mapShiftRecord = item => {
  const shiftDetail = item.shiftDetail || {};
  const person = item.insertMan || item.personInfo || {};
  const sortTime = Number(
    pickTime(item, [
      'start',
      'shiftTime',
      'handoverTime',
      'createTime',
      'insertTime',
      'updateTime',
      'dateTime',
      'timestamp',
    ]) || 0
  );

  const fieldEntries = [
    ['生产记事类型', formatRecordType(item.recordType ?? item.logType)],
    ['生产操作记录', valueOrFallback(item.log, item.remark, item.shiftRemark, item.content, item.description)],
    ['操作员', valueOrFallback(person.personName, person.name, item.personName, item.userName)],
    ['时间', formatDateTime(sortTime || pickTime(item, ['handoverTime', 'createTime']))],
  ];

  return {
    id: `shift-${item.id || sortTime}`,
    rawId: item.id || '',
    type: 'shift',
    raw: item,
    sortTime,
    dateLabel: formatDateLabel(sortTime || pickTime(item, ['handoverTime', 'createTime'])),
    title: '生产记事',
    fields: fieldEntries.map(([label, value]) => ({ label, value: valueOrFallback(value) })),
    actions: ['删除', '编辑'],
  };
};

const loadShiftTree = async () => {
  const orgId = resolveOrgId();
  if (!orgId) {
    uni.showToast({ title: '未获取到组织信息', icon: 'none' });
    return;
  }

  treeLoading.value = true;
  try {
    const res = await uni.$API.shiftHandover.getShiftTree(orgId);
    if (res?.status === 'success' && res.data) {
      shiftTree.value = normalizeTree(res.data);
      const defaultPath = findFirstLeafPath(shiftTree.value);
      if (defaultPath.length > 1) {
        await selectPickerPath(defaultPath.slice(1));
      } else if (shiftTree.value?.children?.length) {
        pickerPath.value = [];
        const firstChild = shiftTree.value.children[0];
        if (firstChild) {
          await selectPickerPath([firstChild]);
        }
      }
    } else {
      shiftTree.value = null;
      uni.showToast({ title: '加载班组排班树失败', icon: 'none' });
    }
  } catch (error) {
    console.error('[交接班] 加载班组排班树失败:', error);
    uni.showToast({ title: '加载班组排班树失败', icon: 'none' });
  } finally {
    treeLoading.value = false;
  }
};

const buildBaseParams = () => ({
  nodeId: selectedNodeId.value,
  nodeType: selectedNodeType.value || 'AREA',
  isTwoShift: true,
});

const resetRecordPages = () => {
  recordPages.value = {
    stop: createPageState(),
    abnormal: createPageState(),
    shift: createPageState(),
  };
};

const updatePageState = (type, res, rows) => {
  const pageable = res?.pageable || {};
  const current = recordPages.value[type] || createPageState();
  const total = Number(pageable.totalElements);
  const last = pageable.last === undefined
    ? rows.length < current.pageSize
    : Boolean(pageable.last);
  recordPages.value[type] = {
    ...current,
    total: Number.isFinite(total) ? total : current.total,
    hasMore: !last,
    pageNumber: current.pageNumber + 1,
  };
};

const setRecordList = (type, rows, append) => {
  const map = {
    stop: mapStopRecord,
    abnormal: mapAbnormalRecord,
    shift: mapShiftRecord,
  }[type];
  const mappedRows = rows.map(map);
  if (type === 'stop') {
    stopRecords.value = append ? [...stopRecords.value, ...mappedRows] : mappedRows;
  } else if (type === 'abnormal') {
    abnormalRecords.value = append ? [...abnormalRecords.value, ...mappedRows] : mappedRows;
  } else {
    shiftRecords.value = append ? [...shiftRecords.value, ...mappedRows] : mappedRows;
  }
};

const fetchRecordPage = async (type, { append = false } = {}) => {
  const page = recordPages.value[type] || createPageState();
  const params = {
    ...buildBaseParams(),
    isPaged: true,
    pageNumber: page.pageNumber,
    pageSize: page.pageSize,
  };
  const res = type === 'stop'
    ? await uni.$API.shiftHandover.getStopList(params)
    : await uni.$API.shiftHandover.getShiftList({
      ...params,
      logType: type === 'abnormal' ? '3' : '1',
    });
  const rows = Array.isArray(res?.data) ? res.data : [];
  setRecordList(type, rows, append);
  updatePageState(type, res, rows);
};

const loadShiftRecords = async () => {
  if (!selectedNodeId.value) return;
  recordsLoading.value = true;
  resetRecordPages();
  stopRecords.value = [];
  abnormalRecords.value = [];
  shiftRecords.value = [];
  try {
    await Promise.all([
      fetchRecordPage('stop'),
      fetchRecordPage('abnormal'),
      fetchRecordPage('shift'),
    ]);
  } catch (error) {
    console.error('[交接班] 加载班组记录失败:', error);
    stopRecords.value = [];
    abnormalRecords.value = [];
    shiftRecords.value = [];
    uni.showToast({ title: '加载记录失败', icon: 'none' });
  } finally {
    recordsLoading.value = false;
  }
};

const loadAbnormalRecords = async () => {
  if (!selectedNodeId.value) return;
  recordPages.value.abnormal = createPageState();
  try {
    await fetchRecordPage('abnormal');
  } catch (error) {
    console.error('[交接班] 加载异常填报失败:', error);
    abnormalRecords.value = [];
  }
};

const loadMoreActivities = async () => {
  if (!selectedNodeId.value || recordsLoading.value || recordsLoadingMore.value || !hasMoreActivities.value) return;
  recordsLoadingMore.value = true;
  try {
    const types = activeRecordTypes.value.filter(type => recordPages.value[type]?.hasMore);
    await Promise.all(types.map(type => fetchRecordPage(type, { append: true })));
  } catch (error) {
    console.error('[交接班] 加载更多记录失败:', error);
    uni.showToast({ title: '加载更多失败', icon: 'none' });
  } finally {
    recordsLoadingMore.value = false;
  }
};

const isRecordDeleting = record => deletingRecordIds.value.includes(String(record.rawId || record.id));

const removeDeletingRecordId = id => {
  deletingRecordIds.value = deletingRecordIds.value.filter(item => item !== id);
};

const deleteManufacturingRecord = async record => {
  const recordId = String(record.rawId || record.raw?.id || '');
  if (!recordId) {
    uni.showToast({ title: '未获取到记录ID', icon: 'none' });
    return;
  }

  const deletingId = recordId || record.id;
  if (deletingRecordIds.value.includes(deletingId)) return;
  const recordName = record.type === 'shift' ? '生产记事' : '异常填报';

  const res = await showConfirmModal({
    title: '确认删除',
    content: `确定要删除该${recordName}记录吗？`,
    cancelText: '取消',
    confirmText: '删除',
    confirmColor: '#e5484d',
  });

  if (!res.confirm) return;

  deletingRecordIds.value = [...deletingRecordIds.value, deletingId];
  uni.showLoading({ title: '删除中', mask: true });

  try {
    await uni.$API.shiftHandover.deleteManufacturingLog(recordId);
    if (record.type === 'shift') {
      shiftRecords.value = shiftRecords.value.filter(item => String(item.rawId) !== recordId);
    } else {
      abnormalRecords.value = abnormalRecords.value.filter(item => String(item.rawId) !== recordId);
    }
    uni.hideLoading();
    uni.showToast({ title: '删除成功', icon: 'success' });
    await loadShiftRecords();
  } catch (error) {
    console.error(`[交接班] 删除${recordName}失败:`, error);
    uni.hideLoading();
    uni.showToast({
      title: getErrorMessage(error) || '删除失败',
      icon: 'none',
    });
  } finally {
    removeDeletingRecordId(deletingId);
  }
};

const selectPickerPath = async (path, updateRecords = true) => {
  if (!path.length) return;
  const leaf = path[path.length - 1];
  if (!leaf) return;

  selectedNodeId.value = leaf.id;
  selectedNodeType.value = leaf.type || 'AREA';
  selectedAreaNode.value = leaf;
  selectedPath.value = path.map(item => item.name);
  pickerPath.value = path.slice(0, Math.max(path.length - 1, 0));
  showLinePicker.value = false;
  activeTab.value = 'all';

  if (updateRecords) {
    await loadShiftRecords();
  }
};

const openLineSelector = () => {
  showLinePicker.value = true;
};

const closeLineSelector = () => {
  showLinePicker.value = false;
};

const resetPicker = () => {
  pickerPath.value = [];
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

const goIndicator = () => {
  if (!hasSelectedLine.value) {
    uni.showToast({ title: '请先选择制备名称', icon: 'none' });
    return;
  }

  const orgId = resolveOrgId();
  if (!orgId) {
    uni.showToast({ title: '未获取到组织信息', icon: 'none' });
    return;
  }

  const query = {
    orgId,
    areaId: selectedNodeId.value,
    nodeId: selectedNodeId.value,
    nodeType: selectedNodeType.value || 'AREA',
    area: encodeURIComponent(JSON.stringify(selectedAreaNode.value || {})),
    path: encodeURIComponent(JSON.stringify(selectedPath.value)),
  };
  const queryString = Object.entries(query)
    .map(([key, value]) => `${key}=${value}`)
    .join('&');

  uni.navigateTo({
    url: `/pages/production/shift-production-indicators?${queryString}`,
  });
};

const createRecord = () => {
  if (!hasSelectedLine.value || !selectedAreaNode.value) {
    uni.showToast({ title: '请先选择工艺段', icon: 'none' });
    return;
  }

  const orgId = resolveOrgId();
  if (!orgId) {
    uni.showToast({ title: '未获取到组织信息', icon: 'none' });
    return;
  }

  const query = {
    orgId,
    area: encodeURIComponent(JSON.stringify(selectedAreaNode.value)),
    path: encodeURIComponent(JSON.stringify(selectedPath.value)),
  };
  const queryString = Object.entries(query)
    .map(([key, value]) => `${key}=${value}`)
    .join('&');

  uni.showActionSheet({
    itemList: ['异常填报', '生产记事'],
    success: res => {
      const targetUrl = res.tapIndex === 0
        ? '/pages/production/abnormal-report-create'
        : '/pages/production/manufacturing-log-create';
      uni.navigateTo({
        url: `${targetUrl}?${queryString}`,
      });
    },
  });
};

const goHistory = () => {
  const query = {
    orgId: resolveOrgId(),
    nodeId: selectedNodeId.value,
    nodeType: selectedNodeType.value || 'AREA',
  };
  const queryString = Object.entries(query)
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .map(([key, value]) => `${key}=${value}`)
    .join('&');

  uni.navigateTo({
    url: `/pages/production/shift-handover-history${queryString ? `?${queryString}` : ''}`,
  });
};

const goStopRecordPage = (record, action) => {
  const orgId = resolveOrgId();
  if (!orgId) {
    uni.showToast({ title: '未获取到组织信息', icon: 'none' });
    return;
  }

  const stopType = action === '正常' ? 'normal' : 'exception';
  const storageKey = `stopRecordCreate:${Date.now()}`;
  uni.setStorageSync(storageKey, {
    record: record.raw || {},
    area: selectedAreaNode.value || {},
    path: selectedPath.value,
  });

  const query = {
    type: stopType,
    orgId,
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
  const orgId = resolveOrgId();
  if (!orgId) {
    uni.showToast({ title: '未获取到组织信息', icon: 'none' });
    return;
  }

  const storageKey = `stopRecordSplit:${Date.now()}`;
  uni.setStorageSync(storageKey, {
    record: record.raw || {},
    area: selectedAreaNode.value || {},
    path: selectedPath.value,
  });

  const query = {
    orgId,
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

const handleRecordAction = async (record, action) => {
  if (record.type === 'stop' && action === '拆分') {
    goStopSplitPage(record);
    return;
  }

  if (record.type === 'stop' && (action === '正常' || action === '异常')) {
    goStopRecordPage(record, action);
    return;
  }

  if ((record.type === 'abnormal' || record.type === 'shift') && action === '删除') {
    await deleteManufacturingRecord(record);
    return;
  }

  if ((record.type !== 'abnormal' && record.type !== 'shift') || action !== '编辑') {
    uni.showToast({ title: `${action}功能待接入`, icon: 'none' });
    return;
  }

  const orgId = resolveOrgId();
  if (!orgId) {
    uni.showToast({ title: '未获取到组织信息', icon: 'none' });
    return;
  }

  const storageKey = record.type === 'shift' ? 'manufacturingLogEditRecord' : 'abnormalReportEditRecord';
  const targetUrl = record.type === 'shift'
    ? '/pages/production/manufacturing-log-create'
    : '/pages/production/abnormal-report-create';
  uni.setStorageSync(storageKey, { record: record.raw || {}, path: selectedPath.value });
  uni.navigateTo({
    url: `${targetUrl}?mode=edit&id=${record.rawId || ''}&orgId=${orgId}`,
  });
};

// 生命周期
onMounted(async () => {
  await loadShiftTree();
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
  if (selectedNodeId.value && !recordsLoading.value) {
    loadShiftRecords();
  }
});
</script>

<style lang="scss" scoped>
.shift-handover-page {
  --shift-content-top: calc(var(--status-bar-height, 44px) + 166rpx);
  --shift-header-height: calc(var(--status-bar-height, 44px) + 322rpx);
  --shift-page-gap: 24rpx;
  --shift-bottom-height: calc(112rpx + env(safe-area-inset-bottom));
  position: relative;
  min-height: 100vh;
  background: #f5f5f5;
  color: #2f2f2f;
  font-family: "PingFang SC", sans-serif;
  overflow: hidden;
}

.page-header {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  z-index: 20;
  height: var(--shift-header-height);
}

.line-selector {
  display: flex;
  align-items: center;
  gap: 10rpx;
  min-width: 0;
  margin: 8rpx var(--shift-page-gap) 0;
  color: #ffffff;
}

.line-path,
.line-placeholder {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #ffffff;
  font-size: 28rpx;
  font-weight: 400;
  line-height: 36rpx;
}

.line-path-prefix {
  opacity: 0.9;
}

.line-path-current {
  color: #ffffff;
}

.line-placeholder {
  opacity: 0.78;
}

.page-scroll {
  position: fixed;
  top: var(--shift-content-top);
  right: 0;
  bottom: var(--shift-bottom-height);
  left: 0;
  z-index: 21;
  height: auto;
  box-sizing: border-box;
}

.content {
  box-sizing: border-box;
  min-height: 100%;
  padding: 0 var(--shift-page-gap) 32rpx;
}

.overview-card,
.activity-card {
  width: 100%;
  box-sizing: border-box;
  border-radius: 16rpx;
  background: #ffffff;
}

.overview-card {
  min-height: 320rpx;
  padding: 24rpx;
}

.activity-card {
  min-height: 860rpx;
  margin-top: var(--shift-page-gap);
  padding: 24rpx;
}

.card-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.card-title {
  color: #2f2f2f;
  font-size: 28rpx;
  font-weight: 500;
  line-height: 44rpx;
  opacity: 0.9;
}

.card-subtitle {
  color: #8b95a5;
  font-size: 22rpx;
  line-height: 32rpx;
  text-align: right;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12rpx;
  margin-top: 18rpx;
}

.summary-item {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-start;
  min-width: 0;
  flex: 1 0 0;
  min-height: 96rpx;
  padding: 8px;
  box-sizing: border-box;
  border-radius: 6px;
  border: 0.5px solid #1456f014;
  background: linear-gradient(180deg, #1677ff12 0%, #ffffff24 100%);
}

.summary-label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #666666;
  font-family: "PingFang SC", sans-serif;
  font-size: 13px;
  font-style: normal;
  font-weight: 400;
  line-height: 22px;
}

.summary-value {
  margin-top: 4px;
  color: #2f2f2f;
  font-family: "PingFang SC", sans-serif;
  font-size: 14px;
  font-style: normal;
  font-weight: 400;
  line-height: 22px;
}

.empty-summary {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 96rpx;
  margin-top: 18rpx;
  border-radius: 6px;
  background: linear-gradient(180deg, #1677ff12 0%, #ffffff24 100%);
}

.empty-text {
  color: #8b95a5;
  font-size: 26rpx;
}

.indicator-link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  height: 62px;
  margin-top: 24rpx;
  padding: 0 24rpx;
  box-sizing: border-box;
  border-radius: 8px;
  overflow: hidden;
  background-color: #f7f9fd;
  background-image: url('/static/image/todo/fill_bg.png');
  background-repeat: no-repeat;
  background-position: center;
  background-size: 100% 100%;
}

.indicator-link.disabled {
  opacity: 0.62;
}

.indicator-left,
.indicator-action {
  display: flex;
  align-items: center;
}

.indicator-left {
  gap: 8px;
  color: #3d4757;
  font-size: 12px;
  line-height: 18px;
}

.indicator-time-icon {
  flex: 0 0 auto;
  width: 16px;
  height: 16px;
}

.indicator-action {
  color: #1778fd;
  font-size: 12px;
  line-height: 18px;
}

.activity-tabs {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 20rpx;
  margin-top: 20rpx;
}

.activity-tab {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 56rpx;
  min-width: 0;
  padding: 0 8rpx;
  border-radius: 74rpx;
  background: #f8f8f8;
  color: #4a4f57;
  font-size: 24rpx;
  box-sizing: border-box;
}

.activity-tab text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.activity-tab.active {
  background: #1778fd;
  color: #ffffff;
}

.timeline {
  margin-top: 28rpx;
}

.timeline-item {
  position: relative;
  display: flex;
  align-items: flex-start;
  min-height: 102rpx;
  padding-left: 28rpx;
}

.timeline-item::before {
  content: '';
  position: absolute;
  left: 8rpx;
  top: 18rpx;
  bottom: -18rpx;
  border-left: 1rpx dashed #1778fd;
}

.timeline-item:last-child::before {
  bottom: 18rpx;
}

.timeline-marker {
  position: absolute;
  left: 0;
  top: 8rpx;
  width: 18rpx;
  height: 18rpx;
  border: 2rpx solid #1778fd;
  border-radius: 50%;
  background: #ffffff;
  box-sizing: border-box;
}

.timeline-marker.stop {
  border-color: #1778fd;
}

.timeline-marker.stop-normal {
  border-color: #1778fd;
}

.timeline-marker.stop-exception {
  border-color: #1778fd;
}

.timeline-marker.shift {
  border-color: #1778fd;
}

.timeline-content {
  flex: 1;
  min-width: 0;
  padding-bottom: 30rpx;
}

.record-head {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
  column-gap: 24rpx;
  align-items: center;
  color: #3d3d3d;
  font-size: 14px;
  line-height: 22px;
}

.record-time,
.record-title {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.record-time {
  color: #666666;
  font-family: "PingFang SC", sans-serif;
  font-size: 14px;
  font-weight: 400;
  line-height: 22px;
}

.record-title {
  color: #2f2f2f;
  font-family: "PingFang SC", sans-serif;
  font-size: 14px;
  font-weight: 400;
  line-height: 22px;
}

.record-detail {
  margin-top: 12rpx;
}

.detail-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
  column-gap: 24rpx;
  min-height: 48rpx;
  align-items: flex-start;
  font-size: 14px;
  line-height: 22px;
}

.detail-label {
  color: #666666;
  font-family: "PingFang SC", sans-serif;
  font-size: 14px;
  font-style: normal;
  font-weight: 400;
  line-height: 22px;
}

.detail-value {
  min-width: 0;
  color: #2f2f2f;
  font-family: "PingFang SC", sans-serif;
  font-size: 14px;
  font-style: normal;
  font-weight: 400;
  line-height: 22px;
  word-break: break-word;
}

.detail-value-nowrap {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tag-row {
  display: flex;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 8rpx;
  margin-top: 12rpx;
}

.record-tag {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 0;
  height: 44rpx;
  padding: 0 20rpx;
  border: 2rpx solid #1778fd;
  border-radius: 24rpx;
  color: #1778fd;
  font-size: 24rpx;
  box-sizing: border-box;
}

.record-tag.disabled {
  opacity: 0.5;
  pointer-events: none;
}

.empty-activity {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 520rpx;
  gap: 20rpx;
  color: #8b95a5;
  font-size: 26rpx;
}

.load-more {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 72rpx;
  color: #8b95a5;
  font-size: 24rpx;
  line-height: 34rpx;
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
  height: var(--shift-bottom-height);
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
  align-items: center;
  flex-wrap: wrap;
  gap: 8rpx;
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
  min-height: 100rpx;
  padding: 0 8rpx;
  border-bottom: 1rpx solid #eef1f5;
}

.selector-row-main {
  min-width: 0;
}

.selector-row-title {
  display: block;
  color: #202631;
  font-size: 30rpx;
  line-height: 40rpx;
}

.selector-row-tip {
  display: block;
  margin-top: 8rpx;
  color: #98a2b3;
  font-size: 24rpx;
  line-height: 32rpx;
}

.loading-mask {
  position: fixed;
  inset: 0;
  z-index: 1100;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.2);
  pointer-events: none;
}

.loading-panel {
  display: flex;
  align-items: center;
  gap: 12rpx;
  padding: 20rpx 28rpx;
  border-radius: 16rpx;
  background: rgba(255, 255, 255, 0.95);
  color: #3d4757;
  font-size: 26rpx;
  box-shadow: 0 8rpx 24rpx rgba(16, 24, 40, 0.12);
}
</style>
