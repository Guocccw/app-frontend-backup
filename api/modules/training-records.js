import { POST, GET } from '../service.js';

// 档案统计总览；viewType: all | month
export const getArchivesOverView = async (viewType = 'all') =>
  await GET(
    `/leapower-learning/w/trainArchives/${viewType}/getArchivesOverView`
  );

// 当前账号积分
export const getPoints = async accountId =>
  await GET(`/leapower-learning/w/trainArchives/${accountId}/getPoints`);

// 培训统计（培训任务维度）
export const findArchivesCourseTask = async (params = {}) => {
  const {
    page = {
      orders: [{ property: 'id', direction: 'DESC' }],
      page: 0,
      size: 15,
    },
    condition = {
      property: null,
      value: null,
      type: null,
      operator: null,
      connect: 'AND',
      children: [
        {
          property: 'orgId',
          value: [],
          operator: 'EQ',
          connect: 'SINGLE',
          children: null,
        },
        {
          property: 'isDelete',
          value: [false],
          operator: 'EQ',
          connect: 'SINGLE',
          children: null,
        },
      ],
    },
    addition = null,
  } = params;
  const requestData = {
    page,
    condition,
    addition,
  };
  return await POST(
    '/leapower-learning/w/trainCourseTasks/findArchivesCourseTask',
    requestData
  );
};

// 考试统计（考试任务维度）
export const searchPost = async (params = {}) => {
  const {
    page = {
      orders: [{ property: 'id', direction: 'DESC' }],
      page: 0,
      size: 15,
    },
    condition = {
      property: null,
      value: null,
      type: null,
      operator: null,
      connect: 'AND',
      children: [
        {
          property: 'orgId',
          value: [],
          operator: 'EQ',
          connect: 'SINGLE',
          children: null,
        },
        {
          property: 'isDelete',
          value: [false],
          operator: 'EQ',
          connect: 'SINGLE',
          children: null,
        },
      ],
    },
    addition = null,
  } = params;
  const requestData = {
    page,
    condition,
    addition,
  };
  return await POST(
    '/leapower-learning/w/trainExamTasks/searchPost',
    requestData
  );
};
// /leapower-learning/w/trainExamTasks/searchPost

// 考试详情列表
export const examAccountViewStatistic = async (params = {}) => {
  const {
    page = {
      orders: [{ property: 'id', direction: 'DESC' }],
      page: 0,
      size: 15,
    },
    condition = {
      property: null,
      value: null,
      type: null,
      operator: null,
      connect: 'AND',
      children: [
        {
          property: 'orgId',
          value: [],
          operator: 'EQ',
          connect: 'SINGLE',
          children: null,
        },
        {
          property: 'isDelete',
          value: [false],
          operator: 'EQ',
          connect: 'SINGLE',
          children: null,
        },
        {
          property: 'taskId',
          value: [],
          operator: 'EQ',
          connect: 'SINGLE',
          children: null,
        },
      ],
    },
    addition = null,
  } = params;
  const requestData = {
    page,
    condition,
    addition,
  };
  return await POST(
    '/leapower-learning/w/trainExamTasks/examAccountViewStatistic',
    requestData
  );
};

// 培训详情列表
export const searchTraineeDetailPage = async (params = {}) => {
  const {
    page = {
      orders: [{ property: 'id', direction: 'DESC' }],
      page: 0,
      size: 15,
    },
    condition = {
      property: null,
      value: null,
      type: null,
      operator: null,
      connect: 'AND',
      children: [
        {
          property: 'orgId',
          value: [],
          operator: 'EQ',
          connect: 'SINGLE',
          children: null,
        },
        {
          property: 'isDelete',
          value: [false],
          operator: 'EQ',
          connect: 'SINGLE',
          children: null,
        },
        {
          property: 'taskId',
          value: [],
          operator: 'EQ',
          connect: 'SINGLE',
          children: null,
        },
      ],
    },
    addition = null,
  } = params;
  const requestData = {
    page,
    condition,
    addition,
  };
  return await POST(
    '/leapower-learning/w/trainArchives/searchTraineeDetailPage',
    requestData
  );
};
