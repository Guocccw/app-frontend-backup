function getCodeMessage(code) {
    const codeMessage = {
        200: '服务器成功返回请求的数据。',
        201: '新建或修改数据成功。',
        202: '一个请求已经进入后台排队（异步任务）。',
        204: '删除数据成功。',
        400: '发出的请求有错误，服务器没有进行新建或修改数据的操作。',
        401: '用户没有权限（令牌、用户名、密码错误）。',
        403: '用户得到授权，但是访问是被禁止的。',
        404: '发出的请求针对的是不存在的记录，服务器没有进行操作。',
        406: '请求的格式不可得。',
        410: '请求的资源被永久删除，且不会再得到的。',
        422: '当创建一个对象时，发生一个验证错误。',
        500: '服务器发生错误，请检查服务器。',
        502: '网关错误。',
        503: '服务不可用，服务器暂时过载或维护。',
        504: '网关超时。',
        614: '远程文件名冲突'
    }
    return codeMessage[code]
}

export function fetch(options) {
    const token = uni.getStorageSync('token')
    // if (!options.settings?.hideLoading) {
    //     uni.showLoading({
    //         mask: true,
    //         title: '加载中'
    //     })
    // }
    let BASE_URL = import.meta.env.VITE_PROXY_URL
    const TIEM_OUT = 120000

    /* #ifdef H5 */
    BASE_URL = import.meta.env.VITE_PROXY_H5_API
    /*  #endif  */
    /*  #ifdef MP-WEIXIN */
    BASE_URL = import.meta.env.VITE_PROXY_WX_API
    /*  #endif  */
    // 缓存获取服务器ip端口号
    // try {
    //     const raw = uni.getStorageSync('login_selected_service_config_item')
    //     if (raw) {
    //         const cache = typeof raw === 'string' ? JSON.parse(raw) : raw
    //         const cachedIp = String(cache?.ip || '').trim()
    //         if (cachedIp) {
    //             BASE_URL = /^https?:\/\//i.test(cachedIp) ? cachedIp : `http://${cachedIp}`
    //         }
    //     }
    // } catch (e) {
    //     console.log(e)
    // }

    let ContentType = options?.settings?.ContentType || 'application/json; charset=UTF-8'
    if (options.settings?.noContentType) {
        ContentType = ''
    }
    return new Promise((resolve, reject) => {
        uni.request({
            url: BASE_URL + options.url,
            method: options.method || 'GET',
            data: options.data || {},
            responseType: options.settings?.showBase64 ? 'arraybuffer' : 'text',
            header: {
                // 'X-Group': 'jasper',
                // Authentication: token,
                'Terminal-Type': 'APP',
                'Content-Type': ContentType,
                // 'X-Tenant-Id': uni.getStorageSync('tanentId'),
                // 'X-Solution-Id': uni.getStorageSync('solutionId')
            },
            timeout: options.settings?.timeout || TIEM_OUT,
            complete: res => {
                // to do
                // if (!options.settings?.hideLoading) {
                //     uni.hideLoading()
                // }
                uni.stopPullDownRefresh();
            },
            success: res => {
                console.log('options.url', options.url)
                console.log('options', JSON.stringify(options))
                console.log('res', JSON.stringify(res))
                const resData = res.data
                // TODO: 非合理， 需后端统一处理
                if (resData.status === 'success') {
                    resolve(res.data)
                }  else {
                    reject(res.data)
                }
                // 响应数据为二进制流处理(Excel导出)
                // if (resData instanceof Blob || resData instanceof ArrayBuffer) {
                //     resolve(res)
                // }
                if ([401, 201, 202].indexOf(res.statusCode) >= 0) {
                    // uni.$toast(getCodeMessage(code))
                    uni.reLaunch({
                        url: '/pages/index/index'
                    })
                    uni.removeStorageSync('token')
                    uni.removeStorageSync('tanentId')
                    uni.removeStorageSync('solutionId')
                } else {
                    reject({
                        code: res.statusCode,
                        message: res.errMsg,
                    })
                }
                // resolve(res.data)
            },
            fail: err => {
                uni.$toast('接口请求异常', 3000)
                console.log('接口请求异常', err)
                reject(err)
            }
        })
    })
}

export function uploadFile(options) {
    if (!options?.settings?.hideLoading) {
        uni.showLoading({
            mask: true,
            title: '加载中'
        })
    }
    const TIEM_OUT = 5000
    let BASE_URL = import.meta.env.VITE_PROXY_URL
    /*  #ifdef H5*/
    BASE_URL = import.meta.env.VITE_PROXY_H5_API
    /*  #endif  */
    /*  #ifdef MP-WEIXIN */
    BASE_URL = import.meta.env.VITE_PROXY_WX_API
    /*  #endif  */
    return new Promise((resolve, reject) => {
        if (!options?.data?.filePath) {
            if (!options?.settings?.hideLoading) {
                uni.hideLoading()
            }
            reject()
        }
        uni.uploadFile({
            url: BASE_URL + options.url,
            filePath: options.data.filePath,
            name: options?.data?.name || 'file',
            formData: options?.data?.formData || {},
            header: {
                Authentication: uni.getStorageSync('token'),
                'X-Tenant-Id': uni.getStorageSync('tanentId'),
                'X-Solution-Id': uni.getStorageSync('solutionId')
            },
            timeout: options.settings?.timeout || TIEM_OUT,
            complete: res => {
                // to do
                if (!options?.settings?.hideLoading) {
                    uni.hideLoading()
                }
            },
            success: res => {
                if (res?.statusCode === 200) {
                    // res.data: 开发者服务器返回的数据
                    const resData = JSON.parse(res.data)
                    const { code, message, data } = resData
                    if (code === 200) {
                        resolve(data)
                    }
                    if ([401, 201, 202].indexOf(code) >= 0) {
                        uni.$toast(getCodeMessage(code))
                        uni.reLaunch({
                            url: '/pages/index/index'
                        })
                        uni.removeStorageSync('token')
                        uni.removeStorageSync('tanentId')
                        uni.removeStorageSync('solutionId')
                    } else {
                        reject(new Error(message || 'Error'))
                    }
                } else {
                    uni.$toast('接口请求异常', 3000)
                    reject(res?.errMsg)
                }
            },
            fail: err => {
                uni.$toast('接口请求异常', 3000)
                reject(err)
            }
        })
    })
}

function toLogin() {
    uni.reLaunch({
        url: '/pages/index/index'
    })
    uni.removeStorageSync('token')
    uni.removeStorageSync('tanentId')
    uni.removeStorageSync('solutionId')
    return
}

export const GET = async (url, data, settings) => {
    return await fetch({
        url: encodeURI(url),
        data,
        method: 'GET',
        settings
    })
}

export const POST = async (url, data, settings) => {
    return await fetch({
        url,
        data,
        method: 'POST',
        settings
    })
}

export const UPLOAD = async (url, data, settings) => {
    return await uploadFile({
        url,
        data,
        settings
    })
}
