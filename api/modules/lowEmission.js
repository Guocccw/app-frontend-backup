import { POST } from '../service.js'

const LOW_EMISSION_SERVICE = '/imom-low-emission'
const UNORGANIZED_EQUIPMENT_PATH = `${LOW_EMISSION_SERVICE}/w/unorg/equipment`

// Unorganized emission equipment list
export const getUnorganizedEquipmentList = async params =>
    await POST(`${UNORGANIZED_EQUIPMENT_PATH}/pageList`, params)

// Unorganized emission group trend
export const getUnorganizedEquipmentTrendData = async params =>
    await POST(`${UNORGANIZED_EQUIPMENT_PATH}/getEqtGroupTrendData`, params)
