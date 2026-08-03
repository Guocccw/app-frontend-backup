<template>
  <scan-action-shell :title="$t('mine.quickInspection')" :loading="deviceLoading || pageLoading">
    <template #device>
      <scan-device-card :title="deviceTitle" :model="device.model" :image-url="device.imageUrl"
        :status-text="runningStatusText" :status-class="runningStatusClass" />
    </template>

    <scan-section-head :title="$t('mine.inspectionItems')" />

    <view v-if="!tasks.length" class="empty-card">{{ $t('mine.noExecutableInspectionTask') }}</view>

    <view v-for="(task, taskIndex) in tasks" :key="task.localKey || task.id" class="inspection-card">
            <view class="item-head">
              <view class="item-title">
                <text class="blue-dot" />
                <text class="item-title-text">{{ task.patrolSchemeName }}</text>
              </view>
              <view class="delete-btn" hover-class="delete-btn--hover" :hover-stay-time="100"
                @tap.stop="removeTask(taskIndex)">
                <u-icon name="trash" size="36rpx" color="#ff4d4f" />
              </view>
            </view>

            <view v-for="(item, itemIndex) in task.taskItemList" :key="item.id" class="inspection-item">
              <view class="inspection-row" hover-class="inspection-row--hover" :hover-stay-time="100">
                <view class="row-main">
                  <text class="row-label">{{ getItemTitle(item) }}</text>
                </view>

                <view class="row-right">
                  <view v-if="isSelectItem(item)" class="row-value-wrap" @tap="openSelectItem(item)">
                    <text class="row-value" :class="getPatrolValueClass(item)">{{
                      displayPatrolValue(item) }}</text>
                    <u-icon name="arrow-right" size="28rpx" color="#b5b5b5" />
                  </view>
                  <view v-else-if="isOpcItem(item)" class="row-value-wrap row-value-wrap--button" @tap="fetchItemValue(item)">
                    <text class="row-value" :class="getPatrolValueClass(item)">{{
                      displayPatrolValue(item) }}</text>
                    <u-icon name="reload" size="28rpx" color="#1677ff" />
                  </view>
                  <input v-else-if="isManualEntryItem(item)" class="row-input" :type="isNumberInput(item) ? 'digit' : 'text'"
                    :value="item.patrolValue || ''" :placeholder="$t('mine.tapToInput')" placeholder-class="row-input-placeholder"
                    @input="onItemInput(item, $event)" @blur="formatItemInput(item)" />
                  <view v-if="showMeasureButton(item)" class="measure-btn" @tap.stop="openMeasureAction(item)">
                    <text class="measure-btn-text">{{ getMeasureButtonText(item) }}</text>
                  </view>
                  <text v-if="shouldShowDecideText(item)" class="decide-text" :class="getDecideClass(item.patrolDecide)">{{ getDecideText(item.patrolDecide)
                    }}</text>
                </view>
              </view>

              <view v-if="isAbnormalItem(item)" class="bug-panel">
                <view class="bug-head">
                  <view class="bug-title">
                    <text class="red-dot" />
                    <text class="bug-title-text">{{ $t('mine.hazardInfo') }}</text>
                  </view>
                  <view class="treated-row" @tap="toggleTreated(item)">
                    <view class="treated-check" :class="{ 'treated-check--active': item.submitStatus === 'TREATED' }">
                      <u-icon v-if="item.submitStatus === 'TREATED'" name="checkbox-mark" size="24rpx" color="#ffffff" />
                    </view>
                    <text class="treated-text">{{ $t('mine.treatedOnSite') }}</text>
                  </view>
                </view>
                <textarea v-model="item.treatDesc" class="bug-textarea" :placeholder="$t('mine.completeDescPlaceholder')"
                  placeholder-class="bug-placeholder" maxlength="200" :show-confirm-bar="false" :auto-height="false"
                  @input="saveLocalTasks" />
                <view v-if="item.localAudio?.url || getItemPhotoList(item).length" class="bug-media">
                  <view v-if="item.localAudio?.url" class="audio-chip" @tap="playAudio(item)">
                    <image class="audio-wave" src="/static/image/mine/scan/audio-wave.png" mode="aspectFit" />
                    <text class="audio-duration">{{ item.localAudio.duration || '60\"' }}</text>
                    <image class="audio-play" src="/static/image/mine/scan/audio-play.png" mode="aspectFit" />
                    <view class="audio-delete" @tap.stop="removeAudio(item)">
                      <u-icon name="close" size="18rpx" color="#ffffff" />
                    </view>
                  </view>
                  <view v-if="getItemPhotoList(item).length" class="photo-list">
                    <view v-for="(photo, photoIndex) in getItemPhotoList(item)" :key="photo.key" class="photo-item">
                      <image class="photo-thumb" :src="photo.url" mode="aspectFill" @tap="previewPhoto(item, photoIndex)" />
                      <view class="photo-remove" @tap.stop="removePhoto(item, photoIndex)">
                        <u-icon name="close" size="18rpx" color="#ffffff" />
                      </view>
                    </view>
                  </view>
                </view>
                <view class="media-actions">
                  <view v-if="getItemPhotoList(item).length < 3" class="media-btn" @tap="chooseItemImage(taskIndex, itemIndex)">
                    <u-icon name="camera-fill" size="30rpx" color="#1677ff" />
                    <text class="media-text">{{ $t('mine.uploadPhoto') }}</text>
                  </view>
                  <view v-if="!item.localAudio?.url" class="media-btn" @touchstart.stop.prevent="onAudioPressStart(item)"
                    @touchend.stop.prevent="onAudioPressEnd" @touchcancel.stop.prevent="onAudioPressCancel">
                    <u-icon name="mic" size="30rpx" color="#1677ff" />
                    <text class="media-text">{{ isRecording && recordingItem === item ? $t('mine.recording') : $t('common.voiceInputTitle') }}</text>
                  </view>
                </view>
              </view>
            </view>
    </view>

    <template #overlay>
      <view v-if="waveVisible" class="wave-mask" @tap="closeWave">
        <view class="wave-panel" @tap.stop>
          <view class="wave-head">
            <text class="wave-title">{{ $t('mine.vibrationChart') }}</text>
            <view class="wave-close" @tap="closeWave">
              <u-icon name="close" size="28rpx" color="#333333" />
            </view>
          </view>
          <view class="wave-chart-wrap">
            <app-echart :option="waveOption" />
          </view>
        </view>
      </view>
    </template>

    <template #footer>
      <scan-submit-bar :text="submitting ? $t('mine.scanSubmitting') : $t('common.submit')" :disabled="submitting" @submit="submitInspection" />
    </template>
  </scan-action-shell>
</template>

<script setup>

import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api';
import AppEchart from '@/components/app-echart/app-echart.vue';
import { createBugReportAudioRecorder } from '@/pages/hidden-danger-manage/utils/bug-report-audio.js';
import { buildOssDownloadUrl } from '@/utils/attachment.js';
import ScanActionShell from './components/scan-action-shell.vue';
import ScanDeviceCard from './components/scan-device-card.vue';
import ScanSectionHead from './components/scan-section-head.vue';
import ScanSubmitBar from './components/scan-submit-bar.vue';
import {
  buildUploadFiles,
  getUserContext,
  normalizeUploadAttachments,
  pickFirst,
  unwrapData,
  useScanDevice,
} from './utils/scan-device.js';

const { t } = useI18n();

const LOCAL_KEY = 'localPatrolItems';
const SCAN_RESULT_PATROL_REFRESH_KEY = 'scanResultPatrolNeedRefresh';
const MANUAL_TASK_MODE = 'MANUAL';
const TREAT_MODE_FAULT = 'FAULT';
const TREAT_MODE_SITING = 'SITING';
const {
  loading: deviceLoading,
  device,
  deviceTitle,
  runningStatusText,
  runningStatusClass,
  init,
} = useScanDevice();
const tasks = ref([]);
const pageLoading = ref(false);
const submitting = ref(false);
const isS60 = ref(false);
const isRecording = ref(false);
const waveVisible = ref(false);
const waveVibra = ref(null);
let allowSaveDraft = true;
let recordingItem = null;

const waveOption = computed(() => buildVibrationChartOption(waveVibra.value));

const audioRecorder = createBugReportAudioRecorder({
  onStarted: () => {
    isRecording.value = true;
  },
  onStopped: res => {
    isRecording.value = false;
    if (recordingItem) {
      recordingItem.localAudio = audioRecorder.buildLocalAudioItem(res);
      saveLocalTasks();
    }
    recordingItem = null;
  },
  onError: () => {
    isRecording.value = false;
    recordingItem = null;
  },
});

onLoad(async options => {
  await init(options);
  detectThermalDevice();
  await loadTasks();
});

onUnload(() => {
  audioRecorder.destroy();
  saveLocalTasks();
});

async function loadTasks() {
  if (!device.id) return;
  pageLoading.value = true;
  try {
    const res = await API.patrol.getEqtPatrolSchemes(device.id);
    tasks.value = normalizeSchemes(unwrapData(res));
    if (!tasks.value.length) {
      toastAndBack(t('mine.noExecutableInspectionTask'));
      return;
    }
    fetchInitialOpcValues();
  } catch (error) {
    showNoticeModal({ title: error?.message || error?.msg || t('mine.inspectionLoadFailed'), icon: 'none' });
  } finally {
    pageLoading.value = false;
  }
}

function removeTask(index) {
  const removed = tasks.value.splice(index, 1);
  clearLocalTasks(getTaskDraftKeys(removed));
  saveLocalTasks();
}

function normalizeSchemes(data) {
  const rows = normalizeRows(data);
  const localMap = buildLocalItemMap();
  return rows
    .map((scheme, index) => buildRapidTask(scheme, index, localMap))
    .filter(task => task.taskItemList.length);
}

function normalizeRows(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.records)) return data.records;
  if (Array.isArray(data?.data)) return data.data;
  return [];
}

function buildRapidTask(scheme, schemeIndex, localMap) {
  const schemeId = pickFirst(scheme, ['id', 'schemeId']) || `scheme-${schemeIndex}`;
  const schemeName = pickFirst(scheme, ['name', 'schemeName']) || t('mine.schemeFallback');
  const items = scheme.schemeItemList || scheme.patrolSchemeItemList || scheme.itemList || [];
  const tmpId = Date.now() + schemeIndex * 1000;
  const task = {
    id: null,
    localKey: `manual-${schemeId}-${schemeIndex}-${tmpId}`,
    code: null,
    orgId: scheme.orgId || getUserContext().orgId,
    equipment: scheme.equipment || { id: device.id },
    eqtPatrolScheme: { id: schemeId, name: schemeName },
    patrolTaskMode: MANUAL_TASK_MODE,
    taskMode: MANUAL_TASK_MODE,
    patrolResult: 'NORMAL',
    actualEndTime: null,
    patrolStatus: 'TOPATROL',
    actualAccount: null,
    patrolSchemeName: schemeName,
    abnormalItemIds: [],
    isTreat: false,
    taskItemList: [],
  };
  task.taskItemList = items.map((row, index) => buildRapidTaskItem(row, index, schemeId, schemeIndex, tmpId, localMap));
  return task;
}

function buildRapidTaskItem(row, index, schemeId, schemeIndex, tmpId, localMap) {
  const patrolItem = row.patrolItem || row.item || {};
  const rawItemId = pickFirst(row, ['id', 'itemId', 'patrolItem.id']) || patrolItem.id || index;
  const tempId = `-${tmpId + index}${schemeIndex}`;
  const draftKey = `${schemeId}:${rawItemId}`;
  const item = {
    orgId: row.orgId || getUserContext().orgId,
    patrolItem,
    position: row.position || row.patrolPosition || '',
    sortOrder: row.sortOrder,
    resultRequired: row.resultRequired === true || row.resultRequired === 'true' || row.required === true || row.required === 'true',
    factoryObjParam: row.factoryObjParam || row.factoryObjectParam || row.objParam || null,
    llAlarm: row.llAlarm,
    hhAlarm: row.hhAlarm,
    referenceValue: row.referenceValue,
    guide: row.guide,
    scoreWt: row.scoreWt,
    lalarm: row.lalarm,
    halarm: row.halarm,
    patrolValue: null,
    patrolDecide: null,
    treatMode: null,
    major: null,
    treatDesc: null,
    submitStatus: null,
    bugReportId: null,
    bugReportCode: null,
    vibra: null,
    patrolItemPic: null,
    patrolItemAudio: null,
    id: tempId,
    patrolTaskItemTempId: tempId,
    draftKey,
    localPhotos: [],
    localAudio: null,
  };
  const localItem = localMap.get(draftKey) || localMap.get(String(rawItemId));
  applyInitialValue(item, localItem);
  return item;
}

function applyInitialValue(item, localItem) {
  if (localItem) {
    item.patrolValue = localItem.patrolValue;
    item.patrolDecide = localItem.patrolDecide;
    item.treatDesc = localItem.treatDesc;
    item.treatMode = normalizeTreatMode(localItem.treatMode);
    item.submitStatus = localItem.submitStatus;
    item.localPhotos = Array.isArray(localItem.localPhotos) ? localItem.localPhotos : [];
    item.localAudio = localItem.localAudio || null;
    item.patrolItemPic = localItem.patrolItemPic || null;
    item.patrolItemAudio = localItem.patrolItemAudio || null;
    return;
  }
  if (!item.resultRequired) {
    const referenceValue = item.referenceValue || item.patrolItem?.referenceValue;
    if (hasValue(referenceValue)) {
      item.patrolValue = referenceValue;
      judgeItemDecide(item);
    }
  }
  const options = getSelectOptions(item);
  if (isSelectItem(item) && options.length === 2 && !hasValue(item.patrolValue)) {
    item.patrolValue = getOptionValue(options[0]);
    judgeItemDecide(item);
  }
}

function isSelectItem(item) {
  return getValueMethod(item) === 'SELECT';
}

function isInputItem(item) {
  return getValueMethod(item) === 'INPUT';
}

function isManualEntryItem(item) {
  return isInputItem(item) || isMeasureItem(item);
}

function isOpcItem(item) {
  return getValueMethod(item) === 'OPC';
}

function isTemperatureItem(item) {
  return getValueMethod(item) === 'TEMPATRUE';
}

function isVibrationItem(item) {
  return getValueMethod(item) === 'VIRBRATION';
}

function isMeasureItem(item) {
  return isTemperatureItem(item) || isVibrationItem(item);
}

function isNumberInput(item) {
  return String(item.patrolItem?.dataType || item.dataType || '').toUpperCase() === 'NUMBER';
}

function showMeasureButton(item) {
  return isMeasureItem(item);
}

function getMeasureButtonText(item) {
  if (isTemperatureItem(item)) return isS60.value ? t('mine.measureThermal') : t('mine.measureFetch');
  if (isVibrationItem(item)) return item.vibra ? t('mine.measureMore') : t('mine.measureFetch');
  return t('mine.measureFetch');
}

function getValueMethod(item) {
  const method = String(item.patrolItem?.valueMethod || item.valueMethod || '').toUpperCase();
  if (method === 'TEMPERATURE') return 'TEMPATRUE';
  if (method === 'VIBRATION') return 'VIRBRATION';
  return method;
}

function getSelectOptions(item) {
  const options = item.patrolItem?.itemDList || item.patrolItem?.options || item.itemDList || [];
  return Array.isArray(options) ? options : [];
}

function getOptionValue(option) {
  return pickFirst(option, ['value', 'name', 'label', 'text']) || String(option || '');
}

function getOptionLabel(option) {
  return getOptionValue(option);
}

function openSelectItem(item) {
  const options = getSelectOptions(item);
  if (!options.length) {
    showNoticeModal({ title: t('mine.noOptions'), icon: 'none' });
    return;
  }
  uni.showActionSheet({
    itemList: options.map(getOptionLabel),
    success: res => {
      item.patrolValue = getOptionValue(options[res.tapIndex]);
      judgeItemDecide(item);
      saveLocalTasks();
    },
  });
}

function onItemInput(item, event) {
  item.patrolValue = normalizeNumberInput(item, event?.detail?.value ?? '');
  judgeItemDecide(item);
  saveLocalTasks();
}

function formatItemInput(item) {
  if (!isNumberInput(item) || !hasValue(item.patrolValue)) return;
  const formatted = formatNumberByPrecision(item.patrolValue, getItemPrecision(item));
  if (hasValue(formatted)) {
    item.patrolValue = formatted;
    judgeItemDecide(item);
    saveLocalTasks();
  }
}

function detectThermalDevice() {
  let nativeModel = '';
  // #ifdef APP-PLUS
  try {
    nativeModel = `${plus?.device?.vendor || ''} ${plus?.device?.model || ''}`;
  } catch (error) {
    nativeModel = '';
  }
  // #endif
  const modelText = `${nativeModel} ${device.model || ''} ${device.raw?.model || ''} ${device.raw?.equipmentModel?.code || ''}`.toUpperCase();
  isS60.value = modelText.includes('S60') || modelText.includes('S61') || modelText.includes('FLIR') || modelText.includes('THERMAL');
}

async function openMeasureAction(item) {
  if (isTemperatureItem(item)) {
    if (isS60.value) {
      await readThermalTemperature(item);
    } else {
      await readBluetoothTemperature(item);
    }
    return;
  }
  if (!item.vibra) {
    await readVibrationValue(item);
    return;
  }
  waveVibra.value = item.vibra;
  waveVisible.value = true;
}

async function readBluetoothTemperature(item) {
  const value = await readNativeMeasureValue(
    ['BluetoothThermometer', 'bleThermometer', 'ThermometerPlugin', 'temperature'],
    ['getTemperature', 'measure', 'startMeasure', 'read'],
    item
  );
  applyMeasureValue(item, value, t('mine.bluetoothTempUnavailable'));
}

async function readThermalTemperature(item) {
  const value = await readNativeMeasureValue(
    ['ThermalCamera', 'thermalCamera', 'ThermalPlugin', 'thermal'],
    ['getTemperature', 'measure', 'captureTemperature', 'read'],
    item
  );
  applyMeasureValue(item, value, t('mine.thermalTempUnavailable'));
}

async function readVibrationValue(item) {
  const result = await readNativeMeasureResult(
    ['VibrationCollector', 'vibrationCollector', 'VibrationPlugin', 'vibration'],
    ['getVibration', 'measure', 'startMeasure', 'read'],
    item
  );
  const series = result ? normalizeVibrationSeries(result) : [];
  const directValue = resolveMeasureValue(result);
  const value = hasValue(directValue) ? directValue : series.find(hasValue);
  if (!hasValue(value)) {
    showNoticeModal({ title: t('mine.vibrationUnavailable'), icon: 'none' });
    return;
  }
  item.vibra = result || { value };
  applyMeasureValue(item, value);
}

async function readNativeMeasureValue(pluginNames, methodNames, item) {
  const result = await readNativeMeasureResult(pluginNames, methodNames, item);
  return resolveMeasureValue(result);
}

async function readNativeMeasureResult(pluginNames, methodNames, item) {
  const plugin = getNativePlugin(pluginNames);
  if (!plugin) return null;
  const methodName = methodNames.find(name => typeof plugin[name] === 'function');
  if (!methodName) return null;
  const payload = {
    equipmentId: device.id,
    equipmentCode: device.code,
    patrolItemId: item.patrolItem?.id,
    paramId: getFactoryObjParamId(item),
  };
  try {
    return await new Promise(resolve => {
      let settled = false;
      const finish = value => {
        if (settled) return;
        settled = true;
        resolve(value);
      };
      const result = plugin[methodName](payload, finish);
      if (result && typeof result.then === 'function') {
        result.then(finish).catch(() => finish(null));
        return;
      }
      if (hasValue(result)) {
        finish(result);
        return;
      }
      setTimeout(() => finish(null), 1500);
    });
  } catch (error) {
    return null;
  }
}

function getNativePlugin(names = []) {
  if (typeof uni === 'undefined' || typeof uni.requireNativePlugin !== 'function') return null;
  for (let i = 0; i < names.length; i += 1) {
    try {
      const plugin = uni.requireNativePlugin(names[i]);
      if (plugin) return plugin;
    } catch (error) {
      continue;
    }
  }
  return null;
}

function resolveMeasureValue(result) {
  if (Array.isArray(result)) return resolveMeasureValue(result[0]);
  if (result && typeof result === 'object') {
    return pickFirst(result, ['value', 'temperature', 'temp', 'vibration', 'rms', 'speed', 'result', 'data.value', 'data.temperature', 'data.vibration']);
  }
  return result;
}

function applyMeasureValue(item, value, emptyMessage = '') {
  if (!hasValue(value)) {
    if (emptyMessage) showNoticeModal({ title: emptyMessage, icon: 'none' });
    return;
  }
  item.patrolValue = normalizeNumberInput(item, String(value), isNumberInput(item));
  judgeItemDecide(item);
  saveLocalTasks();
}

function fetchInitialOpcValues() {
  tasks.value.forEach(task => {
    task.taskItemList.forEach(item => {
      if (isOpcItem(item)) {
        fetchItemValue(item, true);
      }
    });
  });
}

async function fetchItemValue(item, silent = false) {
  const paramId = getFactoryObjParamId(item);
  if (!paramId) {
    if (!silent) {
      showNoticeModal({ title: t('mine.opcParamNotBound'), icon: 'none' });
    }
    return;
  }
  try {
    const res = await API.patrol.getRealTimeByObjParam([paramId]);
    const value = resolveRealtimeValue(unwrapData(res), paramId);
    if (hasValue(value)) {
      item.patrolValue = normalizeNumberInput(item, String(value), true);
      judgeItemDecide(item);
      saveLocalTasks();
    }
  } catch (error) {
    if (!silent) {
      showNoticeModal({ title: t('mine.realtimeFetchFailed'), icon: 'none' });
    }
  }
}

function getFactoryObjParamId(item) {
  return pickFirst(item, [
    'factoryObjParam.id',
    'factoryObjectParam.id',
    'objParam.id',
    'factoryObjParamId',
    'factoryObjectParamId',
    'objParamId',
    'paramId',
  ]);
}

function resolveRealtimeValue(data, paramId) {
  if (Array.isArray(data)) {
    const target = data.find(row => String(pickFirst(row, ['id', 'paramId', 'factoryObjParamId'])) === String(paramId)) || data[0];
    return pickFirst(target, ['value', 'val', 'dataValue', 'realValue', 'result']);
  }
  if (data && typeof data === 'object') {
    return data[paramId] || pickFirst(data, ['value', 'val', 'dataValue', 'realValue', 'result']);
  }
  return data || '';
}

function normalizeNumberInput(item, value, forceFormat = false) {
  if (!isNumberInput(item)) return value;
  let text = String(value ?? '').replace(/[^\d.-]/g, '');
  text = text.replace(/(?!^)-/g, '');
  const parts = text.split('.');
  if (parts.length > 2) {
    text = `${parts.shift()}.${parts.join('')}`;
  }
  const precision = getItemPrecision(item);
  if (precision >= 0 && text.includes('.')) {
    const [intPart, decimalPart = ''] = text.split('.');
    text = `${intPart}.${decimalPart.slice(0, precision)}`;
    if (precision === 0) text = intPart;
  }
  return forceFormat ? formatNumberByPrecision(text, precision) : text;
}

function formatNumberByPrecision(value, precision) {
  const num = Number(value);
  if (!Number.isFinite(num)) return '';
  if (precision < 0) return String(num);
  const fixed = num.toFixed(precision);
  return precision > 0 ? fixed.replace(/\.?0+$/, '') : fixed;
}

function getItemPrecision(item) {
  const value = pickFirst(item, [
    'precision',
    'decimalDigits',
    'decimalPlaces',
    'scale',
    'patrolItem.precision',
    'patrolItem.decimalDigits',
    'patrolItem.decimalPlaces',
    'patrolItem.scale',
    'patrolItem.unit.precision',
    'patrolItem.unit.decimalDigits',
    'patrolItem.unit.decimalPlaces',
    'patrolItem.unit.scale',
    'unit.precision',
    'unit.decimalDigits',
    'unit.decimalPlaces',
    'unit.scale',
  ]);
  const precision = Number(value);
  return Number.isInteger(precision) && precision >= 0 ? precision : -1;
}

function judgeItemDecide(item) {
  if (!hasValue(item.patrolValue) || !item.patrolItem) {
    item.patrolDecide = null;
    return;
  }
  const method = getValueMethod(item);
  if (method === 'SELECT') {
    const option = getSelectOptions(item).find(row => getOptionValue(row) === item.patrolValue);
    item.patrolDecide = option?.decide || option?.patrolDecide || 'NORMAL';
  } else if (isNumberInput(item)) {
    const value = Number(item.patrolValue);
    if (!Number.isFinite(value)) {
      item.patrolDecide = 'NORMAL';
    } else if ((hasValue(item.hhAlarm) && value > Number(item.hhAlarm)) || (hasValue(item.llAlarm) && value < Number(item.llAlarm))) {
      item.patrolDecide = 'SERIVAL';
    } else if ((hasValue(item.halarm) && value > Number(item.halarm)) || (hasValue(item.lalarm) && value < Number(item.lalarm))) {
      item.patrolDecide = 'LIGHT';
    } else {
      item.patrolDecide = 'NORMAL';
    }
  } else {
    item.patrolDecide = 'NORMAL';
  }
  if (isAbnormalItem(item) && !item.treatDesc) {
    item.treatDesc = `${item.position ? `${item.position} ` : ''}${item.patrolItem.name || ''}-${item.patrolValue}-`;
  }
}

function chooseItemImage(taskIndex, itemIndex) {
  const item = tasks.value[taskIndex]?.taskItemList?.[itemIndex];
  if (!item) return;
  uni.chooseImage({
    count: Math.max(1, 3 - getItemPhotoList(item).length),
    sizeType: ['compressed'],
    sourceType: ['album', 'camera'],
    success: res => {
      const paths = Array.isArray(res.tempFilePaths) ? res.tempFilePaths : [];
      item.localPhotos = item.localPhotos.concat(paths.filter(Boolean)).slice(0, 3);
      saveLocalTasks();
    },
  });
}

function getItemPhotoList(item) {
  const localRows = item.localPhotos.map((url, index) => ({
    key: `local-${url}`,
    type: 'local',
    index,
    url,
  }));
  const attachmentRows = (item.patrolItemPic?.attachments || [])
    .map((attachment, index) => ({
      key: `attachment-${attachment.id || attachment.no || index}`,
      type: 'attachment',
      index,
      url: buildAttachmentUrl(attachment),
    }))
    .filter(row => row.url);
  return localRows.concat(attachmentRows).slice(0, 3);
}

function buildAttachmentUrl(attachment) {
  return buildOssDownloadUrl(pickFirst(attachment, ['url', 'no', 'fileNo', 'ossNo']));
}

function previewPhoto(item, index) {
  const photos = getItemPhotoList(item).map(row => row.url);
  uni.previewImage({
    current: photos[index],
    urls: photos,
  });
}

function removePhoto(item, index) {
  const photo = getItemPhotoList(item)[index];
  if (!photo) return;
  if (photo.type === 'attachment') {
    item.patrolItemPic?.attachments?.splice(photo.index, 1);
    if (!item.patrolItemPic?.attachments?.length) {
      item.patrolItemPic = null;
    }
  } else {
    item.localPhotos.splice(photo.index, 1);
  }
  saveLocalTasks();
}

function toggleTreated(item) {
  if (item.submitStatus === 'TREATED') {
    item.submitStatus = 'TOREPORT';
    item.treatMode = TREAT_MODE_FAULT;
  } else {
    item.submitStatus = 'TREATED';
    item.treatMode = TREAT_MODE_SITING;
  }
  saveLocalTasks();
}

function onAudioPressStart(item) {
  if (isRecording.value || item.localAudio?.url) return;
  recordingItem = item;
  audioRecorder.onPressStart();
}

function onAudioPressEnd() {
  audioRecorder.onPressEnd();
}

function onAudioPressCancel() {
  audioRecorder.onPressCancel();
}

function playAudio(item) {
  if (!item.localAudio?.url) return;
  audioRecorder.play(item.localAudio.url);
}

function removeAudio(item) {
  item.localAudio = null;
  item.patrolItemAudio = null;
  saveLocalTasks();
}

function closeWave() {
  waveVisible.value = false;
}

async function submitInspection() {
  if (submitting.value) return;
  if (!device.id) {
    showNoticeModal({ title: t('mine.deviceInfoMissing'), icon: 'none' });
    return;
  }
  if (!tasks.value.length) {
    showNoticeModal({ title: t('mine.noSubmittableInspectionItem'), icon: 'none' });
    return;
  }
  submitting.value = true;
  const failedTasks = [];
  const errorMessages = [];
  const submitTasks = [...tasks.value];
  let okNum = 0;
  for (let i = 0; i < submitTasks.length; i += 1) {
    const validateMessage = validateTask(submitTasks[i]);
    if (validateMessage) {
      failedTasks.push(submitTasks[i]);
      errorMessages.push(validateMessage);
      continue;
    }
    try {
      const payload = await buildSubmitPayload(submitTasks[i]);
      await API.patrol.submitPatrolTask(payload);
      okNum += 1;
    } catch (error) {
      failedTasks.push(submitTasks[i]);
      const message = getSubmitErrorMessage(error);
      if (message) errorMessages.push(message);
    }
  }
  submitting.value = false;
  if (failedTasks.length) {
    clearLocalTasks(getTaskDraftKeys(submitTasks));
    tasks.value = failedTasks;
    saveLocalTasks();
    const errorMessage = errorMessages.find(Boolean);
    showNoticeModal({
      title: errorMessage || (okNum > 0
        ? t('mine.submitResult', { ok: okNum, fail: failedTasks.length })
        : t('mine.submitRetry')),
      icon: 'none',
      duration: errorMessage ? 5000 : 3000,
    });
    return;
  }
  allowSaveDraft = false;
  clearLocalTasks();
  markScanResultPatrolNeedRefresh();
  showNoticeModal({ title: t('common.submitSuccess'), icon: 'success' });
  setTimeout(() => uni.navigateBack(), 500);
}

function markScanResultPatrolNeedRefresh() {
  uni.setStorageSync(SCAN_RESULT_PATROL_REFRESH_KEY, JSON.stringify({
    id: device.id,
    code: device.code,
    time: Date.now(),
  }));
}

function validateTask(task) {
  for (let i = 0; i < task.taskItemList.length; i += 1) {
    const item = task.taskItemList[i];
    if (!hasValue(item.patrolValue)) return t('mine.fillItem', { title: getItemTitle(item) });
  }
  return '';
}

function getSubmitErrorMessage(error) {
  const data = unwrapData(error);
  const message = pickFirst(data, [
    'message',
    'msg',
    'error',
    'data.message',
    'data.msg',
    'data.error',
  ]);
  return message ? String(message) : '';
}

async function buildSubmitPayload(task) {
  const user = getUserContext();
  const abnormalItemIds = [];
  const taskItemList = [];
  let hasAbnormal = false;
  for (let i = 0; i < task.taskItemList.length; i += 1) {
    const item = task.taskItemList[i];
    judgeItemDecide(item);
    if (!item.patrolDecide) item.patrolDecide = 'NORMAL';
    if (isAbnormalItem(item)) {
      hasAbnormal = true;
      if (item.submitStatus !== 'TREATED') {
        item.treatMode = TREAT_MODE_FAULT;
        item.submitStatus = item.submitStatus || 'TOREPORT';
      } else {
        item.treatMode = TREAT_MODE_SITING;
      }
      abnormalItemIds.push(item.id || item.patrolTaskItemTempId);
      await uploadItemMedia(item);
    }
    taskItemList.push(cleanSubmitItem(item));
  }
  const approveStatus = abnormalItemIds.length ? 'APPROVED' : task.approveStatus;
  const payload = {
    orgId: task.orgId || user.orgId,
    equipment: task.equipment || { id: device.id },
    eqtPatrolScheme: task.eqtPatrolScheme,
    patrolTaskMode: task.patrolTaskMode,
    taskMode: task.taskMode,
    patrolResult: hasAbnormal ? 'EXCEPTION' : 'NORMAL',
    patrolStatus: 'PATROLED',
    actualEndTime: Date.now(),
    actualAccount: { id: user.accountId },
    patrolSchemeName: task.patrolSchemeName,
    abnormalItemIds,
    isTreat: task.isTreat,
    taskItemList,
    ...(approveStatus ? { approveStatus } : {}),
  };
  if (hasValue(task.id)) payload.id = task.id;
  if (hasValue(task.code)) payload.code = task.code;
  return payload;
}

async function uploadItemMedia(item) {
  const audioPath = item.localAudio?.filePath || item.localAudio?.url || '';
  const paths = item.localPhotos.concat(audioPath ? [audioPath] : []);
  if (!paths.length) return;
  const res = await API.patrol.uploadPatrolTaskAttachment({
    files: buildUploadFiles(paths),
    formData: {
      name: t('mine.attachmentPack'),
      filename: t('mine.attachmentPack'),
    },
  });
  const attachments = normalizeUploadAttachments(res, paths);
  const photoAttachments = attachments.slice(0, item.localPhotos.length);
  const audioAttachment = audioPath ? attachments[item.localPhotos.length] : null;
  if (photoAttachments.length) {
    const currentAttachments = item.patrolItemPic?.attachments || [];
    item.patrolItemPic = {
      id: item.patrolItemPic?.id || null,
      orgId: item.orgId || getUserContext().orgId,
      attachments: currentAttachments.concat(photoAttachments.map(row => normalizeSubmitAttachment(row, 'picture'))).slice(0, 3),
    };
    item.localPhotos = [];
  }
  if (audioAttachment) {
    item.localAudio.attachment = normalizeSubmitAttachment(audioAttachment, 'audio');
    item.patrolItemAudio = {
      id: item.patrolItemAudio?.id || null,
      orgId: item.orgId || getUserContext().orgId,
      attachments: [item.localAudio.attachment],
    };
  }
}

function normalizeSubmitAttachment(attachment, fallbackType = 'picture') {
  return {
    id: null,
    name: attachment?.name || attachment?.fileName || '',
    no: attachment?.no || attachment?.fileNo || attachment?.ossNo || attachment?.url || '',
    type: attachment?.type || attachment?.objectType || fallbackType,
    size: attachment?.size || attachment?.fileSize || 0,
    status: attachment?.status || 'success',
  };
}

function cleanSubmitItem(item) {
  const payload = {
    orgId: item.orgId,
    patrolItem: item.patrolItem,
    position: item.position,
    sortOrder: item.sortOrder,
    resultRequired: item.resultRequired,
    factoryObjParam: item.factoryObjParam,
    llAlarm: item.llAlarm,
    hhAlarm: item.hhAlarm,
    referenceValue: item.referenceValue,
    guide: item.guide,
    scoreWt: item.scoreWt,
    lalarm: item.lalarm,
    halarm: item.halarm,
    patrolValue: item.patrolValue,
    patrolDecide: item.patrolDecide,
    treatMode: normalizeTreatMode(item.treatMode),
    major: item.major,
    treatDesc: item.treatDesc,
    submitStatus: item.submitStatus,
    bugReportId: item.bugReportId,
    bugReportCode: item.bugReportCode,
    vibra: item.vibra,
    patrolItemPic: cleanAttachmentPackage(item.patrolItemPic, 'picture'),
    patrolItemAudio: cleanAttachmentPackage(item.patrolItemAudio, 'audio'),
    id: Number(item.id) < 0 ? null : item.id,
    patrolTaskItemTempId: item.patrolTaskItemTempId,
  };
  return payload;
}

function cleanAttachmentPackage(packageValue, fallbackType = 'picture') {
  if (!packageValue?.attachments?.length) return null;
  return {
    id: null,
    orgId: packageValue.orgId || getUserContext().orgId,
    attachments: packageValue.attachments.map(row => normalizeSubmitAttachment(row, fallbackType)),
  };
}

function isAbnormalItem(item) {
  return item.patrolDecide === 'LIGHT' || item.patrolDecide === 'SERIVAL';
}

function normalizeTreatMode(value) {
  if (value === 'XIANCHANGYICHULI') return TREAT_MODE_SITING;
  if (value === TREAT_MODE_SITING || value === TREAT_MODE_FAULT || value === 'TODO') return value;
  return value || null;
}

function hasValue(value) {
  return value !== undefined && value !== null && value !== '';
}

function getItemTitle(item) {
  return [item.position, item.patrolItem?.name || item.patrolItem?.itemName || t('mine.inspectionItemFallback')].filter(Boolean).join(' ');
}

function displayPatrolValue(item) {
  if (hasValue(item.patrolValue)) return item.patrolValue;
  if (isSelectItem(item)) return t('mine.tapToSelect');
  if (getValueMethod(item) === 'OPC') return t('mine.tapToFetch');
  return t('mine.tapToInput');
}

function getDecideText(decide) {
  if (decide === 'NORMAL') return t('common.normal');
  if (decide === 'LIGHT') return t('common.abnormal');
  if (decide === 'SERIVAL') return t('mine.decideSevere');
  return '';
}

function getDecideClass(decide) {
  return {
    'decide-text--normal': decide === 'NORMAL',
    'decide-text--light': decide === 'LIGHT',
    'decide-text--serival': decide === 'SERIVAL',
  };
}

function getPatrolValueClass(item) {
  return {
    'row-value--muted': !hasValue(item.patrolValue),
    'row-value--normal': item.patrolDecide === 'NORMAL',
    'row-value--light': item.patrolDecide === 'LIGHT',
    'row-value--serival': item.patrolDecide === 'SERIVAL',
  };
}

function shouldShowDecideText(item) {
  return !!getDecideText(item.patrolDecide) && !isSelectItem(item);
}

function buildLocalItemMap() {
  return new Map(readLocalItems().map(item => [String(item.draftKey || item.id), item]));
}

function readLocalItems() {
  try {
    const value = uni.getStorageSync(LOCAL_KEY);
    const rows = typeof value === 'string' ? JSON.parse(value) : value;
    return Array.isArray(rows) ? rows : [];
  } catch (error) {
    return [];
  }
}

function saveLocalTasks() {
  if (!allowSaveDraft) return;
  if (!tasks.value.length) return;
  const currentKeys = getCurrentDraftKeys();
  const rows = readLocalItems().filter(item => !currentKeys.has(String(item.draftKey)));
  tasks.value.forEach(task => {
    task.taskItemList.forEach(item => {
      if (shouldPersistLocalItem(item)) {
        rows.push({
          id: item.id,
          draftKey: item.draftKey,
          patrolValue: item.patrolValue,
          patrolDecide: item.patrolDecide,
          treatDesc: item.treatDesc,
          treatMode: item.treatMode,
          submitStatus: item.submitStatus,
          localPhotos: item.localPhotos,
          localAudio: item.localAudio,
          patrolItemPic: item.patrolItemPic,
          patrolItemAudio: item.patrolItemAudio,
        });
      }
    });
  });
  if (rows.length) {
    uni.setStorageSync(LOCAL_KEY, JSON.stringify(rows));
  } else {
    clearLocalTasks();
  }
}

function shouldPersistLocalItem(item) {
  return hasValue(item.patrolValue)
    || item.localPhotos.length
    || !!item.localAudio?.url
    || (item.patrolItemPic?.attachments || []).length > 0
    || (item.patrolItemAudio?.attachments || []).length > 0;
}

function clearLocalTasks(keys = getCurrentDraftKeys()) {
  if (!keys.size) return;
  const rows = readLocalItems().filter(item => !keys.has(String(item.draftKey)));
  if (rows.length) {
    uni.setStorageSync(LOCAL_KEY, JSON.stringify(rows));
  } else {
    uni.removeStorageSync(LOCAL_KEY);
  }
}

function getCurrentDraftKeys() {
  return getTaskDraftKeys(tasks.value);
}

function getTaskDraftKeys(taskList = []) {
  const keys = new Set();
  taskList.forEach(task => {
    task.taskItemList.forEach(item => {
      if (item.draftKey) keys.add(String(item.draftKey));
    });
  });
  return keys;
}

function buildVibrationChartOption(vibra) {
  const values = normalizeVibrationSeries(vibra);
  return {
    grid: { left: 32, right: 18, top: 26, bottom: 28 },
    xAxis: {
      type: 'category',
      data: values.map((_, index) => index + 1),
      axisLine: { lineStyle: { color: '#d9e2ef' } },
      axisLabel: { color: '#8c99ad' },
    },
    yAxis: {
      type: 'value',
      axisLine: { show: false },
      splitLine: { lineStyle: { color: '#edf2f7' } },
      axisLabel: { color: '#8c99ad' },
    },
    series: [{
      type: 'line',
      smooth: true,
      symbol: 'none',
      data: values,
      lineStyle: { color: '#1677ff', width: 2 },
      areaStyle: { color: 'rgba(22,119,255,0.12)' },
    }],
  };
}

function normalizeVibrationSeries(vibra) {
  const source = Array.isArray(vibra)
    ? vibra
    : vibra?.wave || vibra?.waves || vibra?.data || vibra?.series || vibra?.values || [];
  const rows = Array.isArray(source) ? source : [];
  const values = rows.map(row => Number(resolveMeasureValue(row))).filter(num => Number.isFinite(num));
  if (values.length) return values;
  const value = Number(resolveMeasureValue(vibra));
  return Number.isFinite(value) ? [value] : [0];
}

function toastAndBack(title) {
  showNoticeModal({ title, icon: 'none' });
  setTimeout(() => {
    if (getCurrentPages().length > 1) {
      uni.navigateBack();
    }
  }, 800);
}
</script>

<style lang="scss" scoped>
.inspection-card,
.empty-card {
  margin-bottom: 30rpx;
  background: #ffffff;
  border-radius: 14rpx;
  box-shadow: 0 6rpx 18rpx rgba(31, 67, 124, 0.08);
  box-sizing: border-box;
}

.inspection-card {
  padding: 32rpx 24rpx 34rpx;
}

.empty-card {
  padding: 40rpx 32rpx;
  color: #999999;
  font-size: 28rpx;
  line-height: 40rpx;
  text-align: center;
}

.item-head {
  height: 40rpx;
  margin-bottom: 22rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.item-title {
  display: flex;
  align-items: center;
  min-width: 0;
}

.blue-dot {
  width: 10rpx;
  height: 10rpx;
  margin-right: 12rpx;
  border-radius: 5rpx;
  background: #1677ff;
  flex-shrink: 0;
}

.item-title-text {
  min-width: 0;
  color: #111111;
  font-size: 30rpx;
  font-weight: 600;
  line-height: 40rpx;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.delete-btn {
  width: 48rpx;
  height: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.delete-btn--hover,
.inspection-row--hover {
  opacity: 0.86;
}

.inspection-row {
  min-height: 94rpx;
  padding: 14rpx 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-sizing: border-box;
}

.row-main {
  min-width: 0;
  flex: 1;
  padding-right: 18rpx;
  box-sizing: border-box;
}

.row-label {
  display: block;
  color: #333333;
  font-size: 28rpx;
  line-height: 40rpx;
}

.row-right {
  min-width: 230rpx;
  display: flex;
  align-items: center;
  justify-content: flex-end;
}

.row-value-wrap {
  display: flex;
  align-items: center;
  justify-content: flex-end;
}

.row-value-wrap--button {
  height: 56rpx;
  padding: 0 16rpx 0 20rpx;
  border-radius: 6rpx;
  background: #eef6ff;
  box-sizing: border-box;
}

.measure-btn {
  height: 56rpx;
  margin-left: 12rpx;
  padding: 0 18rpx;
  border-radius: 6rpx;
  background: #eef6ff;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.measure-btn-text {
  color: #1677ff;
  font-size: 28rpx;
  line-height: 40rpx;
  white-space: nowrap;
}

.row-value,
.row-input {
  max-width: 170rpx;
  min-width: 96rpx;
  color: #333333;
  font-size: 28rpx;
  line-height: 40rpx;
  text-align: right;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.row-input {
  height: 44rpx;
}

.row-value--muted,
.row-input-placeholder {
  color: #999999;
}

.row-value--normal {
  color: #333333;
  font-weight: 600;
}

.row-value--light,
.row-value--serival {
  color: #ff4d4f;
  font-weight: 600;
}

.decide-text {
  width: 58rpx;
  margin-left: 12rpx;
  font-size: 24rpx;
  line-height: 34rpx;
  text-align: right;
  color: #999999;
}

.decide-text--normal {
  color: #19be6b;
}

.decide-text--light {
  color: #ff9900;
}

.decide-text--serival {
  color: #ff4d4f;
}

.bug-panel {
  margin: 12rpx 0 20rpx;
  padding: 32rpx 26rpx 28rpx;
  background: #f6f9fd;
  border-radius: 16rpx;
  box-shadow: 0 6rpx 18rpx rgba(31, 67, 124, 0.06);
}

.bug-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.bug-title {
  display: flex;
  align-items: center;
}

.red-dot {
  width: 10rpx;
  height: 10rpx;
  margin-right: 12rpx;
  border-radius: 5rpx;
  background: #ff5b55;
}

.bug-title-text {
  color: #333333;
  font-size: 28rpx;
  font-weight: 600;
  line-height: 40rpx;
}

.photo-list {
  display: flex;
  flex-wrap: wrap;
}

.photo-item {
  width: 84rpx;
  height: 84rpx;
  margin-right: 12rpx;
  margin-bottom: 12rpx;
  border-radius: 8rpx;
  position: relative;
  overflow: hidden;
  flex-shrink: 0;
}

.photo-thumb {
  width: 100%;
  height: 100%;
}

.photo-remove {
  position: absolute;
  top: 0;
  right: 0;
  width: 28rpx;
  height: 28rpx;
  border-radius: 0 8rpx 0 12rpx;
  background: rgba(0, 0, 0, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
}

.bug-textarea {
  width: 100%;
  height: 132rpx;
  margin-top: 24rpx;
  padding: 8rpx 0;
  background: transparent;
  color: #333333;
  font-size: 28rpx;
  line-height: 42rpx;
  box-sizing: border-box;
}

.bug-placeholder {
  color: #b5b5b5;
}

.treated-row {
  display: flex;
  align-items: center;
  justify-content: flex-end;
}

.treated-check {
  width: 32rpx;
  height: 32rpx;
  border-radius: 16rpx;
  border: 1rpx solid #b5b5b5;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.treated-check--active {
  border-color: #1677ff;
  background: #1677ff;
}

.treated-text {
  margin-left: 10rpx;
  color: #555555;
  font-size: 28rpx;
  line-height: 38rpx;
}

.bug-media {
  margin-top: 8rpx;
}

.audio-chip {
  position: relative;
  height: 52rpx;
  margin-bottom: 20rpx;
  padding: 6rpx 16rpx;
  border-radius: 8rpx;
  background: rgba(23, 120, 253, 0.1);
  display: flex;
  align-items: center;
  align-self: stretch;
  box-sizing: border-box;
}

.audio-wave {
  width: 134rpx;
  height: 28rpx;
  flex-shrink: 0;
}

.audio-duration {
  margin-left: 14rpx;
  color: #1778fd;
  font-size: 24rpx;
  font-weight: 400;
  line-height: 40rpx;
}

.audio-play {
  width: 36rpx;
  height: 36rpx;
  margin-left: 14rpx;
  flex-shrink: 0;
}

.audio-delete {
  position: absolute;
  top: -12rpx;
  right: -12rpx;
  width: 28rpx;
  height: 28rpx;
  border-radius: 14rpx;
  background: rgba(0, 0, 0, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
}

.media-actions {
  margin-top: 18rpx;
  display: flex;
  align-items: center;
}

.media-btn {
  height: 58rpx;
  padding: 0 20rpx;
  border-radius: 29rpx;
  background: #ddecff;
  display: flex;
  align-items: center;
  box-sizing: border-box;
}

.media-btn+.media-btn {
  margin-left: 24rpx;
}

.media-text {
  margin-left: 8rpx;
  color: #1677ff;
  font-size: 28rpx;
  line-height: 40rpx;
}

.wave-mask {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: 99;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32rpx;
  box-sizing: border-box;
}

.wave-panel {
  width: 100%;
  height: 560rpx;
  border-radius: 16rpx;
  background: #ffffff;
  overflow: hidden;
}

.wave-head {
  height: 88rpx;
  padding: 0 28rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-sizing: border-box;
}

.wave-title {
  color: #111111;
  font-size: 30rpx;
  font-weight: 600;
}

.wave-close {
  width: 48rpx;
  height: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.wave-chart-wrap {
  height: 450rpx;
}
</style>
