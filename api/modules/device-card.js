/**
 * 设备发卡功能 API 模块
 */
import { GET, POST } from '../service.js';

/**
 * 获取区域和设备树
 * @param {string} orgId - 组织ID
 * @returns {Promise<{status: string, data: Object}>}
 */
export const getAreaAndEquipmentTree = async orgId => {
  return GET(
    `/imom-business-equipment/w/equipments/${orgId}/areaAndEquipmentTree`
  );
};

/**
 * 搜索设备列表（分页）
 * @param {Object} webRequest - 查询请求体
 * @param {Object} webRequest.page - 分页参数 { page: 0, size: 10, orders: [{property: 'id', direction: 'ASC'}] }
 * @param {Object} webRequest.condition - 查询条件
 * @returns {Promise<{status: string, data: Array}>}
 */
export const searchEquipments = async webRequest => {
  return POST('/imom-business-equipment/w/equipments', webRequest);
};

/**
 * 获取设备的RFID绑定列表
 * @param {string} deviceId - 设备ID
 * @returns {Promise<{status: string, data: Array}>}
 */
export const getRfidsByDevice = async deviceId => {
  // TODO: 接入真实API
  return { status: 'success', data: [] };
};

/**
 * 添加RFID绑定
 * @param {string} deviceId - 设备ID
 * @param {string} cardNo - RFID卡号
 * @returns {Promise<{status: string, data: Object}>}
 */
export const addRfidBinding = async (deviceId, cardNo) => {
  // TODO: 接入真实API
  return { status: 'success', data: {} };
};

/**
 * 删除RFID绑定
 * @param {string} bindingId - 绑定记录ID
 * @returns {Promise<{status: string, data: null}>}
 */
export const deleteRfidBinding = async bindingId => {
  // TODO: 接入真实API
  return { status: 'success', data: null };
};

