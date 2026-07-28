/**
 * 全厂综合用电统计：表尾对齐
 * - 单位列：colspan 1，「总计」
 * - 项目名称 / 产量 / 运行时间 / 台时：固定「/」
 * - 用电量 / 辅助用电量：取后端 footerStats.values
 */

/** 左侧标签占列数（仅单位列） */
export const PLANT_ELECTRICITY_FOOTER_LABEL_COLSPAN = 1;

/** 中间占位列（显示 /） */
export const PLANT_ELECTRICITY_FOOTER_SLASH_NAMES = [
  'itemName',
  'output',
  'runTime',
  'unitHour',
];

/** 后端算好的电量列 */
export const PLANT_ELECTRICITY_FOOTER_VALUE_NAMES = [
  'powerKwh',
  'auxPowerKwh',
];

function cellText(value) {
  if (value === null || value === undefined) {
    return '';
  }
  return value;
}

/**
 * stats: [{ key, label, values }]
 * → footerRows.cells（表组件傻渲染）
 */
export function buildPlantElectricityFooterRows(stats) {
  const list = stats || [];
  const labelColspan = PLANT_ELECTRICITY_FOOTER_LABEL_COLSPAN;
  const slashNames = PLANT_ELECTRICITY_FOOTER_SLASH_NAMES;
  const valueNames = PLANT_ELECTRICITY_FOOTER_VALUE_NAMES;

  return list.map(row => {
    const values = row.values || {};
    const cells = [
      {
        colspan: labelColspan,
        text: row.label || '总计',
        align: 'center',
      },
    ];

    slashNames.forEach(() => {
      cells.push({
        text: '/',
        align: 'center',
      });
    });

    valueNames.forEach(name => {
      cells.push({
        text: cellText(values[name]),
        align: 'right',
      });
    });

    return {
      key: row.key || row.label || 'total',
      cells,
    };
  });
}
