import { POST } from '../service.js'

// 用户登录
export const getLogin = async params => await POST('/sso/oauth/login', params)

// 获取解决方案id
export const getSolutionId = async params =>
    await POST('/aida-oacl/resource/querySolutionByIdentifier?code=tsib-web', params)

// 用户登录
export const getUserInfo = async params => await POST('/sso/employee/getInfo', params)

// 用户退出
export const logout = async params => await POST('/sso/oauth/logout', params)

export const searchingByFixed = async params =>
    await POST('/aida-oacl/orgUnit/searchingByFixed', params)

/**保存当前选中组织机构id */
export const saveOrgId = async orgId => await POST('/tsib-biz-service/org-change/save', { orgId })

/**查询当前组织机构id */
export const getCurrentOrgId = async () => await POST('/tsib-biz-service/org-change/getCurrent')

/**
 * 
 * @returns 菜单权限
 */
export const getRolePermissionsByToken = async () => await POST('/tsib-biz-service/boss/role/getRolePermissionsByToken',)
