import { POST, GET, PUT } from '../service.js';

const INFO = '/leapower-learning/w/trainCourseInfos';
const CLASS = '/leapower-learning/w/trainCourseClasss';
const FAVOR = '/leapower-learning/w/trainCourseFavors';
const PROGRESS = '/leapower-learning/w/trainCoursewareProgresss';
const TRAINEE_REL = '/leapower-learning/w/trainCourseTraineeRels';

// 线上课程分页列表
export const getOnlineCourseList = async (params = {}) => {
  const {
    courseName = '',
    isFavor = [],
    traineeStatus = [],
    className = [],
    page = {
      orders: [{ direction: 'DESC', property: 'createdDate' }],
      page: 0,
      size: 10,
    },
  } = params;
  return await POST(`${INFO}/findOnlineCourse`, {
    courseName,
    isFavor,
    traineeStatus,
    className,
    page,
  });
};

// 一级课程分类
export const getOnlineCourseClassList = async (params = {}) => {
  const {
    page = { page: 0, size: 99 },
    condition = { connect: 'AND', children: [] },
  } = params;
  return await POST(CLASS, { page, condition });
};

// 线上课程详情（含章节课件）
export const getOnlineCourseInfo = async id =>
  await GET(`${INFO}/${id}/getInfoId`);

// 学习中心「我的培训」进入（学员关系 id）
export const getTrainCourseByRelId = async traineeRelId =>
  await GET(`${INFO}/${traineeRelId}/getTaskId`);

// 课件学习状态更新
export const updateOnlineCourseState = async payload =>
  await PUT(`${PROGRESS}/${payload.processId}/stateUpdate`, payload);

// 视频播放进度定时上报
export const timingUpdateStudy = async payload =>
  await PUT(`${PROGRESS}/${payload.processId}/timingUpdate`, payload);

// 收藏
export const createTrainCourseFavors = async params =>
  await POST(`${FAVOR}/create`, params);

// 取消收藏（对齐 / 文档：GET + query courseId、accountId）
export const deleteTrainCourseFavors = async (params = {}) => {
  const { courseId, accountId } = params;
  return await GET(`${FAVOR}/deFavor`, { courseId, accountId });
};

// 线上课程学习签名
export const updateSignatureForCourse = async (traineeRelId, signatureAtt) =>
  await PUT(
    `${TRAINEE_REL}/${traineeRelId}/updateSignatureForCourse`,
    signatureAtt
  );
