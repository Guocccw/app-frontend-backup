<template>
  <view class="page">
    <custom-nav-bar :title="course.title" :show-back="true" bg-color="#ffffff" :blur="false" />

    <scroll-view v-if="!pageLoading" class="body" scroll-y :show-scrollbar="false">
      <view class="media-card">
        <video
          v-if="currentWare.type === 'video'"
          id="trainingVideo"
          :key="currentWare.id"
          class="media-video"
          :src="currentWare.videoUrl"
          :poster="currentWare.poster"
          :initial-time="videoInitialTime"
          :controls="true"
          :show-center-play-btn="true"
          :show-fullscreen-btn="true"
          :enable-progress-gesture="canDragVideo"
          :direction="90"
          object-fit="contain"
          @ended="onVideoEnded"
          @loadedmetadata="onVideoLoadedMeta"
          @timeupdate="onVideoTimeUpdate"
        />
        <view v-if="currentWare.type === 'video'" class="fs-fab" hover-class="fs-fab--active"
          @tap.stop="requestTrainingFullscreen">
          <text class="fs-fab-text">{{ $t('onlineCourse.fullscreen') }}</text>
        </view>
        <view v-else class="file-stage" @tap="openFilePreview">
          <image class="file-first" :src="fileFirstSrc" mode="aspectFit" />
          <view class="file-mask">
            <uni-icons type="eye" size="22" color="#ffffff" />
            <text class="file-mask-text">{{ $t('onlineCourse.tapToPreview') }}</text>
          </view>
        </view>
      </view>

      <view class="info-card">
        <text v-if="fromTraining" class="info-dates">{{ $t('onlineCourse.dateRange', { start: course.start, end: course.end }) }}</text>
        <view class="info-row">
          <text class="info-course">{{ $t('onlineCourse.courseNameLabel', { name: course.courseName }) }}</text>
          <view class="badge" :class="'badge--' + course.studyStatus">{{ studyStatusLabel }}</view>
        </view>
        <text class="info-chapter">{{ $t('onlineCourse.coursewareProgress', { completed: completedCount, total: course.courseware.length }) }}</text>
      </view>

      <view class="section-title">{{ $t('onlineCourse.courseware') }}</view>
      <view class="timeline">
        <view
          v-for="(item, index) in course.courseware"
          :key="item.id"
          class="tl-item"
          :class="{ 'tl-item--active': activeIndex === index, 'tl-item--locked': !item.activated }"
          @tap="onPickWare(index)"
        >
          <view class="tl-rail">
            <view class="tl-dot" :class="dotClass(index)">
              <text class="tl-num">{{ index + 1 }}</text>
            </view>
            <view v-if="index < course.courseware.length - 1" class="tl-line" />
          </view>
          <view class="tl-body">
            <text class="tl-title">{{ item.title }}</text>
            <view class="tl-meta">
              <view class="type-tag" :class="item.type === 'video' ? 'type-tag--video' : 'type-tag--file'">
                <uni-icons v-if="item.type === 'video'" type="videocam-filled" size="14" color="#ffffff" />
                <text v-else class="type-p">P</text>
              </view>
              <text class="tl-duration">
                {{ $t('onlineCourse.durationRequired', { duration: formatWareDuration(item) }) }}
              </text>
            </view>
          </view>
        </view>
      </view>

      <view v-if="course.exam" class="exam-card">
        <text class="exam-title">{{ $t('onlineCourse.examTitle', { title: course.exam.title }) }}</text>
        <view class="badge badge--muted">{{ examStatusLabel }}</view>
      </view>

      <view class="bottom-space" />
    </scroll-view>

    <view v-else class="loading-wrap">
      <text class="loading-text">{{ $t('common.loadingMore') }}</text>
    </view>
  </view>
  <custom-global-modal />
</template>

<script setup>

import { ref, computed, onUnmounted } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user';
import {
  mapCourseDetail,
  isAllCoursewareCompleted,
  DEFAULT_COURSE_COVER,
} from '@/utils/online-course.js';
import {
  canPreviewOssFile,
  previewOssDocumentInApp,
} from '@/utils/attachment.js';

const { t } = useI18n();

const PREVIEW_KEY = '__courseware_file_preview__';
const FILE_DONE_EVENT = 'onlineCourseFileDone';

const userStore = userInfoStore();
const courseId = ref('');
const fromTraining = ref(false);
const pageLoading = ref(true);
/** 从 kkfile 预览页返回后标记课件完成 */
let awaitingFilePreviewReturn = false;
let pendingFileWareIndex = null;

const course = ref({
  title: t('onlineCourse.defaultTitle'),
  start: '--',
  end: '--',
  courseName: '',
  studyStatus: 'not_started',
  isOperate: false,
  traineeRelId: '',
  exam: null,
  courseware: [],
});

const activeIndex = ref(0);
const autoPlayNext = ref(false);
const videoMaxProgressSec = ref(0);
const videoInitialTime = ref(0);
let progressTimer = null;
let lastReportedMs = 0;

const currentWare = computed(() => course.value.courseware[activeIndex.value] || {});
const canDragVideo = computed(
  () => course.value.isOperate || !!currentWare.value.completed
);
const studyStatusLabel = computed(() => {
  const m = {
    not_started: t('onlineCourse.statusUnlearned'),
    in_progress: t('onlineCourse.statusLearning'),
    completed: t('common.completed'),
  };
  return m[course.value.studyStatus] || '';
});
const examStatusLabel = computed(() => {
  const m = {
    pending: t('onlineCourse.examPending'),
    done: t('common.completed'),
    missed: t('onlineCourse.examMissed'),
  };
  return m[course.value.exam?.status] || t('onlineCourse.examPending');
});
const completedCount = computed(() => course.value.courseware.filter((w) => w.completed).length);

const fileFirstSrc = computed(() => {
  const w = currentWare.value;
  if (w.type !== 'file') return '';
  // office 等非图片用默认封面，避免把 pptx 下载地址塞进 <image>
  return w.thumbCover || DEFAULT_COURSE_COVER;
});

function formatWareDuration(item) {
  if (item.durationMin != null && item.durationMin !== '') {
    return `${item.durationMin}min`;
  }
  return '—';
}

function accountId() {
  return userStore.userInfo?.accountId || userStore.userInfo?.userId || '';
}

function dotClass(index) {
  const w = course.value.courseware[index];
  if (!w?.activated) return 'tl-dot--off';
  if (activeIndex.value === index) return 'tl-dot--on';
  if (w.completed) return 'tl-dot--done';
  return 'tl-dot--off';
}

function clearProgressTimer() {
  if (progressTimer) {
    clearInterval(progressTimer);
    progressTimer = null;
  }
}

function startProgressTimer() {
  clearProgressTimer();
  if (currentWare.value.type !== 'video' || currentWare.value.completed) return;
  progressTimer = setInterval(reportVideoProgress, 5000);
}

async function reportVideoProgress() {
  const w = currentWare.value;
  if (w.type !== 'video' || !w.progressId) return;
  const ms = Math.round(videoMaxProgressSec.value * 1000);
  if (ms <= lastReportedMs) return;
  lastReportedMs = ms;
  try {
    await API.onlineCourse.timingUpdateStudy({
      trainCourseInfoId: w.courseId,
      accountId: accountId(),
      progressStatus: 'learning',
      processId: w.progressId,
      courseCoursewareRelId: w.id,
      playbackDuration: ms,
      learnedTime: 5000,
    });
  } catch {
    /* 定时上报失败不打断播放 */
  }
}

async function updateWareStatus(status) {
  const w = currentWare.value;
  if (!w.progressId) return;
  const apiStatus = status === 2 ? 'completed' : 'learning';
  if (w.progressStatus === 'completed' || (w.progressStatus === 'learning' && status === 1)) {
    if (status === 2) goNextWare();
    return;
  }
  w.progressStatus = apiStatus;
  try {
    await API.onlineCourse.updateOnlineCourseState({
      accountId: accountId(),
      courseCoursewareRelId: w.id,
      learnedTime: 1000,
      progressStatus: apiStatus,
      trainCourseInfoId: w.courseId,
      processId: w.progressId,
      finish: isAllCoursewareCompleted(course.value.courseware),
    });
    if (status === 2) {
      w.completed = true;
      refreshActivated();
      goNextWare();
    } else if (status === 1) {
      w.progressStatus = 'learning';
      if (course.value.studyStatus === 'not_started') {
        course.value.studyStatus = 'in_progress';
      }
    }
  } catch {
    showNoticeModal({ title: t('onlineCourse.progressSaveFail'), icon: 'none' });
  }
}

function refreshActivated() {
  const list = course.value.courseware;
  if (course.value.isOperate) {
    list.forEach((w) => { w.activated = true; });
    return;
  }
  for (let i = 0; i < list.length; i++) {
    if (i === 0) list[i].activated = true;
    else list[i].activated = !!list[i - 1].completed;
  }
}

function switchWare(index) {
  activeIndex.value = index;
  autoPlayNext.value = false;
  const w = currentWare.value;
  videoMaxProgressSec.value = w.playbackSec || 0;
  videoInitialTime.value = course.value.isOperate || w.completed ? 0 : w.playbackSec || 0;
  lastReportedMs = (w.playbackSec || 0) * 1000;
  clearProgressTimer();
  if (w.type === 'video') {
    startProgressTimer();
    if (w.progressStatus !== 'completed') updateWareStatus(1);
  }
}

function goNextWare() {
  const list = course.value.courseware;
  const next = activeIndex.value + 1;
  if (next >= list.length) {
    if (isAllCoursewareCompleted(list)) course.value.studyStatus = 'completed';
    return;
  }
  if (!list[next].activated) return;
  switchWare(next);
  const nextWare = list[next];
  if (nextWare.type === 'video') {
    autoPlayNext.value = true;
  } else {
    openFilePreviewAt(next);
  }
}

function markWareCompletedAt(index) {
  const list = course.value.courseware;
  if (!list[index] || list[index].completed) return;
  activeIndex.value = index;
  updateWareStatus(2);
}

function onVideoLoadedMeta() {
  const w = currentWare.value;
  if (w.type === 'video' && !w.completed && !course.value.isOperate) {
    videoMaxProgressSec.value = w.playbackSec || 0;
  }
  if (!autoPlayNext.value) return;
  autoPlayNext.value = false;
  uni.createVideoContext('trainingVideo').play();
}

function onVideoTimeUpdate(e) {
  const w = currentWare.value;
  if (w.type !== 'video' || w.completed || course.value.isOperate) return;
  const t = Number(e?.detail?.currentTime ?? 0);
  if (Number.isNaN(t) || t < 0) return;
  const max = videoMaxProgressSec.value;
  const forwardJump = 1.25;
  const backwardJump = 0.85;
  if (t > max + forwardJump) {
    uni.createVideoContext('trainingVideo').seek(Math.max(0, max));
    return;
  }
  if (max > 0.2 && t < max - backwardJump) {
    uni.createVideoContext('trainingVideo').seek(max);
    return;
  }
  videoMaxProgressSec.value = Math.max(max, t);
}

async function onVideoEnded() {
  await reportVideoProgress();
  markWareCompletedAt(activeIndex.value);
  clearProgressTimer();
}

function buildPreviewPayload(ware, index) {
  return {
    title: ware.title || t('onlineCourse.coursewarePreview'),
    pages: Array.isArray(ware.pages) ? ware.pages : [],
    wareIndex: index,
    processId: ware.progressId,
    relId: ware.id,
    courseInfoId: ware.courseId,
  };
}

function openFilePreviewAt(index) {
  const w = course.value.courseware[index];
  if (!w || w.type !== 'file') return;

  const fileName = w.attachmentName || w.title || '';
  const fileNo = w.attachmentNo || '';

  // 图片课件：沿用翻页预览页
  if (Array.isArray(w.pages) && w.pages.length) {
    uni.setStorageSync(PREVIEW_KEY, buildPreviewPayload(w, index));
    uni.navigateTo({ url: '/pages/mine/online-course/courseware-file-preview' });
    return;
  }

  // office/pdf：对齐归档 widget-file-preview → kkfile 在线预览
  if (canPreviewOssFile(fileName) && fileNo) {
    pendingFileWareIndex = index;
    awaitingFilePreviewReturn = true;
    const ok = previewOssDocumentInApp({
      no: fileNo,
      name: fileName,
      title: w.title || fileName,
    });
    if (!ok) {
      awaitingFilePreviewReturn = false;
      pendingFileWareIndex = null;
    }
    return;
  }

  showNoticeModal({
    title: t('common.attachmentPreviewUnsupported'),
    icon: 'none',
  });
}

function openFilePreview() {
  openFilePreviewAt(activeIndex.value);
}

function onPickWare(index) {
  const w = course.value.courseware[index];
  if (!w) return;
  if (!w.activated) {
    showNoticeModal({ title: t('onlineCourse.learnInOrder'), icon: 'none' });
    return;
  }
  switchWare(index);
}

function requestTrainingFullscreen() {
  uni.createVideoContext('trainingVideo').requestFullScreen({ direction: 90 });
}

async function loadCourseDetail(id, useTrainRel) {
  pageLoading.value = true;
  try {
    const res = useTrainRel
      ? await API.onlineCourse.getTrainCourseByRelId(id)
      : await API.onlineCourse.getOnlineCourseInfo(id);
    if (res.status !== 'success' || !res.data) throw new Error('empty');
    const mapped = mapCourseDetail(res.data);
    courseId.value = mapped.id;
    course.value = {
      title: mapped.title,
      start: mapped.start,
      end: mapped.end,
      courseName: mapped.courseName,
      studyStatus: mapped.studyStatus,
      isOperate: mapped.isOperate,
      traineeRelId: mapped.traineeRelId,
      exam: mapped.exam,
      courseware: mapped.courseware,
    };
    switchWare(mapped.startIndex ?? 0);
  } catch {
    showNoticeModal({ title: t('onlineCourse.courseLoadFail'), icon: 'none' });
    setTimeout(() => uni.navigateBack(), 1500);
  } finally {
    pageLoading.value = false;
  }
}

function onFilePreviewDone(payload) {
  const idx = payload?.wareIndex;
  if (idx == null || idx < 0) return;
  markWareCompletedAt(idx);
}

onLoad((options) => {
  const useTrainRel = options.from === 'study';
  fromTraining.value = useTrainRel;
  let id = options.id || '';
  if (!id && options.info) {
    try {
      id = JSON.parse(decodeURIComponent(options.info)).id || '';
    } catch {
      id = '';
    }
  }
  if (!id) {
    showNoticeModal({ title: t('onlineCourse.missingCourseParam'), icon: 'none' });
    return;
  }
  courseId.value = id;
  uni.$on(FILE_DONE_EVENT, onFilePreviewDone);
  loadCourseDetail(id, useTrainRel);
});

onShow(() => {
  // 从应用内 kkfile 预览返回后标记完成（对齐图片预览页的 FILE_DONE）
  if (awaitingFilePreviewReturn && pendingFileWareIndex != null) {
    const idx = pendingFileWareIndex;
    awaitingFilePreviewReturn = false;
    pendingFileWareIndex = null;
    markWareCompletedAt(idx);
  }
});

onUnload(() => {
  clearProgressTimer();
  awaitingFilePreviewReturn = false;
  pendingFileWareIndex = null;
  uni.$off(FILE_DONE_EVENT, onFilePreviewDone);
});

onUnmounted(() => clearProgressTimer());
</script>

<style lang="scss" scoped>
.page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: $appBgColor;
  box-sizing: border-box;
}

.loading-wrap {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.loading-text {
  font-size: 28rpx;
  color: #8c8c8c;
}

.body {
  flex: 1;
  height: 0;
  box-sizing: border-box;
}

.media-card {
  position: relative;
  margin: 16rpx 24rpx 0;
  background: #000000;
  border-radius: 12rpx;
  overflow: hidden;
  aspect-ratio: 16 / 9;
  max-height: 420rpx;
}

.fs-fab {
  position: absolute;
  right: 16rpx;
  bottom: 88rpx;
  z-index: 2;
  padding: 10rpx 20rpx;
  background: rgba(0, 0, 0, 0.45);
  border-radius: 8rpx;
}

.fs-fab--active {
  opacity: 0.8;
}

.fs-fab-text {
  font-size: 24rpx;
  color: #ffffff;
}

.media-video {
  width: 100%;
  height: 100%;
  display: block;
}

.file-stage {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 360rpx;
  background: #1a1a1a;
}

.file-first {
  width: 100%;
  height: 100%;
}

.file-mask {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 20rpx 24rpx;
  background: linear-gradient(180deg, transparent, rgba(0, 0, 0, 0.65));
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  gap: 12rpx;
}

.file-mask-text {
  font-size: 26rpx;
  color: #ffffff;
}

.info-card {
  margin: 24rpx 24rpx 0;
  padding: 24rpx;
  background: #ffffff;
  border-radius: 16rpx;
}

.info-dates {
  font-size: 24rpx;
  color: #8c8c8c;
  line-height: 1.5;
}

.info-row {
  margin-top: 16rpx;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.info-course {
  flex: 1;
  font-size: 30rpx;
  font-weight: 600;
  color: #1a1a1a;
  min-width: 0;
}

.badge {
  flex-shrink: 0;
  padding: 8rpx 20rpx;
  border-radius: 8rpx;
  font-size: 22rpx;
  color: #ffffff;
  background: #fa8c16;
}

.badge--not_started {
  background: #ff4d4f;
}

.badge--in_progress {
  background: #fa8c16;
}

.badge--completed {
  background: #8c8c8c;
}

.badge--muted {
  background: #bfbfbf;
}

.info-chapter {
  margin-top: 12rpx;
  font-size: 26rpx;
  color: #595959;
}

.section-title {
  margin: 28rpx 24rpx 12rpx;
  font-size: 28rpx;
  font-weight: 600;
  color: #1a1a1a;
}

.timeline {
  margin: 0 24rpx;
  padding: 8rpx 0 24rpx 8rpx;
  background: #ffffff;
  border-radius: 16rpx;
}

.tl-item {
  display: flex;
  flex-direction: row;
  padding: 20rpx 20rpx 20rpx 8rpx;
}

.tl-item--locked .tl-title {
  color: #bfbfbf;
}

.tl-item--active .tl-title {
  color: #3278ee;
}

.tl-rail {
  width: 48rpx;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.tl-dot {
  width: 40rpx;
  height: 40rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #d9d9d9;
}

.tl-dot--on {
  background: #52c41a;
}

.tl-dot--done {
  background: #95de64;
}

.tl-dot--off {
  background: #d9d9d9;
}

.tl-num {
  font-size: 22rpx;
  font-weight: 600;
}

.tl-dot--on .tl-num,
.tl-dot--done .tl-num {
  color: #ffffff;
}

.tl-dot--off .tl-num {
  color: #595959;
}

.tl-line {
  flex: 1;
  width: 2rpx;
  min-height: 32rpx;
  background: #e8e8e8;
  margin-top: 4rpx;
}

.tl-body {
  flex: 1;
  min-width: 0;
  padding-left: 16rpx;
}

.tl-title {
  font-size: 28rpx;
  color: #1a1a1a;
  font-weight: 500;
}

.tl-meta {
  margin-top: 12rpx;
  display: flex;
  flex-direction: row;
  align-items: center;
}

.type-tag {
  width: 40rpx;
  height: 40rpx;
  border-radius: 6rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12rpx;
}

.type-tag--video {
  background: #722ed1;
}

.type-tag--file {
  background: #fadb14;
}

.type-p {
  font-size: 22rpx;
  font-weight: 700;
  color: #ffffff;
}

.tl-duration {
  font-size: 24rpx;
  color: #8c8c8c;
}

.exam-card {
  margin: 0 24rpx 24rpx;
  padding: 24rpx;
  background: #ffffff;
  border-radius: 16rpx;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.exam-title {
  flex: 1;
  font-size: 28rpx;
  color: #1a1a1a;
  min-width: 0;
}

.bottom-space {
  height: calc(24rpx + env(safe-area-inset-bottom));
}
</style>
