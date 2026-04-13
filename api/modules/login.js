import { POST, GET } from '../service.js'

export const preLogin = async params => await POST('/leapower-user/w/accountMains/preLogin', params)
// 用户登录
export const login = async params => await POST('/login', params)

/**
 *
 * @returns 菜单权限
 */
export const getMenuPermissions = async () => await GET('/leapower-user/w/authorizations/getAuthorizedMenus',)

export const logout = async () => await GET('/logout')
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
export const connectTesting = async params => await POST('/leapower-user/w/accountMains/connectServerTesting', params)
