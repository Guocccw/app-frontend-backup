import { GET, POST } from '../service.js';

/**
 * 获取班组排班树
 * @param {string|number} orgId - 组织ID
 * @returns {Promise}
 */
export const getShiftTree = async orgId => {
  return await GET(
    `/leapower-business-manufacturing/w/manufacturingLogSets/${orgId}/getShiftTree`
  );
};

/**
 * 获取停机列表
 * @param {Object} params - 查询参数
 * @param {string} params.nodeId - 节点ID
 * @param {string} params.nodeType - 节点类型
 * @param {boolean} [params.isTwoShift] - 是否两班制
 * @param {boolean} [params.isPaged] - 是否分页
 * @returns {Promise}
 */
export const getStopList = async params => {
  return await POST('/leapower-business-manufacturing/w/shiftHandover/stoplist', params);
};

/**
 * 获取班组排班记录列表
 * @param {Object} params - 查询参数
 * @param {string} params.nodeId - 节点ID
 * @param {string} params.nodeType - 节点类型
 * @param {string} params.logType - 日志类型编码
 * @param {boolean} [params.isTwoShift] - 是否两班制
 * @param {boolean} [params.isPaged] - 是否分页
 * @returns {Promise}
 */
export const getShiftList = async params => {
  return await POST('/leapower-business-manufacturing/w/shiftHandover/shiftlist', params);
};
