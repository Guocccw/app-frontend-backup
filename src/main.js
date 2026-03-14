import { createSSRApp } from 'vue'
import App from './App.vue'
import { createPinia } from 'pinia'
import uviewPlus from '@/uni_modules/uview-plus'


// End of Selection

import '@/style/index.scss'
import api, { API } from '@/api'
import notice from '@/common/notice'
import Vconsole from 'vconsole'
import $t from '@/locale/index'
import { routeIntercept, createGuardedNavigator } from '@/router/permission'

export function createApp() {
    const app = createSSRApp(App)
    const pinia = createPinia()

    app.use(api).use(pinia).use($t).use(uviewPlus, () => {
		return {
			options: {
				// 修改$u.config对象的属性
				config: {
					// 修改默认单位为rpx，相当于执行 uni.$u.config.unit = 'rpx'
					unit: 'rpx'
				}
			}
		}
    })

    // 路由鉴权：uView 的 uni.$u.route() 会走此拦截
    uni.$u.routeIntercept = routeIntercept
    // 包装 uni 跳转方法，直接调用 uni.navigateTo/reLaunch/redirectTo 时也会鉴权
    const guarded = createGuardedNavigator()
    uni.navigateTo = guarded.navigateTo
    uni.redirectTo = guarded.redirectTo
    uni.reLaunch = guarded.reLaunch

    uni.$API = API
    Object.assign(uni, { ...notice })
    if (import.meta.env.MODE === 'development') {
        // #ifdef H5
        // app.use(new Vconsole())
        // #endif
    }
    return {
       app
    }
}
