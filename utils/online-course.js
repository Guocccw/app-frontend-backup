/** 线上课程：与  learning/onlinecourse 对齐 */

import { $t } from '@/locale';
import { buildOssDownloadUrl } from '@/utils/attachment.js';

export const ONLINE_COURSE_PAGE_SIZE = 10;
export const DEFAULT_COURSE_COVER =
  '/static/image/learning-center/course_def_cover.png';

const VIDEO_EXT = ['.mp4', '.m4v', '.webm', '.mov', '.avi'];
const IMAGE_EXT = ['.png', '.jpg', '.jpeg', '.bmp', '.gif', '.webp'];

export function formatDate(ts) {
  if (ts == null || ts === '') return '--';
  const n = Number(ts);
  if (!n) return '';
  const d = new Date(n);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}/${m}/${day}`;
}

export function resolveCourseCover(item) {
  const pkg = item?.attachmentPackage;
  if (pkg?.attachments?.length) {
    const url = buildOssDownloadUrl(pkg.attachments[0]?.no);
    if (url) return url;
  }
  const c = buildOssDownloadUrl(item?.cover);
  return c || DEFAULT_COURSE_COVER;
}

export function withAttachmentUrls(list) {
  return (list || []).map(item => {
    const cover = resolveCourseCover(item);
    const pkg = item.attachmentPackage;
    if (!pkg?.attachments?.length) {
      return { ...item, cover };
    }
    const attachments = pkg.attachments.map(att => {
      const url = buildOssDownloadUrl(att?.no);
      return url ? { ...att, no: url } : att;
    });
    return {
      ...item,
      cover: buildOssDownloadUrl(attachments[0]?.no) || cover,
      attachmentPackage: { ...pkg, attachments },
    };
  });
}

export function buildListQuery(keyword, applied) {
  const isFavor = [];
  if (applied.favorite.includes('fav')) isFavor.push(true);
  if (applied.favorite.includes('unfav')) isFavor.push(false);
  return {
    courseName: String(keyword || '').trim(),
    isFavor,
    traineeStatus: [...applied.learnStatus],
    className: [...applied.category],
  };
}

export function statusBadgeKind(traineeStatus) {
  if (traineeStatus === 'unlearned') return 'not_started';
  if (traineeStatus === 'learning') return 'in_progress';
  return 'completed';
}

export function statusLabel(traineeStatus) {
  if (traineeStatus === 'unlearned') return $t('onlineCourse.statusUnlearned');
  if (traineeStatus === 'learning') return $t('onlineCourse.statusLearning');
  return $t('common.completed');
}

export async function fetchOnlineCoursePage({
  request,
  query,
  pageNo,
  list,
  noMore,
  isRefresh,
}) {
  if (isRefresh) {
    pageNo.value = 0;
    noMore.value = false;
    list.value = [];
  }
  if (noMore.value && !isRefresh) return { ok: true, skipped: true };

  const res = await request({
    ...query,
    page: {
      orders: [{ direction: 'DESC', property: 'createdDate' }],
      page: pageNo.value,
      size: ONLINE_COURSE_PAGE_SIZE,
    },
  });
  if (res.status !== 'success') throw new Error('request failed');

  const rows = withAttachmentUrls(res.data || []);
  if (isRefresh || pageNo.value === 0) {
    list.value = rows;
  } else {
    list.value = [...list.value, ...rows];
  }
  const pageable = res.pageable || {};
  noMore.value = !!pageable.last || rows.length < ONLINE_COURSE_PAGE_SIZE;
  if (!noMore.value) pageNo.value++;
  return { ok: true };
}

function isVideoAttachment(name) {
  const n = String(name || '').toLowerCase();
  return VIDEO_EXT.some(ext => n.endsWith(ext));
}

function isImageAttachment(name) {
  const n = String(name || '').toLowerCase();
  return IMAGE_EXT.some(ext => n.endsWith(ext));
}

function isWareCompleted(ware) {
  return ware?.trainCoursewareProgress?.progressStatus === 'completed';
}

/** 与 wx training.computeIndex 一致：标记 activated 并返回默认播放下标 */
export function applyActivatedFlags(chapterList, isOperate) {
  const chapters = chapterList || [];
  if (isOperate) {
    chapters.forEach(ch => {
      (ch.trainCourseCoursewareRels || []).forEach(w => {
        w.activated = true;
      });
    });
    return 0;
  }

  let chapterI = 0;
  let courseI = 0;

  for (let i = 0; i < chapters.length; i++) {
    const rels = chapters[i].trainCourseCoursewareRels || [];
    for (let j = 0; j < rels.length; j++) {
      if (j === 0) {
        if (i <= chapterI) rels[j].activated = true;
      } else if (isWareCompleted(rels[j - 1])) {
        rels[j].activated = true;
        courseI++;
      }
    }
    const finished = rels.filter(isWareCompleted).length;
    if (finished === rels.length && rels.length && i < chapters.length - 1) {
      chapterI++;
      courseI = 0;
    } else {
      return flatWareIndex(chapters, chapterI, courseI);
    }
  }
  return 0;
}

function flatWareIndex(chapters, chapterI, courseI) {
  let idx = 0;
  for (let i = 0; i < chapters.length; i++) {
    const rels = chapters[i].trainCourseCoursewareRels || [];
    for (let j = 0; j < rels.length; j++) {
      if (i === chapterI && j === courseI) return idx;
      idx++;
    }
  }
  return 0;
}

function mapWareItem(ware, chapter) {
  const att = ware.courseware?.attachmentPackage?.attachments?.[0];
  const attName = att?.name || '';
  const attNo = att?.no || '';
  const isVideo = isVideoAttachment(attName);
  const isImage = isImageAttachment(attName);
  const progress = ware.trainCoursewareProgress || {};
  const imageUrl = isImage && attNo ? buildOssDownloadUrl(attNo) : '';

  return {
    id: ware.id,
    chapterName: chapter.chapterName,
    courseId: chapter.courseId,
    title: attName || ware.courseware?.coursewareName || $t('onlineCourse.coursewareDefault'),
    type: isVideo ? 'video' : 'file',
    durationMin:
      ware.standardDuration ?? ware.courseware?.standardDuration ?? '',
    completed: progress.progressStatus === 'completed',
    activated: !!ware.activated,
    progressId: progress.id,
    progressStatus: progress.progressStatus,
    attachmentNo: attNo,
    attachmentName: attName,
    videoUrl: isVideo ? buildOssDownloadUrl(attNo) : '',
    poster: DEFAULT_COURSE_COVER,
    // 仅图片可塞进 image 预览；office 文档走 kkfile，勿把 pptx 下载地址当图片
    pages: imageUrl ? [imageUrl] : [],
    thumbCover: imageUrl || DEFAULT_COURSE_COVER,
    playbackSec: progress.playbackDuration
      ? Number(progress.playbackDuration) / 1000
      : 0,
    raw: ware,
  };
}

/** 章节课件扁平化 */
export function flattenCourseware(chapterList, isOperate) {
  const chapters = (chapterList || []).map(ch => ({
    ...ch,
    trainCourseCoursewareRels: (ch.trainCourseCoursewareRels || []).map(w => ({
      ...w,
    })),
  }));
  applyActivatedFlags(chapters, isOperate);
  const list = [];
  chapters.forEach(chapter => {
    (chapter.trainCourseCoursewareRels || []).forEach(ware => {
      list.push(mapWareItem(ware, chapter));
    });
  });
  return list;
}

export function findDefaultWareIndex(courseware) {
  const idx = courseware.findIndex(w => !w.completed);
  return idx >= 0 ? idx : 0;
}

export function isAllCoursewareCompleted(courseware) {
  return courseware.length > 0 && courseware.every(w => w.completed);
}

/** 接口详情 -> 页面展示结构 */
export function mapCourseDetail(data) {
  const courseware = flattenCourseware(data.chapterList, data.isOperate);
  const startIndex = findDefaultWareIndex(courseware);
  const completed = courseware.filter(w => w.completed).length;
  let studyStatus = 'not_started';
  if (data.traineeStatus === 'learning') studyStatus = 'in_progress';
  else if (data.traineeStatus === 'completed') studyStatus = 'completed';

  return {
    id: data.id,
    traineeRelId: data.trainCourseTraineeRelId || data.id,
    title: data.courseName || $t('onlineCourse.defaultTitle'),
    courseName: data.courseName || '',
    start: formatDate(data.startTime || data.courseStartDate),
    end: formatDate(data.endTime || data.courseEndDate),
    studyStatus,
    enableSignature: !!data.enableSignature,
    isOperate: !!data.isOperate,
    courseware,
    startIndex,
    completedCount: completed,
    exam: data.examTask
      ? {
          title: data.examTask.examName || data.examTask.taskName || '',
          status: 'pending',
        }
      : null,
    raw: data,
  };
}

export function mapStudyStatusToApi(uiStatus) {
  const map = {
    not_started: 'unlearned',
    in_progress: 'learning',
    completed: 'completed',
  };
  return map[uiStatus] || 'learning';
}
