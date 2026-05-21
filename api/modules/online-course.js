import { POST, GET } from '../service.js';

// 线上课程分页查询
export const getOnlineCourseList = async (params = {}) => {
  // console.log(params, 'pa11234567890rams');
  // debugger;
  const {
    courseName = '',
    isFavor = [],
    traineeStatus = [],
    className = [],
    page = {
      orders: [{ direction: 'DESC' }],
      page: 0,
      size: 10,
    },
  } = params;
  // debugger;
  const requestData = {
    courseName,
    isFavor,
    traineeStatus,
    className,
    page,
  };
  return await POST(
    '/leapower-learning/w/trainCourseInfos/findOnlineCourse',
    requestData
  );
};

// 获取课程分类分页查询（条件查询），与列表接口同前缀便于网关转发
export const getOnlineCourseClassList = async params => {
  const {
    page = {
      page: 0,
      size: 10,
    },
    condition = {
      connect: 'AND',
      children: [
        {
          property: 'orgId',
          operator: 'EQ',
          connect: 'SINGLE',
          children: null,
        },
        {
          property: 'parent',
          value: [],
          operator: 'IS_NULL',
          connect: 'SINGLE',
          children: null,
        },
      ],
    },
  } = params;

  const requestData = {
    page,
    condition,
  };
  // console.log(requestData, 'reque7777777777777777777777777stData');
  // debugger;

  return await POST('/leapower-learning/w/trainCourseClasss', requestData);
};

// 获取线上课程详情
export const getOnlineCourseInfo = async id =>
  await GET(`/leapower-learning/w/trainCourseInfos/${id}/getInfoId`);

// 更新线上课程学习状态
export const updateOnlineCourseState = async id =>
  await POST(`/leapower-learning/w/trainCoursewareProgresss/${id}/stateUpdate`);

// 收藏线上课程
export const createTrainCourseFavors = async params =>
  await POST(`/leapower-learning/w/trainCourseFavors/create`, params);

// 取消收藏线上课程
export const deleteTrainCourseFavors = async id =>
  await POST(`/leapower-learning/w/trainCourseFavors/deFavor`, id);
