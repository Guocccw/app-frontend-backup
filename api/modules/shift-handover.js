import { DELETE, GET, POST, PUT } from '../service.js';

const OPEX_REQUEST_SETTINGS = {
  header: {
    'terminal-type': 'OPEX',
  },
};

/**
 * 获取班组排班树
 * @param {string|number} orgId - 组织ID
 * @returns {Promise}
 */
export const getShiftTree = async orgId => {
  return await GET(
    `/leapower-business-manufacturing/w/manufacturingLogSets/${orgId}/getShiftTree`,
    {},
    OPEX_REQUEST_SETTINGS
  );
};

/**
 * 获取停机列表
 * @param {Object} params - 查询参数
 * @param {string} params.nodeId - 节点ID
 * @param {string} params.nodeType - 节点类型
 * @param {boolean} [params.isTwoShift] - 是否两班制
 * @param {boolean} [params.isPaged] - 是否分页
 * @returns {Promise}
 */
export const getStopList = async params => {
  return await POST(
    '/leapower-business-manufacturing/w/shiftHandover/stoplist',
    params,
    OPEX_REQUEST_SETTINGS
  );
};

/**
 * 获取班组排班记录列表
 * @param {Object} params - 查询参数
 * @param {string} params.nodeId - 节点ID
 * @param {string} params.nodeType - 节点类型
 * @param {string} params.logType - 日志类型编码
 * @param {boolean} [params.isTwoShift] - 是否两班制
 * @param {boolean} [params.isPaged] - 是否分页
 * @returns {Promise}
 */
export const getShiftList = async params => {
  return await POST(
    '/leapower-business-manufacturing/w/shiftHandover/shiftlist',
    params,
    OPEX_REQUEST_SETTINGS
  );
};

/**
 * 获取近两班生产指标
 * @param {string|number} areaId - 区域ID
 * @returns {Promise}
 */
export const getProductionIndicatorList = async areaId => {
  return await GET(
    `/leapower-business-manufacturing/w/shiftHandover/list?areaId=${encodeURIComponent(areaId)}`,
    {},
    OPEX_REQUEST_SETTINGS
  );
};

/**
 * 获取区域交接班配置（含展示指标及单位）
 * @param {string|number} areaId - 区域ID
 * @param {string} [areaType='AREA'] - 区域类型
 * @returns {Promise}
 */
export const getShiftRecordSetByAreaIdAndType = async (
  areaId,
  areaType = 'AREA'
) => {
  return await GET(
    `/leapower-business-manufacturing/w/shiftRecordSets/getByAreaIdAndType?areaId=${encodeURIComponent(areaId)}&areaType=${encodeURIComponent(areaType)}`,
    {},
    OPEX_REQUEST_SETTINGS
  );
};

/**
 * 获取交接班统计数量
 * @param {Object} params - 查询参数
 * @returns {Promise}
 */
export const getHandoverCountNum = async params => {
  return await POST(
    '/leapower-business-manufacturing/w/shiftHandover/countNum',
    params,
    OPEX_REQUEST_SETTINGS
  );
};

/**
 * 获取计划事项指标
 * @param {Object} params - 查询参数
 * @returns {Promise}
 */
export const getPlanThingsQuota = async params => {
  return await POST(
    '/leapower-business-manufacturing/w/shiftHandover/planThingsQuota',
    params,
    OPEX_REQUEST_SETTINGS
  );
};

/**
 * 获取生产记事班级列表
 * @param {Object} params - 分页及组织/区域查询条件
 * @returns {Promise}
 */
export const getProductionTeams = async params => {
  return await POST('/leapower-user/w/teams', params, OPEX_REQUEST_SETTINGS);
};

/**
 * 获取停机统计
 * @param {Object} params - 查询参数
 * @returns {Promise}
 */
export const getStopCount = async params => {
  return await POST(
    '/leapower-business-manufacturing/w/shiftHandover/stopCount',
    params,
    OPEX_REQUEST_SETTINGS
  );
};

/**
 * 获取停机TOP
 * @param {Object} params - 查询参数
 * @returns {Promise}
 */
export const getStopTop = async params => {
  return await POST(
    '/leapower-business-manufacturing/w/shiftHandover/stopTop',
    params,
    OPEX_REQUEST_SETTINGS
  );
};

/**
 * 新增生产记事
 * @param {Object} params - 生产记事创建参数
 * @returns {Promise}
 */
export const createManufacturingLog = async params => {
  return await POST(
    '/leapower-business-manufacturing/w/manufacturingLogs/create',
    params,
    OPEX_REQUEST_SETTINGS
  );
};

/**
 * 获取生产记事类型列表（按区域查询）
 * @param {string|number} areaId - 区域ID
 * @returns {Promise}
 */
export const getShiftRecordTypes = async areaId => {
  return await GET(
    `/leapower-business-manufacturing/w/shiftRecordTypes/getByAreaIdAndType?areaType=AREA&areaId=${encodeURIComponent(areaId)}`,
    {},
    OPEX_REQUEST_SETTINGS
  );
};

/**
 * 保存停机记录
 * @param {Object} params - 停机记录保存参数
 * @returns {Promise}
 */
export const saveStopLog = async params => {
  return await POST(
    '/leapower-business-manufacturing/w/manufacturingLogs/create',
    params,
    OPEX_REQUEST_SETTINGS
  );
};

/**
 * 更新生产记事
 * @param {string|number} id - 日志ID
 * @param {Object} params - 生产记事更新参数
 * @returns {Promise}
 */
export const updateManufacturingLog = async (id, params) => {
  return await PUT(
    `/leapower-business-manufacturing/w/manufacturingLogs/${encodeURIComponent(id)}/update`,
    params,
    OPEX_REQUEST_SETTINGS
  );
};

/**
 * 查询组织下的停机异常说明列表
 * @param {string|number} orgId - 组织ID
 * @returns {Promise}
 */
export const getExceptionExplains = async orgId => {
  return await GET(
    '/leapower-business-manufacturing/w/shiftExceptionExplains/findAllByOrgId',
    { orgId },
    OPEX_REQUEST_SETTINGS
  );
};

/**
 * 查询设备树节点下的子设备列表
 * @param {Object} params - 查询参数
 * @returns {Promise}
 */
export const getChildEquipmentsOfTreeNode = async params => {
  return await POST(
    '/imom-business-equipment/w/equipments/childEquipmentsOfTreeNode',
    params,
    OPEX_REQUEST_SETTINGS
  );
};

/**
 * 查询隐患单列表
 * @param {Object} params - 查询参数
 * @returns {Promise}
 */
export const getBugReports = async params => {
  return await POST(
    '/imom-business-equipment/w/bugReports',
    params,
    OPEX_REQUEST_SETTINGS
  );
};

/**
 * 保存异常日志
 * @param {Object} params - 异常填报保存参数
 * @returns {Promise}
 */
export const saveExceptionLog = async params => {
  return await POST(
    '/leapower-business-manufacturing/w/manufacturingLogs/exceptionSave',
    params,
    OPEX_REQUEST_SETTINGS
  );
};

/**
 * 删除制造日志
 * @param {string|number} id - 日志ID
 * @returns {Promise}
 */
export const deleteManufacturingLog = async id => {
  return await DELETE(
    `/leapower-business-manufacturing/w/manufacturingLogs/${encodeURIComponent(id)}/delete`,
    {},
    OPEX_REQUEST_SETTINGS
  );
};

/**
 * 查询停机记录列表
 * @param {Object} params - 查询参数
 * @returns {Promise}
 */
export const getStopDurationList = async params => {
  return await POST(
    '/leapower-business-manufacturing/w/dwhStatDurations/stop/list',
    params,
    OPEX_REQUEST_SETTINGS
  );
};

/**
 * 批量更新停机时长记录（绑定/确认停机说明、原因等）
 * 说明：交接班“停机说明确认”应更新 dwhStatDurations 的 lastBoundManuLog，
 *      不走制造日志的异常/正常保存链路。
 * @param {Array<Object>} data - 停机时长记录数组
 * @returns {Promise}
 */
export const batchUpdateStopDurations = async data => {
  return await POST(
    '/leapower-business-manufacturing/w/dwhStatDurations/batchUpdate',
    data,
    OPEX_REQUEST_SETTINGS
  );
};

/**
 * 拆分停机时长记录
 * @param {Array<Object>} data - 拆分后的停机时长记录数组
 * @returns {Promise}
 */
export const splitStopDurations = async data => {
  return await POST(
    '/leapower-business-manufacturing/w/dwhStatDurations/stopSplitOpt',
    data,
    OPEX_REQUEST_SETTINGS
  );
};

