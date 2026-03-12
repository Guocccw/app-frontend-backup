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
