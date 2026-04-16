/**
 * 设备发卡功能 API 模块
 * 当前阶段使用 Mock 数据，后续替换为真实 API
 */
// import { GET, POST } from '../service.js'; // TODO: 接入真实API时取消注释
import * as mockData from '../mock/device-card.js';

/**
 * 获取指定父组织的子组织列表
 * @param {string|null} parentId - 父组织ID，null表示获取根组织
 * @returns {Promise<{status: string, data: Array}>}
 */
export const getChildOrganizations = async parentId => {
  // 当前使用 Mock 数据
  return mockData.getChildOrganizations(parentId);

  // TODO: 替换为真实 API
  // return GET('/api/device-card/organizations/children', { parentId });
};

/**
 * 获取指定组织下的设备列表
 * @param {string} orgId - 组织ID
 * @param {Object} params - 查询参数
 * @param {string} params.search - 搜索关键词（设备编号或名称）
 * @param {string} params.cardStatus - 发卡状态筛选（all/issued/notIssued）
 * @param {string} params.schemeStatus - 巡检方案状态筛选（all/bound/unbound）
 * @returns {Promise<{status: string, data: Array}>}
 */
export const getDevicesByOrg = async (orgId, params = {}) => {
  // 当前使用 Mock 数据
  return mockData.getDevicesByOrg(orgId, params);

  // TODO: 替换为真实 API
  // return GET('/api/device-card/devices', { orgId, ...params });
};

/**
 * 获取设备的RFID绑定列表
 * @param {string} deviceId - 设备ID
 * @returns {Promise<{status: string, data: Array}>}
 */
export const getRfidsByDevice = async deviceId => {
  // 当前使用 Mock 数据
  return mockData.getRfidsByDevice(deviceId);

  // TODO: 替换为真实 API
  // return GET('/api/device-card/rfid-bindings', { deviceId });
};

/**
 * 添加RFID绑定
 * @param {string} deviceId - 设备ID
 * @param {string} cardNo - RFID卡号
 * @returns {Promise<{status: string, data: Object}>}
 */
export const addRfidBinding = async (deviceId, cardNo) => {
  // 当前使用 Mock 数据
  return mockData.addRfidBinding(deviceId, cardNo);

  // TODO: 替换为真实 API
  // return POST('/api/device-card/rfid-bindings', { deviceId, cardNo });
};

/**
 * 删除RFID绑定
 * @param {string} bindingId - 绑定记录ID
 * @returns {Promise<{status: string, data: null}>}
 */
export const deleteRfidBinding = async bindingId => {
  // 当前使用 Mock 数据
  return mockData.deleteRfidBinding(bindingId);

  // TODO: 替换为真实 API
  // return POST('/api/device-card/rfid-bindings/delete', { bindingId });
};

