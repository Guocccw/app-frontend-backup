import { GET, POST } from '../service.js';

const OPEX_REQUEST_SETTINGS = {
  ContentType: 'application/json;charset=UTF-8',
  header: {
    'Terminal-Type': 'OPEX',
  },
};

/**
 * 查询报警事件列表（移动端）。
 * 文档：/imom-business-equipment/w/alarmEvents/getAlarmEventList
 */
export const getAlarmEventList = async (data = {}) => {
  return POST('/imom-business-equipment/w/alarmEvents/getAlarmEventList', data);
};

/**
 * 设备健康状态统计（用于设备报警顶部统计卡片）。
 * 文档：/imom-business-equipment/w/alarmEvents/{orgId}/statisticsHealthStatusInDiagOrOE
 */
export const getHealthStatusStats = async orgId => {
  return GET(`/imom-business-equipment/w/alarmEvents/${orgId}/statisticsHealthStatusInDiagOrOE`);
};

/**
 * 查询健康状态设备列表。
 * 文档：/imom-business-equipment/w/alarmEvents/healthStatusInDiagOrOEList
 */
export const getHealthStatusDeviceList = async (data = {}) => {
  return POST(
    '/imom-business-equipment/w/alarmEvents/healthStatusInDiagOrOEList',
    data,
    OPEX_REQUEST_SETTINGS
  );
};

/**
 * 查询故障列表。
 * 文档：/imom-business-equipment/w/faults
 */
export const getFaultList = async (data = {}) => {
  return POST('/imom-business-equipment/w/faults', data);
};

/**
 * 批量修改报警事件。
 * 文档：/imom-business-equipment/w/alarmEvents/batchUpdate
 */
export const batchUpdateAlarmEvents = async (data = []) => {
  return POST('/imom-business-equipment/w/alarmEvents/batchUpdate', data);
};

/**
 * 获取评估报警关联测点信息。
 * 文档：/imom-business-equipment/w/alarmEvents/{id}/getOePointInfo
 */
export const getAlarmEventPointInfo = async id => {
  return GET(`/imom-business-equipment/w/alarmEvents/${id}/getOePointInfo`);
};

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
