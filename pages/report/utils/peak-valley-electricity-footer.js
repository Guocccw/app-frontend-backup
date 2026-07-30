/**
 * 峰尖谷平用电：表尾对齐（页面私有）
 * - 标签区：单位 + 项目名称合并，「合计」
 * - 数值区：各尖峰谷平合计列取后端 footerStats.values
 * - 无值时与全厂用电一致，显示 /
 */

/** 左侧标签占叶子列数（单位 + 项目名称） */
export const PEAK_VALLEY_FOOTER_LABEL_COLSPAN = 2;

/** 表尾数值列（与 columns 叶子 name 一致，顺序固定） */
export const PEAK_VALLEY_FOOTER_VALUE_NAMES = [
  'outputJian',
  'outputFeng',
  'outputGu',
  'outputPing',
  'outputTotal',
  'runJian',
  'runFeng',
  'runGu',
  'runPing',
  'runTotal',
  'rateJian',
  'rateFeng',
  'rateGu',
  'ratePing',
  'rateTotal',
  'powerJian',
  'powerFeng',
  'powerGu',
  'powerPing',
  'powerTotal',
  'ratioJian',
  'ratioFeng',
  'ratioGu',
  'ratioPing',
  'ratioTotal',
];

function cellText(value) {
  if (value === null || value === undefined || value === '') {
    return '/';
  }
  return value;
}

/**
 * stats: [{ key, label, values }]
 * → footerRows.cells（表组件傻渲染）
 */
export function buildPeakValleyElectricityFooterRows(stats) {
  const list = stats || [];
  const labelColspan = PEAK_VALLEY_FOOTER_LABEL_COLSPAN;
  const valueNames = PEAK_VALLEY_FOOTER_VALUE_NAMES;

  return list.map(row => {
    const values = row.values || {};
    const cells = [
      {
        colspan: labelColspan,
        text: row.label || '合计',
        align: 'center',
      },
    ];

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
