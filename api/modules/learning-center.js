import { POST, GET } from '../service.js';

const TRAIN_REL = '/leapower-learning/w/trainCourseTraineeRels';
const EXAM_ACCOUNT = '/leapower-learning/w/trainExamAccounts';
const EXAM_HISTORY = '/leapower-learning/w/trainExamAccountHistorys';
const COURSE_TASK = '/leapower-learning/w/trainCourseTasks';

// 学习统计看板
export const getTrainCourseTasksMaterials = async (params = {}) => {
	const { page = { page: 0, size: 15 }, condition = { connect: 'AND', children: [] }, addition = null } = params;
	return await POST(`${COURSE_TASK}/materials`, { page, condition, addition });
};

// 我的培训
export const searchMyTrain = async (params = {}) => {
	const { page = { page: 0, size: 10 }, condition = { connect: 'AND', children: [] }, addition = null } = params;
	return await POST(`${TRAIN_REL}/searchMyTrain`, { page, condition, addition });
};

// 我的考试
export const getMyExamList = async (params = {}) => {
	const { page = { page: 0, size: 10 }, condition = { connect: 'AND', children: [] }, addition = null } = params;
	return await POST(`${EXAM_ACCOUNT}/searchMyExam`, { page, condition, addition });
};

// 开始考试页信息
export const startExamQuery = async (examAccountId) =>
	await GET(`${EXAM_ACCOUNT}/${examAccountId}/startExamQuery`);

// 考前校验：未完成培训则返回培训任务
export const checkoutExamTask = async (taskId) =>
	await GET(`/leapower-learning/w/trainCourseTasks/${taskId}/checkoutExamTask`);

// 加载试卷（含签名附件）
export const examPaperLoading = async (historyId, signatureAtt = null) =>
	await POST(`${EXAM_HISTORY}/${historyId}/examPaperLoading`, signatureAtt);

// 考试过程自动保存
export const updateLive = async (form) =>
	await POST(`${EXAM_HISTORY}/${form.id}/updateLive`, form);

// 交卷
export const submitPaper = async (form) =>
	await POST(`${EXAM_HISTORY}/${form.id}/submitPaper`, form);

// 考试记录详情
export const getExamDetail = async (examAccountId) =>
	await GET(`${EXAM_ACCOUNT}/${examAccountId}/get`);
