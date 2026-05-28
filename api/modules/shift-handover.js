import { DELETE, GET, POST } from '../service.js';

/**
 * 获取班组排班树
 * @param {string|number} orgId - 组织ID
 * @returns {Promise}
 */
export const getShiftTree = async orgId => {
  return await GET(
    `/leapower-business-manufacturing/w/manufacturingLogSets/${orgId}/getShiftTree`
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
  return await POST('/leapower-business-manufacturing/w/shiftHandover/stoplist', params);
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
  return await POST('/leapower-business-manufacturing/w/shiftHandover/shiftlist', params);
};

/**
 * 获取近两班生产指标
 * @param {string|number} areaId - 区域ID
 * @returns {Promise}
 */
export const getProductionIndicatorList = async areaId => {
  return await GET(
    `/leapower-business-manufacturing/w/shiftHandover/list?areaId=${encodeURIComponent(areaId)}`
  );
};

/**
 * 获取交接班统计数量
 * @param {Object} params - 查询参数
 * @returns {Promise}
 */
export const getHandoverCountNum = async params => {
  return await POST('/leapower-business-manufacturing/w/shiftHandover/countNum', params);
};

/**
 * 获取计划事项指标
 * @param {Object} params - 查询参数
 * @returns {Promise}
 */
export const getPlanThingsQuota = async params => {
  return await POST('/leapower-business-manufacturing/w/shiftHandover/planThingsQuota', params);
};

/**
 * 获取停机统计
 * @param {Object} params - 查询参数
 * @returns {Promise}
 */
export const getStopCount = async params => {
  return await POST('/leapower-business-manufacturing/w/shiftHandover/stopCount', params);
};

/**
 * 获取停机TOP
 * @param {Object} params - 查询参数
 * @returns {Promise}
 */
export const getStopTop = async params => {
  return await POST('/leapower-business-manufacturing/w/shiftHandover/stopTop', params);
};

/**
 * 新增生产记事
 * @param {Object} params - 生产记事创建参数
 * @returns {Promise}
 */
export const createManufacturingLog = async params => {
  return await POST('/leapower-business-manufacturing/w/manufacturingLogs/create', params, {
    header: {
      'Terminal-Type': 'OPEX',
      'terminal-type': 'OPEX',
    },
  });
};

/**
 * 查询组织下的停机异常说明列表
 * @param {string|number} orgId - 组织ID
 * @returns {Promise}
 */
export const getExceptionExplains = async orgId => {
  return await GET(
    '/leapower-business-manufacturing/w/shiftExceptionExplains/findAllByOrgId',
    { orgId }
  );
};

/**
 * 查询设备树节点下的子设备列表
 * @param {Object} params - 查询参数
 * @returns {Promise}
 */
export const getChildEquipmentsOfTreeNode = async params => {
  return await POST('/imom-business-equipment/w/equipments/childEquipmentsOfTreeNode', params);
};

/**
 * 查询隐患单列表
 * @param {Object} params - 查询参数
 * @returns {Promise}
 */
export const getBugReports = async params => {
  return await POST('/imom-business-equipment/w/bugReports', params);
};

/**
 * 保存异常日志
 * @param {Object} params - 异常填报保存参数
 * @returns {Promise}
 */
export const saveExceptionLog = async params => {
  return await POST('/leapower-business-manufacturing/w/manufacturingLogs/exceptionSave', params);
};

/**
 * 删除制造日志
 * @param {string|number} id - 日志ID
 * @returns {Promise}
 */
export const deleteManufacturingLog = async id => {
  return await DELETE(
    `/leapower-business-manufacturing/w/manufacturingLogs/${encodeURIComponent(id)}/delete`,
    {}
  );
};

/**
 * 查询停机记录列表
 * @param {Object} params - 查询参数
 * @returns {Promise}
 */
export const getStopDurationList = async params => {
  return await POST('/leapower-business-manufacturing/w/dwhStatDurations/stop/list', params);
};
