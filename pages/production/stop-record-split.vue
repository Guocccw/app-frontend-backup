<template>
  <view class="stop-split-page">
    <custom-nav-bar :title="t('system.stopRecordSplitTitle')" bg-color="#ffffff" tint-color="#111111" :blur="false" />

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

        <view class="form-row">
          <text class="form-label">{{ t('system.stopRecordSplitSegments') }}</text>
          <view class="toggle-group">
            <view class="toggle-option" :class="{ active: segmentCount === 2 }" @tap="setSegmentCount(2)">{{ t('system.stopRecordSplitTwo') }}</view>
            <view class="toggle-option" :class="{ active: segmentCount === 3 }" @tap="setSegmentCount(3)">{{ t('system.stopRecordSplitThree') }}</view>
          </view>
        </view>

        <view class="form-row datetime-row">
          <text class="form-label">{{ t('system.stopRecordSplitPoint1') }}</text>
          <view class="datetime-wrap" @click="splitPoint1PickerShow = true">
            <text class="form-value time-value">{{ splitPoint1 || t('common.pleaseSelect') }}</text>
          </view>
        </view>

        <view v-if="segmentCount === 3" class="form-row datetime-row">
          <text class="form-label">{{ t('system.stopRecordSplitPoint2') }}</text>
          <view class="datetime-wrap" @click="splitPoint2PickerShow = true">
            <text class="form-value time-value">{{ splitPoint2 || t('common.pleaseSelect') }}</text>
          </view>
        </view>
      </view>

      <view v-for="(segment, index) in segments" :key="segment.key" class="segment-panel">
        <view class="segment-title-row">
          <view class="segment-dot"></view>
          <text class="segment-title">{{ t('system.stopRecordSplitSegment', { index: index + 1 }) }}</text>
        </view>

        <view class="form-row">
          <text class="form-label">{{ t('system.stopRecordSplitStart') }}</text>
          <view class="form-value-wrap">
            <text class="form-value time-value">{{ formatDateTime(segmentRanges[index]?.start) }}</text>
          </view>
        </view>

        <view class="form-row">
          <text class="form-label">{{ t('system.stopRecordSplitEnd') }}</text>
          <view class="form-value-wrap">
            <text class="form-value time-value">{{ formatDateTime(segmentRanges[index]?.end) }}</text>
          </view>
        </view>

        <view class="form-row">
          <text class="form-label">{{ t('system.stopRecordSplitType') }}</text>
          <view class="toggle-group">
            <view class="toggle-option" :class="{ active: segment.stopType === 'normal' }"
              @tap="setStopType(index, 'normal')">
              {{ t('system.stopRecordSplitNormal') }}
            </view>
            <view class="toggle-option" :class="{ active: segment.stopType === 'exception' }"
              @tap="setStopType(index, 'exception')">
              {{ t('system.stopRecordSplitException') }}
            </view>
          </view>
        </view>

        <view class="form-row selectable">
          <text class="form-label">{{ t('system.stopRecordSplitReason') }}</text>
          <picker class="reason-picker" mode="selector" :range="getReasonLabels(segment)"
            :value="getReasonIndex(segment)" :disabled="dictStore.loading || !getReasonItems(segment).length"
            @change="handleReasonChange(index, $event)">
            <view class="form-value-wrap">
              <text class="form-value path-value" :class="{ placeholder: !segment.selectedReason }">
                {{ getReasonText(segment) }}
              </text>
              <uni-icons type="bottom" size="16" color="#b8b8b8"></uni-icons>
            </view>
          </picker>
        </view>

        <view v-if="segment.stopType === 'exception'" class="form-row selectable">
          <text class="form-label">{{ t('system.stopRecordSplitExplain') }}</text>
          <picker class="reason-picker" mode="selector" :range="getExplainLabels(segment)"
            :value="getExplainIndex(segment)" :disabled="explainLoading || !getExplainItems(segment).length"
            @change="handleExplainChange(index, $event)">
            <view class="form-value-wrap">
              <text class="form-value path-value" :class="{ placeholder: !segment.selectedExplain }">
                {{ getExplainText(segment) }}
              </text>
              <uni-icons type="bottom" size="16" color="#b8b8b8"></uni-icons>
            </view>
          </picker>
        </view>

        <view class="desc-section">
          <text class="desc-title">{{ t('system.stopRecordSplitExplain') }}</text>
          <textarea v-model="segment.remark" class="desc-textarea" maxlength="500" :placeholder="t('system.stopRecordSplitExplainPlaceholder')"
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

    <app-date-time-picker v-model:show="splitPoint1PickerShow" v-model="splitPoint1"
      mode="datetime" precision="second" value-type="string" format="YYYY-MM-DD HH:mm:ss"
      :min-date="originalStart + 1000" :max-date="splitPoint1Max" />
    <app-date-time-picker v-if="segmentCount === 3" v-model:show="splitPoint2PickerShow"
      v-model="splitPoint2" mode="datetime" precision="second" value-type="string"
      format="YYYY-MM-DD HH:mm:ss" :min-date="splitPoint2Min" :max-date="originalEnd - 1000" />
  </view>
  <custom-global-modal />
</template>

<script setup>

import { computed, reactive, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { userInfoStore } from '@/stores/user.js';
import { useDictStore } from '@/stores/dict.js';
import {
  AppDateTimePicker,
  formatDateValue,
  parseDateValue,
} from '@/components/common/date-picker';
const { t } = useI18n();

// Mose 开发
// 存储与上下文常量
const STOP_RECORD_STORAGE_PREFIX = 'stopRecordSplit:';

const userStore = userInfoStore();
const dictStore = useDictStore();

// 页面状态
const submitting = ref(false);
const orgId = ref('');
const storageKey = ref('');
const stopRecord = ref({});
const areaNode = ref({});
const selectedPath = ref([]);
const segmentCount = ref(2);
const splitPoint1 = ref('');
const splitPoint2 = ref('');
const splitPoint1PickerShow = ref(false);
const splitPoint2PickerShow = ref(false);
const explainLoading = ref(false);
const explainList = ref([]);

const segments = reactive([]);

// 派生状态
const pathLabel = computed(() => {
  if (selectedPath.value.length) return selectedPath.value.join(' > ');
  return areaNode.value?.name || t('common.notFilled');
});

const equipmentLabel = computed(() => {
  const equipment = stopRecord.value?.equipmentDTO || {};
  return valueOrFallback(
    `${equipment.code ? `[${equipment.code}]` : ''}${equipment.name || ''}`.trim(),
    equipment.name,
    equipment.code,
    stopRecord.value?.tagCode
  );
});

const originalStart = computed(() => pickTime(stopRecord.value, ['start', 'stopTime', 'stopDateTime', 'haltTime', 'shutdownTime']));
const originalEnd = computed(() => {
  const end = pickTime(stopRecord.value, ['end', 'endTime', 'resumeTime', 'finishTime']);
  if (end) return end;
  const durationEnd = calcEndTime(originalStart.value, pickFirst(stopRecord.value, ['duration', 'stopDuration']));
  return durationEnd || Date.now();
});

const stopTimeLines = computed(() => {
  if (!originalStart.value) return [t('common.notFilled')];
  const endText = pickTime(stopRecord.value, ['end', 'endTime', 'resumeTime', 'finishTime'])
    ? formatDateTimeShort(originalEnd.value)
    : `${formatDateTimeShort(originalEnd.value)}${t('system.stopRecordDurationByCurrent')}`;
  return [`${formatDateTimeShort(originalStart.value)} ${t('common.timeTo')}`, endText];
});

const segmentRanges = computed(() => {
  const first = normalizeTimestamp(splitPoint1.value);
  const second = normalizeTimestamp(splitPoint2.value);
  const start = originalStart.value;
  const end = originalEnd.value;
  if (segmentCount.value === 3) {
    return [
      { start, end: first },
      { start: first, end: second },
      { start: second, end },
    ];
  }
  return [
    { start, end: first },
    { start: first, end },
  ];
});
const splitPoint1Max = computed(() => {
  const second = normalizeTimestamp(splitPoint2.value);
  return segmentCount.value === 3 && second ? second - 1000 : originalEnd.value - 1000;
});
const splitPoint2Min = computed(() => {
  return (normalizeTimestamp(splitPoint1.value) || originalStart.value) + 1000;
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

const pickTime = (source, keys = []) => {
  const value = pickFirst(source, keys.length ? keys : ['start', 'insertTime', 'createTime']);
  return normalizeTimestamp(value) || 0;
};

const normalizeTimestamp = value => {
  if (!value && value !== 0) return null;
  return parseDateValue(value)?.getTime() ?? null;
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
  if (startTime === null || !durationMs) return 0;
  return startTime + durationMs;
};

const formatDateTime = value => {
  const timestamp = normalizeTimestamp(value);
  if (timestamp === null) return t('common.notFilled');
  return formatDateValue(timestamp, 'YYYY-MM-DD HH:mm:ss');
};

const formatDateTimeShort = value => {
  const timestamp = normalizeTimestamp(value);
  if (timestamp === null) return t('common.notFilled');
  return formatDateValue(timestamp, 'YYYY-MM-DD HH:mm');
};

const clone = value => JSON.parse(JSON.stringify(value || {}));

const getReasonLabel = item => item?.value || item?.text || item?.key || t('system.stopRecordUnnamedReason');
const getReasonCategory = segment => (segment.stopType === 'normal' ? 'StopReason' : 'ExceptionStopReason');
const getReasonItems = segment => dictStore.getItems(getReasonCategory(segment));
const getReasonLabels = segment => getReasonItems(segment).map(getReasonLabel);
const getReasonIndex = segment => {
  const index = getReasonItems(segment).findIndex(item => item.key === segment.selectedReason?.key);
  return index >= 0 ? index : 0;
};
const getReasonText = segment => {
  const items = getReasonItems(segment);
  if (dictStore.loading) return t('common.loadingMore');
  if (!items.length) return t('system.abnormalSelectorEmptyStopReason');
  return segment.selectedReason ? getReasonLabel(segment.selectedReason) : t('system.stopRecordChooseReason');
};

const getExplainItems = segment => {
  if (segment.stopType !== 'exception') return [];
  const reasonKey = segment.selectedReason?.key || '';
  if (!reasonKey) return explainList.value;
  return explainList.value.filter(item => item.stopReasonType === reasonKey);
};
const getExplainLabels = segment => getExplainItems(segment).map(item => item.stopRemark || '');
const getExplainIndex = segment => {
  const index = getExplainItems(segment).findIndex(item => item.id === segment.selectedExplain?.id);
  return index >= 0 ? index : 0;
};
const getExplainText = segment => {
  const items = getExplainItems(segment);
  if (explainLoading.value) return t('common.loadingMore');
  if (!items.length) return t('system.stopRecordEmptyExplain');
  return segment.selectedExplain?.stopRemark || t('system.stopRecordChooseExplain');
};

const createSegment = index => {
  const log = stopRecord.value?.lastBoundManuLog || {};
  const stopType = log.stopType === 'normal' ? 'normal' : 'exception';
  const reason = dictStore.getItems(stopType === 'normal' ? 'StopReason' : 'ExceptionStopReason')
    .find(item => item.key === log.stopReasonType);
  return {
    key: `segment-${index}-${Date.now()}`,
    stopType,
    selectedReason: reason || null,
    selectedExplain: null,
    remark: log.stopRemark || '',
  };
};

// 业务函数
const syncSegments = () => {
  while (segments.length < segmentCount.value) segments.push(createSegment(segments.length));
  while (segments.length > segmentCount.value) segments.pop();
};

const setSegmentCount = count => {
  segmentCount.value = count;
  syncSegments();
};

const setStopType = (index, type) => {
  const segment = segments[index];
  if (!segment || segment.stopType === type) return;
  segment.stopType = type;
  segment.selectedReason = null;
  segment.selectedExplain = null;
};

const handleReasonChange = (index, event) => {
  const segment = segments[index];
  if (!segment) return;
  const selectedIndex = Number(event?.detail?.value || 0);
  segment.selectedReason = getReasonItems(segment)[selectedIndex] || null;
  segment.selectedExplain = null;
};

const handleExplainChange = (index, event) => {
  const segment = segments[index];
  if (!segment) return;
  const selectedIndex = Number(event?.detail?.value || 0);
  segment.selectedExplain = getExplainItems(segment)[selectedIndex] || null;
  if (segment.selectedExplain?.stopRemark) segment.remark = segment.selectedExplain.stopRemark;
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

const inferDurationValue = durationMs => {
  const originalDuration = Number(pickFirst(stopRecord.value, ['duration', 'stopDuration']));
  return originalDuration > 86400 ? durationMs : Math.floor(durationMs / 1000);
};

const validateForm = () => {
  const start = originalStart.value;
  const end = originalEnd.value;
  const first = normalizeTimestamp(splitPoint1.value);
  const second = normalizeTimestamp(splitPoint2.value);
  if (!orgId.value) {
    showNoticeModal({ title: t('common.orgMissing'), icon: 'none' });
    return false;
  }
  if (!stopRecord.value?.id || !start || !end) {
    showNoticeModal({ title: t('system.stopRecordNoRecord'), icon: 'none' });
    return false;
  }
  if ((segmentCount.value === 2 && !(start < first && first < end)) ||
    (segmentCount.value === 3 && !(start < first && first < second && second < end))) {
    showNoticeModal({ title: t('system.stopRecordSplitInvalidTime'), icon: 'none' });
    return false;
  }
  for (let index = 0; index < segments.length; index += 1) {
    const segment = segments[index];
    if (!segment.stopType) {
      showNoticeModal({ title: t('system.stopRecordSplitChooseSegmentType', { index: index + 1 }), icon: 'none' });
      return false;
    }
    if (!segment.selectedReason?.key) {
      showNoticeModal({ title: t('system.stopRecordSplitChooseSegmentReason', { index: index + 1 }), icon: 'none' });
      return false;
    }
    if (index > 0 && segments[index - 1].selectedReason?.key === segment.selectedReason.key) {
      showNoticeModal({ title: t('system.stopRecordSplitAdjacentReasonSame'), icon: 'none' });
      return false;
    }
  }
  if (!resolveInsertMan()) {
    showNoticeModal({ title: t('system.stopRecordNoUser'), icon: 'none' });
    return false;
  }
  return true;
};

const buildPayload = () => segmentRanges.value.map((range, index) => {
  const segment = segments[index];
  const durationMs = Math.max(0, Number(range.end || 0) - Number(range.start || 0));
  const record = {
    ...clone(stopRecord.value),
    id: stopRecord.value?.id || null,
    orgId: orgId.value,
    start: range.start,
    end: range.end,
    duration: inferDurationValue(durationMs),
  };
  record.lastBoundManuLog = {
    ...clone(stopRecord.value?.lastBoundManuLog),
    id: null,
    stopType: segment.stopType,
    stopReasonType: segment.selectedReason?.key || '',
    stopRemark: (segment.remark || '').trim(),
    insertMan: resolveInsertMan(),
    insertTime: Date.now(),
  };
  return record;
});

const loadExceptionExplains = async () => {
  if (!orgId.value) return;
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
    console.error('[停机拆分] 加载停机异常说明失败:', error);
    explainList.value = [];
    showNoticeModal({ title: t('system.stopRecordLoadExplainFail'), icon: 'none' });
  } finally {
    explainLoading.value = false;
  }
};

const hydrateFromStorage = key => {
  if (!key || !key.startsWith(STOP_RECORD_STORAGE_PREFIX)) return;
  const payload = uni.getStorageSync(key);
  stopRecord.value = payload?.record || {};
  areaNode.value = payload?.area || {};
  selectedPath.value = Array.isArray(payload?.path) ? payload.path : [];
};

const initSplitPoints = () => {
  if (!originalStart.value || !originalEnd.value || originalStart.value >= originalEnd.value) return;
  const total = originalEnd.value - originalStart.value;
  splitPoint1.value = formatDateTime(originalStart.value + Math.floor(total / 2));
  splitPoint2.value = formatDateTime(originalStart.value + Math.floor((total * 2) / 3));
};

const handleCancel = () => {
  uni.navigateBack();
};

const handleSubmit = async () => {
  if (submitting.value || !validateForm()) return;
  const confirmRes = await uni.showModal({
    title: t('system.stopRecordSplitConfirmTitle'),
    content: t('system.stopRecordSplitConfirmContent'),
    cancelText: t('system.stopRecordSplitGoBack'),
    confirmText: t('common.submit'),
  });
  if (!confirmRes.confirm) return;

  submitting.value = true;
  uni.showLoading({ title: t('common.saving'), mask: true });
  try {
    await uni.$API.shiftHandover.splitStopDurations(buildPayload());
    uni.setStorageSync('manufacturingLogCreated', true);
    if (storageKey.value) uni.removeStorageSync(storageKey.value);
    uni.hideLoading();
    showNoticeModal({ title: t('common.saveSuccess'), icon: 'success' });
    setTimeout(() => {
      uni.navigateBack();
    }, 500);
  } catch (error) {
    console.error('[停机拆分] 保存失败:', error);
    uni.hideLoading();
    showNoticeModal({ title: error?.message || t('common.saveFail'), icon: 'none' });
  } finally {
    submitting.value = false;
  }
};

// 生命周期
onLoad(async options => {
  orgId.value = options?.orgId || '';
  storageKey.value = options?.storageKey ? decodeURIComponent(options.storageKey) : '';
  hydrateFromStorage(storageKey.value);
  initSplitPoints();

  try {
    await dictStore.ensureLoaded();
    syncSegments();
    await loadExceptionExplains();
  } catch (error) {
    console.error('[停机拆分] 加载停机原因字典失败:', error);
    showNoticeModal({ title: t('system.stopRecordLoadReasonFail'), icon: 'none' });
  }
});
</script>

<style lang="scss" scoped>
@import "@/style/form-layout.scss";

.stop-split-page {
  position: relative;
  min-height: 100vh;
  padding-bottom: calc(96px + env(safe-area-inset-bottom));
  box-sizing: border-box;
  background: #f5f5f5;
  color: #222222;
  font-family: "PingFang SC", sans-serif;
}

.page-scroll {
  height: calc(100vh - 96px - env(safe-area-inset-bottom));
  box-sizing: border-box;
}

.form-panel,
.segment-panel {
  margin-top: 12px;
  padding: 16px 12px 0;
  background: #ffffff;
  overflow: hidden;
  box-sizing: border-box;
}

.form-row {
  @include record-form-row;
}

.form-row.selectable:active {
  opacity: 0.78;
}

.form-row-compact {
  @include record-form-row(67px);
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
  color: #b8b8b8;
}

.path-value {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.time-value-wrap {
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
}

.time-value {
  min-width: 0;
  text-align: right;
  word-break: break-word;
}

.toggle-group {
  display: flex;
  justify-content: flex-end;
  flex: 1;
  gap: 8px;
  min-width: 0;
}

.toggle-option {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1 1 0;
  min-width: 0;
  height: 32px;
  padding: 0 12px;
  border-radius: 31px;
  color: #333333;
  font-size: 15px;
  line-height: 32px;
  text-align: center;
  white-space: nowrap;
  box-sizing: border-box;
  background: #f5f5f5;
}

.toggle-option.active {
  background: rgba(23, 120, 253, 0.1);
  color: #1778fd;
}

.datetime-row {
  align-items: center;
}

.datetime-wrap {
  flex: 1;
  min-width: 0;
}

:deep(.uni-date-x) {
  width: 100%;
}

:deep(.uni-date__x-input) {
  color: #333333;
  font-size: 28rpx;
  text-align: right;
}

:deep(.uni-date__icon-clear) {
  display: none;
}

.segment-title-row {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 28px;
  margin-bottom: 8px;
}

.segment-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #1778fd;
}

.segment-title {
  color: #333333;
  font-size: 15px;
  font-weight: 600;
  line-height: 22px;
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
  background: #f7f7f7;
  box-sizing: border-box;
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
  background: #ffffff;
  color: #333333;
}

.confirm-btn {
  background: #1778fd;
  color: #ffffff;
}

.confirm-btn.disabled {
  opacity: 0.72;
}

.btn-hover,
.confirm-hover {
  opacity: 0.86;
}

@media screen and (max-width: 340px) {
  .toggle-group {
    gap: 6px;
  }

  .toggle-option {
    padding: 0 6px;
    font-size: 14px;
  }
}
</style>
