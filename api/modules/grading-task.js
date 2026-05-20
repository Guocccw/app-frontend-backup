import { POST, GET } from '../service.js';

// 待阅卷列表查询
export const searchPostUnFinish = async (params = {}) => {
  //   {
  //     "page": {
  //         "page": 0,
  //         "size": 15
  //     },
  //     "condition": {
  //         "connect": "AND",
  //         "children": [
  //             {
  //                 "property": "orgId",
  //                 "value": [
  //                     "604034056782368769"
  //                 ],
  //                 "operator": "EQ",
  //                 "connect": "SINGLE",
  //                 "children": null
  //             },
  //             {
  //                 "property": "judgeId",
  //                 "value": [
  //                     "1184874223496089601"
  //                 ],
  //                 "operator": "EQ",
  //                 "connect": "SINGLE"
  //             }
  //         ]
  //     },
  //     "addition": null
  // }
  const {
    page = { page: 0, size: 15 },
    condition = { connect: 'AND', children: [] },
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

  //   '/leapower-learning/w/trainExamAccountHistorys/searchPostUnFinish',
  //   params
  // );
};

// 已阅卷列表查询
// /leapower-learning/w/trainExamAccountHistorys/searchPostFinish
export const searchPostFinish = async (params = {}) => {
  //     "page": {
  //         "page": 0,
  //         "size": 15
  //     },
  //     "condition": {
  //         "connect": "AND",
  //         "children": [
  //             {
  //                 "property": "orgId",
  //                 "value": [
  //                     "604034056782368769"
  //                 ],
  //                 "operator": "EQ",
  //                 "connect": "SINGLE",
  //                 "children": null
  //             },
  //             {
  //                 "property": "judgeId",
  //                 "value": [
  //                     "1184874223496089601"
  //                 ],
  //                 "operator": "EQ",
  //                 "connect": "SINGLE"
  //             }
  //         ]
  //     },
  //     "addition": null
  // }
  const {
    page = { page: 0, size: 15 },
    condition = { connect: 'AND', children: [] },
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
