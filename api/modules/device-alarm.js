import { GET, POST } from '../service.js';

export const getDeviceAlarmStats = async (data = {}) => {
  return POST('/imom-business-equipment/w/deviceAlarm/statistics', data);
};

export const getDeviceAlarmList = async (data = {}) => {
  return POST('/imom-business-equipment/w/deviceAlarm/page', data);
};

export const getDeviceAlarmDetail = async id => {
  return GET(`/imom-business-equipment/w/deviceAlarm/${id}/get`);
};

export const submitDeviceAlarmProcess = async (id, data = {}) => {
  return POST(`/imom-business-equipment/w/deviceAlarm/${id}/process`, data);
};
