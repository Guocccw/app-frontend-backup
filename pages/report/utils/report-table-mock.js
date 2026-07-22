/**
 * Demo mock：巡检宽表 dataSource
 * - 合并列在父节点，明细在 children（展平由 buildTableBodyRows 拷贝父字段）
 */

/** 默认查询区间（demo 日期控件初始值） */
export const MOCK_DEFAULT_START_DATE = '2026-06-01';
export const MOCK_DEFAULT_END_DATE = '2026-07-15';

/**
 * 巡检嵌套 tbody mock（对齐表样）
 * - 有人员：非空 children，合并列在父上
 * - 无人员：children 为 null / []，整组当作扁平行
 */
export function buildMockInspectionRows() {
  return [
    {
      planName: '水泥磨岗位巡检',
      equipmentCount: 24,
      planTaskCount: 459,
      planSubItemCount: 590,
      missTaskCount: 276,
      missTaskRate: 60.13,
      children: [
        {
          id: 'insp-a-1',
          inspectorName: '孟祥良',
          checkedTaskCount: 36,
          checkedTaskRate: 7.84,
          normalTaskCount: 36,
          normalTaskRate: 100,
          abnormalTaskCount: 0,
          abnormalTaskRate: 0,
        },
        {
          id: 'insp-a-2',
          inspectorName: '孔令鲁',
          checkedTaskCount: 38,
          checkedTaskRate: 8.28,
          normalTaskCount: 38,
          normalTaskRate: 100,
          abnormalTaskCount: 0,
          abnormalTaskRate: 0,
        },
        {
          id: 'insp-a-3',
          inspectorName: '刘耀聪',
          checkedTaskCount: 24,
          checkedTaskRate: 5.23,
          normalTaskCount: 24,
          normalTaskRate: 100,
          abnormalTaskCount: 0,
          abnormalTaskRate: 0,
        },
        {
          id: 'insp-a-4',
          inspectorName: '张开春',
          checkedTaskCount: 63,
          checkedTaskRate: 13.73,
          normalTaskCount: 63,
          normalTaskRate: 100,
          abnormalTaskCount: 0,
          abnormalTaskRate: 0,
        },
      ],
    },
    // 无巡检人员：children 为空，按扁平行渲染（空单元格补 0 / 空串）
    {
      id: 'insp-b',
      planName: '水泥磨散装人员巡检',
      equipmentCount: 3,
      planTaskCount: 30,
      planSubItemCount: 50,
      missTaskCount: 30,
      missTaskRate: 100,
      inspectorName: '',
      checkedTaskCount: 0,
      checkedTaskRate: 0,
      normalTaskCount: 0,
      normalTaskRate: 0,
      abnormalTaskCount: 0,
      abnormalTaskRate: 0,
      children: null,
    },
  ];
}
