import { POST, GET } from '../service.js';

// 档案统计总览
export const getArchivesOverView = async () => {
  await GET('/leapower-learning/w/trainArchives/getArchivesOverView');
};

// 培训统计（培训任务维度）
export const findArchivesCourseTask = async (params = {}) => {
  // /leapower-learning/w/trainCourseTasks/findArchivesCourseTask
  // {
  //     "page": {
  //         "orders": [
  //             {
  //                 "property": "id",
  //                 "direction": "DESC"
  //             }
  //         ],
  //         "page": 0,
  //         "size": 15
  //     },
  //     "condition": {
  //         "property": null,
  //         "value": null,
  //         "type": null,
  //         "operator": null,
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
  //                 "property": "isDelete",
  //                 "value": [
  //                     false
  //                 ],
  //                 "operator": "EQ",
  //                 "connect": "SINGLE",
  //                 "children": null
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
    '/leapower-learning/w/trainCourseTasks/findArchivesCourseTask',
    requestData
  );
};

// 考试统计（考试任务维度）
export const searchPost = async (params = {}) => {
  //   {
  //     "page": {
  //         "orders": [
  //             {
  //                 "property": "id",
  //                 "direction": "DESC"
  //             }
  //         ],
  //         "page": 0,
  //         "size": 15
  //     },
  //     "condition": {
  //         "property": null,
  //         "value": null,
  //         "type": null,
  //         "operator": null,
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
  //                 "property": "isDelete",
  //                 "value": [
  //                     false
  //                 ],
  //                 "operator": "EQ",
  //                 "connect": "SINGLE",
  //                 "children": null
  //             }
  //         ]
  //     },
  //     "addition": null
  // }
  const {
    page = { page: 0, size: 15 },
    condition = { connect: 'SINGLE', children: [] },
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
