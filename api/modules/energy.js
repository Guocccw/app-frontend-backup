import { GET, POST } from '../service';

/**
 * 获取所有有配置的产线和工艺段
 * @param {string|number} orgId - 组织ID
 * @returns {Promise} 产线和工艺段列表
 */
export const getAllLineAndGyd = async orgId => {
  return await GET(
    '/leapower-business-manufacturing/w/resource/getAllLineAndGyd',
    { orgId }
  );
};

/**
 * 获取介质列表（火水气等）
 * @param {string|number} objId - 对象ID（产线ID）
 * @param {string} objType - 对象类型（固定为 "AREA"）
 * @returns {Promise} 介质列表
 */
export const getMediumByObj = async (objId, objType = 'AREA') => {
  return await GET(
    '/leapower-business-manufacturing/w/energySets/getMediumByObj',
    {
      objId,
      objType,
    }
  );
};

/**
 * 获取能源概览数据
 * @param {Object} params - 查询参数
 * @param {number} params.datetime - 时间戳
 * @param {string} params.mediumId - 介质ID
 * @param {string} params.objId - 对象ID
 * @param {string} params.objType - 对象类型
 * @param {string} params.orgId - 组织ID
 * @param {string} params.sourceSpanCode - 时间跨度代码（DAY/WEEK/MONTH/YEAR）
 * @returns {Promise} 能源概览数据
 */
export const getEnergyOverview = async params => {
  return await POST(
    '/leapower-business-manufacturing/w/resource/overview',
    params
  );
};

