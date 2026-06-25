import { GET, POST, UPLOAD } from '../service.js';

export const getEqtPatrolSchemes = async id => {
  return GET(
    `/imom-business-patrol/w/eqtPatrolSchemes/${id}/listEqtPatrolSchemeByEqt`
  );
};

export const getTopatrolByEqt = async id => {
  return GET(
    `/imom-business-patrol/w/patrolTasks/${id}/listTopatrolByEqt?isNow=true&isSort=true`
  );
};

export const submitPatrolTask = async (data = {}) => {
  return POST('/imom-business-patrol/w/patrolTasks/pda/submitTask', data);
};

export const getRealTimeByObjParam = async (data = []) => {
  return POST('/imom-business-datacenter/w/fetchData/realTimeByObjParam', data);
};

export const uploadPatrolTaskAttachment = async (params = {}) => {
  return UPLOAD(
    '/file/leapower-oss/upload/imom-business-patrol/opPatrolTask?',
    params,
    {
      timeout: 120000,
      hideLoading: true,
      header: {
        'terminal-type': 'OPEX',
        'X-Requested-With': 'XMLHttpRequest',
      },
    }
  );
};
