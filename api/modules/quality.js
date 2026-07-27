import { GET, POST } from '../service.js';

const QUALITY_PROPORTIONS_PATH = '/imom-business-quality/w/qualityProportions';

/**
 * 获取中控配比通知详情。
 * @param {string|number} id - 配比通知 ID
 * @returns {Promise}
 */
export const getProportionNoticeDetail = async id => {
  return await GET(`${QUALITY_PROPORTIONS_PATH}/${encodeURIComponent(id)}/get`);
};

/**
 * 分页查询中控配比通知。
 * @param {Object} params - searchPost 标准查询参数
 * @returns {Promise}
 */
export const searchProportionNotices = async params => {
  return await POST(`${QUALITY_PROPORTIONS_PATH}/searchPost`, params);
};

/**
 * 接收中控配比通知。
 * @param {Object} params - 接收参数
 * @param {Array<string|number>} params.ids - 通知 ID 列表
 * @param {string|number} params.receiver - 当前接收人 ID
 * @returns {Promise}
 */
export const receiveProportionNotice = async params => {
  return await POST(`${QUALITY_PROPORTIONS_PATH}/receive`, params);
};
