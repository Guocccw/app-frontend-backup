<template>
  <view class="stop-record-view-page">
    <custom-nav-bar title="停机记录" bg-color="#ffffff" tint-color="#111111" :blur="false" />

    <scroll-view scroll-y class="page-scroll">
      <view class="detail-panel">
        <view v-for="item in detailItems" :key="item.label" class="detail-item">
          <text class="detail-label">{{ item.label }}:</text>
          <text class="detail-value" :class="{ path: item.key === 'path' }">{{ item.value }}</text>
        </view>
      </view>
    </scroll-view>

    <view class="bottom-actions">
      <button class="bottom-btn" hover-class="btn-hover" @tap="goSplit">停机拆分</button>
      <button class="bottom-btn" hover-class="btn-hover" @tap="goStopRecord('exception')">异常停机</button>
      <button class="bottom-btn" hover-class="btn-hover" @tap="goStopRecord('normal')">正常停机</button>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue';
import { onLoad, onUnload } from '@dcloudio/uni-app';

// Mose 开发
// 存储与上下文常量
const STOP_VIEW_STORAGE_PREFIX = 'stopRecordView:';

// 页面状态
const storageKey = ref('');
const orgId = ref('');
const nodeId = ref('');
const nodeType = ref('AREA');
const stopRecord = ref({});
const areaNode = ref({});
const selectedPath = ref([]);

// 字典映射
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

// 工具函数
const valueOrFallback = (...values) => {
  for (const value of values) {
    if (value !== undefined && value !== null && value !== '') return value;
  }
  return '未填写';
};

const pickFirst = (source, keys) => {
  for (const key of keys) {
    const value = key.split('.').reduce((acc, part) => (acc ? acc[part] : undefined), source);
    if (value !== undefined && value !== null && value !== '') return value;
  }
  return '';
};

const normalizeTimestamp = value => {
  if (!value && value !== 0) return null;
  const time = Number(value);
  const date = Number.isFinite(time) ? new Date(time) : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.getTime();
};

const formatDateTime = value => {
  const timestamp = normalizeTimestamp(value);
  if (timestamp === null) return '未填写';
  const date = new Date(timestamp);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hour = String(date.getHours()).padStart(2, '0');
  const minute = String(date.getMinutes()).padStart(2, '0');
  const second = String(date.getSeconds()).padStart(2, '0');
  return `${year}-${month}-${day} ${hour}:${minute}:${second}`;
};

const normalizeDurationMs = value => {
  if (value === null || value === undefined || value === '') return 0;
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return num > 86400 ? num : num * 1000;
};

const formatDuration = value => {
  const totalSeconds = Math.floor(normalizeDurationMs(value) / 1000);
  if (!totalSeconds) return '未填写';
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const parts = [];
  if (days) parts.push(`${days}天`);
  if (hours) parts.push(`${hours}小时`);
  if (minutes) parts.push(`${minutes}分`);
  if (!parts.length && seconds) parts.push(`${seconds}秒`);
  return parts.join('');
};

// 派生状态
const equipmentLabel = computed(() => {
  const equipment = stopRecord.value?.equipmentDTO || {};
  return valueOrFallback(
    `${equipment.code ? `[${equipment.code}]` : ''}${equipment.name || ''}`.trim(),
    `${equipment.code || ''} ${equipment.name || ''}`.trim(),
    equipment.name,
    equipment.code,
    stopRecord.value?.tagCode
  );
});

const pathLabel = computed(() => {
  if (selectedPath.value.length) return selectedPath.value.join(' > ');
  return valueOrFallback(areaNode.value?.name, stopRecord.value?.equipmentDTO?.area?.name);
});

const stopLog = computed(() => stopRecord.value?.lastBoundManuLog || {});

const stopTypeLabel = computed(() => {
  const value = pickFirst(stopLog.value, ['stopType']);
  return stopTypeMap[value] || valueOrFallback(value);
});

const stopReasonLabel = computed(() => {
  const value = pickFirst(stopLog.value, [
    'stopReasonName',
    'stopReason',
    'reasonName',
    'reason',
    'stopReasonTypeName',
    'stopReasonType',
  ]);
  return stopReasonTypeMap[value] || valueOrFallback(value);
});

const operatorLabel = computed(() => valueOrFallback(
  pickFirst(stopLog.value, ['insertMan.personName', 'insertMan.name', 'operatorName']),
  stopRecord.value?.operatorName
));

const detailItems = computed(() => [
  { key: 'path', label: '工艺段', value: pathLabel.value },
  { key: 'equipment', label: '停机位置', value: equipmentLabel.value },
  { key: 'start', label: '停机开始时间', value: formatDateTime(pickFirst(stopRecord.value, ['start', 'stopTime', 'stopDateTime', 'haltTime', 'shutdownTime'])) },
  { key: 'duration', label: '持续时间', value: formatDuration(pickFirst(stopRecord.value, ['duration', 'stopDuration'])) },
  { key: 'type', label: '停机分类', value: stopTypeLabel.value },
  { key: 'reason', label: '停机原因', value: stopReasonLabel.value },
  { key: 'remark', label: '停机说明', value: valueOrFallback(pickFirst(stopLog.value, ['stopRemark', 'remark', 'log'])) },
  { key: 'operator', label: '操作员', value: operatorLabel.value },
]);

// 业务函数
const parseJsonOption = value => {
  if (!value) return null;
  try {
    return JSON.parse(value);
  } catch (rawError) {
    try {
      return JSON.parse(decodeURIComponent(value));
    } catch (decodeError) {
      console.error('[停机记录查看] 解析页面参数失败:', decodeError);
      return null;
    }
  }
};

const hydrateFromStorage = key => {
  if (!key || !key.startsWith(STOP_VIEW_STORAGE_PREFIX)) return;
  const payload = uni.getStorageSync(key);
  const parsedPayload = typeof payload === 'string' ? parseJsonOption(payload) : payload;
  stopRecord.value = parsedPayload?.record || {};
  areaNode.value = parsedPayload?.area || {};
  selectedPath.value = Array.isArray(parsedPayload?.path) ? parsedPayload.path : [];
};

const buildQueryString = query => Object.entries(query)
  .filter(([, value]) => value !== undefined && value !== null && value !== '')
  .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
  .join('&');

const buildPagePayload = () => ({
  record: stopRecord.value || {},
  area: areaNode.value || {},
  path: selectedPath.value,
});

const goStopRecord = type => {
  if (!orgId.value) {
    uni.showToast({ title: '未获取到组织信息', icon: 'none' });
    return;
  }
  const key = `stopRecordCreate:${Date.now()}`;
  uni.setStorageSync(key, buildPagePayload());
  const queryString = buildQueryString({
    type,
    orgId: orgId.value,
    nodeId: nodeId.value,
    nodeType: nodeType.value || 'AREA',
    storageKey: key,
  });
  uni.navigateTo({
    url: `/pages/production/stop-record-create?${queryString}`,
  });
};

const goSplit = () => {
  if (!orgId.value) {
    uni.showToast({ title: '未获取到组织信息', icon: 'none' });
    return;
  }
  const key = `stopRecordSplit:${Date.now()}`;
  uni.setStorageSync(key, buildPagePayload());
  const queryString = buildQueryString({
    orgId: orgId.value,
    nodeId: nodeId.value,
    nodeType: nodeType.value || 'AREA',
    storageKey: key,
  });
  uni.navigateTo({
    url: `/pages/production/stop-record-split?${queryString}`,
  });
};

// 生命周期
onLoad(options => {
  orgId.value = options?.orgId || '';
  nodeId.value = options?.nodeId || '';
  nodeType.value = options?.nodeType || 'AREA';
  storageKey.value = options?.storageKey ? decodeURIComponent(options.storageKey) : '';
  hydrateFromStorage(storageKey.value);
});

onUnload(() => {
  if (storageKey.value) uni.removeStorageSync(storageKey.value);
});
</script>

<style lang="scss" scoped>
.stop-record-view-page {
  position: relative;
  min-height: 100vh;
  padding-bottom: calc(58px + env(safe-area-inset-bottom));
  box-sizing: border-box;
  background: #ffffff;
  color: #222222;
  font-family: "PingFang SC", sans-serif;
}

.page-scroll {
  height: calc(100vh - 58px - env(safe-area-inset-bottom));
  box-sizing: border-box;
  background: #ffffff;
}

.detail-panel {
  padding: 8px 22px 24px;
  box-sizing: border-box;
}

.detail-item {
  margin-bottom: 13px;
}

.detail-label,
.detail-value {
  display: block;
  font-size: 15px;
  line-height: 22px;
}

.detail-label {
  color: #333333;
  font-weight: 400;
}

.detail-value {
  margin-top: 4px;
  color: #222222;
  word-break: break-all;
}

.detail-value.path {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.bottom-actions {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 20;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  height: calc(58px + env(safe-area-inset-bottom));
  padding-bottom: env(safe-area-inset-bottom);
  background: #ffffff;
  border-top: 1px solid #e8e8e8;
  box-shadow: 0 -3px 12px rgba(0, 0, 0, 0.04);
  box-sizing: border-box;
}

.bottom-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 58px;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: #ffffff;
  color: #333333;
  font-size: 14px;
  line-height: 20px;
}

.bottom-btn::after {
  border: 0;
}

.btn-hover {
  background: #f5f8ff;
}
</style>
