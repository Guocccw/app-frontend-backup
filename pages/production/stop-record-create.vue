<template>
  <view class="stop-record-page">
    <custom-nav-bar :title="t('system.shiftHandoverStopRecordTitle')" bg-color="#ffffff" tint-color="#111111" :blur="false" />

    <scroll-view scroll-y class="page-scroll">
      <view class="form-panel">
        <view class="form-row">
          <text class="form-label">{{ t('system.stopRecordSplitPath') }}</text>
          <view class="form-value-wrap">
            <text class="form-value path-value">{{ pathLabel }}</text>
          </view>
        </view>

        <view class="form-row">
          <text class="form-label">{{ t('system.stopRecordSplitEquipment') }}</text>
          <view class="form-value-wrap">
            <text class="form-value path-value">{{ equipmentLabel }}</text>
          </view>
        </view>

        <view class="form-row-compact">
          <text class="form-label">{{ t('system.stopRecordSplitDuration') }}</text>
          <view class="form-value-wrap time-value-wrap">
            <text v-for="(line, index) in stopTimeLines" :key="index" class="form-value time-value">{{ line }}</text>
          </view>
        </view>

        <view class="form-row selectable">
          <text class="form-label">{{ t('system.stopRecordSplitReason') }}</text>
          <picker class="reason-picker" mode="selector" :range="reasonLabels" :value="reasonIndex"
            :disabled="dictStore.loading || !reasonItems.length" @change="handleReasonChange">
            <view class="form-value-wrap">
              <text class="form-value path-value" :class="{ placeholder: !selectedReason }">{{ reasonText }}</text>
              <uni-icons type="bottom" size="16" color="#b8b8b8"></uni-icons>
            </view>
          </picker>
        </view>

        <view v-if="stopType === 'exception'" class="form-row selectable">
          <text class="form-label">{{ t('system.stopRecordSplitExplain') }}</text>
          <picker class="reason-picker" mode="selector" :range="explainLabels" :value="explainIndex"
            :disabled="explainLoading || !explainItems.length" @change="handleExplainChange">
            <view class="form-value-wrap">
              <text class="form-value path-value" :class="{ placeholder: !selectedExplain }">{{ explainText }}</text>
              <uni-icons type="bottom" size="16" color="#b8b8b8"></uni-icons>
            </view>
          </picker>
        </view>

        <view class="desc-section">
          <text class="desc-title">{{ t('system.stopRecordSplitExplain') }}</text>
          <textarea v-model="form.remark" class="desc-textarea" maxlength="500" :placeholder="t('system.stopRecordSplitExplainPlaceholder')"
            placeholder-class="desc-placeholder" :cursor-spacing="120" :show-confirm-bar="false" />
        </view>
      </view>
    </scroll-view>

    <view class="bottom-actions">
      <button class="action-btn cancel-btn" hover-class="btn-hover" @tap="handleCancel">{{ t('common.cancel') }}</button>
      <button class="action-btn confirm-btn" hover-class="confirm-hover" :class="{ disabled: submitting }"
        :loading="submitting" :disabled="submitting" @tap="handleSubmit">
        {{ t('common.save') }}
      </button>
    </view>
  </view>
  <custom-global-modal />
</template>

<script setup>

import { computed, reactive, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { userInfoStore } from '@/stores/user.js';
import { useDictStore } from '@/stores/dict.js';
const { t } = useI18n();

// Mose 开发

// 存储与上下文常量
const STOP_RECORD_STORAGE_PREFIX = 'stopRecordCreate:';
const STOP_LOG_TYPE = '2';

const userStore = userInfoStore();
const dictStore = useDictStore();

// 表单数据模型
const form = reactive({
  remark: '',
});

// 页面状态
const submitting = ref(false);
const orgId = ref('');
const nodeId = ref('');
const nodeType = ref('AREA');
const stopType = ref('exception');
const storageKey = ref('');
const stopRecord = ref({});
const areaNode = ref({});
const selectedPath = ref([]);
const selectedReason = ref(null);
const explainLoading = ref(false);
const explainList = ref([]);
const selectedExplain = ref(null);

// 派生状态
const dictCategory = computed(() => (stopType.value === 'normal' ? 'StopReason' : 'ExceptionStopReason'));
const reasonItems = computed(() => dictStore.getItems(dictCategory.value));
const reasonLabels = computed(() => reasonItems.value.map(getReasonLabel));
const reasonIndex = computed(() => {
  const index = reasonItems.value.findIndex(item => item.key === selectedReason.value?.key);
  return index >= 0 ? index : 0;
});
const reasonText = computed(() => {
  if (dictStore.loading) return t('common.loadingMore');
  if (!reasonItems.value.length) return t('system.abnormalSelectorEmptyStopReason');
  return selectedReason.value ? getReasonLabel(selectedReason.value) : t('system.stopRecordChooseReason');
});

const explainItems = computed(() => {
  if (stopType.value !== 'exception') return [];
  const list = Array.isArray(explainList.value) ? explainList.value : [];
  const reasonKey = selectedReason.value?.key || '';
  if (!reasonKey) return list;
  return list.filter(item => item.stopReasonType === reasonKey);
});

const explainLabels = computed(() => explainItems.value.map(item => item?.stopRemark || ''));

const explainIndex = computed(() => {
  const index = explainItems.value.findIndex(item => item.id === selectedExplain.value?.id);
  return index >= 0 ? index : 0;
});

const explainText = computed(() => {
  if (explainLoading.value) return t('common.loadingMore');
  if (!explainItems.value.length) return t('system.stopRecordEmptyExplain');
  return selectedExplain.value?.stopRemark ? selectedExplain.value.stopRemark : t('system.stopRecordChooseExplain');
});

const pathLabel = computed(() => {
  if (selectedPath.value.length) return selectedPath.value.join(' > ');
  return areaNode.value?.name || t('common.notFilled');
});

const equipmentLabel = computed(() => {
  const equipment = stopRecord.value?.equipmentDTO || {};
  return valueOrFallback(
    `${equipment.code ? `[${equipment.code}]` : ''} ${equipment.name || ''}`.trim(),
    equipment.name,
    equipment.code,
    stopRecord.value?.tagCode
  );
});

// 停机时长展示：起止时间分两行显示（首行带“至”），无法配对时回退为单行
const stopTimeLines = computed(() => {
  const start = pickFirst(stopRecord.value, ['start', 'stopTime', 'stopDateTime', 'haltTime', 'shutdownTime']);
  const end = pickFirst(stopRecord.value, ['end', 'endTime', 'resumeTime', 'finishTime']);
  const duration = pickFirst(stopRecord.value, ['duration', 'stopDuration']);
  const startText = formatDateTimeShort(start);
  const endText = end ? formatDateTimeShort(end) : formatDateTimeShort(calcEndTime(start, duration));
  const notFilled = t('common.notFilled');
  if (!start && !end && !duration) return [notFilled];
  if (startText !== notFilled && endText !== notFilled) return [`${startText} ${t('common.timeTo')}`, endText];
  return [`${startText} ${formatDuration(duration)}`];
});

// 工具函数
const valueOrFallback = (...values) => {
  for (const value of values) {
    if (value !== undefined && value !== null && value !== '') return value;
  }
  return t('common.notFilled');
};

const pickFirst = (source, keys) => {
  for (const key of keys) {
    const value = key.split('.').reduce((acc, part) => (acc ? acc[part] : undefined), source);
    if (value !== undefined && value !== null && value !== '') return value;
  }
  return '';
};

const getReasonLabel = item => item?.value || item?.text || item?.key || t('system.stopRecordUnnamedReason');

const parseJsonOption = value => {
  if (!value) return null;
  try {
    return JSON.parse(value);
  } catch (rawError) {
    try {
      return JSON.parse(decodeURIComponent(value));
    } catch (decodeError) {
      console.error('[停机记录] 解析页面参数失败:', decodeError);
      return null;
    }
  }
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

const formatDateTimeShort = value => {
  const timestamp = normalizeTimestamp(value);
  if (timestamp === null) return t('common.notFilled');
  const date = new Date(timestamp);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hour = String(date.getHours()).padStart(2, '0');
  const minute = String(date.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day} ${hour}:${minute}`;
};

const normalizeDurationMs = value => {
  if (value === null || value === undefined || value === '') return 0;
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return num > 86400 ? num : num * 1000;
};

const calcEndTime = (start, duration) => {
  const startTime = normalizeTimestamp(start);
  const durationMs = normalizeDurationMs(duration);
  if (startTime === null || !durationMs) return '';
  return startTime + durationMs;
};

const formatDuration = value => {
  const totalSeconds = Math.floor(normalizeDurationMs(value) / 1000);
  if (!totalSeconds) return t('common.notFilled');
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const parts = [];
  if (days > 0) parts.push(t('common.durationCompactDay', { days }));
  if (hours > 0) parts.push(t('common.durationCompactHour', { hours }));
  if (minutes > 0) parts.push(t('common.durationCompactMinute', { minutes }));
  if (seconds > 0 || !parts.length) parts.push(t('common.durationCompactSecond', { seconds }));
  return parts.join('');
};

const resolveInsertMan = () => {
  const info = userStore.userInfo || {};
  const id = pickFirst(info, ['accountId', 'id', 'userId']);
  const personName = pickFirst(info, [
    'personName',
    'name',
    'realName',
    'userName',
    'accountName',
    'person.realName',
    'person.personName',
    'person.name',
    'personInfo.personName',
    'personInfo.name',
    'employeeDTO.personName',
  ]);
  if (!id || !personName) return null;
  return { id, personName };
};

const normalizeAreaDTO = () => {
  if (areaNode.value?.id) return JSON.parse(JSON.stringify(areaNode.value));
  if (stopRecord.value?.equipmentDTO?.area?.id) return JSON.parse(JSON.stringify(stopRecord.value.equipmentDTO.area));
  return null;
};

const normalizeStopDurationDTO = () => ({
  ...JSON.parse(JSON.stringify(stopRecord.value || {})),
  type: stopRecord.value?.type || 'EQT',
  eqtAreaId: stopRecord.value?.eqtAreaId || stopRecord.value?.equipmentDTO?.id || stopRecord.value?.id || nodeId.value,
  tagCode: stopRecord.value?.tagCode || stopRecord.value?.equipmentDTO?.uuid || stopRecord.value?.equipmentDTO?.code || '',
  lastBoundManuLog: {
    ...(stopRecord.value?.lastBoundManuLog || {}),
    stopType: stopType.value,
    stopReasonType: selectedReason.value?.key || '',
    stopRemark: form.remark.trim(),
    insertMan: (stopRecord.value?.lastBoundManuLog && stopRecord.value.lastBoundManuLog.insertMan)
      ? stopRecord.value.lastBoundManuLog.insertMan
      : resolveInsertMan(),
    insertTime: (stopRecord.value?.lastBoundManuLog && stopRecord.value.lastBoundManuLog.insertTime)
      ? stopRecord.value.lastBoundManuLog.insertTime
      : Date.now(),
  },
});

const buildPayload = () => {
  const areaDTO = normalizeAreaDTO();
  return {
    id: null,
    orgId: orgId.value,
    logType: STOP_LOG_TYPE,
    insertMan: resolveInsertMan(),
    insertTime: Date.now(),
    areaDTO,
    log: form.remark.trim(),
    dwhStatDurationDTO: normalizeStopDurationDTO(),
    stopEqtDTO: stopRecord.value?.equipmentDTO || null,
    stopReasonType: selectedReason.value?.key || '',
    stopRemark: form.remark.trim(),
    stopType: stopType.value,
    exceptionPositionEqtDTO: null,
    exceptionPositionAreaDTO: null,
    exceptionDesc: null,
    exceptionHandleMethod: null,
    exceptionFaultId: null,
    exceptionFaultCode: null,
    exceptionCauseStop: null,
    exceptionSceneHandled: null,
    status: null,
  };
};

// 业务函数
const validateForm = () => {
  if (!orgId.value) {
    showNoticeModal({ title: t('common.orgMissing'), icon: 'none' });
    return false;
  }
  if (!stopRecord.value?.id) {
    showNoticeModal({ title: t('system.stopRecordNoRecord'), icon: 'none' });
    return false;
  }
  if (!selectedReason.value) {
    showNoticeModal({ title: t('system.stopRecordChooseReason'), icon: 'none' });
    return false;
  }
  if (!resolveInsertMan()) {
    showNoticeModal({ title: t('system.stopRecordNoUser'), icon: 'none' });
    return false;
  }
  return true;
};

const handleReasonChange = event => {
  const index = Number(event?.detail?.value || 0);
  selectedReason.value = reasonItems.value[index] || null;
  selectedExplain.value = null;
};

const handleExplainChange = event => {
  const index = Number(event?.detail?.value || 0);
  selectedExplain.value = explainItems.value[index] || null;
  if (selectedExplain.value?.stopRemark) {
    form.remark = selectedExplain.value.stopRemark;
  }
};

const loadExceptionExplains = async () => {
  if (!orgId.value || stopType.value !== 'exception') return;
  explainLoading.value = true;
  try {
    const res = await uni.$API.shiftHandover.getExceptionExplains(orgId.value);
    const rows = Array.isArray(res?.data) ? res.data : [];
    explainList.value = rows.map(item => ({
      id: item?.id || '',
      stopReasonType: item?.stopReasonType || '',
      stopRemark: item?.stopRemark || '',
      raw: item,
    })).filter(item => item.id && item.stopRemark);
  } catch (error) {
    console.error('[停机记录] 加载停机异常说明失败:', error);
    explainList.value = [];
    showNoticeModal({ title: t('system.stopRecordLoadExplainFail'), icon: 'none' });
  } finally {
    explainLoading.value = false;
  }
};

const handleCancel = () => {
  uni.navigateBack();
};

const handleSubmit = async () => {
  if (submitting.value || !validateForm()) return;
  submitting.value = true;
  uni.showLoading({ title: t('common.saving'), mask: true });
  try {
    await uni.$API.shiftHandover.batchUpdateStopDurations([normalizeStopDurationDTO()]);
    uni.setStorageSync('manufacturingLogCreated', true);
    if (storageKey.value) uni.removeStorageSync(storageKey.value);
    uni.hideLoading();
    showNoticeModal({ title: t('common.saveSuccess'), icon: 'success' });
    setTimeout(() => {
      uni.navigateBack();
    }, 500);
  } catch (error) {
    console.error('[停机记录] 保存失败:', error);
    uni.hideLoading();
    showNoticeModal({ title: error?.message || t('common.saveFail'), icon: 'none' });
  } finally {
    submitting.value = false;
  }
};

const hydrateFromStorage = key => {
  if (!key || !key.startsWith(STOP_RECORD_STORAGE_PREFIX)) return;
  const payload = uni.getStorageSync(key);
  const parsedPayload = typeof payload === 'string' ? parseJsonOption(payload) : payload;
  stopRecord.value = parsedPayload?.record || {};
  areaNode.value = parsedPayload?.area || {};
  selectedPath.value = Array.isArray(parsedPayload?.path) ? parsedPayload.path : [];
};

const hydrateReason = () => {
  const log = stopRecord.value?.lastBoundManuLog || {};
  const matched = reasonItems.value.find(item => item.key === log.stopReasonType);
  selectedReason.value = matched || reasonItems.value[0] || null;
  form.remark = log.stopRemark || '';
};

// 生命周期
onLoad(async options => {
  orgId.value = options?.orgId || '';
  nodeId.value = options?.nodeId || '';
  nodeType.value = options?.nodeType || 'AREA';
  stopType.value = options?.type === 'normal' ? 'normal' : 'exception';
  storageKey.value = options?.storageKey ? decodeURIComponent(options.storageKey) : '';
  hydrateFromStorage(storageKey.value);

  try {
    await dictStore.ensureLoaded();
    hydrateReason();
    await loadExceptionExplains();
  } catch (error) {
    console.error('[停机记录] 加载停机原因字典失败:', error);
    showNoticeModal({ title: t('system.stopRecordLoadReasonFail'), icon: 'none' });
  }
});
</script>

<style lang="scss" scoped>
@import "@/style/form-layout.scss";

.stop-record-page {
  position: relative;
  min-height: 100vh;
  padding-bottom: calc(88px + env(safe-area-inset-bottom));
  box-sizing: border-box;
  background: #f5f5f5;
  color: #222222;
  font-family: "PingFang SC", sans-serif;
}

.page-scroll {
  height: calc(100vh - 88px - env(safe-area-inset-bottom));
  box-sizing: border-box;
}

.form-panel {
  margin-top: 12px;
  padding: 16px 12px 0;
  background: #ffffff;
  overflow: hidden;
}

.form-row {
  @include record-form-row;
}

.form-row-compact {
  @include record-form-row(67px);
}

.form-row.selectable:active {
  opacity: 0.78;
}

.form-label {
  @include record-form-label;
}

.form-value-wrap {
  @include record-form-value-wrap;
}

.form-value {
  @include record-form-value(#757575, 14px);
}

.form-value.placeholder {
  color: #757575;
}

.path-value {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 起止时间多行展示：纵向排列并右对齐 */
.time-value-wrap {
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
}

.time-value {
  min-width: 0;
  text-align: right;
  word-break: break-word;
}

.reason-picker {
  flex: 1;
  min-width: 0;
}

.desc-section {
  padding: 15px 0 14px;
  border-bottom: 1px solid #f0f0f0;
  box-sizing: border-box;
}

.desc-title {
  display: block;
  color: #666666;
  font-size: 15px;
  line-height: 22px;
}

.desc-textarea {
  width: 100%;
  min-height: 120px;
  margin-top: 12px;
  color: #333333;
  font-size: 15px;
  line-height: 22px;
  box-sizing: border-box;
}

:deep(.desc-placeholder) {
  color: #999999;
  font-size: 15px;
}

.bottom-actions {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 20;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 16px;
  padding: 24px 12px calc(12px + env(safe-area-inset-bottom));
  box-sizing: border-box;
  background: #f7f7f7;
}

.action-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 44px;
  margin: 0;
  border-radius: 3px;
  font-size: 15px;
  line-height: 44px;
}

.action-btn::after {
  border: 0;
}

.cancel-btn {
  border: 1px solid #dddddd;
  color: #333333;
  background: #ffffff;
}

.confirm-btn {
  color: #ffffff;
  background: #1778fd;
}

.confirm-btn.disabled {
  opacity: 0.7;
}

.btn-hover,
.confirm-hover {
  opacity: 0.78;
}
</style>
