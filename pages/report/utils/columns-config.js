/**
 * 报表页写死列配置（根据焊盘原型确定列配置，每页一套，按需在此追加导出）
 *
 * 列顺序按产品表头从左到右配置；叶子列 name 与后端字段对齐。
 *
 * 单列字段说明：
 * - name   叶子列必填，对应 dataSource / 展平行上的字段名，供 tbody 取值，需要匹配后端字段
 * - title  表头展示文案
 * - width  列宽（数字，缺省按工具内默认）
 * - align  对齐，缺省 right；首列等常用 left
 * - children 有则双层表头：父级只写 title（可 align），子项为叶子列；父级不要写 merge
 * - merge  控制tbody是否为合并行，为true表示该列在tbody需要合并行；
 * - type   如 'rate' 时展示追加 %（见 formatCellValue），后期可以弄一套映射
 * - hidePercent  type 为 rate 时为 true 则不加 %
 */

/** 巡检计划宽表：merge 列与人员明细列分离 */
export const INSPECTION_REPORT_COLUMNS = [
  {
    name: 'planName',
    title: '巡检计划',
    width: 150,
    align: 'left',
    merge: true,
  },
  {
    name: 'equipmentCount',
    title: '设备数量',
    width: 80,
    merge: true,
  },
  {
    title: '计划巡检数量',
    align: 'center',
    children: [
      { name: 'planTaskCount', title: '任务总数', width: 90, merge: true },
      { name: 'planSubItemCount', title: '巡检子项总数量', width: 120, merge: true },
    ],
  },
  {
    title: '漏检',
    align: 'center',
    children: [
      { name: 'missTaskCount', title: '漏检任务数量', width: 100, merge: true },
      {
        name: 'missTaskRate',
        title: '漏检任务占比',
        width: 100,
        type: 'rate',
        merge: true,
      },
    ],
  },
  {
    name: 'inspectorName',
    title: '巡检人员',
    width: 90,
    align: 'left',
  },
  {
    title: '实际巡检数量',
    align: 'center',
    children: [
      { name: 'checkedTaskCount', title: '已检任务数量', width: 100 },
      {
        name: 'checkedTaskRate',
        title: '已检任务占比',
        width: 100,
        type: 'rate',
      },
    ],
  },
  {
    title: '巡检结果',
    align: 'center',
    children: [
      { name: 'normalTaskCount', title: '正常任务数量', width: 100 },
      {
        name: 'normalTaskRate',
        title: '正常任务占比',
        width: 100,
        type: 'rate',
      },
      { name: 'abnormalTaskCount', title: '异常任务数量', width: 100 },
      {
        name: 'abnormalTaskRate',
        title: '异常任务占比',
        width: 100,
        type: 'rate',
      },
    ],
  },
];
