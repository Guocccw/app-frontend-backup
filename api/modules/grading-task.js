import { POST, GET } from '../service.js';

const BIZ = '/leapower-learning/w/trainExamAccountHistorys';
const PAPER = '/leapower-learning/w/trainExamAccountQuestionClasss';

// 待阅卷列表
export const searchPostUnFinish = async (params = {}) => {
	const { page = { page: 0, size: 15 }, condition = { connect: 'AND', children: [] }, addition = null } = params;
	return await POST(`${BIZ}/searchPostUnFinish`, { page, condition, addition });
};

// 已阅卷列表
export const searchPostFinish = async (params = {}) => {
	const { page = { page: 0, size: 15 }, condition = { connect: 'AND', children: [] }, addition = null } = params;
	return await POST(`${BIZ}/searchPostFinish`, { page, condition, addition });
};

// 是否已有人在阅卷（true 表示已被占用）
export const checkJudgePaperStatus = async (id) =>
	await GET(`${BIZ}/${id}/checkJudgePaperStatus`);

// 锁卷并开始阅卷
export const judgeOpt = async (id) => await GET(`${PAPER}/${id}/judgeOpt`);

// 阅卷详情（已阅卷查看）
export const getPaperDetail = async (id) => await GET(`${PAPER}/${id}/get`);

// 提交阅卷
export const submitJudge = async (form) => await POST(`${PAPER}/${form.id}/submitJudge`, form);

// 退出时解锁
export const closeJudgeOpt = async (id) => await GET(`${PAPER}/${id}/closeJudgeOpt`);
