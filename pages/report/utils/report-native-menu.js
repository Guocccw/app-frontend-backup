/**
 * 报表中心：首页 5 大类 + 二级静态菜单
 * - 结构前端写死；显隐与 getAuthorizedMenus 按 menuNo / 名称求交
 * - nativePath 有值进原生页，否则提示「页面开发中」
 *
 * menuNo 需与后台菜单管理对齐；暂未入授权树时过滤结果为空会回退展示全量（便于联调）
 */

/** @typedef {{ menuNo: string, name: string, nativePath?: string }} ReportNativeMenuLeaf */

/**
 * @type {Record<string, { titleKey: string, children: ReportNativeMenuLeaf[] }>}
 */
export const REPORT_NATIVE_MENU_MODULES = {
  productionReport: {
    titleKey: 'system.reportModuleProduction',
    children: [
      {
        menuNo: 'factoryDailyReport',
        name: '全厂生产日报',
        nativePath: '/pages/report/factory-daily-report',
      },
      {
        menuNo: 'rawMaterialReport',
        name: '生料工序生产报表',
        nativePath: '/pages/report/raw-material-report',
      },
      {
        menuNo: 'clinkerProcessReport',
        name: '熟料工序生产报表',
        nativePath: '/pages/report/clinker-report',
      },
      {
        menuNo: 'cementProcessReport',
        name: '水泥工序生产报表',
        nativePath: '/pages/report/cement-report',
      },
    ],
  },
  envReport: {
    titleKey: 'system.reportModuleEnv',
    children: [
      {
        menuNo: 'envEmissionDailyReport',
        name: '环保排放日报',
      },
    ],
  },
  equipmentReport: {
    titleKey: 'system.reportModuleEquipment',
    children: [
      {
        menuNo: 'patrolStatReport',
        name: '巡检统计表',
      },
    ],
  },
  energyReport: {
    titleKey: 'system.reportModuleEnergy',
    children: [
      {
        menuNo: 'plantElectricityReport',
        name: '全厂综合用电统计报表',
        nativePath: '/pages/report/plant-electricity-report',
      },
      {
        menuNo: 'peakValleyElectricityReport',
        name: '峰尖谷平用电统计报表',
        nativePath: '/pages/report/peak-valley-electricity-report',
      },
    ],
  },
  qualityReport: {
    titleKey: 'system.reportModuleQuality',
    children: [
      {
        menuNo: 'incomingQualityReport',
        name: '进厂品质报表',
        nativePath: '/pages/report/incoming-quality-report',
      },
      {
        menuNo: 'productionQualityReport',
        name: '生产品质报表',
        nativePath: '/pages/report/production-quality-report',
      },
      {
        menuNo: 'outgoingQualityReport',
        name: '出厂品质报表',
        nativePath: '/pages/report/outgoing-quality-report',
      },
    ],
  },
};

/**
 * 从授权菜单扁平结果收集 menuNo / 名称，供静态叶子过滤
 * @param {Array<Record<string, unknown>>} rows
 */
export function buildAuthorizedMenuIndex(rows) {
  const menuNoSet = new Set();
  const nameSet = new Set();
  (rows || []).forEach(item => {
    const menuNo = String(item?.menuNo || '').trim();
    const menuName = String(item?.menuName || item?.shortName || '').trim();
    if (menuNo) menuNoSet.add(menuNo);
    if (menuName) nameSet.add(menuName);
  });
  return { menuNoSet, nameSet };
}

/**
 * 静态叶子 ∩ 授权；无交集时回退全量（后台尚未挂新 menuNo 时仍能看效果）
 * @param {ReportNativeMenuLeaf[]} children
 * @param {{ menuNoSet: Set<string>, nameSet: Set<string> }} authIndex
 */
export function filterReportNativeChildren(children, authIndex) {
  const list = Array.isArray(children) ? children : [];
  const { menuNoSet, nameSet } = authIndex || {
    menuNoSet: new Set(),
    nameSet: new Set(),
  };

  const matched = list.filter(
    item => menuNoSet.has(item.menuNo) || nameSet.has(item.name)
  );

  if (matched.length > 0) {
    return matched;
  }

  console.warn(
    '[report-native-menu] 授权树未命中静态菜单，临时展示全量便于联调'
  );
  return list;
}

/** 转成 report-menu 列表行 */
export function mapNativeChildrenToRows(children) {
  return (children || []).map(item => ({
    key: item.menuNo,
    menuNo: item.menuNo,
    name: item.name,
    nativePath: item.nativePath || '',
    children: [],
  }));
}
