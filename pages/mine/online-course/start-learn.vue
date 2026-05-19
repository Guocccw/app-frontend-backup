<template>
  <view class="page">
    <custom-nav-bar :title="course.courseName" :show-back="true" bg-color="#ffffff" :blur="false" />

    <scroll-view class="body" scroll-y :show-scrollbar="false">
      <view class="media-card">
        <video v-if="currentWare.type === 'video'" id="trainingVideo" :key="currentWare.id" class="media-video"
          :src="currentWare.videoUrl" :poster="currentWare.poster" :controls="true" :show-center-play-btn="true"
          :show-fullscreen-btn="true" :enable-progress-gesture="currentWare.completed" :direction="90"
          object-fit="contain" @ended="onVideoEnded" @loadedmetadata="onVideoLoadedMeta"
          @timeupdate="onVideoTimeUpdate" />
        <view v-if="currentWare.type === 'video'" class="fs-fab" hover-class="fs-fab--active"
          @tap.stop="requestTrainingFullscreen">
          <text class="fs-fab-text">全屏</text>
        </view>
        <view v-else class="file-stage" @tap="openFilePreview">
          <image class="file-first" :src="fileFirstSrc" mode="aspectFit" />
          <view class="file-mask">
            <uni-icons type="eye" size="22" color="#ffffff" />
            <text class="file-mask-text">点击进入预览</text>
          </view>
        </view>
      </view>

      <view class="info-card">
        <text class="info-dates">
          开始时间：{{ formatDateTime(course.createdDate) }}　结束时间：{{ formatDateTime(course.lastModifiedDate) }}
        </text>
        <view class="info-row">
          <text class="info-course">课程：{{ course.courseName }}</text>
          <view class="badge" :class="'badge--' + studyStatusBadgeKind">
            {{ studyStatusLabel }}
          </view>
        </view>
        <text class="info-chapter">章节：
          {{ completedCount }}/{{ course.courseware.length }}
        </text>
      </view>

      <view class="section-title">课件</view>
      <view class="timeline">
        <view v-for="(item, index) in course.chapterList" :key="item.id" class="tl-item"
          :class="{ 'tl-item--active': activeIndex === index }" @tap="onPickWare(index)">
          <view class="tl-rail">
            <view class="tl-dot" :class="dotClass(index)">
              <text class="tl-num">{{ index + 1 }}</text>
            </view>
            <view v-if="index < course.courseware.length - 1" class="tl-line" />
          </view>
          <view class="tl-body">
            <text class="tl-title">{{ item.chapterName }}</text>
            <view class="tl-meta">
              <view class="type-tag" :class="item.type === 'video' ? 'type-tag--video' : 'type-tag--file'">
                <uni-icons v-if="item.type === 'video'" type="videocam-filled" size="14" color="#ffffff" />
                <text v-else class="type-p">P</text>
              </view>
              <text class="tl-duration">
                需要用时：{{ item.durationMin != null && item.durationMin !== '' ? item.durationMin + 'min' : '' }}
              </text>
            </view>
          </view>
        </view>
      </view>

      <view v-if="course.exam" class="exam-card">
        <text class="exam-title">考试：{{ course.exam.title }}</text>
        <view class="badge badge--muted">{{ examStatusLabel }}</view>
      </view>

      <view class="bottom-space" />
    </scroll-view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue';
import { onLoad, onReady } from '@dcloudio/uni-app'
import { API } from '@/api/index.js';

const PREVIEW_KEY = '__courseware_file_preview__';

const formatDateTime = value => {
  if (!value && value !== 0) return '未填写';
  const time = Number(value);
  const date = Number.isFinite(time) ? new Date(time) : new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  // const hour = String(date.getHours()).padStart(2, '0');
  // const minute = String(date.getMinutes()).padStart(2, '0');
  // const second = String(date.getSeconds()).padStart(2, '0');
  return `${year}/${month}/${day}`;
};



const course = ref({
  // title: '生产安全学习培训',
  // start: '2020/05/30',
  // end: '2020/05/30',
  // courseName: '生产安全学习',
  // studyStatus: 'in_progress',
  // exam: { title: '生产安全学习1', status: 'pending' },
  // courseware: [
  //   {
  //     id: 'w1',
  //     type: 'video',
  //     title: '生产安全学习',
  //     durationMin: 10,
  //     completed: false,
  //     poster: '/static/image/mine/default-avatar.png',
  //     videoUrl:
  //       'https://sf1-cdn-tos.huoshanstatic.com/obj/media-fe/xgplayer_doc_video/mp4/xgplayer-demo-360p.mp4',
  //   },
  //   {
  //     id: 'w2',
  //     type: 'file',
  //     title: '生产安全学习',
  //     durationMin: '',
  //     completed: false,
  //     pages: [
  //       '/static/image/mine/default-avatar.png',
  //       '/static/image/mine/default-avatar.png',
  //     ],
  //   },
  // ],
});

const activeIndex = ref(0);
const autoPlayNext = ref(false);

/**
 * 当前课件视频「合法观看进度」上限（秒）：仅未完成首遍时用于禁止拖拽/快进快退。
 * 自然播放时单调递增；若检测到 currentTime 异常跳变则 seek 回该值。
 */
const videoMaxProgressSec = ref(0);

const currentWare = computed(() => course.value?.courseware[activeIndex.value] || {});


/** 与列表页 traineeStatus 一致：unlearned / learning / completed */
const courseTraineeStatus = computed(
  () => course.value?.traineeStatus || course.value?.progressStatus || 'unlearned',
);

const studyStatusLabel = computed(() => {
  const status = courseTraineeStatus.value;
  if (status === 'unlearned') return '未学习';
  if (status === 'learning') return '学习中';
  return '已完成';
});

const studyStatusBadgeKind = computed(() => {
  const status = courseTraineeStatus.value;
  if (status === 'unlearned') return 'not_started';
  if (status === 'learning') return 'in_progress';
  return 'completed';
});

const examStatusLabel = computed(() => {
  const m = { pending: '待考试', done: '已完成', missed: '缺考' };
  return m[course.value.exam?.status] || '待考试';
});

const completedCount = computed(() => course.value.courseware.filter((w) => w.completed).length);
// const completedCount = ref(0);

const fileFirstSrc = computed(() => {
  const w = currentWare.value;
  if (w.type !== 'file') return '';
  const p = w.pages;
  if (Array.isArray(p) && p.length) return typeof p[0] === 'string' ? p[0] : p[0]?.url || '';
  return '/static/image/mine/default-avatar.png';
});

onLoad((options) => {
  if (options.info) {
    const info = JSON.parse(decodeURIComponent(options.info));
    getCourseInfo(info.id, info.traineeStatus);
  }
});

const getCourseInfo = async (id, traineeStatusFromList) => {
  const res = await API.onlineCourse.getOnlineCourseInfo(id);
  if (res.status === 'success') {
    course.value = res.data;
    // 详情接口 DTO 未必带学员状态，列表带入的 traineeStatus 作为兜底
    if (traineeStatusFromList && !course.value.traineeStatus) {
      course.value.traineeStatus = traineeStatusFromList;
    }
  }
};

function dotClass(index) {
  if (activeIndex.value === index) return 'tl-dot--on';
  if (course.value.courseware[index]?.completed) return 'tl-dot--done';
  return 'tl-dot--off';
}

function markWareCompletedAt(index) {
  const list = course.value.courseware;
  if (list[index]) list[index].completed = true;
}

function onVideoLoadedMeta() {
  const w = currentWare.value;
  if (w.type === 'video' && !w.completed) {
    videoMaxProgressSec.value = 0;
  }
  if (!autoPlayNext.value) return;
  autoPlayNext.value = false;
  const ctx = uni.createVideoContext('trainingVideo');
  ctx.play();
}

function onVideoTimeUpdate(e) {
  const w = currentWare.value;
  if (w.type !== 'video' || w.completed) return;

  const t = Number(e?.detail?.currentTime ?? 0);
  if (Number.isNaN(t) || t < 0) return;

  const max = videoMaxProgressSec.value;
  // 略大于单帧间隔，区分自然播放与进度条/手势大幅跳转（各端 timeupdate 粒度不同）
  const forwardJump = 1.25;
  const backwardJump = 0.85;

  if (t > max + forwardJump) {
    const ctx = uni.createVideoContext('trainingVideo');
    ctx.seek(Math.max(0, max));
    return;
  }
  if (max > 0.2 && t < max - backwardJump) {
    const ctx = uni.createVideoContext('trainingVideo');
    ctx.seek(max);
    return;
  }

  videoMaxProgressSec.value = Math.max(max, t);
}

function onVideoEnded() {
  markWareCompletedAt(activeIndex.value);
  const list = course.value.courseware;
  const next = activeIndex.value + 1;
  if (next >= list.length) return;

  const nextWare = list[next];
  activeIndex.value = next;

  if (nextWare.type === 'video') {
    autoPlayNext.value = true;
  } else {
    pushPreviewPayload(nextWare);
    uni.navigateTo({
      url: '/pages/mine/online-course/courseware-file-preview',
    });
  }
}

function pushPreviewPayload(ware) {
  uni.setStorageSync(PREVIEW_KEY, {
    title: ware.title || '课件预览',
    pages: Array.isArray(ware.pages) ? ware.pages : [],
  });
}

function openFilePreview() {
  const w = currentWare.value;
  if (w.type !== 'file') return;
  pushPreviewPayload(w);
  uni.navigateTo({
    url: '/pages/mine/online-course/courseware-file-preview',
  });
}

function onPickWare(index) {
  activeIndex.value = index;
  autoPlayNext.value = false;
}

function requestTrainingFullscreen() {
  const ctx = uni.createVideoContext('trainingVideo');
  ctx.requestFullScreen({ direction: 90 });
}
</script>

<style lang="scss" scoped>
.page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: $appBgColor;
  box-sizing: border-box;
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
  color: #ffffff;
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
  padding: 8rpx 0 24rpx;
  background: #ffffff;
  border-radius: 16rpx;
  padding-left: 8rpx;
}

.tl-item {
  display: flex;
  flex-direction: row;
  padding: 20rpx 20rpx 20rpx 8rpx;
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
