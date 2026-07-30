/**
 * 质量管理驾驶舱 Mock 数据（高保真 UI 对齐设计稿）
 * 后续接真接口时仅替换 loadQualityCockpitPageData 实现即可。
 */

/** 工序阶段：进厂 / 生料 / 熟料 / 水泥 / 出厂 */
export const QUALITY_PROCESS_KEYS = [
  'incoming',
  'rawMeal',
  'clinker',
  'cement',
  'outgoing',
];

/** 工序状态：正常 / 异常 / 关注 / 选中态异常摘要 */
export const QUALITY_PROCESS_STATUS = {
  normal: 'normal',
  abnormal: 'abnormal',
  attention: 'attention',
};

/**
 * 各工序卡片配置
 * - status: 未选中时展示的状态徽标
 * - anomaly：选中且为异常时展示「原料异常 / N项」
 */
export const QUALITY_PROCESS_TABS = [
  {
    key: 'incoming',
    labelKey: 'cockpit.qualityProcessIncoming',
    status: QUALITY_PROCESS_STATUS.normal,
  },
  {
    key: 'rawMeal',
    labelKey: 'cockpit.qualityProcessRawMeal',
    status: QUALITY_PROCESS_STATUS.normal,
  },
  {
    key: 'clinker',
    labelKey: 'cockpit.qualityProcessClinker',
    status: QUALITY_PROCESS_STATUS.abnormal,
    anomalyLabelKey: 'cockpit.qualityAnomalyRawMaterial',
    anomalyCount: 2,
  },
  {
    key: 'cement',
    labelKey: 'cockpit.qualityProcessCement',
    status: QUALITY_PROCESS_STATUS.normal,
  },
  {
    key: 'outgoing',
    labelKey: 'cockpit.qualityProcessOutgoing',
    status: QUALITY_PROCESS_STATUS.normal,
  },
];

/** 生料磨切换 Tab（对齐 UI 稿 1# / 2#） */
export const QUALITY_RAW_MEAL_MILL_TABS = [
  { key: 'mill1', labelKey: 'cockpit.qualityTagRawMealMill1' },
  { key: 'mill2', labelKey: 'cockpit.qualityTagRawMealMill2' },
];

/**
 * 合格率 KPI：大卡（进厂/出厂）+ 小卡（生料/熟料/水泥）
 * slides：同一卡片可左右切换多规格（如出厂 P·O 42.5）
 */
export const QUALITY_RATE_CARDS = [
  {
    key: 'incoming',
    size: 'large',
    titleKey: 'cockpit.qualityRateIncoming',
    slides: [
      {
        value: '98.5%',
        trendDir: 'down',
        trendValue: '1.5%',
        weaknessKey: 'cockpit.qualityWeaknessCoalAsh',
      },
    ],
  },
  {
    key: 'outgoing',
    size: 'large',
    titleKey: 'cockpit.qualityRateOutgoing',
    slides: [
      {
        value: '98.5%',
        trendDir: 'down',
        trendValue: '1.5%',
        tagKey: 'cockpit.qualityTagPo425',
        weaknessKey: 'cockpit.qualityWeaknessFineness80',
      },
      {
        value: '97.2%',
        trendDir: 'up',
        trendValue: '0.8%',
        tagKey: 'cockpit.qualityTagPo525',
        weaknessKey: 'cockpit.qualityWeakness3dStrength',
      },
      {
        value: '99.1%',
        trendDir: 'down',
        trendValue: '0.3%',
        tagKey: 'cockpit.qualityTagPc325',
        weaknessKey: 'cockpit.qualityWeaknessFineness80',
      },
    ],
  },
  {
    key: 'rawMeal',
    size: 'small',
    titleKey: 'cockpit.qualityRateRawMeal',
    slides: [
      {
        value: '98.5%',
        trendDir: 'down',
        trendValue: '1.5%',
        tagKey: 'cockpit.qualityTagRawMealMill1',
        weaknessKey: 'cockpit.qualityWeakness28dStrength',
      },
      {
        value: '97.8%',
        trendDir: 'up',
        trendValue: '0.6%',
        tagKey: 'cockpit.qualityTagRawMealMill2',
        weaknessKey: 'cockpit.qualityWeakness28dStrength',
      },
    ],
  },
  {
    key: 'clinker',
    size: 'small',
    titleKey: 'cockpit.qualityRateClinker',
    slides: [
      {
        value: '98.5%',
        trendDir: 'down',
        trendValue: '1.5%',
        tagKey: 'cockpit.qualityTagRawMealMill',
        weaknessKey: 'cockpit.qualityWeaknessFineness80',
      },
    ],
  },
  {
    key: 'cement',
    size: 'small',
    titleKey: 'cockpit.qualityRateCement',
    slides: [
      {
        value: '98.5%',
        trendDir: 'up',
        trendValue: '1.5%',
        tagKey: 'cockpit.qualityTagRawMealMill',
        weaknessKey: 'cockpit.qualityWeakness3dStrength',
      },
      {
        value: '96.4%',
        trendDir: 'down',
        trendValue: '0.9%',
        tagKey: 'cockpit.qualityTagCementMill1',
        weaknessKey: 'cockpit.qualityWeakness3dStrength',
      },
    ],
  },
];

/** 各工序对应的品质指标合格率 */
export const QUALITY_INDICATORS_BY_PROCESS = {
  incoming: [
    {
      key: 'limestoneCao',
      labelKey: 'cockpit.qualityIndicatorLimestoneCao',
      value: '95%',
      status: 'pass',
    },
    {
      key: 'coalAsh',
      labelKey: 'cockpit.qualityIndicatorCoalAsh',
      value: '95%',
      status: 'pass',
    },
    {
      key: 'coalHeat',
      labelKey: 'cockpit.qualityIndicatorCoalHeat',
      value: '85%',
      status: 'abnormal',
    },
    {
      key: 'gypsumSo',
      labelKey: 'cockpit.qualityIndicatorGypsumSo',
      value: '95%',
      status: 'pass',
    },
    {
      key: 'blendMaterial',
      labelKey: 'cockpit.qualityIndicatorBlend',
      value: '95%',
      status: 'pass',
    },
  ],
  rawMeal: [
    {
      key: 'kh',
      labelKey: 'cockpit.qualityIndicatorKhRate',
      value: '95%',
      status: 'pass',
    },
    {
      key: 'sm',
      labelKey: 'cockpit.qualityIndicatorSmRate',
      value: '95%',
      status: 'pass',
    },
    {
      key: 'im',
      labelKey: 'cockpit.qualityIndicatorImRate',
      value: '95%',
      status: 'pass',
    },
    {
      key: 'fineness80',
      labelKey: 'cockpit.qualityIndicatorFineness80Rate',
      value: '95%',
      status: 'pass',
    },
    {
      key: 'fineness200',
      labelKey: 'cockpit.qualityIndicatorFineness200Rate',
      value: '95%',
      status: 'pass',
    },
    {
      key: 'moisture',
      labelKey: 'cockpit.qualityIndicatorMoistureRate',
      value: '95%',
      status: 'pass',
    },
  ],
  clinker: [
    {
      key: 'limestoneCao',
      labelKey: 'cockpit.qualityIndicatorLimestoneCao',
      value: '95%',
      status: 'pass',
    },
    {
      key: 'coalAsh',
      labelKey: 'cockpit.qualityIndicatorCoalAsh',
      value: '95%',
      status: 'pass',
    },
    {
      key: 'coalHeat',
      labelKey: 'cockpit.qualityIndicatorCoalHeat',
      value: '95%',
      status: 'pass',
    },
    {
      key: 'gypsumSo',
      labelKey: 'cockpit.qualityIndicatorGypsumSo3',
      value: '95%',
      status: 'pass',
    },
    {
      key: 'blendMaterial',
      labelKey: 'cockpit.qualityIndicatorBlend',
      value: '95%',
      status: 'pass',
    },
    {
      key: 'fineness80',
      labelKey: 'cockpit.qualityIndicatorFineness80',
      value: '95%',
      status: 'pass',
    },
  ],
  cement: [
    {
      key: 'so3',
      labelKey: 'cockpit.qualityIndicatorSo3Rate',
      value: '95%',
      status: 'pass',
    },
    {
      key: 'surfaceArea',
      labelKey: 'cockpit.qualityIndicatorSurfaceAreaRate',
      value: '95%',
      status: 'pass',
    },
    {
      key: 'strength3d',
      labelKey: 'cockpit.qualityIndicatorStrength3dRate',
      value: '95%',
      status: 'pass',
    },
  ],
  outgoing: [
    {
      key: 'strength28d',
      labelKey: 'cockpit.qualityIndicatorStrength28dReachRate',
      value: '95%',
      status: 'pass',
    },
    {
      key: 'settingTime',
      labelKey: 'cockpit.qualityIndicatorSettingTimeRate',
      value: '95%',
      status: 'pass',
    },
    {
      key: 'stability',
      labelKey: 'cockpit.qualityIndicatorStabilityRate',
      value: '95%',
      status: 'pass',
    },
    {
      key: 'so3',
      labelKey: 'cockpit.qualityIndicatorSo3Rate',
      value: '95%',
      status: 'pass',
    },
    {
      key: 'chloride',
      labelKey: 'cockpit.qualityIndicatorChlorideRate',
      value: '95%',
      status: 'pass',
    },
  ],
};

/** 生料日序类目（对齐 UI 稿 1～25） */
const RAW_MEAL_DAY_CATEGORIES = Array.from({ length: 25 }, (_, i) =>
  String(i + 1)
);

/** 生成带波动的演示序列，保证两磨差异可见 */
function buildWaveSeries(base, amp, phase = 0, len = 25) {
  return Array.from({ length: len }, (_, i) => {
    const wave =
      Math.sin((i + phase) * 0.55) * amp + Math.cos((i + phase) * 0.28) * (amp * 0.35);
    return Number((base + wave).toFixed(3));
  });
}

/**
 * 生料工序详情（按磨机）：品质指标 / 配比 / 三率值 / 细度 / SPC
 * 数值对齐 UI 稿演示，后续接真接口时按 millKey 替换即可。
 */
export const QUALITY_RAW_MEAL_BY_MILL = {
  mill1: {
    indicators: QUALITY_INDICATORS_BY_PROCESS.rawMeal,
    blend: {
      centerKey: 'limestone',
      centerLabelKey: 'cockpit.qualityBlendLimestone',
      centerPercent: '20%',
      segments: [
        {
          key: 'limestone',
          labelKey: 'cockpit.qualityBlendLimestone',
          value: 20,
          color: '#1d4ed8',
        },
        {
          key: 'clay',
          labelKey: 'cockpit.qualityBlendClay',
          value: 28,
          color: '#14b8a6',
        },
        {
          key: 'iron',
          labelKey: 'cockpit.qualityBlendIron',
          value: 18,
          color: '#8b5cf6',
        },
        {
          key: 'silica',
          labelKey: 'cockpit.qualityBlendSilica',
          value: 22,
          color: '#ff9a3e',
        },
        {
          key: 'other',
          labelKey: 'cockpit.qualityBlendOther',
          value: 12,
          color: '#94a3b8',
        },
      ],
    },
    threeRate: {
      categories: RAW_MEAL_DAY_CATEGORIES,
      sm: buildWaveSeries(1.35, 0.28, 0.2),
      kh: buildWaveSeries(1.15, 0.22, 1.1),
      im: buildWaveSeries(1.05, 0.18, 2.0),
      yMin: 0.8,
      yMax: 1.8,
    },
    fineness: {
      categories: RAW_MEAL_DAY_CATEGORIES,
      um80: buildWaveSeries(1.28, 0.22, 0.4),
      um200: buildWaveSeries(1.12, 0.18, 1.6),
      yMin: 0.8,
      yMax: 1.8,
    },
    spc: {
      metricKey: 'KH',
      cl: '1.235',
      ucl: '1.86',
      lcl: '0.609',
      sigma2: '0.209',
      categories: RAW_MEAL_DAY_CATEGORIES,
      series: buildWaveSeries(1.235, 0.32, 0.8),
      uclValue: 1.86,
      lclValue: 0.609,
      yMin: 0.8,
      yMax: 1.8,
    },
  },
  mill2: {
    indicators: [
      {
        key: 'kh',
        labelKey: 'cockpit.qualityIndicatorKhRate',
        value: '94%',
        status: 'pass',
      },
      {
        key: 'sm',
        labelKey: 'cockpit.qualityIndicatorSmRate',
        value: '96%',
        status: 'pass',
      },
      {
        key: 'im',
        labelKey: 'cockpit.qualityIndicatorImRate',
        value: '93%',
        status: 'pass',
      },
      {
        key: 'fineness80',
        labelKey: 'cockpit.qualityIndicatorFineness80Rate',
        value: '95%',
        status: 'pass',
      },
      {
        key: 'fineness200',
        labelKey: 'cockpit.qualityIndicatorFineness200Rate',
        value: '92%',
        status: 'attention',
      },
      {
        key: 'moisture',
        labelKey: 'cockpit.qualityIndicatorMoistureRate',
        value: '97%',
        status: 'pass',
      },
    ],
    blend: {
      centerKey: 'limestone',
      centerLabelKey: 'cockpit.qualityBlendLimestone',
      centerPercent: '22%',
      segments: [
        {
          key: 'limestone',
          labelKey: 'cockpit.qualityBlendLimestone',
          value: 22,
          color: '#1d4ed8',
        },
        {
          key: 'clay',
          labelKey: 'cockpit.qualityBlendClay',
          value: 26,
          color: '#14b8a6',
        },
        {
          key: 'iron',
          labelKey: 'cockpit.qualityBlendIron',
          value: 16,
          color: '#8b5cf6',
        },
        {
          key: 'silica',
          labelKey: 'cockpit.qualityBlendSilica',
          value: 24,
          color: '#ff9a3e',
        },
        {
          key: 'other',
          labelKey: 'cockpit.qualityBlendOther',
          value: 12,
          color: '#94a3b8',
        },
      ],
    },
    threeRate: {
      categories: RAW_MEAL_DAY_CATEGORIES,
      sm: buildWaveSeries(1.28, 0.26, 0.6),
      kh: buildWaveSeries(1.1, 0.2, 1.4),
      im: buildWaveSeries(1.0, 0.16, 2.3),
      yMin: 0.8,
      yMax: 1.8,
    },
    fineness: {
      categories: RAW_MEAL_DAY_CATEGORIES,
      um80: buildWaveSeries(1.22, 0.2, 0.9),
      um200: buildWaveSeries(1.05, 0.16, 1.9),
      yMin: 0.8,
      yMax: 1.8,
    },
    spc: {
      metricKey: 'KH',
      cl: '1.198',
      ucl: '1.78',
      lcl: '0.62',
      sigma2: '0.186',
      categories: RAW_MEAL_DAY_CATEGORIES,
      series: buildWaveSeries(1.198, 0.28, 1.2),
      uclValue: 1.78,
      lclValue: 0.62,
      yMin: 0.8,
      yMax: 1.8,
    },
  },
};

/** 熟料 SPC 指标切换 Tab（f-CaO / KH） */
export const QUALITY_CLINKER_SPC_TABS = [
  { key: 'fcao', labelKey: 'cockpit.qualityLegendFcao' },
  { key: 'kh', labelKey: 'cockpit.qualityLegendKh' },
];

/** 水泥工序磨机切换（UI 稿文案为 1#/2#生料磨；配比副标题仍用水泥磨名） */
export const QUALITY_CEMENT_MILL_TABS = [
  { key: 'mill1', labelKey: 'cockpit.qualityTagRawMealMill1' },
  { key: 'mill2', labelKey: 'cockpit.qualityTagRawMealMill2' },
];

/** 水泥品种 / 类别切换（对齐 UI 稿；润滑/维修复用设备驾驶舱同文案 key） */
export const QUALITY_CEMENT_GRADE_TABS = [
  { key: 'po425', labelKey: 'cockpit.qualityTagPo425' },
  { key: 'po425r', labelKey: 'cockpit.qualityTagPo425R' },
  { key: 'lubrication', labelKey: 'cockpit.equipmentTabLubrication' },
  { key: 'maintenance', labelKey: 'cockpit.equipmentTabMaintenance' },
];

/** 水泥品质趋势 / SPC 指标切换（比表 / SO₃） */
export const QUALITY_CEMENT_METRIC_TABS = [
  { key: 'surfaceArea', labelKey: 'cockpit.qualityLegendSurfaceArea' },
  { key: 'so3', labelKey: 'cockpit.qualityLegendSo3' },
];

/** 水泥 SPC 默认选中 SO₃，Tab 顺序与趋势卡相反，对齐 UI 稿 */
export const QUALITY_CEMENT_SPC_TABS = [
  { key: 'so3', labelKey: 'cockpit.qualityLegendSo3' },
  { key: 'surfaceArea', labelKey: 'cockpit.qualityLegendSurfaceArea' },
];

/** 水泥配比环图（与生料物料色板一致，便于视觉统一） */
function createCementBlend(centerPercent = '20%', limestone = 20) {
  const clay = 28;
  const iron = 18;
  const silica = 22;
  const other = Math.max(0, 100 - limestone - clay - iron - silica);
  return {
    centerKey: 'limestone',
    centerLabelKey: 'cockpit.qualityBlendLimestone',
    centerPercent,
    segments: [
      {
        key: 'limestone',
        labelKey: 'cockpit.qualityBlendLimestone',
        value: limestone,
        color: '#1d4ed8',
      },
      {
        key: 'clay',
        labelKey: 'cockpit.qualityBlendClay',
        value: clay,
        color: '#14b8a6',
      },
      {
        key: 'iron',
        labelKey: 'cockpit.qualityBlendIron',
        value: iron,
        color: '#8b5cf6',
      },
      {
        key: 'silica',
        labelKey: 'cockpit.qualityBlendSilica',
        value: silica,
        color: '#ff9a3e',
      },
      {
        key: 'other',
        labelKey: 'cockpit.qualityBlendOther',
        value: other,
        color: '#94a3b8',
      },
    ],
  };
}

/** 按磨机构造水泥详情：指标 / 配比 / 品质趋势 / SPC */
function createCementMillBundle(phase = 0, limestone = 20, centerPercent = '20%') {
  return {
    indicators: QUALITY_INDICATORS_BY_PROCESS.cement,
    blend: createCementBlend(centerPercent, limestone),
    trendByMetric: {
      surfaceArea: {
        categories: RAW_MEAL_DAY_CATEGORIES,
        series: buildWaveSeries(1.25, 0.28, 0.4 + phase),
        yMin: 0.8,
        yMax: 1.8,
      },
      so3: {
        categories: RAW_MEAL_DAY_CATEGORIES,
        series: buildWaveSeries(1.15, 0.24, 1.1 + phase),
        yMin: 0.8,
        yMax: 1.8,
      },
    },
    spcByMetric: {
      so3: {
        metricKey: 'SO₃',
        cl: '1.235',
        ucl: '1.86',
        lcl: '0.609',
        sigma2: '0.209',
        categories: RAW_MEAL_DAY_CATEGORIES,
        series: buildWaveSeries(1.235, 0.3, 0.9 + phase),
        uclValue: 1.86,
        lclValue: 0.609,
        yMin: 0.8,
        yMax: 1.8,
        lineColor: 'purple',
      },
      surfaceArea: {
        metricKey: 'Blaine',
        cl: '1.198',
        ucl: '1.72',
        lcl: '0.68',
        sigma2: '0.176',
        categories: RAW_MEAL_DAY_CATEGORIES,
        series: buildWaveSeries(1.198, 0.24, 1.4 + phase),
        uclValue: 1.72,
        lclValue: 0.68,
        yMin: 0.8,
        yMax: 1.8,
        lineColor: 'blue',
      },
    },
  };
}

/**
 * 水泥工序详情（按磨机）：品质指标 / 配比 / 品质趋势 / SPC
 * 品种切换仅影响副标题与轻微相位差，后续接真接口时可按 grade 拆分。
 */
export const QUALITY_CEMENT_BY_MILL = {
  mill1: createCementMillBundle(0, 20, '20%'),
  mill2: createCementMillBundle(0.7, 22, '22%'),
};

/** 出厂品种 / 类别切换（P·O 42.5 / 42.5R / 调湿 / 维修） */
export const QUALITY_OUTGOING_GRADE_TABS = [
  { key: 'po425', labelKey: 'cockpit.qualityTagPo425' },
  { key: 'po425r', labelKey: 'cockpit.qualityTagPo425R' },
  { key: 'humidity', labelKey: 'cockpit.qualityTagHumidityAdjust' },
  { key: 'maintenance', labelKey: 'cockpit.equipmentTabMaintenance' },
];

/** 出厂品质趋势 / SPC：比表 ↔ SO₃（与水泥工序一致） */
export const QUALITY_OUTGOING_METRIC_TABS = [
  { key: 'surfaceArea', labelKey: 'cockpit.qualityLegendSurfaceArea' },
  { key: 'so3', labelKey: 'cockpit.qualityLegendSo3' },
];

export const QUALITY_OUTGOING_SPC_TABS = [
  { key: 'so3', labelKey: 'cockpit.qualityLegendSo3' },
  { key: 'surfaceArea', labelKey: 'cockpit.qualityLegendSurfaceArea' },
];

/**
 * 出厂工序详情：品质指标 / 品质趋势 / 28d抗压 / 凝结时间 / SPC
 * 数值对齐 UI 稿演示，后续接真接口时替换即可。
 */
export const QUALITY_OUTGOING_DATA = {
  indicatorSubtitleKey: 'cockpit.qualityOutgoingIndicatorSubtitle',
  indicators: QUALITY_INDICATORS_BY_PROCESS.outgoing,
  trendByMetric: {
    surfaceArea: {
      categories: RAW_MEAL_DAY_CATEGORIES,
      series: buildWaveSeries(1.25, 0.28, 0.35),
      yMin: 0.8,
      yMax: 1.8,
    },
    so3: {
      categories: RAW_MEAL_DAY_CATEGORIES,
      series: buildWaveSeries(1.15, 0.24, 1.05),
      yMin: 0.8,
      yMax: 1.8,
    },
  },
  strength28d: {
    categories: RAW_MEAL_DAY_CATEGORIES,
    series: buildWaveSeries(1.2, 0.26, 0.55),
    yMin: 0.8,
    yMax: 1.8,
  },
  settingTime: {
    categories: RAW_MEAL_DAY_CATEGORIES,
    initialSet: buildWaveSeries(1.1, 0.22, 0.4),
    finalSet: buildWaveSeries(1.35, 0.2, 1.3),
    yMin: 0.8,
    yMax: 1.8,
  },
  spcByMetric: {
    so3: {
      metricKey: 'SO₃',
      cl: '1.235',
      ucl: '1.86',
      lcl: '0.609',
      sigma2: '0.209',
      categories: RAW_MEAL_DAY_CATEGORIES,
      series: buildWaveSeries(1.235, 0.3, 0.95),
      uclValue: 1.86,
      lclValue: 0.609,
      yMin: 0.8,
      yMax: 1.8,
      lineColor: 'purple',
    },
    surfaceArea: {
      metricKey: 'SSA',
      cl: '1.198',
      ucl: '1.72',
      lcl: '0.68',
      sigma2: '0.176',
      categories: RAW_MEAL_DAY_CATEGORIES,
      series: buildWaveSeries(1.198, 0.24, 1.35),
      uclValue: 1.72,
      lclValue: 0.68,
      yMin: 0.8,
      yMax: 1.8,
      lineColor: 'blue',
    },
  },
};

/**
 * 熟料工序详情：品质指标 / 三率值 / f-CaO / SPC（可切换指标）
 * 数值对齐 UI 稿演示，后续接真接口时替换即可。
 */
export const QUALITY_CLINKER_DATA = {
  indicatorSubtitleKey: 'cockpit.qualityClinkerIndicatorSubtitle',
  indicators: QUALITY_INDICATORS_BY_PROCESS.clinker,
  threeRate: {
    categories: RAW_MEAL_DAY_CATEGORIES,
    sm: buildWaveSeries(1.32, 0.26, 0.3),
    kh: buildWaveSeries(1.18, 0.2, 1.2),
    im: buildWaveSeries(1.08, 0.17, 2.1),
    yMin: 0.8,
    yMax: 1.8,
  },
  fcaoTrend: {
    categories: RAW_MEAL_DAY_CATEGORIES,
    series: buildWaveSeries(1.2, 0.22, 0.5),
    yMin: 0.8,
    yMax: 1.8,
  },
  spcByMetric: {
    fcao: {
      metricKey: 'f-CaO',
      cl: '1.235',
      ucl: '1.86',
      lcl: '0.609',
      sigma2: '0.209',
      categories: RAW_MEAL_DAY_CATEGORIES,
      series: buildWaveSeries(1.235, 0.3, 0.9),
      uclValue: 1.86,
      lclValue: 0.609,
      yMin: 0.8,
      yMax: 1.8,
      lineColor: 'purple',
    },
    kh: {
      metricKey: 'KH',
      cl: '1.198',
      ucl: '1.72',
      lcl: '0.68',
      sigma2: '0.176',
      categories: RAW_MEAL_DAY_CATEGORIES,
      series: buildWaveSeries(1.198, 0.24, 1.4),
      uclValue: 1.72,
      lclValue: 0.68,
      yMin: 0.8,
      yMax: 1.8,
      lineColor: 'blue',
    },
  },
};

export function createEmptyQualityCockpitData() {
  return {
    processTabs: QUALITY_PROCESS_TABS,
    rateCards: QUALITY_RATE_CARDS,
    indicatorsByProcess: QUALITY_INDICATORS_BY_PROCESS,
    rawMealMillTabs: QUALITY_RAW_MEAL_MILL_TABS,
    rawMealByMill: QUALITY_RAW_MEAL_BY_MILL,
    clinkerSpcTabs: QUALITY_CLINKER_SPC_TABS,
    clinkerData: QUALITY_CLINKER_DATA,
    cementMillTabs: QUALITY_CEMENT_MILL_TABS,
    cementGradeTabs: QUALITY_CEMENT_GRADE_TABS,
    cementMetricTabs: QUALITY_CEMENT_METRIC_TABS,
    cementSpcTabs: QUALITY_CEMENT_SPC_TABS,
    cementByMill: QUALITY_CEMENT_BY_MILL,
    outgoingGradeTabs: QUALITY_OUTGOING_GRADE_TABS,
    outgoingMetricTabs: QUALITY_OUTGOING_METRIC_TABS,
    outgoingSpcTabs: QUALITY_OUTGOING_SPC_TABS,
    outgoingData: QUALITY_OUTGOING_DATA,
  };
}

/** 模拟异步加载；后续替换为真实 API */
export async function loadQualityCockpitPageData(_options = {}) {
  await new Promise(resolve => setTimeout(resolve, 120));
  return createEmptyQualityCockpitData();
}
