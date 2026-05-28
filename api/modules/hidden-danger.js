import { GET, POST } from '../service.js';

// 统计工作流各状态数量
export const getBugReportWorkFlowCountStateNum = async (params = {}) => {
  // const {
  //   page = {
  //     orders: [{ property: 'code', direction: 'DESC' }],
  //     page: 0,
  //     size: 15,
  //   },
  //   condition = {
  //     property: null,
  //     value: null,
  //     type: null,
  //     operator: null,
  //     connect: 'AND',
  //     children: [
  //       {
  //         property: 'orgId',
  //         value: [orgId],
  //         operator: 'EQ',
  //         connect: 'SINGLE',
  //         children: null,
  //       },
  //       {
  //         property: 'isDelete',
  //         value: [false],
  //         operator: 'EQ',
  //         connect: 'SINGLE',
  //         children: null,
  //       },
  //       {
  //         property: 'processTodo',
  //         value: ['0'],
  //         operator: 'IN',
  //         connect: 'SINGLE',
  //       },
  //     ],
  //   },
  //   addition = {},
  // } = params;
  // const requestData = {
  //   page,
  //   condition,
  //   addition,
  // };
  return await POST(
    '/imom-business-equipment/w/bugReportWorkFlow/countStateNum',
    params
  );
};

// 获取信息
export const getReportsInfo = async id => {
  return GET(`/imom-business-equipment/w/bugReports/${id}/get`);
};

// 创建隐患
export const createBugReport = async (params = {}) => {
  // const {
  //   attachmentPackage = {
  //     attachments: [],
  //     id: null,
  //     orgId: null,
  //   },

  //   bugRepairType = null,
  //   bugType = null,
  //   comment = '',
  //   description = null,

  //   equipment = {
  //     abcType: null,

  //     area: {
  //       code: null,
  //       id: null,
  //       level: null,
  //       levelCode: null,
  //       name: null,
  //       orgId: null,
  //       parentId: null,
  //       sortOrder: null,
  //       tenantId: null,
  //       type: null,
  //     },

  //     becomeDueDate: null,
  //     bizVariable: null,
  //     code: null,
  //     collectionFlag: false,
  //     createdBy: null,
  //     createdDate: null,
  //     department: null,

  //     eqtEquipmentMaintenanceStandards: [],
  //     eqtEquipmentTroubleshootings: [],
  //     eqtTpmInspectionStandards: [],
  //     eqtTpmSparePartsReplacements: [],
  //     eqtTpmStandardLubrications: [],
  //     equipmentAttributes: [],
  //     equipmentCategory: {
  //       bizVariable: null,
  //       code: null,
  //       createdBy: null,
  //       createdDate: null,
  //       id: null,
  //       lastModifiedBy: null,
  //       lastModifiedDate: null,
  //       name: null,
  //       orgId: null,
  //       parentId: null,
  //       remark: null,
  //       sequenceTime: null,
  //       status: null,
  //       tenantId: null,
  //       uuid: null,
  //     },
  //     equipmentModel: {
  //       abcType: null,
  //       bizVariable: null,
  //       code: null,
  //       createdBy: null,
  //       createdDate: null,

  //       equipmentCategory: {
  //         bizVariable: null,
  //         code: null,
  //         createdBy: null,
  //         createdDate: null,
  //         id: null,
  //         lastModifiedBy: null,
  //         lastModifiedDate: null,
  //         name: null,
  //         orgId: null,
  //         parentId: null,
  //         remark: null,
  //         sequenceTime: null,
  //         status: null,
  //         tenantId: null,
  //         uuid: null,
  //       },

  //       id: null,
  //       lastModifiedBy: null,
  //       lastModifiedDate: null,
  //       major: null,
  //       manufacturer: {
  //         bizVariable: null,
  //         code: null,
  //         createdBy: null,
  //         createdDate: null,
  //         fullName: null,
  //         id: null,
  //         isManufacturer: true,
  //         lastModifiedBy: null,
  //         lastModifiedDate: null,
  //         name: null,
  //         orgId: null,
  //         remark: '',
  //         sequenceTime: null,
  //         tenantId: null,
  //       },
  //       name: null,
  //       orgId: null,
  //       remark: null,
  //       sequenceTime: null,
  //       serviceLife: null,
  //       spec: null,
  //       status: null,

  //       supplier: {
  //         bizVariable: null,
  //         code: '',
  //         createdBy: null,
  //         createdDate: null,
  //         fullName: null,
  //         id: null,
  //         isManufacturer: null,
  //         lastModifiedBy: null,
  //         lastModifiedDate: null,
  //         name: null,
  //         orgId: null,
  //         remark: '',
  //         sequenceTime: null,
  //         tenantId: null,
  //       },

  //       tenantId: null,
  //       uuid: null,
  //       warrantyLife: null,
  //     },

  //     equipmentSpares: [],
  //     exFactoryDate: null,
  //     flag: null,
  //     hasEqtItem: null,
  //     id: null,

  //     installCheckRecords: [],
  //     keeper: null,
  //     lastModifiedBy: '',
  //     lastModifiedDate: null,
  //     level: null,
  //     levelCode: null,
  //     major: null,
  //     manufacturer: null,
  //     name: null,
  //     nodeType: null,
  //     orgId: null,

  //     parentId: null,
  //     photo: null,
  //     remark: null,
  //     rfid: null,
  //     runningStatusEnum: null,
  //     sequenceTime: null,
  //     serviceLife: 0,
  //     sortOrder: null,
  //     spec: '',
  //     status: null,
  //     supplier: null,
  //     technologyDocs: [],

  //     tenantId: null,
  //     tpmImportFlag: false,
  //     uuid: '',
  //     warrantyLife: 0,
  //     ziChanType: null,
  //   },

  //   expectDate = null,
  //   faultPosition = null,
  //   findAreaName = null,
  //   findDate = null,

  //   finderAccount = {
  //     id: null,
  //     name: null,
  //   },

  //   isAuditorCheck = false,
  //   major = null,
  //   orgId = null,
  //   processMode = null,
  //   status = null,
  // } = params;

  // const requestData = {
  //   attachmentPackage,
  //   bugRepairType,
  //   bugType,
  //   comment,
  //   description,
  //   equipment,
  //   expectDate,
  //   faultPosition,
  //   findAreaName,
  //   findDate,
  //   finderAccount,
  //   isAuditorCheck,
  //   major,
  //   orgId,
  //   processMode,
  //   status,
  // };
  return await POST(`/imom-business-equipment/w/bugReports/create`, params);
};

export const getProcessSectionById = async (params = {}) => {
  const { id = null } = params;
  return await POST(
    `/imom-business-equipment/w/bugReports/getProcessSectionById`,
    params
  );
};

// 撤回缺陷登记
export const goWithdraw = async (params = {}) => {
  const { id = null } = params;
  return await POST(
    `/imom-business-equipment/w/bugReports/${id}/goWithdraw`,
    params
  );
};

// 退回缺陷登记
export const goBackReport = async (params = {}) => {
  const { id = null } = params;
  return await POST(
    `/imom-business-equipment/w/bugReports/${id}/goBack`,
    params
  );
};

// 更新缺陷登记
export const updateReport = async (params = {}) => {
  const { id = null } = params;
  return await POST(
    `/imom-business-equipment/w/bugReports/${id}/update`,
    params
  );
};

// 工作流服务
// /leapower-workflow/w/wfTask/getWorkflowInsByParams
export const getWorkflowInsByParams = async (params = {}) => {
  return await POST(
    `/leapower-workflow/w/wfTask/getWorkflowInsByParams`,
    params
  );
};

// /leapower-workflow/w/wfTask/getWorkflowInsByParams

// 执行流程办理
export const actButtonByBtnID = async (params = {}) => {
  return await POST(`/leapower-workflow/w/wfTask/actButtonByBtnID`, params);
};
