import { GET, POST, PUT, UPLOAD } from '../service.js';

const HSE_ILLEGAL_PATH = '/imom-business-hse/w/illegalRegistrations';
const HSE_PERSON_ADMISSION_PATH = '/imom-business-hse/w/personAdmissions';
const HSE_UPLOAD_PATH =
  '/file/leapower-oss/upload/imom-business-hse/opSafeBreakRule?';

/** 违章登记分页列表（与归档 breakruledao.searchPost 一致） */
export const searchIllegalRegistrations = async (params = {}) => {
  return await POST(`${HSE_ILLEGAL_PATH}/searchPost`, params);
};

/** 违章登记详情 */
export const getIllegalRegistration = async id => {
  return await GET(`${HSE_ILLEGAL_PATH}/${id}/get`);
};

/** 新建违章登记 */
export const createIllegalRegistration = async (params = {}) => {
  return await POST(`${HSE_ILLEGAL_PATH}/create`, params);
};

/** 更新违章登记 */
export const updateIllegalRegistration = async (params = {}) => {
  const { id } = params;
  return await PUT(`${HSE_ILLEGAL_PATH}/${id}/update`, params);
};

/** 违章图片上传（对齐归档 attadd + menuNo=opSafeBreakRule） */
export const uploadIllegalAttachments = async (params = {}) =>
  UPLOAD(HSE_UPLOAD_PATH, params, {
    timeout: 120000,
    hideLoading: true,
    header: {
      'terminal-type': 'OPEX',
      'X-Requested-With': 'XMLHttpRequest',
    },
  });

/** 相关方入场人员列表（违约人选择） */
export const searchPersonAdmissions = async (params = {}) => {
  return await POST(`${HSE_PERSON_ADMISSION_PATH}/searchPost`, params);
};
