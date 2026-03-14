import { POST, UPLOAD, uploadFile } from '../service.js'

const SYSTEM_SERVICE = '/system-basic'
const OSS_SERVICE = '/oss'

const BIZ_PATH = {
    sysDictItem: `${SYSTEM_SERVICE}/sysDictItem`,
    ossObj: `${OSS_SERVICE}/endpoint/object`
}


// 附件上传
export const fileUpload = async params => await UPLOAD(`${BIZ_PATH.ossObj}/default/create`, params)

export const qryOssObject = async params => await POST(`${BIZ_PATH.ossObj}/get`, params)

//安装包
export const newest = async params => await POST('/tsib-biz-service/boss/appedition/newest', params)

/** 埋点 */
export const trackerEvent = async params => await POST('/aida-oacl/resource/pushPageAccessLog', params, { hideLoading: true })

