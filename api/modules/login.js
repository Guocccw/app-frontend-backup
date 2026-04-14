import { POST, GET } from '../service.js'

export const preLogin = async params => await POST('/leapower-user/w/accountMains/preLogin', params)
// 用户登录
export const login = async params => await POST('/login', params)

/**
 *
 * @returns 菜单权限
 */
export const getMenuPermissions = async () => await GET('/leapower-user/w/authorizations/getAuthorizedMenus',)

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

export const logout = async () => await GET('/logout')
