import { AI_MENU_DEMO, AI_QA_DEMO } from '../mock/ai-search.js';

const sleep = (ms = 300) => new Promise(resolve => setTimeout(resolve, ms));

export const getAiMenuDemo = async () => {
  await sleep(180);
  return {
    code: 200,
    data: AI_MENU_DEMO.map(item => ({ ...item })),
    msg: 'ok',
  };
};

/**
 * 关键契约说明：
 * 1) keyword 统一作为搜索参数，便于后续替换真实接口；
 * 2) 在 API 层集中处理参数校验，页面只负责交互反馈。
 */
export const searchAiQaDemo = async (params = {}) => {
  await sleep(240);
  const keyword = String(params.keyword || '').trim();
  if (!keyword) {
    throw new Error('keyword不能为空'); // i18n-skip 参数校验，面向开发者
  }

  const rows = AI_QA_DEMO.map(item => ({
    ...item,
    keyword,
  }));
  return {
    code: 200,
    data: rows,
    msg: 'ok',
  };
};
