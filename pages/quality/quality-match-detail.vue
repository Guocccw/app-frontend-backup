<template>
  <view class="match-notice-page">
    <custom-nav-bar
      :title="t('quality.matchNoticeTitle')"
      :show-back="true"
      bg-color="#ffffff"
      tint-color="#2F2F2F"
      :blur="false"
    />

    <view v-if="pageLoading" class="page-state">
      <u-loading-icon mode="circle" size="40" />
      <text class="page-state__text">{{ t('common.loading') }}</text>
    </view>

    <view v-else-if="!hasDetail" class="page-state">
      <u-empty mode="data" :text="emptyText" />
      <button v-if="noticeId" class="retry-button" @tap="loadDetail">
        {{ t('common.retry') }}
      </button>
    </view>

    <scroll-view v-else scroll-y class="page-scroll" :show-scrollbar="false">
      <view class="page-content">
        <view class="summary-card">
          <view class="summary-card__icon">
            <u-icon name="file-text" :size="32" color="#006fff" />
          </view>
          <view class="summary-card__content">
            <text class="summary-card__code">{{ noticeCode }}</text>
          </view>
          <text class="status-tag" :class="isPending ? 'status-tag--pending' : 'status-tag--received'">
            {{ statusText }}
          </text>
        </view>

        <view class="detail-card">
          <view class="section-heading">
            <view class="section-heading__bar" />
            <text class="section-heading__text">{{ t('quality.matchNoticeBasicInfo') }}</text>
          </view>
          <view class="detail-list">
            <view v-for="item in basicInfoItems" :key="item.key" class="detail-row">
              <text class="detail-row__label">{{ item.label }}</text>
              <text class="detail-row__value">{{ item.value }}</text>
            </view>
          </view>
          <view class="remark-block">
            <text class="remark-block__label">{{ t('quality.matchNoticeRemark') }}</text>
            <text class="remark-block__content">{{ remarkText }}</text>
          </view>
        </view>

        <view class="detail-card">
          <view class="section-heading">
            <view class="section-heading__bar" />
            <text class="section-heading__text">{{ t('quality.matchNoticeMixTitle') }}</text>
          </view>
          <view class="data-table">
            <view class="data-table__row data-table__row--header">
              <text class="data-table__cell data-table__cell--index">{{ t('quality.matchNoticeIndex') }}</text>
              <text class="data-table__cell data-table__cell--main">{{ t('quality.matchNoticeMaterial') }}</text>
              <text class="data-table__cell data-table__cell--value">{{ t('quality.matchNoticeRatio') }}</text>
            </view>
            <view v-for="(item, index) in noticeList" :key="item.id || index" class="data-table__row">
              <text class="data-table__cell data-table__cell--index">{{ index + 1 }}</text>
              <text class="data-table__cell data-table__cell--main">{{ materialName(item) }}</text>
              <text class="data-table__cell data-table__cell--value">{{ displayValue(item.ratio) }}</text>
            </view>
            <view v-if="!noticeList.length" class="data-table__empty">
              {{ t('quality.matchNoticeListEmpty') }}
            </view>
          </view>
        </view>

        <view class="detail-card detail-card--last">
          <view class="section-heading">
            <view class="section-heading__bar" />
            <text class="section-heading__text">{{ t('quality.matchNoticeControlTitle') }}</text>
          </view>
          <view class="data-table">
            <view class="data-table__row data-table__row--header">
              <text class="data-table__cell data-table__cell--index">{{ t('quality.matchNoticeIndex') }}</text>
              <text class="data-table__cell data-table__cell--main">{{ t('quality.matchNoticeQualityItem') }}</text>
              <text class="data-table__cell data-table__cell--value data-table__cell--range">
                {{ t('quality.matchNoticeRange') }}
              </text>
            </view>
            <view v-for="(item, index) in quotaList" :key="item.id || index" class="data-table__row">
              <text class="data-table__cell data-table__cell--index">{{ index + 1 }}</text>
              <text class="data-table__cell data-table__cell--main">{{ qualityItemName(item) }}</text>
              <text class="data-table__cell data-table__cell--value data-table__cell--range">
                {{ formatRange(item) }}
              </text>
            </view>
            <view v-if="!quotaList.length" class="data-table__empty">
              {{ t('quality.matchNoticeListEmpty') }}
            </view>
          </view>
        </view>
      </view>
    </scroll-view>

    <view v-if="hasDetail && isPending" class="bottom-action">
      <button class="receive-button" :disabled="receiving" @tap="handleReceive">
        {{ receiving ? t('common.submitting') : t('quality.matchNoticeReceive') }}
      </button>
    </view>

    <custom-global-modal />
  </view>
</template>

<script setup>
import {
  computed,
  ref,
} from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api';
import { userInfoStore } from '@/stores/user.js';
import {
  showConfirmModal,
} from '@/utils/modal.js';
import CustomGlobalModal from '@/components/custom-global-modal/custom-global-modal.vue';

const { t } = useI18n();
const userStore = userInfoStore();

const RANGE_COMPARABLE_MAP = {
  GOELOE: ({ range1, range2 }) => `${range1}<=X<=${range2}`,
  LOE: ({ range2 }) => `X<=${range2}`,
  GOE: ({ range1 }) => `${range1}<=X`,
  GTLT: ({ range1, range2 }) => `${range1}<X<${range2}`,
  LT: ({ range2 }) => `X<${range2}`,
  GT: ({ range1 }) => `${range1}<X`,
  GOEORLOE: ({ range1, range2, orText }) => `X<=${range1} ${orText} X>=${range2}`,
  GTORLT: ({ range1, range2, orText }) => `X<${range1} ${orText} X>${range2}`,
};

const noticeId = ref('');
const routeCode = ref('');
const detail = ref({});
const pageLoading = ref(false);
const receiving = ref(false);
const loadFailed = ref(false);

const hasDetail = computed(() => Boolean(detail.value?.id || detail.value?.code));
const isPending = computed(() => detail.value?.receiveStatus === 'TORECEIVE');
const statusText = computed(() => (
  isPending.value ? t('quality.matchNoticePending') : t('quality.matchNoticeReceived')
));
const noticeCode = computed(() => displayValue(detail.value?.code || routeCode.value, t('quality.matchNoticeNoCode')));
const noticeList = computed(() => Array.isArray(detail.value?.noticeList) ? detail.value.noticeList : []);
const quotaList = computed(() => Array.isArray(detail.value?.quotaList) ? detail.value.quotaList : []);
const remarkText = computed(() => displayValue(detail.value?.remark));
const emptyText = computed(() => {
  if (!noticeId.value) return t('quality.matchNoticeMissingId');
  return loadFailed.value ? t('quality.matchNoticeLoadFail') : t('quality.matchNoticeEmpty');
});
const basicInfoItems = computed(() => [
  {
    key: 'noticer',
    label: t('quality.matchNoticeNoticer'),
    value: displayValue(detail.value?.noticer?.personName),
  },
  {
    key: 'noticeTime',
    label: t('quality.matchNoticeTime'),
    value: formatDateTime(detail.value?.noticeTime),
  },
  {
    key: 'operator',
    label: t('quality.matchNoticeOperator'),
    value: displayValue(detail.value?.operator?.personName),
  },
  {
    key: 'product',
    label: t('quality.matchNoticeProduct'),
    value: productName.value,
  },
  {
    key: 'execTime',
    label: t('quality.matchNoticeExecTime'),
    value: formatDateTime(detail.value?.execTime),
  },
  {
    key: 'sampleType',
    label: t('quality.matchNoticeSampleType'),
    value: displayValue(detail.value?.qualityMaterial?.sampleType?.name),
  },
  {
    key: 'equipment',
    label: t('quality.matchNoticeEquipment'),
    value: displayValue(detail.value?.qualityMaterial?.sampleTypeEqt?.eqtName),
  },
  {
    key: 'warehouse',
    label: t('quality.matchNoticeWarehouse'),
    value: displayValue(detail.value?.warehouse?.warehouseName),
  },
  {
    key: 'cleanDuration',
    label: t('quality.matchNoticeCleanDuration'),
    value: displayValue(detail.value?.cleanDuration),
  },
]);

const productName = computed(() => {
  const material = detail.value?.qualityMaterial?.material || {};
  const name = material.name || '';
  const spec = material.spec || '';
  if (!name) return '--';
  return spec ? `${name}(${spec})` : name;
});

onLoad(options => {
  noticeId.value = options?.id ? decodeURIComponent(options.id) : '';
  routeCode.value = options?.code ? decodeURIComponent(options.code) : '';
  loadDetail();
});

function displayValue(value, fallback = '--') {
  return value === undefined || value === null || value === '' ? fallback : String(value);
}

function unwrapDetail(response) {
  let payload = response;
  for (let index = 0; index < 3; index += 1) {
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) break;
    if (payload.id || payload.code || payload.receiveStatus) break;
    if (!payload.data || payload.data === payload) break;
    payload = payload.data;
  }
  return payload && typeof payload === 'object' && !Array.isArray(payload) ? payload : {};
}

function formatDateTime(value) {
  if (value === undefined || value === null || value === '') return '--';
  const numericValue = Number(value);
  const date = Number.isFinite(numericValue) ? new Date(numericValue) : new Date(value);
  if (Number.isNaN(date.getTime())) return displayValue(value);
  const pad = number => String(number).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function materialName(item) {
  return displayValue(item?.material?.name || item?.materialName);
}

function qualityItemName(item) {
  return displayValue(item?.qualityMaterialItem?.name || item?.qualityItem?.name || item?.itemName);
}

function formatRange(item) {
  const range1 = displayValue(item?.range1, '--');
  const range2 = displayValue(item?.range2, '--');
  const rawComparable = item?.rangeComparable ?? '';
  const comparableKey = String(rawComparable).toUpperCase();
  const formatter = RANGE_COMPARABLE_MAP[comparableKey];

  if (formatter) {
    // 比较符决定两个范围值的取值位置，不能统一拼接，否则单边范围会显示错误数据。
    return formatter({
      range1,
      range2,
      orText: t('quality.matchNoticeRangeOr'),
    });
  }

  const text = `${range1}${rawComparable || (range1 !== '--' && range2 !== '--' ? ' ' : '')}${range2}`;
  return displayValue(text);
}

function currentReceiverId() {
  const info = userStore.userInfo || readStoredUserInfo();
  return info?.accountId || info?.id || info?.userId || '';
}

function readStoredUserInfo() {
  const stored = uni.getStorageSync('userInfo');
  if (!stored) return {};
  if (typeof stored === 'object') return stored;
  try {
    return JSON.parse(stored);
  } catch (error) {
    console.warn('[中控配比通知] 解析用户信息失败:', error);
    return {};
  }
}

function getErrorMessage(error) {
  const payload = error?.data || error?.response?.data || error;
  return payload?.errors?.[0]?.errmsg || payload?.message || payload?.msg || payload?.errMsg || '';
}

async function loadDetail(options = {}) {
  if (!noticeId.value) {
    loadFailed.value = false;
    detail.value = {};
    return;
  }

  if (!options.silent) pageLoading.value = true;
  loadFailed.value = false;
  try {
    const response = await API.quality.getProportionNoticeDetail(noticeId.value);
    detail.value = unwrapDetail(response);
  } catch (error) {
    console.error('[中控配比通知] 加载详情失败:', error);
    loadFailed.value = true;
    detail.value = {};
    showNoticeModal({ title: getErrorMessage(error) || t('quality.matchNoticeLoadFail'), icon: 'none' });
  } finally {
    pageLoading.value = false;
  }
}

async function handleReceive() {
  if (receiving.value || !isPending.value) return;
  const receiver = currentReceiverId();
  if (!receiver) {
    showNoticeModal({ title: t('quality.matchNoticeMissingReceiver'), icon: 'none' });
    return;
  }

  const result = await showConfirmModal({
    title: t('common.tip'),
    content: t('quality.matchNoticeReceiveConfirm'),
    cancelText: t('common.cancel'),
    confirmText: t('quality.matchNoticeReceive'),
  });
  if (!result.confirm) return;

  receiving.value = true;
  try {
    // 保持旧端接口契约：即使单条接收，ids 仍以数组形式提交。
    const response = await API.quality.receiveProportionNotice({
      ids: [detail.value?.id || noticeId.value],
      receiver,
    });
    const receivedDetail = unwrapDetail(response);
    if (receivedDetail.id || receivedDetail.code || receivedDetail.receiveStatus) {
      detail.value = receivedDetail;
    } else {
      await loadDetail({ silent: true });
    }
    showNoticeModal({ title: t('quality.matchNoticeReceiveSuccess'), icon: 'success' });
  } catch (error) {
    console.error('[中控配比通知] 接收失败:', error);
    showNoticeModal({ title: getErrorMessage(error) || t('quality.matchNoticeReceiveFail'), icon: 'none' });
    await loadDetail({ silent: true });
  } finally {
    receiving.value = false;
  }
}
</script>

<style lang="scss" scoped>
.match-notice-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  color: $textColor;
  background-color: $appBgColor;
}

.page-scroll {
  flex: 1;
  min-height: 0;
}

.page-content {
  box-sizing: border-box;
  padding: $uni-spacing-col-lg $left-right-gap;
}

.page-state {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: $uni-spacing-col-base;
}

.page-state__text {
  color: $selectColor;
  font-size: $uni-font-size-base;
}

.retry-button {
  margin-top: $uni-spacing-col-base;
  padding: $uni-spacing-col-base $uni-spacing-row-lg;
  color: $mainColor;
  font-size: $uni-font-size-base;
  line-height: 1.5;
  background-color: $appLightBgColor;
  border: 1px solid $mainColor;
  border-radius: $uni-border-radius-lg;
}

.retry-button::after,
.receive-button::after {
  border: 0;
}

.summary-card,
.detail-card {
  box-sizing: border-box;
  background-color: $appLightBgColor;
  border-radius: $uni-border-radius-lg;
}

.summary-card {
  display: flex;
  align-items: center;
  padding: $uni-spacing-row-lg;
  margin-bottom: $uni-spacing-col-lg;
}

.summary-card__icon {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: $uni-spacing-col-base;
  margin-right: $uni-spacing-row-base;
  background-color: $uni-bg-color-grey;
  border-radius: $uni-border-radius-lg;
}

.summary-card__content {
  display: flex;
  flex: 1;
  min-width: 0;
  flex-direction: column;
}

.summary-card__label {
  margin-bottom: $uni-spacing-col-sm;
  color: $selectColor;
  font-size: $uni-font-size-sm;
}

.summary-card__code {
  overflow: hidden;
  color: $textColor;
  font-size: $uni-font-size-lg;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.status-tag {
  flex-shrink: 0;
  padding: $uni-spacing-col-sm $uni-spacing-row-base;
  margin-left: $uni-spacing-row-base;
  color: $lightText;
  font-size: $uni-font-size-sm;
  border-radius: $uni-border-radius-lg;
}

.status-tag--pending {
  background-color: $mainColor;
}

.status-tag--received {
  background-color: $trendPositiveColor;
}

.detail-card {
  padding: $uni-spacing-row-lg;
  margin-bottom: $uni-spacing-col-lg;
}

.detail-card--last {
  margin-bottom: 0;
}

.section-heading {
  display: flex;
  align-items: center;
  margin-bottom: $uni-spacing-col-lg;
}

.section-heading__bar {
  align-self: stretch;
  width: $uni-spacing-col-sm;
  margin-right: $uni-spacing-row-base;
  background-color: $mainColor;
  border-radius: $uni-border-radius-sm;
}

.section-heading__text {
  color: $textColor;
  font-size: $uni-font-size-lg;
  font-weight: 700;
  line-height: 1.4;
}

.detail-list {
  border-top: 1px solid $borderLightColor;
}

.detail-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: $uni-spacing-row-lg;
  padding: $uni-spacing-col-base 0;
  border-bottom: 1px solid $borderLightColor;
}

.detail-row__label {
  flex-shrink: 0;
  color: $selectColor;
  font-size: $uni-font-size-base;
  line-height: 1.5;
}

.detail-row__value {
  color: $textColor;
  font-size: $uni-font-size-base;
  line-height: 1.5;
  text-align: right;
  word-break: break-all;
}

.remark-block {
  padding-top: $uni-spacing-col-lg;
}

.remark-block__label {
  display: block;
  margin-bottom: $uni-spacing-col-base;
  color: $selectColor;
  font-size: $uni-font-size-base;
}

.remark-block__content {
  display: block;
  min-height: $uni-img-size-lg;
  padding: $uni-spacing-col-base $uni-spacing-row-base;
  color: $textColor;
  font-size: $uni-font-size-base;
  line-height: 1.6;
  word-break: break-all;
  background-color: $uni-bg-color-grey;
  border-radius: $uni-border-radius-base;
}

.data-table {
  overflow: hidden;
  border: 1px solid $borderLightColor;
  border-radius: $uni-border-radius-base;
}

.data-table__row {
  display: flex;
  align-items: stretch;
  border-bottom: 1px solid $borderLightColor;
}

.data-table__row:last-of-type {
  border-bottom: 0;
}

.data-table__row--header {
  color: $selectColor;
  background-color: $uni-bg-color-grey;
}

.data-table__cell {
  box-sizing: border-box;
  padding: $uni-spacing-col-base $uni-spacing-row-base;
  font-size: $uni-font-size-sm;
  line-height: 1.5;
  word-break: break-all;
}

.data-table__cell--index {
  flex: 0 0 18%;
  text-align: center;
}

.data-table__cell--main {
  flex: 1;
  min-width: 0;
}

.data-table__cell--value {
  flex: 0 0 28%;
  text-align: right;
}

.data-table__cell--range {
  flex-basis: 34%;
}

.data-table__empty {
  padding: $uni-spacing-col-lg $uni-spacing-row-base;
  color: $textLighterColor;
  font-size: $uni-font-size-sm;
  text-align: center;
}

.bottom-action {
  flex-shrink: 0;
  padding: $uni-spacing-col-base $left-right-gap calc($uni-spacing-col-base + env(safe-area-inset-bottom));
  background-color: $appLightBgColor;
  border-top: 1px solid $borderLightColor;
}

.receive-button {
  width: 100%;
  padding: $uni-spacing-col-base 0;
  color: $lightText;
  font-size: $uni-font-size-lg;
  line-height: 1.5;
  background-color: $btnColor;
  border-radius: $uni-border-radius-lg;
}

.receive-button[disabled] {
  color: $lightText;
  background-color: $disabledColor;
  opacity: $uni-opacity-disabled;
}
</style>
