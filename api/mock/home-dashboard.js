/**
 * 首页驾驶舱 mock 数据
 * 说明：仅作为联调前数据源，后续接真实接口可直接移除。
 */
export const DASHBOARD_LIST_DEMO = [
  { id: 'composite', name: '综合管理驾驶舱', nameKey: 'system.homeDashboardComposite' },
  { id: 'production', name: '生产能源驾驶舱', nameKey: 'system.homeDashboardProduction' },
  { id: 'equipment', name: '设备管理驾驶舱', nameKey: 'system.homeDashboardEquipment' },
  { id: 'quality', name: '质量管理驾驶舱', nameKey: 'system.homeDashboardQuality' },
  { id: 'safety', name: '安全管理驾驶舱', nameKey: 'system.homeDashboardSafety' },
];

export const DASHBOARD_DETAIL_DEMO = {
  composite: {
    mainMetrics: [
      { key: 'time', label: '生料台时 (t/h)', labelKey: 'system.homeDashboardRawMealHourlyOutput', value: '433.92' },
      { key: 'power', label: '生料电耗 (kW/t)', labelKey: 'system.homeDashboardRawMealPowerConsumption', value: '10.30' },
      { key: 'rate', label: '运转率 (%)', labelKey: 'system.homeDashboardOperationRate', value: '100.00' },
    ],
    extraMetrics: [
      { key: '1', label: '生料产量 (t)', labelKey: 'system.homeDashboardRawMealOutput', value: '10137' },
      { key: '2', label: '熟料产量 (t)', labelKey: 'system.homeDashboardClinkerOutput', value: '9821' },
      { key: '3', label: '发电量 (kWh)', labelKey: 'system.homeDashboardPowerGeneration', value: '350682' },
      { key: '4', label: '煤耗 (kg/t)', labelKey: 'system.homeDashboardCoalConsumption', value: '97.20' },
      { key: '5', label: '水耗 (m3)', labelKey: 'system.homeDashboardWaterConsumption', value: '561' },
      { key: '6', label: '产销率 (%)', labelKey: 'system.homeDashboardProductionSalesRate', value: '98.20' },
    ],
  },
  production: {
    mainMetrics: [
      { key: 'yield', label: '当日产量 (t)', labelKey: 'system.homeDashboardDailyOutput', value: '12356' },
      { key: 'coal', label: '煤耗 (kg/t)', labelKey: 'system.homeDashboardCoalConsumption', value: '94.63' },
      { key: 'power', label: '综合电耗 (kW/t)', labelKey: 'system.homeDashboardTotalPowerConsumption', value: '84.12' },
    ],
    extraMetrics: [
      { key: '1', label: '窑系统运行率 (%)', labelKey: 'system.homeDashboardKilnOperationRate', value: '99.10' },
      { key: '2', label: '余热发电量 (kWh)', labelKey: 'system.homeDashboardWasteHeatPowerGeneration', value: '290118' },
      { key: '3', label: '磨机台时 (t/h)', labelKey: 'system.homeDashboardMillHourlyOutput', value: '428.72' },
      { key: '4', label: '库存 (t)', labelKey: 'system.homeDashboardInventory', value: '42862' },
      { key: '5', label: '计划完成率 (%)', labelKey: 'system.homeDashboardPlanCompletionRate', value: '101.30' },
      { key: '6', label: '峰谷电比', labelKey: 'system.homeDashboardPeakValleyPowerRatio', value: '1.27' },
    ],
  },
  equipment: {
    mainMetrics: [
      { key: 'availability', label: '设备完好率 (%)', labelKey: 'system.homeDashboardEquipmentAvailability', value: '98.20' },
      { key: 'fault', label: '故障停机时长 (h)', labelKey: 'system.homeDashboardFaultDowntime', value: '1.60' },
      { key: 'maintain', label: '点检完成率 (%)', labelKey: 'system.homeDashboardInspectionCompletionRate', value: '96.80' },
    ],
    extraMetrics: [
      { key: '1', label: '隐患待整改 (项)', labelKey: 'system.homeDashboardHazardsPending', value: '12' },
      { key: '2', label: '计划检修单 (单)', labelKey: 'system.homeDashboardPlannedMaintenanceOrders', value: '8' },
      { key: '3', label: '备件周转率', labelKey: 'system.homeDashboardSparePartsTurnoverRate', value: '1.92' },
      { key: '4', label: '报警未闭环 (条)', labelKey: 'system.homeDashboardUnclosedAlarms', value: '5' },
      { key: '5', label: '高危设备巡检率 (%)', labelKey: 'system.homeDashboardHighRiskInspectionRate', value: '100.00' },
      { key: '6', label: '故障重复率 (%)', labelKey: 'system.homeDashboardFaultRepeatRate', value: '2.10' },
    ],
  },
  quality: {
    mainMetrics: [
      { key: 'pass', label: '出厂合格率 (%)', labelKey: 'system.homeDashboardFactoryPassRate', value: '99.73' },
      { key: 'dev', label: '关键指标偏差', labelKey: 'system.homeDashboardKeyIndicatorDeviation', value: '0.08' },
      { key: 'return', label: '客诉率 (%)', labelKey: 'system.homeDashboardComplaintRate', value: '0.03' },
    ],
    extraMetrics: [
      { key: '1', label: '试验完成数 (次)', labelKey: 'system.homeDashboardTestCompletionCount', value: '216' },
      { key: '2', label: '在线波动次数', labelKey: 'system.homeDashboardOnlineFluctuationCount', value: '4' },
      { key: '3', label: '抽检覆盖率 (%)', labelKey: 'system.homeDashboardSamplingCoverageRate', value: '100.00' },
      { key: '4', label: '异常批次 (批)', labelKey: 'system.homeDashboardAbnormalBatches', value: '1' },
      { key: '5', label: '复检通过率 (%)', labelKey: 'system.homeDashboardRecheckPassRate', value: '98.70' },
      { key: '6', label: '标准执行率 (%)', labelKey: 'system.homeDashboardStandardExecutionRate', value: '100.00' },
    ],
  },
  safety: {
    mainMetrics: [
      { key: 'days', label: '安全生产天数', labelKey: 'system.homeDashboardSafeProductionDays', value: '626' },
      { key: 'risk', label: '重大风险点 (个)', labelKey: 'system.homeDashboardMajorRiskPoints', value: '2' },
      { key: 'closed', label: '隐患闭环率 (%)', labelKey: 'system.homeDashboardHazardClosureRate', value: '97.50' },
    ],
    extraMetrics: [
      { key: '1', label: '在册风险点 (个)', labelKey: 'system.homeDashboardRegisteredRiskPoints', value: '183' },
      { key: '2', label: '本月演练次数', labelKey: 'system.homeDashboardMonthlyDrillCount', value: '3' },
      { key: '3', label: '违章事件 (起)', labelKey: 'system.homeDashboardViolationEvents', value: '0' },
      { key: '4', label: '教育培训覆盖率 (%)', labelKey: 'system.homeDashboardTrainingCoverageRate', value: '99.20' },
      { key: '5', label: '双重预防完成率 (%)', labelKey: 'system.homeDashboardDualPreventionCompletionRate', value: '98.00' },
      { key: '6', label: '应急物资完好率 (%)', labelKey: 'system.homeDashboardEmergencySuppliesAvailability', value: '100.00' },
    ],
  },
};
