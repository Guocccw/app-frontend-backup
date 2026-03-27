import { POST, GET } from '../service.js'

const LOW_EMISSION_SERVICE = '/imom-low-emission'
const UNORGANIZED_EQUIPMENT_PATH = `${LOW_EMISSION_SERVICE}/w/unorg/equipment`

// Unorganized emission equipment list
export const getUnorganizedEquipmentList = async params =>
    await POST(`${UNORGANIZED_EQUIPMENT_PATH}/pageList`, params)

// Unorganized emission group trend
export const getUnorganizedEquipmentTrendData = async params =>
    await POST(`${UNORGANIZED_EQUIPMENT_PATH}/getEqtGroupTrendData`, params)

// 分组统计门禁台账记录
export const getGroupForAccessControl = async params =>
    await POST(`${LOW_EMISSION_SERVICE}/w/cleanTransportation/selectGroupForAccessControl`, params)

// 进出厂数据
export const getAccessControllist = async params =>
    await POST(`${LOW_EMISSION_SERVICE}/w/cleanTransportation/searchPostAccessControl`, params)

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