import { GET, POST } from '../service';

/**
 * 获取所有有配置的产线和工艺段
 * @param {string|number} orgId - 组织ID
 * @returns {Promise} 产线和工艺段列表
 */
export const getAllLineAndGyd = async orgId => {
  return await GET(
    '/leapower-business-manufacturing/w/resource/getAllLineAndGyd',
    { orgId }
  );
};

/**
 * 获取介质列表（火水气等）
 * @param {string|number} objId - 对象ID（产线ID）
 * @param {string} objType - 对象类型（固定为 "AREA"）
 * @returns {Promise} 介质列表
 */
export const getMediumByObj = async (objId, objType = 'AREA') => {
  return await GET(
    '/leapower-business-manufacturing/w/energySets/getMediumByObj',
    {
      objId,
      objType,
    }
  );
};

/**
 * 获取能源概况数据
 * @param {Object} params - 查询参数
 * @param {number} params.datetime - 时间戳
 * @param {string} params.mediumId - 介质ID
 * @param {string} params.objId - 对象ID
 * @param {string} params.objType - 对象类型
 * @param {string} params.orgId - 组织ID
 * @param {string} params.sourceSpanCode - 时间跨度代码（DAY/WEEK/MONTH/YEAR）
 * @returns {Promise} 能源概况数据；whole.name/unit/direction/upperLimit/lowerLimit 描述总趋势指标，
 * parts[].unit/direction 描述各能源结构项的单位与正反向属性
 */
export const getEnergyOverview = async params => {
  return await POST(
    '/leapower-business-manufacturing/w/resource/overview',
    params
  );
};

/**
 * 获取KPI对比模板列表
 * @param {Object} params - 查询参数
 * @param {string} params.orgId - 组织ID
 * @param {number} params.pageSize - 每页条数
 * @returns {Promise} KPI对比模板列表
 */
export const getKpiComparisonTemplates = async params => {
  return await POST(
    '/leapower-business-manufacturing/w/kpiComparisonTemplates',
    {
      page: {
        size: params.pageSize || 0,
        orders: [{ property: 'id', direction: 'ASC' }],
      },
      condition: {
        connect: 'AND',
        children: [
          {
            property: 'orgId',
            value: [params.orgId],
            operator: 'EQ',
            connect: 'SINGLE',
            children: null,
          },
        ],
      },
    }
  );
};

/**
 * 按日期获取KPI对比数据
 * @param {string} templateId - 模板ID
 * @param {number} time - 时间戳（毫秒）
 * @returns {Promise} KPI对比数据
 */
export const getKpiByDate = async (templateId, time) => {
  return await GET(
    '/leapower-business-manufacturing/w/kpiComparisonTemplates/kpiByDate',
    { id: templateId, time }
  );
};

/**
 * 获取关键能耗指标钻取数据（详情页数据）
 * @param {Object} params - 查询参数
 * @param {string} params.id - 指标ID（KPI ID）
 * @param {number} params.time - 时间戳（毫秒）
 * @returns {Promise} KPI钻取数据（包含表格数据和图表数据）
 */
export const getKpiDrilling = async params => {
  return await GET(
    '/leapower-business-manufacturing/w/kpiComparisonTemplates/getKpiDrilling',
    params
  );
};

/**
 * 获取电量电费分析数据（峰尖谷平）
 * @param {Object} params - 查询参数
 * @param {string} params.nodeType - 节点类型（固定为 "AREA"）
 * @param {string} params.nodeDataId - 节点ID（区域ID）
 * @param {number} params.startDate - 开始时间戳（毫秒）
 * @param {number} params.endDate - 结束时间戳（毫秒）
 * @returns {Promise} 电量电费分析数据（包含子节点递归结构）
 */
export const getElectricityConsumptionAndCost = async params => {
  return await POST(
    '/leapower-business-manufacturing/w/powerSets/getElectricityConsumptionAndCost',
    params
  );
};

/**
 * 获取平均电价趋势数据（每日电价走势）
 * @param {Object} params - 查询参数（同getElectricityConsumptionAndCost）
 * @returns {Promise} 平均电价趋势数据 { axises: [timestamp], values: [price] }
 */
export const getDailyPrice = async params => {
  return await POST(
    '/leapower-business-manufacturing/w/powerSets/getDailyPrice',
    params
  );
};

/**
 * 获取电量电费账单详情（用电明细）
 * @param {Object} params - 查询参数（同getElectricityConsumptionAndCost）
 * @returns {Promise} 电量电费账单详情列表（无数据时为空数组）
 */
export const getElectricDetail = async params => {
  return await POST(
    '/leapower-business-manufacturing/w/powerSets/getElectricDetail',
    params
  );
};

/**
 * 获取电量电费统计（昨日/上月/本月/本年）
 * @param {Object} params - 查询参数
 * @param {string} params.nodeType - 节点类型（固定为 "AREA"）
 * @param {string} params.nodeDataId - 节点ID（区域ID）
 * @param {string|number} params.orgId - 组织ID
 * @param {number} params.datetime - 当前查询时间戳（毫秒）
 * @param {string[]} params.gran - 统计粒度（DAY/MONTH/YEAR）
 * @returns {Promise} 各粒度的本期、上期电量和电费
 */
export const getElectricityCount = async params => {
  return await POST(
    '/leapower-business-manufacturing/w/powerSets/getElectricityCount',
    params
  );
};

/**
 * 获取电力树形结构（区域选择器）
 * @param {string|number} orgId - 组织ID
 * @returns {Promise} 电力树形结构数据
 */
export const getPowerTree = async orgId => {
  return await GET('/leapower-business-manufacturing/w/powerSets/getPowerTree', {
    orgId,
  });
};

/**
 * 获取电力设备树
 * @param {string|number} orgId - 组织ID
 * @returns {Promise} 电力设备树结构
 */
export const getElecTree = async orgId => {
  return await GET(
    '/leapower-business-manufacturing/w/powerSets/getElecTree',
    { orgId }
  );
};

/**
 * 获取用电分析数据
 * @param {Object} params - 查询参数
 * @param {string} params.nodeType - 节点类型（ORG/AREA/EQT）
 * @param {string|number} params.nodeDataId - 节点ID
 * @param {string} params.gran - 时间粒度（DAY）
 * @param {number} params.startDate - 开始时间戳（毫秒）
 * @param {number} params.endDate - 结束时间戳（毫秒）
 * @returns {Promise} 用电分析汇总与功率变化数据
 */
export const getElectricityAnalysis = async params => {
  return await POST(
    '/leapower-business-manufacturing/w/powerSets/getElectricityAnalysis',
    params
  );
};

/**
 * 获取用电分析钻取数据
 * @param {Object} params - 查询参数（同 getElectricityAnalysis）
 * @returns {Promise} 用电趋势钻取数据
 */
export const getAnalysisDrilling = async params => {
  return await POST(
    '/leapower-business-manufacturing/w/powerSets/getAnalysisDrilling',
    params
  );
};

/**
 * 获取区域设备树（用于班组绩效的部门选择）
 * @param {string|number} orgId - 组织ID
 * @returns {Promise} 区域设备树数据
 */
export const getAreaTree = async orgId => {
  return await GET(
    '/leapower-business-manufacturing/w/examineGoalSets/getTree',
    {
      orgId,
    }
  );
};

/**
 * 获取班组绩效数据
 * @param {Object} params - 查询参数
 * @param {string} params.areaId - 区域ID
 * @param {string} params.orgId - 组织ID
 * @param {string} params.gran - 统计粒度（YEAR/MONTH/DAY）
 * @param {number} params.date - 基准时间戳（毫秒）
 * @returns {Promise} 班组绩效数据（包含table和paiming）
 */
export const getTeamPerformance = async params => {
  return await POST(
    '/leapower-business-manufacturing/w/examineGoalSets/teamPerformance',
    params
  );
};

/**
 * 获取热工配置列表
 * @param {Object} params - 查询参数
 * @param {string} params.orgId - 组织ID
 * @returns {Promise} 热工配置列表
 */
export const getThermalConfigs = async params => {
  return await POST(
    '/leapower-business-manufacturing/w/energyThermalConfigs',
    {
      page: {
        orders: [{ property: 'id', direction: 'ASC' }],
        page: 0,
        size: 0,
      },
      condition: {
        connect: 'AND',
        children: [
          {
            property: 'orgId',
            value: [params.orgId],
            operator: 'EQ',
            connect: 'SINGLE',
            children: null,
          },
          {
            property: 'isDelete',
            value: [false],
            operator: 'EQ',
            connect: 'SINGLE',
            children: null,
          },
        ],
      },
      addition: null,
    }
  );
};

/**
 * 获取热工配置分析数据
 * @param {Object} params - 查询参数
 * @param {number} params.datetime - 目标日期时间戳（毫秒）
 * @param {string} params.configId - 热工配置ID
 * @param {string} params.sourceSpanCode - 时间跨度（DAY/MONTH等）
 * @returns {Promise} 热工配置分析数据
 */
export const getThermalConfigAnalyse = async params => {
  return await POST(
    '/leapower-business-manufacturing/w/energyThermalConfigs/analyse',
    params
  );
};

/**
 * 获取避峰率数据
 * @param {Object} params - 查询参数
 * @param {string} params.nodeType - 节点类型（AREA/EQT 等）
 * @param {string|number} params.nodeDataId - 节点ID
 * @param {number} params.startDate - 开始时间戳（毫秒）
 * @param {number} params.endDate - 结束时间戳（毫秒）
 * @returns {Promise} 避峰率树形数据
 */
export const getPeakAvoidanceRate = async params => {
  return await POST(
    '/leapower-business-manufacturing/w/peakAvoidanceSets/getPeakAvoidanceRate',
    params
  );
};

/**
 * 获取避峰率钻取详情
 * @param {Object} params - 查询参数
 * @param {string} params.type - 节点类型（AREA/EQT 等）
 * @param {string|number} params.id - 节点ID
 * @param {number} params.date - 统计日期时间戳（毫秒）
 * @param {string} params.gran - 统计粒度（MONTH/YEAR）
 * @returns {Promise} 避峰率钻取详情
 */
export const getPeakAvoidanceDrilling = async params => {
  return await POST(
    '/leapower-business-manufacturing/w/peakAvoidanceSets/getPeakAvoidanceDrilling',
    params
  );
};

/**
 * 获取运行报告状态列表
 * @param {Object} params - 查询参数
 * @param {number} params.startTime - 开始时间戳（毫秒）
 * @param {number} params.endTime - 结束时间戳（毫秒）
 * @param {string} params.nodeDataId - 节点ID
 * @param {string} params.nodeType - 节点类型
 * @param {number} params.pageNo - 页码
 * @param {number} params.pageSize - 每页条数
 * @returns {Promise} 运行报告状态列表
 */
export const getShutdownReportStatus = async params => {
  return await POST(
    '/leapower-business-manufacturing/w/shutdownReportSets/getStatus',
    params
  );
};

/**
 * 获取运行报告无效运行趋势
 * @param {Object} params - 查询参数
 * @param {string|number} params.id - 设备/区域ID
 * @param {string} params.type - 对象类型
 * @param {number} params.startDate - 开始时间戳（毫秒）
 * @param {number} params.endDate - 结束时间戳（毫秒）
 * @returns {Promise} 无效运行时长与电量趋势
 */
export const getPowerDuration = async params => {
  return await GET(
    '/leapower-business-manufacturing/w/shutdownReportSets/getPowerDuration',
    params
  );
};
