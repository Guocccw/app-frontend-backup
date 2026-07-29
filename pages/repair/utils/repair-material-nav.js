/** 选择物料页回传：维修项目弹窗 / 待执行列表消费 */
export const MATERIAL_SELECTION_KEY = 'repairTaskMaterialSelection';

/** 新增物料成功后回传选择页，再自动回填当前物料行 */
export const MATERIAL_CREATED_KEY = 'repairCreatedMaterial';

export const formatMaterialLabel = item => {
  const code = item?.code || '';
  const name = item?.name || '';
  if (code && name) {
    return `【${code}】${name}`;
  }
  return code || name || '';
};
