import { POST } from '../service.js'

const LOW_EMISSION_SERVICE = '/imom-low-emission'
const UNORGANIZED_EQUIPMENT_PATH = `${LOW_EMISSION_SERVICE}/w/unorg/equipment`
const ORGANIZED_EQUIPMENT_CONFIG_PATH = `${LOW_EMISSION_SERVICE}/w/org/equipmentConfig`
const UNORGANIZED_EQUIPMENT_HISTORY_PATH = `${LOW_EMISSION_SERVICE}/w/unorg/equipmentHistory`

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
  // 进出厂数据
  export const getAccessControllist = async params =>
    await POST(`${LOW_EMISSION_SERVICE}/w/cleanTransportation/searchPostAccessControl`, params)
  
  
