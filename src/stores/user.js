import { defineStore } from 'pinia'
// 写法一
export const userInfoStore = defineStore('userInfo', {
    state: () => {
        let a = new Date()
        a.setDate(1)
        a.setMonth(a.getMonth())
        return {
            token: null,
            userInfo: {},
            menuList: [],
            tenantId: null,
            solutionId: null,
        }
    },
    getters: {},
    actions: {
        // 设置token
        setToken(token) {
            this.token = token
        },
        // 获取用户角色权限
        getRolePermissions() {
            uni.$API.signIn.getRolePermissionsByToken()
                .then(res => {
                    this.menuList = res
                })
        },
        // 获取当前用户所属组织
        getCurrentOrg(user) {
            uni.$API.login.getCurrentOrgId().
                then(res => {
                    if (res) {
                        const org_units = user?.orgUnits || {};
                        const data = org_units.find(i => i.id === res);
                        this.setUserInfo({ ...user, orgUnit: data })
                    } else {
                        this.setUserInfo(user)
                    }
                })
        },
        // 设置用户信息
        setUserInfo(userInfo) {
            this.userInfo = userInfo || {}
        },
    }
})
