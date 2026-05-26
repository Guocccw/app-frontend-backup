import { POST, GET } from '../service.js';

// 我的考试分页查询
export const getMyExamList = async (params = {}) => {
  const {
    page = {
      orders: [{ direction: 'DESC', property: 'id' }],
      page: 0,
      size: 10,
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
    '/leapower-learning/w/trainExamAccounts/searchMyExam',
    params
  );
};

// /leapower-learning/w/trainCourseTraineeRels/searchMyTrain
// 当前培训 / 历史培训（我的培训分页）
export const searchMyTrain = async (params = {}) => {
  // const {
  //   courseName = '',
  //   isFavor = [],
  //   traineeStatus = [],
  //   className = [],
  //   page = {
  //     orders: [{ direction: 'DESC' }],
  //     page: 0,
  //     size: 10,
  //   },
  // } = params;
  // debugger;
  // const requestData = {
  //   courseName,
  //   isFavor,
  //   traineeStatus,
  //   className,
  //   page,
  // };

  // {"page":{"orders":[{"property":"id","direction":"DESC"}],"page":0,"size":15},
  // "condition":{"property":null,"value":null,"type":null,"operator":null,"connect":"AND",
  // "children":[{"property":"orgId","value":["604034056782368769"],"operator":"EQ","connect":"SINGLE","children":null},{"property":"isDelete","value":[false],"operator":"EQ","connect":"SINGLE","children":null},{"property":"taskStatusTemp","value":["not_started"],"operator":"IN","connect":"SINGLE"},{"property":"traineeStatus","value":["completed"],"operator":"IN","connect":"SINGLE"}]},"addition":null}

  const {
    // courseName = '',
    // isFavor = [],
    // traineeStatus = [],
    // className = [],
    page = {
      orders: [{ direction: 'DESC', property: 'id' }],
      page: 0,
      size: 10,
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
          property: 'taskStatusTemp',
          value: ['not_started'],
          operator: 'IN',
          connect: 'SINGLE',
          children: null,
        },
        {
          property: 'traineeStatus',
          value: ['completed'],
          operator: 'IN',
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
    '/leapower-learning/w/trainCourseTraineeRels/searchMyTrain',
    requestData
  );
};

// 获取培训数据（统计看板）
export const getTrainCourseTasksMaterials = async (params = {}) => {
  const {
    page = {
      orders: [{ direction: 'DESC', property: 'id' }],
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
    '/leapower-learning/w/trainCourseTasks/materials',
    requestData
  );
};

// 获取培训数据（统计看板）
