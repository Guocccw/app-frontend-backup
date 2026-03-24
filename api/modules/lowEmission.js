import { POST } from '../service.js'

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
  
  