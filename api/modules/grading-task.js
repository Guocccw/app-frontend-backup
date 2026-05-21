import { POST, GET } from '../service.js';

// 待阅卷列表查询
export const searchPostUnFinish = async (params = {}) => {
  const {
    page = { page: 0, size: 15 },
    condition = {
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
          property: 'judgeId',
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
    '/leapower-learning/w/trainExamAccountHistorys/searchPostUnFinish',
    requestData
  );
};

// 已阅卷列表查询
// /leapower-learning/w/trainExamAccountHistorys/searchPostFinish
export const searchPostFinish = async (params = {}) => {
  const {
    page = { page: 0, size: 15 },
    condition = {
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
          property: 'judgeId',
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
    '/leapower-learning/w/trainExamAccountHistorys/searchPostFinish',
    requestData
  );
};
