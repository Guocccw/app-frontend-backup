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
