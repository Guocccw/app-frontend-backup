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
 * - children 可多层嵌套：有几层就生成几级表头；仅叶子写 name；父级不要写 merge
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

/** 全厂生产日报：单层表头，工序列 merge 合并行 */
export const FACTORY_DAILY_COLUMNS = [
  { name: 'process', title: '工序', width: 100, align: 'center', merge: true },
  { name: 'indicator', title: '指标', width: 140, align: 'center' },
  { name: 'dayShift', title: '白班', width: 80, align: 'center' },
  { name: 'middleShift', title: '中班', width: 80, align: 'center' },
  { name: 'nightShift', title: '夜班', width: 80, align: 'center' },
  { name: 'dailyTotal', title: '日累计', width: 90, align: 'center' },
  { name: 'weeklyTotal', title: '周累计', width: 90, align: 'center' },
  { name: 'monthlyTotal', title: '月累计', width: 90, align: 'center' },
  { name: 'yearlyTotal', title: '年累计', width: 90, align: 'center' },
];

/** 生料工序指标报表：name 与 mock / 接口字段名一致 */
export const RAW_MATERIAL_COLUMNS = [
  { name: 'time', title: '时间', width: 100, align: 'center' },
  { name: 'feedAmount', title: '喂料量', width: 90, align: 'center' },
  { name: 'output', title: '产量', width: 90, align: 'center' },
  { name: 'hourlyOutput', title: '台时', width: 90, align: 'center' },
  { name: 'processPower', title: '工序电耗', width: 100, align: 'center' },
  {
    title: '1#原料磨',
    align: 'center',
    children: [
      { name: 'mill1_millPower', title: '磨机电耗', width: 90 },
      { name: 'mill1_fan', title: '循环风机电耗', width: 110 },
      { name: 'mill1_classifier', title: '选粉机电耗', width: 110 },
      { name: 'mill1_exhaustFan', title: '尾排风机电耗', width: 110 },
      { name: 'mill1_rate', title: '有效运转率', width: 100, type: 'rate' },
    ],
  },
];


/** 熟料工序报表：name 与 mock / 接口字段名一致，联调后按后端改 name */
export const CLINKER_COLUMNS = [
  { name: 'time', title: '时间', width: 100, align: 'center' },
  { name: 'output', title: '产量', width: 90, align: 'center' },
  { name: 'hourlyOutput', title: '台时', width: 90, align: 'center' },
  { name: 'processPower', title: '工序电耗', width: 100, align: 'center' },
  { name: 'standardCoal', title: '标准煤耗', width: 100, align: 'center' },
  { name: 'powerPerTon', title: '吨熟料发电量', width: 110, align: 'center' },
  {
    title: '窑系统',
    align: 'center',
    children: [
      { name: 'kiln_mainPower', title: '窑主机电耗', width: 100 },
      { name: 'kiln_fan1Power', title: '1#高温风机电耗', width: 110 },
      { name: 'kiln_fan2Power', title: '2#高温风机电耗', width: 110 },
      { name: 'kiln_headFanPower', title: '窑头排风机电耗', width: 110 },
      { name: 'kiln_coolerPower', title: '篦冷机本体电耗', width: 110 },
      { name: 'kiln_rate', title: '有效运转率', width: 100, type: 'rate' },
    ],
  },
  {
    title: '1#煤磨',
    align: 'center',
    children: [
      { name: 'mill1_output', title: '产量', width: 90 },
      { name: 'mill1_hourlyOutput', title: '台时', width: 90 },
      { name: 'mill1_mainPower', title: '主机电耗', width: 90 },
      { name: 'mill1_fanPower', title: '排风机电耗', width: 100 },
    ],
  },
  {
    title: '2#煤磨',
    align: 'center',
    children: [
      { name: 'mill2_output', title: '产量', width: 90 },
      { name: 'mill2_hourlyOutput', title: '台时', width: 90 },
      { name: 'mill2_mainPower', title: '主机电耗', width: 90 },
      { name: 'mill2_fanPower', title: '排风机电耗', width: 100 },
    ],
  },
];




/** 进厂品质：左侧固定列（样品号等 merge 字段挂父节点） */
export const INCOMING_QUALITY_FIXED_COLUMNS = [
  { name: 'inspectStatus', title: '检验状态', width: 90, align: 'left', merge: true },
  { name: 'inTime', title: '进厂时间', width: 120, merge: true },
  { name: 'outTime', title: '出厂时间', width: 120, merge: true },
  { name: 'sampleNo', title: '样品编号', width: 90, align: 'left', merge: true },
  { name: 'materialName', title: '材料名称', width: 90, align: 'left', merge: true },
  { name: 'supplier', title: '供应商', width: 100, align: 'left' },
  { name: 'transportNo', title: '运输编号', width: 100, align: 'left' },
  { name: 'netWeight', title: '净重', width: 70 },
  { name: 'deductWeight', title: '扣重', width: 70 },
  { name: 'finalWeight', title: '最终重量', width: 80 },
];

/** 样品类型对应的右侧三级品质列（mock，正式由接口替换整段） */
export const INCOMING_QUALITY_DYNAMIC_COLUMNS = {
  coal: [
    {
      title: '品质指标',
      align: 'center',
      children: [
        {
          title: '水分',
          align: 'center',
          children: [
            { name: 'mad', title: 'Mad', width: 70 },
            { name: 'mar', title: 'Mar', width: 70 },
          ],
        },
        {
          title: '灰分',
          align: 'center',
          children: [
            { name: 'ad', title: 'Ad', width: 70 },
            { name: 'aar', title: 'Aar', width: 70 },
          ],
        },
        {
          title: '硫分',
          align: 'center',
          children: [
            { name: 'std', title: 'St,d', width: 70 },
            { name: 'star', title: 'St,ar', width: 70 },
          ],
        },
      ],
    },
  ],
  limestone: [
    {
      title: '品质指标',
      align: 'center',
      children: [
        {
          title: '化学成分',
          align: 'center',
          children: [
            { name: 'cao', title: 'CaO', width: 70 },
            { name: 'sio2', title: 'SiO2', width: 70 },
            { name: 'fe2o3', title: 'Fe2O3', width: 70 },
          ],
        },
        {
          title: '其他',
          align: 'center',
          children: [
            { name: 'loss', title: '烧失量', width: 80 },
            { name: 'moisture', title: '水分', width: 70 },
          ],
        },
      ],
    },
  ],
  gypsum: [
    {
      title: '品质指标',
      align: 'center',
      children: [
        {
          title: '成分',
          align: 'center',
          children: [
            { name: 'so3', title: 'SO3', width: 70 },
            { name: 'h2o', title: '结晶水', width: 80 },
            { name: 'cl', title: 'Cl', width: 70 },
          ],
        },
      ],
    },
  ],
};

/** 固定列 + 样品类型动态列 */
export function buildIncomingQualityColumns(sampleType) {
  const dynamic = INCOMING_QUALITY_DYNAMIC_COLUMNS[sampleType] || INCOMING_QUALITY_DYNAMIC_COLUMNS.coal;
  return [...INCOMING_QUALITY_FIXED_COLUMNS, ...dynamic];
}

/** 生产品质：左侧 6 叶（表尾空白 4 + 标签 2）+ 右侧动态项目 */
export const PRODUCTION_QUALITY_FIXED_COLUMNS = [
  { name: 'lineName', title: '产线', width: 90, align: 'left', merge: true },
  { name: 'shiftName', title: '班次', width: 70, merge: true },
  { name: 'productName', title: '品种', width: 90, align: 'left', merge: true },
  { name: 'sampleNo', title: '样品编号', width: 90, align: 'left', merge: true },
  { name: 'inspectTime', title: '检验时间', width: 120 },
  { name: 'inspector', title: '检验人', width: 80, align: 'left' },
];

/** 生产品质动态三级列（本地兜底；正式由列表接口 dynamicColumns 替换） */
export const PRODUCTION_QUALITY_DYNAMIC_COLUMNS = {
  clinker: [
    {
      title: '品质指标',
      align: 'center',
      children: [
        {
          title: '化学成分',
          align: 'center',
          children: [
            { name: 'item1', title: 'f-CaO', width: 70 },
            { name: 'item2', title: 'KH', width: 70 },
          ],
        },
        {
          title: '率值',
          align: 'center',
          children: [
            { name: 'item3', title: 'SM', width: 70 },
            { name: 'item4', title: 'IM', width: 70 },
          ],
        },
        {
          title: '物理性能',
          align: 'center',
          children: [
            { name: 'item5', title: '升重', width: 70 },
            { name: 'item6', title: '粒度', width: 70 },
          ],
        },
      ],
    },
  ],
  cement: [
    {
      title: '品质指标',
      align: 'center',
      children: [
        {
          title: '强度',
          align: 'center',
          children: [
            { name: 'item1', title: '3d抗压', width: 80 },
            { name: 'item2', title: '28d抗压', width: 80 },
          ],
        },
        {
          title: '物理性能',
          align: 'center',
          children: [
            { name: 'item3', title: '细度', width: 70 },
            { name: 'item4', title: '比表', width: 70 },
          ],
        },
      ],
    },
  ],
};

export function buildProductionQualityColumns(productType) {
  const dynamic =
    PRODUCTION_QUALITY_DYNAMIC_COLUMNS[productType] ||
    PRODUCTION_QUALITY_DYNAMIC_COLUMNS.clinker;
  return [...PRODUCTION_QUALITY_FIXED_COLUMNS, ...dynamic];
}

/** 出场品质：左侧 6 叶（表尾空白 5 + 标签 1）+ 右侧动态项目 */
export const OUTGOING_QUALITY_FIXED_COLUMNS = [
  { name: 'outDate', title: '出厂日期', width: 110 },
  { name: 'sampleNo', title: '样品编号', width: 90, align: 'left' },
  { name: 'prodDate', title: '生产日期', width: 110 },
  { name: 'inspectTime', title: '检验时间', width: 120 },
  { name: 'inspector', title: '检验人', width: 80, align: 'left' },
  { name: 'warehouseType', title: '库别', width: 80, align: 'left' },
];

/** 全厂综合用电统计：固定 7 列，无动态列；单位列 merge */
export const PLANT_ELECTRICITY_COLUMNS = [
  { name: 'unitName', title: '单位', width: 100, align: 'center', merge: true },
  { name: 'itemName', title: '项目名称', width: 100, align: 'center' },
  { name: 'output', title: '产量', width: 80 },
  { name: 'runTime', title: '运行时间', width: 90 },
  { name: 'unitHour', title: '台时', width: 80 },
  { name: 'powerKwh', title: '用电量(kWh)', width: 110 },
  { name: 'auxPowerKwh', title: '辅助用电量(kWh)', width: 130 },
];

/** 峰尖谷平子列：title 可重复，叶子 name 按指标前缀保证唯一 */
function buildTouChildren(prefix) {
  return [
    { name: `${prefix}Jian`, title: '尖', width: 70 },
    { name: `${prefix}Feng`, title: '峰', width: 70 },
    { name: `${prefix}Gu`, title: '谷', width: 70 },
    { name: `${prefix}Ping`, title: '平', width: 70 },
    { name: `${prefix}Total`, title: '合计', width: 80 },
  ];
}

/** 峰尖谷平用电统计：本地固定列（无动态列）；单位列 merge */
export const PEAK_VALLEY_ELECTRICITY_COLUMNS = [
  { name: 'unitName', title: '单位', width: 100, align: 'center', merge: true },
  { name: 'itemName', title: '项目名称', width: 100, align: 'center' },
  {
    title: '产量',
    align: 'center',
    children: buildTouChildren('output'),
  },
  {
    title: '运转时间',
    align: 'center',
    children: buildTouChildren('run'),
  },
  {
    title: '运转率(%)',
    align: 'center',
    children: buildTouChildren('rate'),
  },
  {
    title: '用电量(kWh)',
    align: 'center',
    children: buildTouChildren('power'),
  },
  {
    title: '用电占比(%)',
    align: 'center',
    children: buildTouChildren('ratio'),
  },
];

/** 水泥工序生产报表：name 与 mock / 接口字段名一致，联调后按后端改 name */
export const CEMENT_REPORT_COLUMNS = [
  { name: 'time', title: '时间', width: 100, align: 'center' },
  { name: 'output', title: '产量', width: 90, align: 'center' },
  { name: 'hourlyOutput', title: '台时', width: 90, align: 'center' },
  { name: 'processPower', title: '工序电耗', width: 100, align: 'center' },
  {
    title: '1#水泥磨',
    align: 'center',
    children: [
      { name: 'mill1_output', title: '产量', width: 90 },
      { name: 'mill1_hourlyOutput', title: '台时', width: 90 },
      { name: 'mill1_mainPower', title: '磨主机电耗', width: 100 },
      { name: 'mill1_elevatorPower', title: '斗提电耗', width: 90 },
      { name: 'mill1_fanPower', title: '排风机电耗', width: 100 },
      { name: 'mill1_classifierPower', title: '选粉机电耗', width: 100 },
      { name: 'mill1_rate', title: '有效运转率', width: 100, type: 'rate' },
    ],
  },
];
