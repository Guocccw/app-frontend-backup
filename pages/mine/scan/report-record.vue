<template>
  <view class="record-page">
    <custom-nav-bar :title="t('mine.scanReportRecord')" bg-color="#ffffff" tint-color="#111111" :blur="false" />

    <scroll-view
      scroll-y
      class="record-scroll"
      refresher-enabled
      :refresher-triggered="refreshing"
      @refresherrefresh="refreshList"
      @refresherrestore="refreshing = false"
      @scrolltolower="loadMore"
    >
      <view v-if="loading && !records.length" class="state-wrap">
        <u-loading-icon mode="circle" size="40"></u-loading-icon>
      </view>

      <u-empty v-else-if="!records.length" mode="list" :text="t('mine.scanNoReportRecord')" margin-top="160"></u-empty>

      <view v-else class="record-list">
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
            <text class="description-text">{{ item.description || t('mine.scanNotFilled') }}</text>
          </view>

          <view class="card-bottom">
            <view class="area-info">
              <view class="area-icon">
                <uni-icons type="location-filled" color="#1778fd" size="16" />
              </view>
              <view class="area-copy">
                <text class="area-label">{{ t('mine.scanDiscoveryArea') }}</text>
                <text class="area-text">{{ item.areaText || t('mine.scanNotFilled') }}</text>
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

        <view class="load-more-wrap">
          <text v-if="loadingMore" class="load-more-text">{{ t('mine.scanLoadingMore') }}</text>
          <text v-else-if="noMore" class="load-more-text">{{ t('mine.scanNoMore') }}</text>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { API } from '@/api'
import { userInfoStore } from '@/stores/user.js'
import { useConfigStore } from '@/stores/config'

const userStore = userInfoStore()
const configStore = useConfigStore()
const { t } = useI18n()

const records = ref([])
const loading = ref(false)
const loadingMore = ref(false)
const refreshing = ref(false)
const noMore = ref(false)
const page = ref(0)
const pageSize = 10

const reportTypeMap = {
  pitfall: 'mine.scanReportTypePitfall',
  violation: 'mine.scanReportTypeViolation',
}

const wfStatusMap = {
  0: { labelKey: 'mine.scanStatusPending', className: 'status-pending' },
  1: { labelKey: 'mine.scanStatusRunning', className: 'status-running' },
  2: { labelKey: 'mine.scanStatusDone', className: 'status-done' },
  3: { labelKey: 'mine.scanStatusClosed', className: 'status-closed' },
  4: { labelKey: 'mine.scanStatusRejected', className: 'status-rejected' },
}

const pickFirst = (source, keys) => {
  for (const key of keys) {
    const value = key.split('.').reduce((acc, part) => (acc ? acc[part] : undefined), source)
    if (value !== undefined && value !== null && value !== '') return value
  }
  return ''
}

const resolveOrgId = () => {
  const info = userStore.userInfo || {}
  return info.currentOrgId || info.orgId || info.orgUnit?.id || info.orgUnit?.orgId || ''
}

const resolveReporterAccountId = () => {
  const info = userStore.userInfo || {}
  return pickFirst(info, ['accountId', 'id', 'userId'])
}

const getRequestBaseUrl = () => {
  const url = configStore.getRequestBaseUrl?.() || configStore.fullBaseUrl || ''
  return url.replace(/\/$/, '')
}

const buildImageCandidates = attachment => {
  if (!attachment) return []
  const directUrl = attachment.url || attachment.path
  if (directUrl) return [directUrl]
  if (!attachment.no) return []

  const baseUrl = getRequestBaseUrl()
  const no = encodeURIComponent(attachment.no)
  return [
    `${baseUrl}/file/leapower-oss/download/leapower-workorder/opTakePicture?no=${no}`,
    `${baseUrl}/file/leapower-oss/download/${no}`,
    `${baseUrl}/file/leapower-oss/preview/${no}`,
  ].filter(Boolean)
}

const formatDateTime = value => {
  if (!value && value !== 0) return '--'
  const date = new Date(Number(value))
  if (Number.isNaN(date.getTime())) return String(value)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hour = String(date.getHours()).padStart(2, '0')
  const minute = String(date.getMinutes()).padStart(2, '0')
  return `${year}-${month}-${day} ${hour}:${minute}`
}

const normalizeRecord = item => {
  const attachments = Array.isArray(item.images?.attachments) ? item.images.attachments : []
  const imageCandidates = buildImageCandidates(attachments[0])
  const reportTypeName = reportTypeMap[item.reportType] ? t(reportTypeMap[item.reportType]) : item.reportType || t('mine.scanReportFallback')
  const status = wfStatusMap[String(item.wfStatus)] || {
    labelKey: '',
    label: item.nodeName || t('mine.scanStatusPending'),
    className: 'status-pending',
  }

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
  }
}

const fetchRecords = async (reset = false) => {
  const orgId = resolveOrgId()
  const reporterAccountId = resolveReporterAccountId()
  if (!orgId || !reporterAccountId) {
    uni.showToast({ title: !orgId ? t('mine.scanOrgMissing') : t('mine.scanUserMissing'), icon: 'none' })
    records.value = []
    noMore.value = true
    loading.value = false
    loadingMore.value = false
    refreshing.value = false
    return
  }

  if (reset) {
    page.value = 0
    noMore.value = false
  }

  loading.value = reset || page.value === 0
  try {
    const res = await API.scan.getQuickReportRecords({
      page: page.value,
      size: pageSize,
      orgId,
      reporterAccountId,
    })
    const list = Array.isArray(res?.data) ? res.data.map(normalizeRecord) : []
    records.value = reset || page.value === 0 ? list : [...records.value, ...list]

    const pageable = res?.pageable || {}
    const totalPages = pageable.totalPages || 0
    noMore.value = totalPages ? page.value >= totalPages - 1 : list.length < pageSize
  } catch (error) {
    console.error('获取上报记录失败', error)
    uni.showToast({ title: error?.message || t('mine.scanLoadReportRecordFail'), icon: 'none' })
    if (page.value === 0) records.value = []
    noMore.value = true
  } finally {
    loading.value = false
    loadingMore.value = false
    refreshing.value = false
  }
}

const refreshList = async () => {
  refreshing.value = true
  await fetchRecords(true)
}

const loadMore = async () => {
  if (loading.value || loadingMore.value || noMore.value) return
  loadingMore.value = true
  page.value += 1
  await fetchRecords()
}

const handleImageError = item => {
  const nextIndex = item.imageIndex + 1
  if (nextIndex >= item.imageCandidates.length) {
    item.currentImageUrl = ''
    return
  }
  item.imageIndex = nextIndex
  item.currentImageUrl = item.imageCandidates[nextIndex]
}

const previewImage = item => {
  if (!item.currentImageUrl) return
  uni.previewImage({
    urls: [item.currentImageUrl],
    current: item.currentImageUrl,
  })
}

onLoad(() => {
  fetchRecords(true)
})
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

.state-wrap {
  min-height: 360rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.record-list {
  padding: 20rpx 24rpx 32rpx;
  box-sizing: border-box;
}

.record-card {
  position: relative;
  overflow: hidden;
  background: #ffffff;
  border-radius: 14rpx;
  padding: 28rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 8rpx 22rpx rgba(22, 34, 51, 0.07);

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 6rpx;
    height: 100%;
    background: #1778fd;
  }
}

.card-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16rpx;
  margin-bottom: 22rpx;
}

.title-group {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 12rpx;
  flex-wrap: wrap;
}

.type-label {
  flex: none;
  height: 36rpx;
  line-height: 36rpx;
  padding: 0 12rpx;
  border-radius: 6rpx;
  color: #5b6678;
  background: #f0f3f7;
  font-size: 22rpx;
  font-weight: 500;
}

.card-title {
  color: #111827;
  font-size: 32rpx;
  font-weight: 600;
  line-height: 42rpx;
}

.status-tag {
  flex: none;
  height: 36rpx;
  line-height: 36rpx;
  padding: 0 14rpx;
  border-radius: 6rpx;
  font-size: 22rpx;
  font-weight: 500;
}

.status-pending {
  color: #0f8a4b;
  background: #e8f7ef;
}

.status-running {
  color: #1765d1;
  background: #e8f2ff;
}

.status-done {
  color: #0f8a4b;
  background: #e8f7ef;
}

.status-closed {
  color: #667085;
  background: #eef1f5;
}

.status-rejected {
  color: #c2413d;
  background: #fff0f0;
}

.time-row {
  flex: none;
  display: flex;
  align-items: center;
  gap: 4rpx;
  padding-top: 3rpx;
}

.time-text {
  color: #8f98a8;
  font-size: 22rpx;
  line-height: 32rpx;
}

.description-box {
  padding: 20rpx 22rpx;
  border-radius: 10rpx;
  background: #f8fafc;
  border: 1rpx solid #eef2f7;
}

.description-label {
  display: block;
  margin-bottom: 10rpx;
  color: #8b95a5;
  font-size: 23rpx;
  line-height: 32rpx;
}

.description-text {
  display: -webkit-box;
  color: #263244;
  font-size: 28rpx;
  line-height: 42rpx;
  word-break: break-all;
  overflow: hidden;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
}

.card-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20rpx;
  margin-top: 22rpx;
  padding-top: 22rpx;
  border-top: 1rpx solid #edf1f6;
}

.area-info {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.area-icon {
  flex: none;
  width: 48rpx;
  height: 48rpx;
  border-radius: 10rpx;
  background: #eaf3ff;
  display: flex;
  align-items: center;
  justify-content: center;
}

.area-copy {
  flex: 1;
  min-width: 0;
}

.area-label {
  display: block;
  color: #98a2b3;
  font-size: 22rpx;
  line-height: 30rpx;
  margin-bottom: 4rpx;
}

.area-text {
  display: block;
  color: #303846;
  font-size: 27rpx;
  line-height: 36rpx;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.thumb-wrap {
  flex: none;
  position: relative;
}

.record-image,
.image-placeholder {
  width: 124rpx;
  height: 124rpx;
  border-radius: 10rpx;
  background: #f0f3f8;
}

.record-image {
  display: block;
}

.image-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1rpx solid #e1e7ef;
  box-sizing: border-box;
}

.load-more-wrap {
  min-height: 72rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.load-more-text {
  color: #98a2b3;
  font-size: 24rpx;
}
</style>
