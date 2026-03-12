/*
 * @Description  : 通用相关接口
 * @Author       : Yang Yang
 * @Date         : 2023-08-02 10:16:55
 */
import { POST, UPLOAD, uploadFile } from '../service.js'

const SYSTEM_SERVICE = '/system-basic'
const OSS_SERVICE = '/oss'

const BIZ_PATH = {
    sysDictItem: `${SYSTEM_SERVICE}/sysDictItem`,
    ossObj: `${OSS_SERVICE}/endpoint/object`
}

// 字典查询
export const getByDictCode = async params =>
    await POST(`${BIZ_PATH.sysDictItem}/getByDictCode`, params)

// 附件上传
export const fileUpload = async params => await UPLOAD(`${BIZ_PATH.ossObj}/default/create`, params)

export const qryOssObject = async params => await POST(`${BIZ_PATH.ossObj}/get`, params)

//安装包
export const newest = async params => await POST('/tsib-biz-service/boss/appedition/newest', params)

/** 埋点 */
export const trackerEvent = async params => await POST('/aida-oacl/resource/pushPageAccessLog', params, { hideLoading: true })

/** 
 * 待办任务数量 
 * 
 * EmpId ：10021100198905240412104526511583
 * Time：2024-12-01
 * TimeType： month
 * PageIndex：1
 * pageSize:15
*/
export const getTaskNum = async params => await POST('/tsib-biz-service/app-task/totalNum', params)

/** 待办任务 未处理
 */
export const getTodoTasks = async params => await POST('/tsib-biz-service/app-task/todoTasks', params)

/** 待办任务  已处理
 */
export const getDisposedTasks = async params => await POST('/tsib-biz-service/app-task/disposedTasks', params)

/** 
 * 待办任务  已发起
 */
export const getNewInitiatedTasks = async params => await POST('/tsib-biz-service/app-task/newInitiatedTasks', params)

export const upload = (params) => {
    return uploadFile({ url: '/tsib-biz-service/boss/oss/upload', data: params });
};

/**
 * 预实表
 */
export const getBudgetActual = async (params) => await POST('/tsib-biz-service/latest-time/budgetActual', params)

/**
 * 管报
 */
export const getManagementReport = async (pageCode) => await POST('/tsib-biz-service/latest-time/managementReport', {
    pageCode
})

/** 水泥量价因子分析-获取默认日期 */
export const getCementPreiceLastestTime = async () =>
    await POST(
        '/tsib-biz-service/cement-influencing-factors/getCementPreiceLastestTime',
        {}
    )


/**在线反馈 文件上传 */
export const feedbackUpload = (params) => {
    return uploadFile({ url: '/oss/endpoint/object/default/create', data: params });
};

/**在线反馈 提交 */
export const addFeedback = async params => {
    await POST(
        '/tsib-biz-service/online-problem/addFeedback',
        params
    );
};


/** 
 * OA消息-列表
 */
export const qryOAMessagePage = async params => await POST('/tsib-biz-service/oa-message/page', params)
/** 
 * OA消息-已读
 */
export const readOAMessage = async params => await POST('/tsib-biz-service/oa-message/read', params)
/** 
 * 同步OA消息
 */
export const syncOAMessage = async params => await POST('/tsib-biz-service/oa-message/sync', params)
/** 
 * OA消息-数量查询
 */
export const qryOAMessageCount = async params => await POST('/tsib-biz-service/oa-message/num', params)

/**
 * 区域公司下拉框---财务域
 * */
export const regionalCompaniesByPlate = async params =>
    await POST('/tsib-biz-service/dim-data/regionalCompaniesByPlate', params)
