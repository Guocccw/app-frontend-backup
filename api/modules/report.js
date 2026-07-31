import { GET } from '../service.js';

/**
 * 报表模块 API
 * - 正式能力（菜单等）走 /lapi
 * - 原生报表联调暂走 /mock-api（Vite 代理到同级 node_mock）
 */

const MOCK_BASE = '/mock-api';

/**
 * mock 专用请求：不经 service.js 的 /lapi 与鉴权头
 * 响应约定：{ status: 'success', data }
 */
function mockRequest({ url, method = 'GET', data } = {}) {
  return new Promise((resolve, reject) => {
    uni.request({
      url: `${MOCK_BASE}${url}`,
      method,
      data,
      success: res => {
        const body = res.data;
        if (res.statusCode >= 200 && res.statusCode < 300 && body?.status === 'success') {
          resolve(body);
          return;
        }
        reject(body || res);
      },
      fail: err => {
        reject(err);
      },
    });
  });
}

/**
 * Web 端授权菜单，用于抽取报表中心菜单。
 */
export const getAuthorizedMenus = async (params = {}) =>
  await GET(
    '/leapower-user/w/authorizations/getAuthorizedMenus',
    { asWeb: true, ...params },
    // {...params },
    {
      hideLoading: true,
      header: {
        'Terminal-Type': 'OPEX',
        Accept: 'application/json, text/javascript, */*; q=0.01',
        'X-Requested-With': 'XMLHttpRequest',
      },
    }
  );

/** 进厂品质：样品类型下拉 */
export const getIncomingQualitySampleTypes = async () => {
  return await mockRequest({
    url: '/api/incoming-quality/sample-types',
  });
};

/**
 * 进厂品质查询
 * @param {Object} params
 * @param {string} [params.sampleType]
 * @param {string} [params.startDate]
 * @param {string} [params.endDate]
 * @param {string} [params.supplierName]
 * @param {string} [params.inspectStatus]
 * @param {string} [params.auditStatus]
 */
export const getIncomingQualityReport = async (params = {}) => {
  return await mockRequest({
    url: '/api/incoming-quality/report',
    data: params,
  });
};

/** 生产品质：样品类型下拉 */
export const getProductionQualityProductTypes = async () => {
  return await mockRequest({
    url: '/api/production-quality/product-types',
  });
};

/**
 * 生产品质查询
 * @param {Object} params
 * @param {string} [params.productType] 样品类型
 * @param {string} [params.startDate]
 * @param {string} [params.endDate]
 * @param {string} [params.auditStatus]
 */
export const getProductionQualityReport = async (params = {}) => {
  return await mockRequest({
    url: '/api/production-quality/report',
    data: params,
  });
};

/** 出场品质：样品类型下拉 */
export const getOutgoingQualitySampleTypes = async () => {
  return await mockRequest({
    url: '/api/outgoing-quality/sample-types',
  });
};

/**
 * 出场品质查询
 * @param {Object} params
 * @param {string} [params.sampleType]
 * @param {string} [params.startDate]
 * @param {string} [params.endDate]
 * @param {string} [params.auditStatus]
 */
export const getOutgoingQualityReport = async (params = {}) => {
  return await mockRequest({
    url: '/api/outgoing-quality/report',
    data: params,
  });
};

/**
 * 全厂综合用电统计查询
 * @param {Object} params
 * @param {string} [params.startDate]
 * @param {string} [params.endDate]
 */
export const getPlantElectricityReport = async (params = {}) => {
  return await mockRequest({
    url: '/api/plant-electricity/report',
    data: params,
  });
};

/**
 * 峰尖谷平用电统计查询
 * @param {Object} params
 * @param {string} [params.startDate]
 * @param {string} [params.endDate]
 */
export const getPeakValleyElectricityReport = async (params = {}) => {
  return await mockRequest({
    url: '/api/peak-valley-electricity/report',
    data: params,
  });
};
