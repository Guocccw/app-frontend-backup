/*
 * @Author: Marshall
 * @Date: 2025-02-10 10:15:25
 * @LastEditors: Marshall
 * @LastEditTime: 2025-02-17 17:12:17
 * @Description:
 * @FilePath: /tsib-mobile-front/src/api/index.js
 */
import * as login from './modules/login'
import * as common from './modules/common'
import * as lowEmission from './modules/lowEmission'

export const API = {
    login,
    common,
    lowEmission,
}

const install = function (app) {
    if (install.installed) {
        return (install.installed = true)
    }
    Object.defineProperties(app.config.globalProperties, {
        $API: {
            get() {
                return API
            }
        }
    })
}

export default { install }
