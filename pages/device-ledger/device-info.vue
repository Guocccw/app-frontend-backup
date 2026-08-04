<template>
  <view class="di-page app-energy-page">
    <view class="di-header">
      <custom-nav-bar :title="$t('device.detail.infoPageTitle')" :show-back="true" bg-color="transparent"
        tint-color="#2F2F2F" :blur="false" @back="goBack" />
    </view>

    <view v-if="pageLoading" class="di-loading">
      <u-loading-icon mode="circle" size="40" />
    </view>

    <view v-else-if="loadFailed" class="di-loading">
      <u-empty mode="data" :text="$t('device.detail.loadFail')" margin-top="120" />
    </view>

    <scroll-view v-else class="di-scroll" scroll-y :show-scrollbar="false">
      <view class="di-scroll-pad">
        <view class="di-card">
          <view class="di-section-head">
            <view class="di-section-title-wrap">
              <view class="di-section-bar" />
              <text class="di-section-title">{{ $t('device.detail.infoPageTitle') }}</text>
            </view>
          </view>

          <!-- 设备信息页头部：左图 + 文案 + 收藏，与详情页 summary 独立维护 -->
          <view class="di-summary">
            <image class="di-summary__photo" :src="summary.photoUrl" mode="aspectFill" />
            <view class="di-summary__center">
              <text class="di-summary__title">{{ summary.title }}</text>
              <view class="di-summary__hline" />
              <view class="di-summary__bottom">
                <view class="di-summary__meta">
                  <view class="di-summary__col">
                    <text class="di-summary__label">{{ $t('device.detail.runStatus') }}</text>
                    <text class="di-summary__value di-summary__value--status" :class="runStatusClass">
                      {{ summary.runStatusLabel }}
                    </text>
                  </view>
                  <view class="di-summary__col">
                    <text class="di-summary__label">{{ $t('device.detail.equipmentType') }}</text>
                    <text class="di-summary__value di-summary__value--strong">
                      {{ summary.categoryName }}
                    </text>
                  </view>
                </view>
                <view class="di-summary__fav" :class="{ 'di-summary__fav--disabled': collectionToggling }"
                  hover-class="di-summary__fav--hover" :hover-stay-time="100" @click="onToggleCollection">
                  <image class="di-summary__fav-icon" :src="collectionIcon" mode="aspectFit" />
                </view>
              </view>
            </view>
          </view>

          <view class="di-fields">
            <view v-for="row in infoRows" :key="row.key" class="di-field"
              :class="{ 'di-field--multiline': row.multiline }">
              <text class="di-field-label">{{ row.label }}</text>
              <text class="di-field-value" :class="{ 'di-field-value--multiline': row.multiline }">{{ row.value
                }}</text>
            </view>
          </view>
        </view>
      </view>
    </scroll-view>
  </view>
  <custom-global-modal />
</template>

<script setup>

import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { useDictStore } from '@/stores/dict.js';
import {
  buildEquipmentInfoRows,
  buildRunStatusView,
  COLLECTION_ICON,
  EQUIPMENT_COLLECTION_EVENT,
  loadEquipmentCoreData,
  requestEquipmentCollectionToggle,
  resolveEquipmentPhotoUrl,
} from './utils/equipment-detail.js';

const { t } = useI18n();
const dictStore = useDictStore();

const equipmentId = ref('');
const pageLoading = ref(true);
const loadFailed = ref(false);
const baseInfo = ref(null);
const runStatus = ref('');
const duration = ref({});
const collectionToggling = ref(false);

const summary = computed(() => {
  const info = baseInfo.value;
  const statusView = buildRunStatusView(runStatus.value, t);
  const code = info?.code || '';
  const name = info?.name || '';
  return {
    title: code ? `${code} ${name}`.trim() : name,
    categoryName: info?.equipmentCategory?.name || '',
    runStatusLabel: statusView.label,
    runStatusTone: statusView.tone,
    photoUrl: resolveEquipmentPhotoUrl(info),
    collectionFlag: !!info?.collectionFlag,
  };
});

const infoRows = computed(() =>
  buildEquipmentInfoRows(
    baseInfo.value,
    duration.value,
    (categoryKey, key) => dictStore.getLabel(categoryKey, key),
    t
  )
);

const collectionIcon = computed(() =>
  summary.value.collectionFlag ? COLLECTION_ICON.collected : COLLECTION_ICON.uncollected
);

const runStatusClass = computed(() => {
  if (summary.value.runStatusTone === 'running') return 'di-summary__value--running';
  if (summary.value.runStatusTone === 'stop') return 'di-summary__value--stop';
  if (summary.value.runStatusTone === 'unknown') return 'di-summary__value--unknown';
  return '';
});

function goBack() {
  uni.navigateBack({
    fail: () => uni.redirectTo({ url: '/pages/device-ledger/device-ledger' }),
  });
}

/** 收藏/取消收藏（与详情页同一接口） */
async function onToggleCollection() {
  if (collectionToggling.value || !equipmentId.value || !baseInfo.value) return;

  const nextFlag = !baseInfo.value.collectionFlag;
  collectionToggling.value = true;

  try {
    await requestEquipmentCollectionToggle(API, equipmentId.value, nextFlag);
    baseInfo.value.collectionFlag = nextFlag;
    uni.$emit(EQUIPMENT_COLLECTION_EVENT, {
      equipmentId: String(equipmentId.value),
      collectionFlag: nextFlag,
    });
    showNoticeModal({
      title: t(nextFlag ? 'device.detail.collectSuccess' : 'device.detail.uncollectSuccess'),
      icon: 'success',
    });
  } catch (error) {
    console.error('[设备信息] 收藏操作失败:', error);
    showNoticeModal({ title: t('device.detail.collectFail'), icon: 'none' });
  } finally {
    collectionToggling.value = false;
  }
}

/** 详情页改收藏后同步到信息页 */
function onCollectionChanged(payload) {
  if (!payload || String(payload.equipmentId) !== String(equipmentId.value) || !baseInfo.value) {
    return;
  }
  baseInfo.value.collectionFlag = !!payload.collectionFlag;
}

/** 设备信息页复用旧版 overlay 同源数据 */
async function loadPageData() {
  if (!equipmentId.value) {
    loadFailed.value = true;
    pageLoading.value = false;
    return;
  }

  pageLoading.value = true;
  loadFailed.value = false;

  try {
    await dictStore.ensureLoaded();
    const result = await loadEquipmentCoreData(equipmentId.value, API);
    baseInfo.value = result.baseInfo;
    runStatus.value = result.runStatus;
    duration.value = result.duration || {};
    loadFailed.value = result.loadFailed;
    if (result.loadFailed) {
      showNoticeModal({ title: t('device.detail.loadFail'), icon: 'none' });
    }
  } catch (error) {
    console.error('[设备信息] 加载失败:', error);
    loadFailed.value = true;
    showNoticeModal({ title: t('device.detail.loadFail'), icon: 'none' });
  } finally {
    pageLoading.value = false;
  }
}

onLoad(options => {
  equipmentId.value = options?.id || '';
  uni.$on(EQUIPMENT_COLLECTION_EVENT, onCollectionChanged);
  loadPageData();
});

onUnload(() => {
  uni.$off(EQUIPMENT_COLLECTION_EVENT, onCollectionChanged);
});
</script>

<style lang="scss" scoped>
.di-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  box-sizing: border-box;
}

.di-header {
  flex-shrink: 0;
}

.di-loading {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.di-scroll {
  flex: 1;
  min-height: 0;
  height: 0;
}

/* scroll 内层留白：与 device-ledger 列表页一致，滚到底不贴边 */
.di-scroll-pad {
  padding: 12rpx 24rpx calc(32rpx + env(safe-area-inset-bottom));
  box-sizing: border-box;
}

.di-card {
  padding: 24rpx 24rpx 28rpx;
  background: #ffffff;
  border-radius: 24rpx;
  box-shadow: 0 8rpx 32rpx rgba(0, 0, 0, 0.05);
  box-sizing: border-box;
}

.di-section-head {
  margin-bottom: 40rpx;
}

.di-section-title-wrap {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12rpx;
}

.di-section-bar {
  width: 6rpx;
  height: 30rpx;
  background: linear-gradient(180deg, #0094FF 0%, #006FFF 100%);
}

.di-section-title {
  font-size: 32rpx;
  line-height: 44rpx;
  color: black;
  font-family: "PingFang SC";
  font-weight: 500;
}

/* 设备信息页头部 summary（独立于详情页 equipment-summary-card） */
.di-summary {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  gap: 30rpx;
  margin-bottom: 50rpx;
}

.di-summary__photo {
  width: 142rpx;
  height: 142rpx;
  border-radius: 12rpx;
  flex-shrink: 0;
  margin-top: 4rpx;
  background-color: #f5f5f5;
}

.di-summary__center {
  flex: 1;
  min-width: 0;
}

.di-summary__title {
  display: block;
  font-size: 32rpx;
  font-weight: 500;
  color: #2f2f2f;
  line-height: 44rpx;
  word-break: break-all;
}

.di-summary__hline {
  height: 1rpx;
  background: #dbd8d8;
  margin: 10rpx 0;
}

.di-summary__bottom {
  display: flex;
  flex-direction: row;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12rpx;
}

.di-summary__meta {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: row;
  gap: 40rpx;
}

.di-summary__col {
  display: flex;
  flex-direction: column;
  gap: 4rpx;
}

.di-summary__label {
  font-size: 24rpx;
  color: #999999;
  line-height: 34rpx;
}

.di-summary__value {
  font-size: 26rpx;
  color: #333333;
  line-height: 38rpx;
}

.di-summary__value--strong {
  font-weight: 500;
  color: #2f2f2f;
}

.di-summary__value--status {
  font-weight: 600;
}

.di-summary__value--running {
  color: #1778fd;
}

.di-summary__value--stop {
  color: #999999;
}

.di-summary__value--unknown {
  color: #bfbfbf;
}

.di-summary__fav {
  flex-shrink: 0;
  width: 40rpx;
  height: 40rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 2rpx;
}

.di-summary__fav--hover {
  opacity: 0.82;
}

.di-summary__fav--disabled {
  opacity: 0.55;
  pointer-events: none;
}

.di-summary__fav-icon {
  width: 36rpx;
  height: 36rpx;
}

.di-fields {
  padding-bottom: 8rpx;
}

.di-field {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  justify-content: space-between;
  gap: 30rpx;
  padding: 24rpx 0;
  border-bottom: 1rpx solid #f5f5f5;
}

.di-field--multiline {
  align-items: flex-start;
}

.di-field-label {
  flex-shrink: 0;
  width: 168rpx;
  font-size: 28rpx;
  color: #666666;
  line-height: 40rpx;
}

.di-field-value {
  flex: 1;
  min-width: 0;
  font-size: 28rpx;
  color: #333333;
  line-height: 40rpx;
  text-align: left;
  word-break: break-all;
}

.di-field-value--multiline {
  flex: 0 1 calc(100% - 224rpx);
  max-width: calc(100% - 224rpx);
  text-align: right;
  white-space: pre-wrap;
}
</style>
