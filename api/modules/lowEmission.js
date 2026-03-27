import { GET, POST } from '../service.js'

const LOW_EMISSION_SERVICE = '/imom-low-emission'
const UNORGANIZED_EQUIPMENT_PATH = `${LOW_EMISSION_SERVICE}/w/unorg/equipment`
const ORGANIZED_EQUIPMENT_CONFIG_PATH = `${LOW_EMISSION_SERVICE}/w/org/equipmentConfig`
const UNORGANIZED_EQUIPMENT_HISTORY_PATH = `${LOW_EMISSION_SERVICE}/w/unorg/equipmentHistory`
const CAMERA_PATH = '/leapower-user/w/leCamera'
const CAMERA_STATUS_PATH = `${LOW_EMISSION_SERVICE}/w/leCamera`

// Unorganized emission equipment list
export const getUnorganizedEquipmentList = async params =>
    await POST(`${UNORGANIZED_EQUIPMENT_PATH}/pageList`, params)

// Unorganized emission group trend
export const getUnorganizedEquipmentTrendData = async params =>
    await POST(`${UNORGANIZED_EQUIPMENT_PATH}/getEqtGroupTrendData`, params)

// Organized emission tree data
export const getOrganizedTreeData = async params =>
    await POST(`${ORGANIZED_EQUIPMENT_CONFIG_PATH}/getTreeData`, params)

// Organized emission trend data
export const getOrganizedTrendData = async params =>
    await POST(`${UNORGANIZED_EQUIPMENT_HISTORY_PATH}/history`, params)

// 分组统计门禁台账记录
export const getGroupForAccessControl = async params =>
    await POST(`${LOW_EMISSION_SERVICE}/w/cleanTransportation/selectGroupForAccessControl`, params)

// 清洁车辆数分组统计
export const getCleanVehicleGroup = async params =>
    await POST(`${LOW_EMISSION_SERVICE}/w/cleanVehicle/selectCleanVehicleGroup`, params)

// 清洁车辆作业次数统计
export const getCleanWorkCount = async params =>
    await POST(`${LOW_EMISSION_SERVICE}/w/cleanVehicle/selectCleanWorkCount`, params)

// 清洁车辆作业次数日均统计
export const getWorkDayAvgCount = async params =>
    await POST(`${LOW_EMISSION_SERVICE}/w/cleanVehicle/selectCleanWorkDayAvgCount`, params)

// 报警记录统计
export const getAlarmRecordDashboard = async params =>
    await POST(`${LOW_EMISSION_SERVICE}/w/group/alarmRecord/dashboardAlarm`, params)
  // 进出厂数据
export const getAccessControllist = async params =>
    await POST(`${LOW_EMISSION_SERVICE}/w/cleanTransportation/searchPostAccessControl`, params)

// Camera tree list by group
export const getCameraTree = async params =>
    await POST(`${CAMERA_PATH}/searchByCameraGroup`, params)

// Camera online status XML
export const getCameraStatus = async (params, settings = {}) =>
    await POST(`${CAMERA_STATUS_PATH}/getChannelsStatus`, params, {
        rawText: true,
        ...settings,
    })

// Camera detail
export const getCameraDetail = async params =>
    await GET(
        `${CAMERA_PATH}/${typeof params === 'object' ? params?.id : params}/get`,
        {},
        params?.settings
    )
  
  
