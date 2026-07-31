import { GET, POST, PUT, UPLOAD } from '../service.js';

const HSE_DANGER_PATH = '/imom-business-hse/w/dangerManagers';
const HSE_UPLOAD_PATH =
  '/file/leapower-oss/upload/imom-business-hse/opSafeHiDanger?';

/** 隐患治理列表（对齐归档 getHiDangerousList） */
export const getDangerManages = async (params = {}) => {
  return await POST(`${HSE_DANGER_PATH}/getDangerManages`, params);
};

/** Tab 角标数量 */
export const countDangerStateNum = async (params = {}) => {
  return await POST(`${HSE_DANGER_PATH}/countStateNum`, params);
};

/** 隐患治理详情 */
export const getDangerManager = async id => {
  return await GET(`${HSE_DANGER_PATH}/${id}/get`);
};

/** 新建隐患（对齐归档 addHiDanger） */
export const createDangerManager = async (params = {}) => {
  return await POST(`${HSE_DANGER_PATH}/create`, params);
};

/** 更新隐患 */
export const updateDangerManager = async (params = {}) => {
  const { id } = params;
  return await PUT(`${HSE_DANGER_PATH}/${id}/update`, params);
};

/** 隐患图片上传（对齐归档 attadd + menuNo=opSafeHiDanger） */
export const uploadHazardGovAttachments = async (params = {}) =>
  UPLOAD(HSE_UPLOAD_PATH, params, {
    timeout: 120000,
    hideLoading: true,
    header: {
      'terminal-type': 'OPEX',
      'X-Requested-With': 'XMLHttpRequest',
    },
  });

/** 隐患类别树（对齐归档 comdao.hidangerCategory） */
export const getDangerCategoryList = async orgId => {
  return await GET(`/imom-business-hse/w/dangerCategorys/${orgId}/getList`);
};
