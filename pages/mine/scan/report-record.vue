<template>
  <view class="record-page">
    <custom-nav-bar :title="t('mine.scanReportRecord')" bg-color="#ffffff" tint-color="#111111" :blur="false" />

    <z-paging
      ref="pagingRef"
      v-model="records"
      class="record-scroll"
      :fixed="false"
      :auto="false"
      :default-page-size="pageSize"
      :empty-view-text="t('mine.scanNoReportRecord')"
      :loading-more-no-more-text="t('common.noMore')"
      :loading-more-loading-text="t('common.loadingMore')"
      @query="queryList"
    >
      <view class="record-list">
        <view v-for="item in records" :key="item.id" class="record-card">
          <view class="card-top">
            <view class="title-group">
              <text class="type-label">{{ t('mine.scanReportType') }}</text>
              <text class="card-title">{{ item.reportTypeName }}</text>
              <text class="status-tag" :class="item.statusClass">{{ item.statusLabel }}</text>
            </view>
            <view class="time-row">
              <uni-icons type="calendar" color="#a1a8b3" size="14" />
              <text class="time-text">{{ item.reportTimeLabel }}</text>
            </view>
          </view>

          <view class="description-box">
            <text class="description-label">{{ t('mine.scanIssueDescription') }}</text>
            <text class="description-text">{{ item.description || t('common.notFilled') }}</text>
          </view>

          <view class="card-bottom">
            <view class="area-info">
              <view class="area-icon">
                <uni-icons type="location-filled" color="#1778fd" size="16" />
              </view>
              <view class="area-copy">
                <text class="area-label">{{ t('mine.scanDiscoveryArea') }}</text>
                <text class="area-text">{{ item.areaText || t('common.notFilled') }}</text>
              </view>
            </view>

            <view class="thumb-wrap">
              <image
                v-if="item.currentImageUrl"
                class="record-image"
                :src="item.currentImageUrl"
                mode="aspectFill"
                @tap="previewImage(item)"
                @error="handleImageError(item)"
              />
              <view v-else class="image-placeholder">
                <uni-icons type="image" color="#b8c0cc" size="24" />
              </view>
            </view>
          </view>
        </view>
      </view>
    </z-paging>
  </view>
  <custom-global-modal />
</template>

<script setup>

import { nextTick, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api';
import { userInfoStore } from '@/stores/user.js';
import { useConfigStore } from '@/stores/config';
import zPaging from '@/uni_modules/z-paging/components/z-paging/z-paging.vue';

const userStore = userInfoStore();
const configStore = useConfigStore();
const { t } = useI18n();

const records = ref([]);
const pagingRef = ref(null);
const pageSize = 10;

const reportTypeMap = {
  pitfall: 'mine.scanReportTypePitfall',
  violation: 'mine.scanReportTypeViolation',
};

const wfStatusMap = {
  0: { labelKey: 'mine.scanStatusPending', className: 'status-pending' },
  1: { labelKey: 'common.processing', className: 'status-running' },
  2: { labelKey: 'common.processed', className: 'status-done' },
  3: { labelKey: 'mine.scanStatusClosed', className: 'status-closed' },
  4: { labelKey: 'mine.scanStatusRejected', className: 'status-rejected' },
};

const pickFirst = (source, keys) => {
  for (const key of keys) {
    const value = key.split('.').reduce((acc, part) => (acc ? acc[part] : undefined), source);
    if (value !== undefined && value !== null && value !== '') return value;
  }
  return '';
};

const resolveOrgId = () => {
  const info = userStore.userInfo || {};
  return info.currentOrgId || info.orgId || info.orgUnit?.id || info.orgUnit?.orgId || '';
};

const resolveReporterAccountId = () => {
  const info = userStore.userInfo || {};
  return pickFirst(info, ['accountId', 'id', 'userId']);
};

const getRequestBaseUrl = () => {
  const url = configStore.getRequestBaseUrl?.() || configStore.fullBaseUrl || '';
  return url.replace(/\/$/, '');
};

const buildImageCandidates = attachment => {
  if (!attachment) return [];
  const directUrl = attachment.url || attachment.path;
  if (directUrl) return [directUrl];
  if (!attachment.no) return [];

  const baseUrl = getRequestBaseUrl();
  const no = encodeURIComponent(attachment.no);
  return [
    `${baseUrl}/file/leapower-oss/download/leapower-workorder/opTakePicture?no=${no}`,
    `${baseUrl}/file/leapower-oss/download/${no}`,
    `${baseUrl}/file/leapower-oss/preview/${no}`,
  ].filter(Boolean);
};

const formatDateTime = value => {
  if (!value && value !== 0) return '--';
  const date = new Date(Number(value));
  if (Number.isNaN(date.getTime())) return String(value);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hour = String(date.getHours()).padStart(2, '0');
  const minute = String(date.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day} ${hour}:${minute}`;
};

const normalizeRecord = item => {
  const attachments = Array.isArray(item.images?.attachments) ? item.images.attachments : [];
  const imageCandidates = buildImageCandidates(attachments[0]);
  const reportTypeName = reportTypeMap[item.reportType] ? t(reportTypeMap[item.reportType]) : item.reportType || t('mine.scanReportFallback');
  const status = wfStatusMap[String(item.wfStatus)] || {
    labelKey: '',
    label: item.nodeName || t('mine.scanStatusPending'),
    className: 'status-pending',
  };

  return {
    id: item.id,
    reportTypeName,
    statusLabel: status.labelKey ? t(status.labelKey) : status.label,
    statusClass: status.className,
    reportTimeLabel: formatDateTime(item.reportTime || item.createdDate),
    description: item.description || '',
    areaText: item.happenAreaText || item.happenAreaObj?.name || '',
    imageCandidates,
    imageIndex: 0,
    currentImageUrl: imageCandidates[0] || '',
    raw: item,
  };
};

const queryList = async (pageNo, pageSize) => {
  const orgId = resolveOrgId();
  const reporterAccountId = resolveReporterAccountId();
  if (!orgId || !reporterAccountId) {
    showNoticeModal({ title: !orgId ? t('common.orgMissing') : t('mine.scanUserMissing'), icon: 'none' });
    pagingRef.value?.complete([]);
    return;
  }

  try {
    const res = await API.scan.getQuickReportRecords({
      page: pageNo - 1,
      size: pageSize,
      orgId,
      reporterAccountId,
    });
    const list = Array.isArray(res?.data) ? res.data.map(normalizeRecord) : [];
    pagingRef.value?.complete(list);
  } catch (error) {
    console.error('获取上报记录失败', error);
    showNoticeModal({ title: error?.message || t('mine.scanLoadReportRecordFail'), icon: 'none' });
    pagingRef.value?.complete(false);
  }
};

const handleImageError = item => {
  const nextIndex = item.imageIndex + 1;
  if (nextIndex >= item.imageCandidates.length) {
    item.currentImageUrl = '';
    return;
  }
  item.imageIndex = nextIndex;
  item.currentImageUrl = item.imageCandidates[nextIndex];
};

const previewImage = item => {
  if (!item.currentImageUrl) return;
  uni.previewImage({
    urls: [item.currentImageUrl],
    current: item.currentImageUrl,
  });
};

onLoad(async () => {
  await nextTick();
  pagingRef.value?.reload();
});
</script>

<style lang="scss" scoped>
.record-page {
  min-height: 100vh;
  background: #f3f6fa;
  display: flex;
  flex-direction: column;
}

.record-scroll {
  flex: 1;
  height: calc(100vh - var(--status-bar-height) - 88rpx);
}

.record-list {
  padding: 24rpx 24rpx calc(24rpx + env(safe-area-inset-bottom));
  box-sizing: border-box;
}

.record-card {
  margin-bottom: 24rpx;
  padding: 28rpx;
  border-radius: 20rpx;
  background: #ffffff;
  box-shadow: 0 8rpx 24rpx rgba(15, 23, 42, 0.04);
}

.card-top {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.title-group {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12rpx;
}

.type-label {
  color: #667085;
  font-size: 24rpx;
}

.card-title {
  flex: 1;
  min-width: 0;
  color: #1f2937;
  font-size: 30rpx;
  font-weight: 600;
}

.status-tag {
  padding: 4rpx 16rpx;
  border-radius: 999rpx;
  font-size: 22rpx;
}

.status-pending {
  color: #d97706;
  background: #fff7ed;
}

.status-running {
  color: #2563eb;
  background: #eff6ff;
}

.status-done {
  color: #059669;
  background: #ecfdf5;
}

.status-closed {
  color: #6b7280;
  background: #f3f4f6;
}

.status-rejected {
  color: #dc2626;
  background: #fef2f2;
}

.time-row {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.time-text {
  color: #98a2b3;
  font-size: 24rpx;
}

.description-box {
  margin-top: 24rpx;
  padding: 20rpx;
  border-radius: 12rpx;
  background: #f8fafc;
}

.description-label {
  display: block;
  color: #667085;
  font-size: 24rpx;
}

.description-text {
  display: block;
  margin-top: 8rpx;
  color: #334155;
  font-size: 26rpx;
  line-height: 40rpx;
}

.card-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20rpx;
  margin-top: 24rpx;
}

.area-info {
  display: flex;
  align-items: flex-start;
  gap: 12rpx;
  flex: 1;
  min-width: 0;
}

.area-icon {
  width: 48rpx;
  height: 48rpx;
  border-radius: 12rpx;
  background: #edf5ff;
  display: flex;
  align-items: center;
  justify-content: center;
}

.area-copy {
  min-width: 0;
}

.area-label {
  display: block;
  color: #667085;
  font-size: 22rpx;
}

.area-text {
  display: block;
  margin-top: 4rpx;
  color: #1f2937;
  font-size: 26rpx;
  line-height: 36rpx;
}

.thumb-wrap {
  width: 120rpx;
  height: 120rpx;
  flex-shrink: 0;
}

.record-image,
.image-placeholder {
  width: 120rpx;
  height: 120rpx;
  border-radius: 12rpx;
  overflow: hidden;
}

.image-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  background: #eef2f7;
}
</style>
