<template>
  <view class="alarm-detail-page">
    <custom-nav-bar :title="$t('device.alarm.deviceAlarmDeviceAlarmDetail.7a3721')" :show-back="true" bg-color="#ffffff" tint-color="#111111" :blur="false" />

    <scroll-view class="alarm-detail-scroll" scroll-y :show-scrollbar="false">
      <view v-if="pageLoading" class="alarm-detail-empty">
        <u-loading-icon mode="circle" size="40" />
      </view>

      <view v-else-if="!alarm.id" class="alarm-detail-empty">
        <u-empty mode="data" :text="$t('device.alarm.deviceAlarmDeviceAlarmDetail.f58c01')" margin-top="120" />
      </view>

      <template v-else>
        <view class="detail-section detail-section--info">
          <view class="section-header" hover-class="section-header--hover" :hover-stay-time="100"
            @click="toggleSection('info')">
            <view class="section-title">
              <view class="section-title__bar" />
              <text class="section-title__text">{{ $t('device.alarm.deviceAlarmDeviceAlarmDetail.347177') }}</text>
            </view>
            <u-icon :name="sectionOpen.info ? 'arrow-up' : 'arrow-down'" size="38rpx" color="#111111" />
          </view>

          <view v-show="sectionOpen.info" class="section-body section-body--info">
            <view class="alarm-summary">
              <view class="alarm-summary__main">
                <text class="alarm-summary__title">{{ alarm.objectTitle }}</text>
                <text class="alarm-summary__time">{{ alarm.time }}</text>
              </view>
              <view class="alarm-level" :style="{ color: alarm.levelColor }">
                <image v-if="alarm.levelIcon" class="alarm-level__icon" :src="alarm.levelIcon" mode="aspectFit" />
                <text class="alarm-level__text">{{ alarm.level }}</text>
              </view>
            </view>

            <view class="alarm-description">
              <text class="alarm-description__label">{{ $t('device.alarm.deviceAlarmDeviceAlarmDetail.8a81ed') }}</text>
              <text class="alarm-description__content">{{ alarm.description }}</text>
            </view>
          </view>
        </view>

        <view class="detail-section detail-section--result">
          <view class="section-header" hover-class="section-header--hover" :hover-stay-time="100"
            @click="toggleSection('result')">
            <view class="section-title">
              <view class="section-title__bar" />
              <text class="section-title__text">{{ $t('device.alarm.deviceAlarmDeviceAlarmDetail.ceb6e0') }}</text>
            </view>
            <u-icon :name="sectionOpen.result ? 'arrow-up' : 'arrow-down'" size="38rpx" color="#111111" />
          </view>

          <view v-show="sectionOpen.result" class="section-body section-body--result">
            <view class="result-row">
              <text class="result-row__label">{{ $t('device.alarm.deviceAlarmAlarmProcess.ee9566') }}</text>
              <text class="result-row__value" :style="{ color: alarm.processColor }">{{ alarm.processResult }}</text>
            </view>
            <view class="result-row result-row--last">
              <text class="result-row__label">{{ $t('device.alarm.deviceAlarmDeviceAlarmDetail.4bc29f') }}</text>
              <text class="result-row__value" :class="{ 'result-row__value--link': alarm.hasHiddenDanger }">{{ alarm.hiddenDangerCode }}</text>
            </view>
          </view>
        </view>

        <view class="detail-section detail-section--details">
          <view class="section-header">
            <view class="section-title">
              <view class="section-title__bar" />
              <text class="section-title__text">{{ $t('device.alarm.deviceAlarmDeviceAlarmDetail.699a7c') }}</text>
            </view>
          </view>

          <view class="section-body section-body--details">
            <view v-for="card in detailCards" :key="card.id" class="detail-card">
              <text class="detail-card__title">{{ card.title }}</text>
              <view v-for="row in card.rows" :key="row.key" class="detail-card__row">
                <text class="detail-card__label">{{ row.label }}</text>
                <text class="detail-card__value">{{ row.value }}</text>
              </view>
            </view>
          </view>
        </view>
      </template>
    </scroll-view>
  </view>
</template>

<script setup>
import { useI18n } from 'vue-i18n';
import { computed, reactive, ref } from 'vue';
import { API } from '@/api';
import { resolveAlarmSourceLabel, pickAlarmSourceCode } from './utils/alarmSource.js';
const { t } = useI18n();

const DETAIL_STORAGE_KEY = 'deviceAlarmDetail';

const LEVEL_META_MAP = {
  LEVEL1: {
    label: t('device.alarm.deviceAlarmDeviceAlarmDetail.0eb332'),
    icon: '/static/image/device-alarm/level-1.png',
    color: '#ff6b6b',
  },
  LEVEL2: {
    label: t('device.alarm.deviceAlarmDeviceAlarmDetail.a02ad1'),
    icon: '/static/image/device-alarm/level-2.png',
    color: '#ff8a30',
  },
  LEVEL3: {
    label: t('device.alarm.deviceAlarmDeviceAlarmDetail.8cee52'),
    icon: '/static/image/device-alarm/level-3.png',
    color: '#21d3bd',
  },
  LEVEL4: {
    label: t('device.alarm.deviceAlarmDeviceAlarmDetail.9a458b'),
    icon: '/static/image/device-alarm/level-3.png',
    color: '#4f8bff',
  },
};

const PROCESS_COLOR_MAP = {
  '异常': '#ff4d4f',
  '误报': '#707070',
  '正常': '#16a058',
  '待处理': '#ff8a30',
};

const DETAIL_LIST_KEYS = [
  'alarmDetailList',
  'alarmDetails',
  'alarmEventDetailList',
  'alarmEventDetails',
  'detailList',
  'details',
  'pointAlarmList',
  'alarmPointList',
  'measurePointAlarmList',
  'monitorDetailList',
];

const alarmItem = ref(null);
const pageLoading = ref(false);
const sectionOpen = reactive({
  info: true,
  result: true,
});

const alarm = computed(() => normalizeAlarm(alarmItem.value));
const detailCards = computed(() => buildDetailCards(alarmItem.value, alarm.value));

function toggleSection(key) {
  sectionOpen[key] = !sectionOpen[key];
}

function normalizeAlarm(item) {
  if (!item || typeof item !== 'object') return {};
  const raw = parseJsonObject(item.raw) || {};
  const levelMeta = resolveLevelMeta(
    item.level ||
    pickFirst(raw, [
      'alarmLevelDetail.code',
      'alarmLevelDetail.level',
      'alarmLevelDetail.value',
      'alarmLevel',
      'level',
      'alarmLevelCode',
      'levelCode',
    ])
  );
  const timeValue = pickFirst(raw, ['alarmTime', 'eventTime', 'createdDate', 'insertTime', 'createTime']) || item.time;
  const processResult = resolveProcessResult(item, raw);
  const hiddenDangerCode = resolveHiddenDangerCode(raw);

  return {
    id: String(item.id || pickFirst(raw, ['id', 'alarmEventId', 'eventId']) || ''),
    objectTitle: resolveObjectTitle(item, raw),
    time: formatDetailTime(timeValue),
    level: item.level || levelMeta.label,
    levelIcon: item.levelIcon || levelMeta.icon,
    levelColor: item.levelColor || levelMeta.color,
    description: String(
      item.description ||
      pickFirst(raw, ['description', 'alarmDesc', 'alarmContent', 'alarmReason', 'remark']) ||
      '--'
    ),
    processResult,
    processColor: PROCESS_COLOR_MAP[processResult] || '#333333',
    hiddenDangerCode,
    hasHiddenDanger: hiddenDangerCode !== '--',
  };
}

function resolveObjectTitle(item, raw) {
  const code = item.objectCode || pickFirst(raw, [
    'factoryObject.obj.code',
    'factoryObject.code',
    'factoryObjectCode',
    'obj.code',
    'objCode',
    'equipmentCode',
    'nodeCode',
  ]);
  const name = item.objectName || pickFirst(raw, [
    'factoryObject.obj.name',
    'factoryObject.name',
    'factoryObjectName',
    'obj.name',
    'objName',
    'equipmentName',
    'nodeName',
  ]);
  const title = [code, name].filter(Boolean).join(' ');
  return title || item.objectTitle || '--';
}

function resolveProcessResult(item, raw) {
  const value = pickFirst(raw, [
    'alarmConfirmText',
    'alarmConfirm',
    'confirmResultText',
    'confirmResult',
    'processResultName',
    'processResult',
    'handleResultName',
    'handleResult',
    'alarmHandleResult',
    'treatmentResult',
    'disposalResult',
  ]);
  const text = String(value || '').trim();
  const upperText = text.toUpperCase();
  if (!text) return item.processResult || t('device.alarm.deviceAlarmAlarmProcess.46056a');
  if (text.includes('误报') || upperText.includes('FALSE')) return t('device.alarm.deviceAlarmAlarmProcess.acd34b');
  if (text.includes('正常') || upperText.includes('NORMAL')) return t('device.alarm.deviceAlarmDeviceAlarmDetail.9f8f00');
  if (text.includes('待处理') || upperText.includes('PENDING')) return t('device.alarm.deviceAlarmDeviceAlarmDetail.94d467');
  if (text.includes('异常') || text.includes('故障') || upperText.includes('FAULT') || upperText.includes('ABNORMAL')) {
    return t('device.alarm.deviceAlarmAlarmProcess.46056a');
  }
  return text;
}

function resolveHiddenDangerCode(raw) {
  const code = pickFirst(raw, [
    'hiddenDangerCode',
    'hiddenDangerNo',
    'hiddenTroubleCode',
    'hiddenTroubleNo',
    'dangerCode',
    'dangerNo',
    'riskCode',
    'riskNo',
    'droCode',
    'drowCode',
    'linkedDangerCode',
    'linkedDangerNo',
    'associatedHiddenDangerCode',
    'associatedHiddenDangerNo',
  ]);
  return String(code || '--');
}

function buildDetailCards(item, normalizedAlarm) {
  if (!item || typeof item !== 'object') return [];
  const raw = parseJsonObject(item.raw) || {};
  const details = readFirstArray(raw, DETAIL_LIST_KEYS);
  const sourceRows = details.length ? details : [raw];
  return sourceRows.map((row, index) => normalizeDetailCard(row, index, item, normalizedAlarm));
}

function resolveAlarmSourceText(item, raw = {}) {
  const source = pickAlarmSourceCode(item) || pickAlarmSourceCode(raw);
  return resolveAlarmSourceLabel(source, t);
}

function normalizeDetailCard(row, index, item, normalizedAlarm) {
  const source = parseJsonObject(row) || {};
  const raw = parseJsonObject(item.raw) || {};
  const title = String(
    pickFirst(source, [
      'title',
      'alarmTitle',
      'detailTitle',
      'pointName',
      'measurePointName',
      'monitorPointName',
      'tagName',
      'paramName',
      'ruleName',
      'indicatorName',
      'name',
    ]) || resolveAlarmSourceText(item, raw) || t('device.alarm.deviceAlarmDeviceAlarmDetail.699a7c')
  );
  const timeValue = pickFirst(source, ['alarmTime', 'eventTime', 'time', 'createdDate', 'insertTime']) || normalizedAlarm.time;
  const triggerLabel = resolveTriggerLabel(source, item);
  const metricValue = resolveMetricValue(source);
  return {
    id: String(pickFirst(source, ['id', 'detailId', 'pointId', 'tagId']) || `${normalizedAlarm.id || 'detail'}-${index}`),
    title,
    rows: [
      { key: 'time', label: t('device.alarm.deviceAlarmDeviceAlarmDetail.1e3059'), value: formatDetailTime(timeValue) },
      { key: 'value', label: triggerLabel, value: metricValue },
    ],
  };
}

function resolveTriggerLabel(source, item) {
  const raw = parseJsonObject(item?.raw) || {};
  return String(
    pickFirst(source, [
      'alarmTypeName',
      'alarmName',
      'alarmLevelName',
      'limitTypeName',
      'thresholdName',
      'conditionName',
      'pointAlarmType',
      'ruleTypeName',
    ]) ||
    resolveAlarmSourceText(item, raw) ||
    item.level || t('device.alarm.deviceAlarmDeviceAlarmDetail.6bcd34')
  );
}

function resolveMetricValue(source) {
  const value = pickFirst(source, [
    'valueText',
    'alarmValueText',
    'alarmValueDesc',
    'alarmValue',
    'effectiveValue',
    'currentValue',
    'realValue',
    'monitorValue',
    'metricValue',
    'pointValue',
    'dataValue',
    'value',
  ]);
  const unit = pickFirst(source, ['unit', 'unitName', 'measureUnit', 'metricUnit']);
  if (value === '' || value === null || value === undefined) return '--';
  return `${value}${unit || ''}`;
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

function readFirstArray(source, keys) {
  if (!source || typeof source !== 'object') return [];
  for (let i = 0; i < keys.length; i += 1) {
    const value = readByPath(source, keys[i]);
    if (Array.isArray(value)) return value.filter(item => item && typeof item === 'object');
  }
  return [];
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

function formatDetailTime(value) {
  if (value === null || value === undefined || value === '') return '--';
  const date = createDate(value);
  if (!date || Number.isNaN(date.getTime())) return String(value);
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hour = String(date.getHours()).padStart(2, '0');
  const minute = String(date.getMinutes()).padStart(2, '0');
  const second = String(date.getSeconds()).padStart(2, '0');
  return `${year}-${month}-${day}-${hour}:${minute}:${second}`;
}

function createDate(value) {
  const numberValue = toFiniteNumber(value);
  if (numberValue !== null) {
    return new Date(numberValue > 0 && numberValue < 1000000000000 ? numberValue * 1000 : numberValue);
  }
  const text = String(value).trim();
  if (!text || text === '--') return null;
  const normalized = text
    .replace(/\./g, '/')
    .replace(/^(\d{4})-(\d{1,2})-(\d{1,2})-(\d{1,2}:\d{1,2}:\d{1,2})$/, '$1/$2/$3 $4')
    .replace(/^(\d{4})-(\d{1,2})-(\d{1,2})\s/, '$1/$2/$3 ');
  return new Date(normalized);
}

function toFiniteNumber(value) {
  if (value === '' || value === null || value === undefined) return null;
  const numberValue = Number(value);
  return Number.isFinite(numberValue) ? numberValue : null;
}

function resolveCacheItem(cache, targetId) {
  const parsed = parseJsonObject(cache);
  const item = parsed?.item && typeof parsed.item === 'object' ? parsed.item : parsed;
  if (!item || typeof item !== 'object') return null;
  if (targetId && String(item.id || '') !== String(targetId)) return null;
  return item;
}

function extractRemotePointRows(res) {
  const payload = parseJsonObject(res?.data ?? res);
  const source = payload?.data !== undefined ? payload.data : payload;
  if (Array.isArray(source)) return source;
  if (source && typeof source === 'object') return [source];
  return [];
}

async function loadRemoteDetail(id) {
  pageLoading.value = true;
  try {
    const res = await API.deviceAlarm.getAlarmEventPointInfo(id);
    const pointRows = extractRemotePointRows(res);
    alarmItem.value = {
      id,
      raw: {
        id,
        pointAlarmList: pointRows,
      },
    };
  } catch (error) {
    console.error('[报警详情] 加载报警测点明细失败:', error);
    uni.showToast({ title: t('device.alarm.deviceAlarmDeviceAlarmDetail.cd3c8f'), icon: 'none' });
  } finally {
    pageLoading.value = false;
  }
}

async function initPage(options = {}) {
  const id = options.id ? decodeURIComponent(options.id) : '';
  const cache = uni.getStorageSync(DETAIL_STORAGE_KEY);
  const item = resolveCacheItem(cache, id);
  if (item) {
    alarmItem.value = item;
    return;
  }
  if (id) {
    await loadRemoteDetail(id);
    return;
  }
  if (!item) {
    uni.showToast({ title: t('device.alarm.deviceAlarmDeviceAlarmDetail.cd3c8f'), icon: 'none' });
    return;
  }
}

onLoad(options => {
  initPage(options);
});
</script>

<style lang="scss" scoped>
.alarm-detail-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  background-color: #f5f5f5;
  font-family: "PingFang SC", sans-serif;
  box-sizing: border-box;
}

.alarm-detail-scroll {
  flex: 1;
  min-height: 0;
  background-color: #f5f5f5;
  box-sizing: border-box;
}

.alarm-detail-empty {
  min-height: 520rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #ffffff;
}

.detail-section {
  padding: 36rpx 24rpx 34rpx;
  background-color: #ffffff;
  box-sizing: border-box;
}

.detail-section + .detail-section {
  margin-top: 16rpx;
}

.detail-section--info {
  margin-top: 24rpx;
}

.detail-section--details {
  padding-bottom: calc(56rpx + env(safe-area-inset-bottom));
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 44rpx;
}

.section-header--hover {
  opacity: 0.76;
}

.section-title {
  display: flex;
  align-items: center;
  min-width: 0;
}

.section-title__bar {
  width: 6rpx;
  height: 31rpx;
  margin-right: 12rpx;
  background-color: #1686ff;
}

.section-title__text {
  color: #333333;
  font-size: 34rpx;
  line-height: 48rpx;
  font-weight: 600;
}

.section-body--info {
  padding-top: 31rpx;
}

.alarm-summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 22rpx;
}

.alarm-summary__main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.alarm-summary__title {
  color: #333333;
  font-size: 32rpx;
  line-height: 45rpx;
  font-weight: 600;
  word-break: break-all;
}

.alarm-summary__time {
  margin-top: 12rpx;
  color: #6f6f6f;
  font-size: 30rpx;
  line-height: 42rpx;
}

.alarm-level {
  display: flex;
  align-items: center;
  min-width: 92rpx;
  justify-content: flex-end;
}

.alarm-level__icon {
  width: 42rpx;
  height: 42rpx;
  margin-right: 6rpx;
}

.alarm-level__text {
  font-size: 28rpx;
  line-height: 40rpx;
  font-weight: 600;
}

.alarm-description {
  display: flex;
  flex-direction: column;
  margin-top: 35rpx;
}

.alarm-description__label {
  color: #6f6f6f;
  font-size: 30rpx;
  line-height: 42rpx;
}

.alarm-description__content {
  margin-top: 18rpx;
  color: #333333;
  font-size: 30rpx;
  line-height: 46rpx;
  word-break: break-all;
}

.section-body--result {
  padding-top: 22rpx;
}

.result-row {
  display: flex;
  align-items: center;
  min-height: 100rpx;
  border-bottom: 1rpx solid #eeeeee;
  box-sizing: border-box;
}

.result-row--last {
  border-bottom: 0;
}

.result-row__label {
  width: 216rpx;
  min-width: 216rpx;
  color: #6f6f6f;
  font-size: 30rpx;
  line-height: 42rpx;
}

.result-row__value {
  flex: 1;
  min-width: 0;
  color: #333333;
  font-size: 30rpx;
  line-height: 42rpx;
  word-break: break-all;
}

.result-row__value--link {
  color: #1478ff;
}

.section-body--details {
  padding-top: 28rpx;
}

.detail-card {
  padding: 30rpx 30rpx 28rpx;
  border-radius: 14rpx;
  background-color: #f6f8fc;
  box-sizing: border-box;
}

.detail-card + .detail-card {
  margin-top: 28rpx;
}

.detail-card__title {
  display: block;
  color: #333333;
  font-size: 30rpx;
  line-height: 42rpx;
  font-weight: 600;
  margin-bottom: 22rpx;
}

.detail-card__row {
  display: flex;
  align-items: flex-start;
  min-height: 46rpx;
}

.detail-card__row + .detail-card__row {
  margin-top: 14rpx;
}

.detail-card__label {
  width: 216rpx;
  min-width: 216rpx;
  color: #6f6f6f;
  font-size: 28rpx;
  line-height: 40rpx;
}

.detail-card__value {
  flex: 1;
  min-width: 0;
  color: #666666;
  font-size: 28rpx;
  line-height: 40rpx;
  word-break: break-all;
}
</style>
