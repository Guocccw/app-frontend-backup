/** 驾驶舱静态资源路径，统一引用 static/image/cockpit 切图 */
const COCKPIT_IMG_BASE = '/static/image/cockpit';

export const COCKPIT_ASSETS = {
  headerBg: `${COCKPIT_IMG_BASE}/cockpit-header-bg.png`,
  itemBg: `${COCKPIT_IMG_BASE}/cockpit-item-bg.png`,
  /** 生产经营数据卡片右上角装饰（设计稿切图） */
  metricDeco: `${COCKPIT_IMG_BASE}/cockpit-metric-deco.png`,
  clinkerProd: `${COCKPIT_IMG_BASE}/clinker-prod.png`,
  clinker: `${COCKPIT_IMG_BASE}/clinker.png`,
  cement: `${COCKPIT_IMG_BASE}/cement.png`,
  electricity: `${COCKPIT_IMG_BASE}/electricity.png`,
  normalEquip: `${COCKPIT_IMG_BASE}/normal-equip.png`,
  abnormalEquip: `${COCKPIT_IMG_BASE}/abnormal -equip.png`,
  stopEquip: `${COCKPIT_IMG_BASE}/stop-equip.png`,
  envTest: `${COCKPIT_IMG_BASE}/envir-test.png`,
  order1: `${COCKPIT_IMG_BASE}/order-1.png`,
  order2: `${COCKPIT_IMG_BASE}/order-2.png`,
  order3: `${COCKPIT_IMG_BASE}/order-3.png`,
  rectangle: `${COCKPIT_IMG_BASE}/rectangle.png`,
  /** 同比/环比趋势：上升、下降 */
  trendUp: `${COCKPIT_IMG_BASE}/up.png`,
  trendDown: `${COCKPIT_IMG_BASE}/down.png`,
  /** AI 环保综合诊断图标 */
  aiRobot: '/static/image/tabbar/ai-center.png',
};

/** 根据趋势方向返回 up/down 切图路径 */
export const getCockpitTrendIcon = dir =>
  dir === 'up' ? COCKPIT_ASSETS.trendUp : COCKPIT_ASSETS.trendDown;

export const COCKPIT_ORDER_ICONS = {
  1: COCKPIT_ASSETS.order1,
  2: COCKPIT_ASSETS.order2,
  3: COCKPIT_ASSETS.order3,
};

