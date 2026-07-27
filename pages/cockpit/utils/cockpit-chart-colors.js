/**
 * 驾驶舱图表色值常量（与 pages/cockpit/utils/cockpit-tokens.scss + uni.scss 语义对齐）
 * ECharts option / 部分组件 props 无法直接引用 SCSS 变量，故在此集中维护
 */
export const COCKPIT_CHART_COLORS = {
  /** 主色，对齐 $mainColor */
  primary: '#006fff',
  /** 次文字，对齐 $selectColor */
  textSecondary: '#666666',
  /** 更浅辅助，对齐 $textLighterColor */
  textPlaceholder: '#999999',
  /** 主文字近似，对齐 $textColor */
  textPrimary: '#2f2f2f',
  /** 白底 / 空心圆点填充 */
  white: '#ffffff',
  /** 轨道/弱分割，对齐 $cockpitTrackBg */
  track: '#eef3fb',
  /** 折线网格，对齐 $cockpitSegmentTrack */
  gridLine: '#eef1f5',
  /** x 轴轴线，对齐 $cockpitAxisLine */
  axisLine: '#e8ecf0',
  /** 产销柱：产量蓝渐变 */
  barBlueStart: '#5ea2ff',
  barBlueEnd: '#2c76f6',
  /** 产销柱：销量青渐变 */
  barCyanStart: '#9cf5f6',
  barCyanEnd: '#72dedf',
  /** 图例色板 */
  legendBlue: '#4e8cff',
  legendCyan: '#33e2e2',
  /** 质量环图起止色 */
  donutStart: '#5b9cf5',
  /** 核心工序折线：橙 / 紫，对齐 $cockpitOrange / $cockpitPurple */
  lineOrange: '#ff9a3e',
  linePurple: '#8b5cf6',
  /** 半环仪表盘，对齐 $cockpitGauge* */
  gaugeTick: '#c6d0dc',
  gaugeSplit: '#9aa8b5',
  gaugeProgress: '#4a86f7',
  /** 峰尖谷平扇区（mock / 图例；色名与 segment.key 对应） */
  peakSegSharp: '#1890ff',
  peakSegPeak: '#13c2c2',
  peakSegFlat: '#ffc53d',
  peakSegValley: '#ff766b',
};
