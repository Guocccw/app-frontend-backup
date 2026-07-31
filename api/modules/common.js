import { POST, UPLOAD, uploadFile, GET } from '../service.js';

const SYSTEM_SERVICE = '/system-basic';
const OSS_SERVICE = '/oss';
const DICT_SERVICE = '/leapower-dict';
const OPEX_REQUEST_SETTINGS = {
  header: {
    'Terminal-Type': 'OPEX',
    'terminal-type': 'OPEX',
  },
};

const BIZ_PATH = {
  sysDictItem: `${SYSTEM_SERVICE}/sysDictItem`,
  ossObj: `${OSS_SERVICE}/endpoint/object`,
};

export const getDictsAll = async params =>
  await GET(`${DICT_SERVICE}/w/dicts/dictsAll`, params, OPEX_REQUEST_SETTINGS);

// 附件上传
export const fileUpload = async params =>
  await UPLOAD(`${BIZ_PATH.ossObj}/default/create`, params);

export const qryOssObject = async params =>
  await POST(`${BIZ_PATH.ossObj}/get`, params);

//安装包
export const newest = async params =>
  await POST('/leapower-user/w/appEdition/newest', params);

/** 埋点 */
export const trackerEvent = async params =>
  await POST('/aida-oacl/resource/pushPageAccessLog', params, {
    hideLoading: true,
  });

/** 组织下顶级部门列表（人员选择左侧栏） */
export const getTopLevelDepartment = async (orgId) =>
  await GET(`/leapower-user/w/organizations/${orgId}/getTopLevelDepartment`);

/** 部门下子部门与人员（人员选择右侧列表） */
export const getChildDepartmentAndAccount = async (orgId, depId) =>
  await GET(
    `/leapower-user/w/organizations/${orgId}/${depId}/getChildDepartmentAndAccount?fullInfo=false`
  );

/** 无部门归属人员（组织根节点） */
export const getAccountsWithoutDept = async (orgId, conditions) =>
  await POST(`/leapower-user/w/organizations/${orgId}/getAccountsWithoutDept`, conditions);

/** 按用户名模糊搜索组织内人员 */
export const getChildAccountsByMainAccIdOrOrgUuid = async (payload) =>
  await POST('/leapower-user/w/accountMains/getChildAccountsByMainAccIdOrOrgUuid', payload);

/** 组织部门树（内部服务单位部门选择，与旧版 newDeptTree 一致） */
export const getNewDeptTree = async (orgId) =>
  await GET(`/leapower-user/w/organizations/${orgId}/newDeptTree`);

/** 委外供应商列表（外部服务单位选择） */
export const getSuppliers = async (payload) =>
  await POST('/leapower-user/w/suppliers', payload);

/** 组织区域树（发生区域，与旧版 areaTreeByOrg 一致） */
export const getAreaTreeByOrg = async (orgId) =>
  await GET(`/leapower-user/w/area/${orgId}/areaTreeByOrg`);
