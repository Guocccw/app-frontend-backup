import { POST, GET } from '../service.js';

export const preLogin = async params =>
  await POST('/leapower-user/w/accountMains/preLogin', params);
// 用户登录
export const login = async params => await POST('/login', params);

/**
 *
 * @returns 菜单权限
 */
export const getMenuPermissions = async () =>
  await GET('/leapower-user/w/authorizations/getAuthorizedMenus');

export const logout = async () => await GET('/logout');
/**
 * 连接测试
 * @param {*} params
 * @returns {
 *  "data": {
 *      "success": true,
 *      "message": "连接成功"
 *  }
 * }
 */
export const connectTesting = async params =>
  await POST('/leapower-user/w/accountMains/connectTesting', params);

/**
 * 检查账号是否存在（用于非扫码入口判断是否可登录）
 * @param {Object} params - { loginName, orgId }
 * @returns {Promise} - { data: { exists: boolean, hasAccount: boolean } }
 */
export const checkAccountExists = async params =>
  await POST('/leapower-user/w/accountMains/checkAccountExists', params);

/**
 * 注册并绑定账号（扫码入口首次进入无账号时调用）
 * @param {Object} params - { loginName, password, orgId, ... }
 * @returns {Promise}
 */
export const registerAndBind = async params =>
  await POST('/leapower-user/w/accountMains/registerAndBind', params);

/**
 * 绑定账号（已有账号时绑定到新机构）
 * @param {Object} params - { loginName, password, orgId, ... }
 * @returns {Promise}
 */
export const bindAccount = async params =>
  await POST('/leapower-user/w/accountMains/bindAccount', params);

/**
 * 自动登录验证（检查 token 是否有效且属于当前机构）
 * @param {Object} params - { orgId }
 * @returns {Promise} - { data: { valid: boolean, sameOrg: boolean } }
 */
export const autoLoginCheck = async params =>
  await POST('/leapower-user/w/accountMains/autoLoginCheck', params);

/**
 * 当前登录用户桌面/常用菜单列表（偏好，subscribeType 默认 DESKTOP）。
 * 请求头 `Terminal-Type` 由 `api/service.js` 统一携带。
 */
export const getDeskMenus = async (params = {}) =>
  await GET(
    '/leapower-user/w/authorizations/getDeskMenus',
    { subscribeType: 'DESKTOP', ...params },
    { hideLoading: true }
  );

// 修改主账号密码
export const modifyPassword = async params =>
  await POST('/leapower-user/w/accountMains/modifyMainAccountPassword', params);

// 获取可否修改密码
export const canModifyPassword = async () =>
  await POST('/leapower-user/w/systemParamss/canModifyPswByGetminDate');

// 根据账号ID获取密码规则
export const getPasswordRulesByAccountId = async id =>
  await GET(`/leapower-user/w/systemParamss/${id}/getByAccountId`);

