import { defineStore } from 'pinia'

// Storage Key 常量
const USER_INFO_KEY = 'userInfo';
const TOKEN_KEY = 'token';
const MENU_PERMISSIONS_KEY = 'menuPermissions';

// 写法一
export const userInfoStore = defineStore('userInfo', {
    state: () => {
        // 初始化时从 Storage 恢复数据
        let userInfo = {};
        let token = null;
        let menuPermissions = [];
        
        try {
            const savedUserInfo = uni.getStorageSync(USER_INFO_KEY);
            const savedToken = uni.getStorageSync(TOKEN_KEY);
            const savedMenuPermissions = uni.getStorageSync(MENU_PERMISSIONS_KEY);
            
            if (savedUserInfo) {
                userInfo = typeof savedUserInfo === 'string' ? JSON.parse(savedUserInfo) : savedUserInfo;
            }
            if (savedToken) {
                token = savedToken;
            }
            if (savedMenuPermissions) {
                menuPermissions = typeof savedMenuPermissions === 'string' ? JSON.parse(savedMenuPermissions) : savedMenuPermissions;
            }
        } catch (e) {
            console.error('[UserStore] 恢复用户数据失败:', e);
        }
        
        let a = new Date()
        a.setDate(1)
        a.setMonth(a.getMonth())
        return {
            token: token,
            userInfo: userInfo,
            menuList: [],
            tenantId: null,
            solutionId: null,
            menuPermissions: menuPermissions,
        }
    },
    getters: {},
    actions: {
        // 设置token
        setToken(token) {
            this.token = token;
            // 持久化到 Storage
            if (token) {
                uni.setStorageSync(TOKEN_KEY, token);
            } else {
                uni.removeStorageSync(TOKEN_KEY);
            }
        },
        // 设置菜单权限
        setMenuPermissions(menuPermissions) {
            this.menuPermissions = menuPermissions || [];
            // 持久化到 Storage
            if (menuPermissions && menuPermissions.length) {
                uni.setStorageSync(MENU_PERMISSIONS_KEY, JSON.stringify(menuPermissions));
            } else {
                uni.removeStorageSync(MENU_PERMISSIONS_KEY);
            }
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
            this.userInfo = userInfo || {};
            // 持久化到 Storage
            if (userInfo && Object.keys(userInfo).length) {
                uni.setStorageSync(USER_INFO_KEY, JSON.stringify(userInfo));
            } else {
                uni.removeStorageSync(USER_INFO_KEY);
            }
        },
        // 清除所有用户数据（注销时调用）
        clearUserData() {
            this.token = null;
            this.userInfo = {};
            this.menuList = [];
            this.tenantId = null;
            this.solutionId = null;
            this.menuPermissions = [];
            
            // 清除 Storage
            uni.removeStorageSync(TOKEN_KEY);
            uni.removeStorageSync(USER_INFO_KEY);
            uni.removeStorageSync(MENU_PERMISSIONS_KEY);
        },
    }
})

