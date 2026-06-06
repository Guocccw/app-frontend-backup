import { resolveMenuIconPath } from '@/utils/menu-icon.js';
import {
  isReportCenterDeskMenu,
  isReportCategoryTreeNode,
  isReportLikeDeskMenu,
  splitDeskMenuRowsForHome,
} from '@/utils/desk-menu-split.js';

const ENERGY_RUNNING_REPORT_MENU = {
  key: 'energy-running-report',
  label: '运行报告',
  icon: resolveMenuIconPath('feature-3'),
  menuNo: 'appletEnergyRunningReport',
};

const ENERGY_PEAK_AVOIDANCE_MENU = {
  key: 'energy-peak-avoidance',
  label: '避峰管理',
  icon: resolveMenuIconPath('feature-3'),
  menuNo: 'appletEnergyPeakAvoidance',
};

const ENERGY_ELECTRICITY_ANALYSIS_MENU = {
  key: 'energy-electricity-analysis',
  label: '电量分析',
  icon: resolveMenuIconPath('feature-3'),
  menuNo: 'appletEnergyElectricityAnalysis',
};

const ENERGY_THERMAL_ANALYSIS_MENU = {
  key: 'energy-thermal-analysis',
  label: '热工分析',
  icon: resolveMenuIconPath('feature-3'),
  menuNo: 'appletEnergyThermalAnalysis',
};

/** 与 config/app-function-menu-registry.js 中 appProductionShiftHandover 一致 */
const PRODUCTION_SHIFT_HANDOVER_MENU = {
  key: 'appProductionShiftHandover',
  label: '交接班',
  icon: resolveMenuIconPath('feature-8'),
  menuNo: 'appProductionShiftHandover',
};

/** 与 config/app-function-menu-registry.js 中 appDeviceMaintenance 一致 */
const DEVICE_MAINTENANCE_MENU = {
  key: 'appDeviceMaintenance',
  label: '设备保养',
  icon: resolveMenuIconPath('feature-4'),
  menuNo: 'appDeviceMaintenance',
};

/** 与 config/app-function-menu-registry.js 中 appEquipmentRepair 一致 */
const DEVICE_REPAIR_MENU = {
  key: 'appEquipmentRepair',
  label: '设备维修',
  icon: resolveMenuIconPath('feature-6'),
  menuNo: 'appEquipmentRepair',
};

/** 与 config/app-function-menu-registry.js 中 appEquipmentStatAnalysis 一致 */
const DEVICE_STAT_ANALYSIS_MENU = {
  key: 'appEquipmentStatAnalysis',
  label: '设备统计分析',
  icon: resolveMenuIconPath('feature-10'),
  menuNo: 'appEquipmentStatAnalysis',
};

/** 与 config/app-function-menu-registry.js 中 appEquipmentHazard 一致 */
const DEVICE_HAZARD_MENU = {
  key: 'appEquipmentHazard',
  label: '设备隐患',
  icon: resolveMenuIconPath('feature-4'),
  menuNo: 'appEquipmentHazard',
};

/** 静态兜底 menuNo：appDeviceAlarm；后端可能为 equipmentAlarm（见 isDeviceAlarmFeature 去重） */
const DEVICE_ALARM_MENU = {
  key: 'appDeviceAlarm',
  label: '设备报警',
  icon: resolveMenuIconPath('feature-2'),
  menuNo: 'appDeviceAlarm',
};

/** 与后端 SysMenuDTO.menuNo 对齐，避免静态兜底与接口项重复 */
const DEVICE_ALARM_MENU_NOS = new Set([
  DEVICE_ALARM_MENU.menuNo,
  DEVICE_ALARM_MENU.key,
  'equipmentAlarm',
]);

const DEVICE_REPAIR_MENU_NOS = new Set([
  DEVICE_REPAIR_MENU.menuNo,
  DEVICE_REPAIR_MENU.key,
  'appDeviceRepair',
  'equipmentRepair',
]);

const DEVICE_HAZARD_MENU_NOS = new Set([
  DEVICE_HAZARD_MENU.menuNo,
  DEVICE_HAZARD_MENU.key,
  'appDeviceHazard',
  'equipmentHazard',
]);

const DEVICE_STAT_ANALYSIS_MENU_NOS = new Set([
  DEVICE_STAT_ANALYSIS_MENU.menuNo,
  DEVICE_STAT_ANALYSIS_MENU.key,
  'appEquipmentStatAnalysis',
  'equipmentStatAnalysis',
]);

function isDeviceAlarmFeature(item) {
  const menuNo = item?.menuNo != null ? String(item.menuNo).trim() : '';
  const key = item?.key != null ? String(item.key).trim() : '';
  return DEVICE_ALARM_MENU_NOS.has(menuNo) || DEVICE_ALARM_MENU_NOS.has(key);
}

function isDeviceRepairFeature(item) {
  const menuNo = item?.menuNo != null ? String(item.menuNo).trim() : '';
  const key = item?.key != null ? String(item.key).trim() : '';
  return DEVICE_REPAIR_MENU_NOS.has(menuNo) || DEVICE_REPAIR_MENU_NOS.has(key);
}

function isDeviceHazardFeature(item) {
  const menuNo = item?.menuNo != null ? String(item.menuNo).trim() : '';
  const key = item?.key != null ? String(item.key).trim() : '';
  return DEVICE_HAZARD_MENU_NOS.has(menuNo) || DEVICE_HAZARD_MENU_NOS.has(key);
}

function isDeviceStatAnalysisFeature(item) {
  const menuNo = item?.menuNo != null ? String(item.menuNo).trim() : '';
  const key = item?.key != null ? String(item.key).trim() : '';
  return (
    DEVICE_STAT_ANALYSIS_MENU_NOS.has(menuNo) ||
    DEVICE_STAT_ANALYSIS_MENU_NOS.has(key)
  );
}

const PRODUCTION_STATIC_TAB = {
  key: 'appProductionManagement',
  label: '生产管理',
};

function isEnergyCategoryTab(tab) {
  const text = `${tab?.key || ''}${tab?.label || ''}`.toLowerCase();
  return text.includes('能源') || text.includes('energy');
}

function appendEnergyStaticFeatures(tabs) {
  const energyTab = tabs.find(isEnergyCategoryTab);
  if (!energyTab) {
    return tabs;
  }
  const staticMenus = [
    ENERGY_RUNNING_REPORT_MENU,
    ENERGY_ELECTRICITY_ANALYSIS_MENU,
    ENERGY_PEAK_AVOIDANCE_MENU,
    ENERGY_THERMAL_ANALYSIS_MENU,
  ];
  staticMenus.forEach(menu => {
    const exists = energyTab.features.some(
      item =>
        item.key === menu.key ||
        item.menuNo === menu.menuNo ||
        item.label === menu.label
    );
    if (!exists) {
      energyTab.features.push({ ...menu });
    }
  });
  return tabs;
}

function isProductionCategoryTab(tab) {
  const text = `${tab?.key || ''}${tab?.label || ''}`.toLowerCase();
  return (
    text.includes('生产') ||
    text.includes('production') ||
    tab?.key === PRODUCTION_STATIC_TAB.key
  );
}

/**
 * 后端授权树未下发「生产管理/交接班」时，在更多功能页兜底展示（menuNo 须命中注册表）。
 * 接口就绪且树中已有同 menuNo 时不会重复插入。
 */
function appendProductionStaticFeatures(tabs) {
  let productionTab = tabs.find(isProductionCategoryTab);

  if (!productionTab) {
    productionTab = {
      ...PRODUCTION_STATIC_TAB,
      features: [],
    };
    tabs.push(productionTab);
  }
  const exists = productionTab.features.some(
    item =>
      item.key === PRODUCTION_SHIFT_HANDOVER_MENU.key ||
      item.menuNo === PRODUCTION_SHIFT_HANDOVER_MENU.menuNo ||
      item.label === PRODUCTION_SHIFT_HANDOVER_MENU.label
  );
  if (!exists) {
    productionTab.features.push({ ...PRODUCTION_SHIFT_HANDOVER_MENU });
  }

  const maintenanceExists = productionTab.features.some(
    item =>
      item.key === DEVICE_MAINTENANCE_MENU.key ||
      item.menuNo === DEVICE_MAINTENANCE_MENU.menuNo ||
      item.label === DEVICE_MAINTENANCE_MENU.label
  );
  if (!maintenanceExists) {
    productionTab.features.push({ ...DEVICE_MAINTENANCE_MENU });
  }
  const alarmExists = productionTab.features.some(isDeviceAlarmFeature);
  if (!alarmExists) {
    productionTab.features.push({ ...DEVICE_ALARM_MENU });
  }
  return tabs;
}

/**
 * 首页「常用功能」兜底：后端 getDeskMenus 未含下列项时临时插入。
 * 展示顺序（左→右）：设备报警、设备保养、设备维修、设备隐患、交接班。
 * @param {Array<Record<string, unknown>>} features deskMenuRowsToFeatures 结果
 */
export function mergeStaticHomeCommonFeatures(features) {
  const list = Array.isArray(features) ? [...features] : [];

  const shiftExists = list.some(
    item =>
      item?.menuNo === PRODUCTION_SHIFT_HANDOVER_MENU.menuNo ||
      item?.key === PRODUCTION_SHIFT_HANDOVER_MENU.key
  );
  if (!shiftExists) {
    list.unshift({ ...PRODUCTION_SHIFT_HANDOVER_MENU });
  }

  const hazardExists = list.some(isDeviceHazardFeature);
  if (!hazardExists) {
    list.unshift({ ...DEVICE_HAZARD_MENU });
  }

  const repairExists = list.some(isDeviceRepairFeature);
  if (!repairExists) {
    list.unshift({ ...DEVICE_REPAIR_MENU });
  }

  const statAnalysisExists = list.some(isDeviceStatAnalysisFeature);
  if (!statAnalysisExists) {
    list.unshift({ ...DEVICE_STAT_ANALYSIS_MENU });
  }

  const maintenanceExists = list.some(
    item =>
      item?.menuNo === DEVICE_MAINTENANCE_MENU.menuNo ||
      item?.key === DEVICE_MAINTENANCE_MENU.key ||
      item?.menuNo === 'appEquipmentMaintenance'
  );
  if (!maintenanceExists) {
    list.unshift({ ...DEVICE_MAINTENANCE_MENU });
  }

  const alarmExists = list.some(isDeviceAlarmFeature);
  if (!alarmExists) {
    list.unshift({ ...DEVICE_ALARM_MENU });
  }
  return list;
}

/**
 * 解析 getDeskMenus（或其它列表接口）返回值，统一得到 SysMenuDTO[]。
 * 兼容：直接数组、RestDTO、字符串 JSON、常见分页字段名，避免 `value.data` 取错导致整页空白。
 */
export function normalizeDeskMenusApiResult(apiResult) {
  if (apiResult == null) {
    return [];
  }
  if (Array.isArray(apiResult)) {
    return apiResult;
  }
  let raw = apiResult;
  if (typeof apiResult === 'string') {
    const s = apiResult.trim();
    if (!s || !/^[\[{]/.test(s)) {
      return [];
    }
    try {
      raw = JSON.parse(s);
    } catch (e) {
      return [];
    }
  }
  if (Array.isArray(raw)) {
    return raw;
  }
  if (raw && typeof raw === 'object') {
    if (Array.isArray(raw.data)) {
      return raw.data;
    }
    if (Array.isArray(raw.records)) {
      return raw.records;
    }
    if (Array.isArray(raw.list)) {
      return raw.list;
    }
    if (Array.isArray(raw.rows)) {
      return raw.rows;
    }
    const d = raw.data;
    if (d && typeof d === 'object' && !Array.isArray(d)) {
      if (Array.isArray(d.records)) {
        return d.records;
      }
      if (Array.isArray(d.list)) {
        return d.list;
      }
    }
  }
  return [];
}

/**
 * 将 SysMenuDTO 转为更多功能页宫格项（与首页常用功能字段对齐，便于跳转与 setDeskMenus）。
 */
export function sysMenuDtoToFeatureItem(item) {
  if (!item) return null;
  // 与首页 `mapDeskMenusToFeatureItems` 一致，保证宫格 key 与接口主键策略统一
  const key = String(item.id ?? item.uuid ?? item.menuNo ?? '').trim();
  if (!key) return null;
  const label =
    String(item.menuName || item.shortName || item.menuNo || '').trim() || '';
  return {
    key,
    label,
    icon: resolveMenuIconPath(item.menuIcon),
    menuHref: item.menuHref,
    menuNo: item.menuNo,
    id: item.id,
    uuid: item.uuid,
  };
}

/**
 * 已筛好的 SysMenuDTO → 宫格项（不再判断 isOnDesk，供拆分后继续映射）。
 */
export function menuRowsToFeatureItems(rows) {
  return (rows || [])
    .filter(
      item =>
        item &&
        item.isValid !== false &&
        (item.menuName || item.shortName || item.menuNo)
    )
    .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))
    .map(sysMenuDtoToFeatureItem)
    .filter(Boolean);
}

/**
 * getDeskMenus → 「常用功能」：非报表项（不筛 isOnDesk，接口返回的项均参与展示）。
 * @param {Set<string>|null|undefined} reportMenuNoSet 与 collectReportMenuNosFromAuthorizedTree 一致
 */
export function deskMenuRowsToFeatures(rows, reportMenuNoSet) {
  const { commonRows } = splitDeskMenuRowsForHome(rows, reportMenuNoSet);
  return menuRowsToFeatureItems(commonRows);
}

/**
 * getDeskMenus → 首页「报表中心」：报表项（不筛 isOnDesk）。
 * @param {Set<string>|null|undefined} reportMenuNoSet 与 collectReportMenuNosFromAuthorizedTree 一致
 */
export function deskMenuRowsToReportItems(rows, reportMenuNoSet) {
  const { reportRows } = splitDeskMenuRowsForHome(rows, reportMenuNoSet);
  return menuRowsToFeatureItems(reportRows);
}

/**
 * 从授权树中收集「叶子」节点的 SysMenuDTO（children 为空的一层）。
 */
function collectLeafMenuDtos(treeNodes, acc) {
  if (!Array.isArray(treeNodes)) {
    return acc;
  }
  for (const n of treeNodes) {
    const kids = n.children || [];
    if (kids.length > 0) {
      collectLeafMenuDtos(kids, acc);
    } else if (
      n.data &&
      n.data.isValid !== false &&
      (n.data.menuName || n.data.shortName || n.data.menuNo)
    ) {
      acc.push(n.data);
    }
  }
  return acc;
}

/**
 * getAuthorizedMenus4App 整棵树 → 扁平 SysMenuDTO[]（仅叶子）。
 * 供报表拆分、授权树解析等内部逻辑使用，不用于常用菜单空列表兜底。
 */
export function collectAuthorizedLeafMenuDtos(apiRoots) {
  const roots = Array.isArray(apiRoots) ? apiRoots : [];
  return collectLeafMenuDtos(roots, []);
}

/**
 * 首页「报表中心」区块：数据以 getAuthorizedMenus4App 树为准（含「报表中心」目录下叶子，
 * 及 collectReportMenuNosFromAuthorizedTree / parentNo / 名称启发），不依赖是否出现在 getDeskMenus。
 *
 * @param {unknown[]} apiRoots 授权接口根节点列表
 * @param {Set<string>|null|undefined} reportMenuNoSet collectReportMenuNosFromAuthorizedTree(roots)
 */
export function authorizedTreeToReportMenuRows(apiRoots, reportMenuNoSet) {
  const flat = collectAuthorizedLeafMenuDtos(apiRoots);
  const set =
    reportMenuNoSet && reportMenuNoSet.size > 0 ? reportMenuNoSet : null;
  const rows = flat.filter(d => {
    if (!d || d.isValid === false) {
      return false;
    }
    const mn = d.menuNo != null ? String(d.menuNo).trim() : '';
    if (set && mn && set.has(mn)) {
      return true;
    }
    return isReportCenterDeskMenu(d) || isReportLikeDeskMenu(d);
  });
  rows.sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
  return rows;
}

/**
 * 将授权接口第一层子节点转成一个 Tab（名称 + 宫格子项）。
 * TreeNode：`id`/`name`/`children`/`data`（见 app 授权菜单树文档）。
 */
function firstLevelTreeNodeToTab(node, reportMenuNoSet) {
  const key = String(node.id ?? node.data?.menuNo ?? '').trim();
  const label = (node.name || node.data?.menuName || '').trim();
  const kids = node.children || [];

  let dtos = [];
  if (kids.length > 0) {
    dtos = collectLeafMenuDtos(kids, []);
    dtos.sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
  } else if (node.data) {
    dtos = [node.data];
  }

  const isReportLeaf = d => {
    if (!d) {
      return true;
    }
    if (isReportCenterDeskMenu(d) || isReportLikeDeskMenu(d)) {
      return true;
    }
    const mn = d.menuNo != null ? String(d.menuNo) : '';
    return !!(reportMenuNoSet && mn && reportMenuNoSet.has(mn));
  };

  // 报表中心菜单仅在首页报表区展示，不进更多功能待选
  const features = dtos
    .filter(d => d && d.isValid !== false && !isReportLeaf(d))
    .map(sysMenuDtoToFeatureItem)
    .filter(Boolean);

  return { key, label, features };
}

/**
 * getAuthorizedMenus4App 返回的 TreeNode 根列表 → 更多功能页 Tab。
 * 规则：每个「业务根」下的第一层子节点作为一个 Tab；Tab 内宫格为子树中全部叶子菜单。
 * @param {Set<string>|null|undefined} reportMenuNoSet 与 desk-menu-split 中报表叶子集合一致，用于从其它 Tab 剔除报表菜单
 */
export function appAuthorizedTreeToCategoryTabs(apiRoots, reportMenuNoSet) {
  const roots = Array.isArray(apiRoots) ? apiRoots : [];
  const tabs = [];

  for (const root of roots) {
    const mid = root.children || [];
    if (mid.length > 0) {
      for (const node of mid) {
        if (isReportCategoryTreeNode(node)) {
          continue;
        }
        const tab = firstLevelTreeNodeToTab(node, reportMenuNoSet);
        if (tab.key && tab.label && tab.features.length > 0) {
          tabs.push(tab);
        }
      }
    } else {
      const tab = firstLevelTreeNodeToTab(root, reportMenuNoSet);
      if (tab.key && tab.label && tab.features.length > 0) {
        tabs.push(tab);
      }
    }
  }

  return appendProductionStaticFeatures(appendEnergyStaticFeatures(tabs));
}
