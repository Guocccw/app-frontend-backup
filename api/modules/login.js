import { POST, GET } from '../service.js';
import { getAuthSessionSnapshot } from '@/utils/auth-session-context.js';

const inFlightRequests = new Map();

function getCurrentRequestSessionKey() {
  const session = getAuthSessionSnapshot();
  if (!session.token) return '';
  return String(session.sessionVersion);
}

function getRequestKey(name, params) {
  const sessionKey = getCurrentRequestSessionKey();
  if (!sessionKey) return '';
  return `${name}:${sessionKey}:${JSON.stringify(params || {})}`;
}

function getSingleFlightRequest(name, params, requestFactory) {
  const key = getRequestKey(name, params);
  if (!key) return requestFactory();

  const existing = inFlightRequests.get(key);
  if (existing) return existing;

  const request = requestFactory().finally(() => {
    if (inFlightRequests.get(key) === request) {
      inFlightRequests.delete(key);
    }
  });
  inFlightRequests.set(key, request);
  return request;
}

export const preLogin = async params =>
  await POST('/leapower-user/w/accountMains/preLogin', params);
// 用户登录
export const login = async params => await POST('/login', params);

/**
 *
 * @returns 菜单权限
 */
export const getMenuPermissions = async (params = {}, settings) =>
  await GET(
    '/leapower-user/w/authorizations/getAuthorizedMenus',
    params,
    settings
  );

/**
 * APP 端授权菜单（树形 TreeNode，见文档 data[].children + data.data 为 SysMenuDTO）。
 * 请求头 Terminal-Type 由 `api/service.js` 统一为 APP。
 */
export const getAuthorizedMenus4App = async (params = {}) =>
  await getSingleFlightRequest('authorized-menus-app', params, () =>
    GET(
      '/leapower-user/w/authorizations/getAuthorizedMenus4App',
      params,
      { hideLoading: true }
    )
  );

export const logout = async () =>
  await GET('/logout', {}, {
    hideLoading: true,
    skipUnauthorizedRedirect: true,
    timeout: 10000,
  });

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
  await getSingleFlightRequest(
    'desk-menus',
    { subscribeType: 'DESKTOP', ...params },
    () =>
      GET(
        '/leapower-user/w/authorizations/getDeskMenus',
        { subscribeType: 'DESKTOP', ...params },
        { hideLoading: true }
      )
  );

/**
 * 覆盖式保存桌面/常用菜单偏好（同 subscribeType 下未提交的项会被移除）。
 * Query：`subscribeType` 默认 DESKTOP；Body：`AccountMenuDTO[]`。
 * 请求头 `Terminal-Type` 由 `api/service.js` 统一携带（当前为 APP）。
 */
export const setDeskMenus = async (accountMenuDTOList, query = {}) => {
  const subscribeType = query.subscribeType || 'DESKTOP';
  const qs = `subscribeType=${encodeURIComponent(subscribeType)}`;
  const url = `/leapower-user/w/authorizations/setDeskMenus?${qs}`;
  return await POST(url, accountMenuDTOList, {
    hideLoading: true,
  });
};

// 修改主账号密码
export const modifyPassword = async params =>
  await POST('/leapower-user/w/accountMains/modifyMainAccountPassword', params);

// 获取可否修改密码
export const canModifyPassword = async () =>
  await POST('/leapower-user/w/systemParamss/canModifyPswByGetminDate');

// 根据账号ID获取密码规则
export const getPasswordRulesByAccountId = async id =>
  await GET(`/leapower-user/w/systemParamss/${id}/getByAccountId`);

/**
 * 获取客户端 i18n 版本详情（用于判断是否需要更新本地语言资源）
 */
export const getClientI18nVersionDetail = async (params = {}) =>
  await GET('/leapower-user/w/i18n/version/clientDetail', params, { hideLoading: true });
