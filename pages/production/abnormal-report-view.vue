<template>
  <view class="abnormal-report-view-page">
    <custom-nav-bar :title="t('system.abnormalReportViewTitle')" bg-color="#ffffff" tint-color="#111111" :blur="false" />

    <scroll-view scroll-y class="page-scroll">
      <view class="detail-panel">
        <view v-for="item in visibleDetailItems" :key="item.label" class="detail-item">
          <text class="detail-label">{{ item.label }}:</text>
          <text class="detail-value" :class="{ path: item.key === 'path' }">{{ item.value }}</text>
        </view>
      </view>
    </scroll-view>

    <view class="bottom-actions">
      <button class="bottom-btn" hover-class="btn-hover" :disabled="deleting" @tap="handleDelete">{{ t('common.delete') }}</button>
      <button class="bottom-btn" hover-class="btn-hover" @tap="handleEdit">{{ t('common.edit') }}</button>
    </view>

    <custom-global-modal />
  </view>
</template>

<script setup>
// Mose 开发
import {
  computed,
  ref,
} from 'vue';
import { useI18n } from 'vue-i18n';
import { useDictStore } from '@/stores/dict.js';
import {
  showConfirmModal,
} from '@/utils/modal.js';
import CustomGlobalModal from '@/components/custom-global-modal/custom-global-modal.vue';
const { t } = useI18n();

// 存储与上下文常量
const STORAGE_PREFIX = 'abnormalReportView:';
const EDIT_RECORD_KEY = 'abnormalReportEditRecord';

// 页面状态
const storageKey = ref('');
const orgId = ref('');
const source = ref('');
const record = ref({});
const selectedPath = ref([]);
const deleting = ref(false);

const dictStore = useDictStore();

// 工具函数
const valueOrFallback = (...values) => {
  for (const value of values) {
    if (value !== undefined && value !== null && value !== '') return value;
  }
  return t('common.notFilled');
};

const parseBoolean = value => {
  if (typeof value === 'boolean') return value;
  if (value === 1 || value === '1' || value === 'true' || value === 'YES' || value === 'Y') return true;
  if (value === 0 || value === '0' || value === 'false' || value === 'NO' || value === 'N') return false;
  return Boolean(value);
};

const formatYesNo = value => (parseBoolean(value) ? t('common.yes') : t('common.no'));

const normalizeTimestamp = value => {
  if (!value && value !== 0) return null;
  const time = Number(value);
  const date = Number.isFinite(time) ? new Date(time) : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.getTime();
};

const formatDateTime = value => {
  const timestamp = normalizeTimestamp(value);
  if (timestamp === null) return t('common.notFilled');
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
  return num;
};

const formatDuration = value => {
  const totalSeconds = Math.floor(normalizeDurationMs(value) / 1000);
  if (!totalSeconds) return '';
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) return t('common.durationHourMinute', { hours, minutes });
  if (minutes > 0) return t('common.durationMinuteSecond', { minutes, seconds });
  return t('common.durationSecond', { seconds });
};

const parseJsonOption = value => {
  if (!value) return null;
  try {
    return JSON.parse(value);
  } catch (rawError) {
    try {
      return JSON.parse(decodeURIComponent(value));
    } catch (decodeError) {
      console.error('[异常填报查看] 解析页面参数失败:', decodeError);
      return null;
    }
  }
};

const getErrorMessage = error => {
  const payload = error?.data || error?.response?.data || error;
  return payload?.errors?.[0]?.errmsg || payload?.message || payload?.errMsg || '';
};

// 异常填报接口的停机数据位于 dwhStatDurationDTO，停机原因位于其绑定的制造日志。
// 这里按旧版 WebUI 与异常填报接口契约取值，不把 stopRemark 当作停机原因。
const stopDurationRecord = computed(() => record.value.dwhStatDurationDTO || {});
const lastBoundManuLog = computed(() => stopDurationRecord.value.lastBoundManuLog || {});

const pathLabel = computed(() => {
  if (selectedPath.value.length) return selectedPath.value.join(' > ');
  return valueOrFallback(record.value.exceptionPositionAreaDTO?.name);
});

const equipmentLabel = computed(() => {
  const equipment = record.value.exceptionPositionEqtDTO || {};
  const code = equipment.code || '';
  const name = equipment.name || '';
  return valueOrFallback(code ? `[${code}]${name}` : name);
});

const hazardLabel = computed(() => valueOrFallback(record.value.exceptionFaultCode));

const hasHazard = computed(() => Boolean(record.value.exceptionFaultCode));

const hasStop = computed(() => parseBoolean(record.value.exceptionCauseStop));

const stopTimeLabel = computed(() => {
  const durationText = formatDuration(stopDurationRecord.value.duration);
  return durationText
    ? `${formatDateTime(stopDurationRecord.value.start)} · ${durationText}`
    : formatDateTime(stopDurationRecord.value.start);
});

const stopReasonLabel = computed(() => {
  const stopReasonType = lastBoundManuLog.value.stopReasonType;
  return valueOrFallback(
    stopReasonType ? dictStore.getLabel('ExceptionStopReason', stopReasonType) : ''
  );
});

const descriptionLabel = computed(() => valueOrFallback(record.value.exceptionDesc));

const operatorLabel = computed(() => valueOrFallback(record.value.insertMan?.personName));

const detailItems = computed(() => [
  { key: 'path', label: t('system.manufacturingLogFieldPath'), value: pathLabel.value },
  {
    key: 'time',
    label: t('system.shiftHandoverFieldAbnormalTime'),
    value: formatDateTime(record.value.insertTime),
  },
  { key: 'area', label: t('system.abnormalStopTimeArea'), value: pathLabel.value },
  { key: 'equipment', label: t('system.abnormalStopTimeEquipment'), value: equipmentLabel.value },
  { key: 'hazard', label: t('system.abnormalReportHazardNo'), value: hazardLabel.value, hidden: !hasHazard.value },
  { key: 'handled', label: t('system.abnormalReportHandled'), value: formatYesNo(record.value.exceptionSceneHandled) },
  { key: 'stop', label: t('system.shiftHandoverFieldHasStop'), value: formatYesNo(hasStop.value) },
  { key: 'stopTime', label: t('system.shiftHandoverFieldStopTime'), value: stopTimeLabel.value, hidden: !hasStop.value },
  { key: 'reason', label: t('system.stopRecordSplitReason'), value: stopReasonLabel.value, hidden: !hasStop.value },
  { key: 'desc', label: t('system.abnormalReportDesc'), value: descriptionLabel.value },
  { key: 'operator', label: t('system.manufacturingLogFieldOperator'), value: operatorLabel.value },
]);

const visibleDetailItems = computed(() => detailItems.value.filter(item => !item.hidden));

// 业务函数
const hydrateFromStorage = key => {
  if (!key || !key.startsWith(STORAGE_PREFIX)) return;
  const payload = uni.getStorageSync(key);
  const parsedPayload = typeof payload === 'string' ? parseJsonOption(payload) : payload;
  record.value = parsedPayload?.record || {};
  selectedPath.value = Array.isArray(parsedPayload?.path) ? parsedPayload.path : [];
};

const handleEdit = () => {
  if (!orgId.value) {
    showNoticeModal({ title: t('common.orgMissing'), icon: 'none' });
    return;
  }
  uni.setStorageSync(EDIT_RECORD_KEY, {
    record: record.value || {},
    path: selectedPath.value,
  });
  uni.navigateTo({
    url: `/pages/production/abnormal-report-create?mode=edit&id=${record.value?.id || ''}&orgId=${orgId.value}${source.value === 'history' ? '&source=history' : ''}`,
  });
};

const handleDelete = async () => {
  const recordId = String(record.value?.id || '');
  if (!recordId) {
    showNoticeModal({ title: t('system.manufacturingLogNoRecordId'), icon: 'none' });
    return;
  }
  if (deleting.value) return;

  const res = await showConfirmModal({
    title: t('system.abnormalReportConfirmDelete'),
    content: t('system.abnormalReportDeleteConfirmMsg'),
    cancelText: t('common.cancel'),
    confirmText: t('common.delete'),
    confirmColor: '#e5484d',
  });
  if (!res.confirm) return;

  deleting.value = true;
  uni.showLoading({ title: t('system.abnormalReportDeleting'), mask: true });
  try {
    await uni.$API.shiftHandover.deleteManufacturingLog(recordId);
    uni.setStorageSync('manufacturingLogCreated', true);
    uni.hideLoading();
    showNoticeModal({ title: t('common.deleteSuccess'), icon: 'success' });
    setTimeout(() => {
      uni.navigateBack();
    }, 500);
  } catch (error) {
    console.error('[异常填报查看] 删除失败:', error);
    uni.hideLoading();
    showNoticeModal({ title: getErrorMessage(error) || t('system.abnormalReportDeleteFail'), icon: 'none' });
  } finally {
    deleting.value = false;
  }
};

// 生命周期
onLoad(options => {
  orgId.value = options?.orgId || '';
  source.value = options?.source === 'history' ? 'history' : '';
  storageKey.value = options?.storageKey ? decodeURIComponent(options.storageKey) : '';
  hydrateFromStorage(storageKey.value);
  dictStore.ensureLoaded().catch(error => {
    console.warn('[异常填报查看] 加载停机原因字典失败:', error);
  });
});

onUnload(() => {
  if (storageKey.value) uni.removeStorageSync(storageKey.value);
});
</script>

<style lang="scss" scoped>
.abnormal-report-view-page {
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
  color: #666666;
  font-weight: 400;
}

.detail-value {
  margin-top: 4px;
  color: #2f2f2f;
  font-weight: 500;
  word-break: break-word;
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
  grid-template-columns: repeat(2, 1fr);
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

.bottom-btn[disabled] {
  color: #999999;
  background: #ffffff;
}

.btn-hover {
  background: #f5f8ff;
}
</style>
