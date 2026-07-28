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

/** 进厂品质 mock：样品号分组 + 表尾统计值（正式由接口返回） */
export function buildMockIncomingQualityRows(sampleType = 'coal') {
  if (sampleType === 'limestone') {
    return [
      {
        inspectStatus: '已检',
        inTime: '2026-07-10 08:12',
        outTime: '2026-07-10 09:01',
        sampleNo: 'S201',
        materialName: '石灰石',
        children: [
          {
            id: 'lq-1-1',
            supplier: '矿山A',
            transportNo: 'T9001',
            netWeight: 32,
            deductWeight: 0.2,
            finalWeight: 31.8,
            cao: 52.1,
            sio2: 3.2,
            fe2o3: 0.4,
            loss: 41.2,
            moisture: 0.8,
          },
          {
            id: 'lq-1-2',
            supplier: '矿山B',
            transportNo: 'T9002',
            netWeight: 28,
            deductWeight: 0.1,
            finalWeight: 27.9,
            cao: 51.8,
            sio2: 3.5,
            fe2o3: 0.5,
            loss: 40.9,
            moisture: 0.9,
          },
        ],
      },
    ];
  }

  if (sampleType === 'gypsum') {
    return [
      {
        inspectStatus: '待检',
        inTime: '2026-07-11 14:20',
        outTime: '2026-07-11 15:00',
        sampleNo: 'G301',
        materialName: '石膏',
        children: [
          {
            id: 'gq-1-1',
            supplier: '供应商C',
            transportNo: 'G110',
            netWeight: 18,
            deductWeight: 0,
            finalWeight: 18,
            so3: 42.5,
            h2o: 19.1,
            cl: 0.02,
          },
        ],
      },
    ];
  }

  // 默认原煤：同样品号 3 车明细
  return [
    {
      inspectStatus: '待取样',
      inTime: '2026-07-09 10:00',
      outTime: '2026-07-09 11:30',
      sampleNo: 'A123',
      materialName: '原煤',
      children: [
        {
          id: 'cq-1-1',
          supplier: '公司a',
          transportNo: 'PD2315',
          netWeight: 1,
          deductWeight: 0,
          finalWeight: 1,
          mad: 1.2,
          mar: 2.1,
          ad: 8.5,
          aar: 9.1,
          std: 0.6,
          star: 0.7,
        },
        {
          id: 'cq-1-2',
          supplier: '公司b',
          transportNo: 'PD2316',
          netWeight: 2,
          deductWeight: 0.1,
          finalWeight: 1.9,
          mad: 1.3,
          mar: 2.0,
          ad: 8.2,
          aar: 8.9,
          std: 0.5,
          star: 0.6,
        },
        {
          id: 'cq-1-3',
          supplier: '公司a',
          transportNo: 'PD2317',
          netWeight: 1.5,
          deductWeight: 0,
          finalWeight: 1.5,
          mad: 1.1,
          mar: 1.9,
          ad: 8.8,
          aar: 9.3,
          std: 0.7,
          star: 0.8,
        },
      ],
    },
    {
      inspectStatus: '已检',
      inTime: '2026-07-08 09:00',
      outTime: '2026-07-08 10:20',
      sampleNo: 'A124',
      materialName: '原煤',
      children: [
        {
          id: 'cq-2-1',
          supplier: '公司c',
          transportNo: 'PD2401',
          netWeight: 3,
          deductWeight: 0.2,
          finalWeight: 2.8,
          mad: 1.0,
          mar: 1.8,
          ad: 7.9,
          aar: 8.4,
          std: 0.4,
          star: 0.5,
        },
      ],
    },
  ];
}

/** 重量三列字段（合计 / 最大 / 最小等均只填这三列，动态品质列不填） */
const INCOMING_WEIGHT_KEYS = ['netWeight', 'deductWeight', 'finalWeight'];

/** 合计行：汇总净重 / 扣重 / 最终重量 */
function sumIncomingWeightCols(groups) {
  const sum = { netWeight: 0, deductWeight: 0, finalWeight: 0 };
  (groups || []).forEach(group => {
    const list = group.children?.length ? group.children : [group];
    list.forEach(row => {
      INCOMING_WEIGHT_KEYS.forEach(key => {
        sum[key] += Number(row[key]) || 0;
      });
    });
  });
  // 避免 0.1+0.2 浮点尾巴
  INCOMING_WEIGHT_KEYS.forEach(key => {
    sum[key] = Math.round(sum[key] * 1000) / 1000;
  });
  console.log(sum)
  return sum;
}

/**
 * 进厂品质表尾统计 mock，有几行前端写死，数据正式由接口算好返回
 * 页面再经 buildIncomingQualityFooterRows 对齐成 cells
 * - 合计行重量列在对齐时显示「合计」文案
 * - 其它行：只填净重、扣重、最终重量；动态品质列不填
 */
export function buildMockIncomingQualityFooterStats(rows) {
  return [
    {
      key: 'sum',
      label: '合计',
      values: sumIncomingWeightCols(rows),
    },
    {
      key: 'max',
      label: '最大值',
      values: { netWeight: 3, deductWeight: 0.2, finalWeight: 2.8 },
    },
    {
      key: 'min',
      label: '最小值',
      values: { netWeight: 1, deductWeight: 0, finalWeight: 1 },
    },
    {
      key: 'avg',
      label: '平均值',
      values: { netWeight: 1.875, deductWeight: 0.075, finalWeight: 1.8 },
    },
    {
      key: 'std',
      label: '标准偏差',
      values: { netWeight: 0.75, deductWeight: 0.08, finalWeight: 0.7 },
    },
    {
      key: 'pass',
      label: '合格率',
      values: { netWeight: '100%', deductWeight: '100%', finalWeight: '100%' },
    },
  ];
}

/** @deprecated 使用 buildMockIncomingQualityFooterStats */
export function buildMockIncomingQualityFooter(rows) {
  return buildMockIncomingQualityFooterStats(rows);
}

/** 生产品质 mock 行（样品号分组） */
export function buildMockProductionQualityRows(productType = 'clinker') {
  if (productType === 'cement') {
    return [
      {
        lineName: '水泥磨1',
        shiftName: '甲班',
        productName: 'P.O42.5',
        sampleNo: 'C101',
        children: [
          {
            id: 'pq-c-1',
            inspectTime: '2026-07-12 08:00',
            inspector: '张三',
            item1: 22.5,
            item2: 48.2,
            item3: 2.1,
            item4: 350,
          },
          {
            id: 'pq-c-2',
            inspectTime: '2026-07-12 14:00',
            inspector: '李四',
            item1: 23.1,
            item2: 49.0,
            item3: 2.0,
            item4: 355,
          },
        ],
      },
    ];
  }

  return [
    {
      lineName: '窑系统',
      shiftName: '甲班',
      productName: '熟料',
      sampleNo: 'A123',
      children: [
        {
          id: 'pq-1-1',
          inspectTime: '2026-07-12 08:10',
          inspector: '王五',
          item1: 1.2,
          item2: 2.3,
          item3: 3.1,
          item4: 4.0,
          item5: 5.2,
          item6: 6.1,
        },
        {
          id: 'pq-1-2',
          inspectTime: '2026-07-12 12:10',
          inspector: '赵六',
          item1: 1.3,
          item2: 2.1,
          item3: 3.0,
          item4: 4.2,
          item5: 5.0,
          item6: 6.3,
        },
        {
          id: 'pq-1-3',
          inspectTime: '2026-07-12 16:10',
          inspector: '钱七',
          item1: 1.1,
          item2: 2.4,
          item3: 3.2,
          item4: 3.9,
          item5: 5.1,
          item6: 6.0,
        },
      ],
    },
  ];
}

/**
 * 生产品质表尾统计 mock：数值落在动态项目列
 * 页面再经 buildProductionQualityFooterRows 对齐（空白 rowspan + 标签 + 动态值）
 */
export function buildMockProductionQualityFooterStats(productType = 'clinker') {
  if (productType === 'cement') {
    return [
      {
        key: 'max',
        label: '最大值',
        values: { item1: 23.1, item2: 49.0, item3: 2.1, item4: 355 },
      },
      {
        key: 'min',
        label: '最小值',
        values: { item1: 22.5, item2: 48.2, item3: 2.0, item4: 350 },
      },
      {
        key: 'avg',
        label: '平均值',
        values: { item1: 22.8, item2: 48.6, item3: 2.05, item4: 352.5 },
      },
      {
        key: 'std',
        label: '标准偏差',
        values: { item1: 0.3, item2: 0.4, item3: 0.05, item4: 2.5 },
      },
    ];
  }

  return [
    {
      key: 'max',
      label: '最大值',
      values: {
        item1: 1.3,
        item2: 2.4,
        item3: 3.2,
        item4: 4.2,
        item5: 5.2,
        item6: 6.3,
      },
    },
    {
      key: 'min',
      label: '最小值',
      values: {
        item1: 1.1,
        item2: 2.1,
        item3: 3.0,
        item4: 3.9,
        item5: 5.0,
        item6: 6.0,
      },
    },
    {
      key: 'avg',
      label: '平均值',
      values: {
        item1: 1.2,
        item2: 2.27,
        item3: 3.1,
        item4: 4.03,
        item5: 5.1,
        item6: 6.13,
      },
    },
    {
      key: 'std',
      label: '标准偏差',
      values: {
        item1: 0.1,
        item2: 0.15,
        item3: 0.1,
        item4: 0.15,
        item5: 0.1,
        item6: 0.15,
      },
    },
  ];
}
