import { resolveMenuIconPath } from '@/utils/menu-icon.js';

/**
 * 后端 `SysMenuDTO.menuNo`（uc_sys_menu.menu_no）→ 前端固定图标 / 文案键 / 页面路径。
 *
 * 用途：
 * - 接口仍负责「有哪些菜单、顺序、桌面偏好」；前端只在命中本表时覆盖展示（图标、名称）并允许跳转。
 * - 未命中的菜单仍展示接口下发的名称/图标，但点击视为未接入小程序页面（与既有「开发中」一致）。
 *
 * 维护方式：从 `getDeskMenus` / `getAuthorizedMenus4App` 返回值中抄录真实 `menuNo` 作为键，指向已落地的 `pages.json` 路径。
 */

/** @typedef {{ iconFile?: string, i18nKey?: string, pagePath: string }} AppFunctionMenuRegistryEntry */

/**
 * @type {Record<string, AppFunctionMenuRegistryEntry>}
 *
 * 菜单编号规范：
 * - 一级目录：app{Domain}Management，例如 appProductionManagement。
 * - 二级功能：app{Domain}{Feature}，例如 appEnergyCompare。
 * - 生产看板使用 appProductionPanel；旧 productionPanel 仅作为兼容别名保留。
 *
 * 只登记已经有移动端页面的功能。未登记的后端菜单仍会展示，但点击提示“开发中”。
 */
export const APP_FUNCTION_MENU_REGISTRY = {
  appEnergyOverview: {
    iconFile: 'feature-3',
    i18nKey: 'system.homeFeatureEnergyOverview',
    pagePath: '/pages/energy/energy-overview',
  },
  appEnergyCompare: {
    iconFile: 'feature-3',
    i18nKey: 'system.homeFeatureEnergyCompare',
    pagePath: '/pages/energy/energy-compare',
  },
  appEnergyElectricityAnalysis: {
    iconFile: 'feature-3',
    i18nKey: 'system.homeFeatureEnergyElectricityAnalysis',
    pagePath: '/pages/energy/energy-electricity-analysis',
  },
  appEnergyPeakValley: {
    iconFile: 'feature-3',
    i18nKey: 'system.homeFeatureEnergyPeakValley',
    pagePath: '/pages/energy/energy-peak-valley',
  },
  appEnergyRunningReport: {
    iconFile: 'feature-3',
    i18nKey: 'system.homeFeatureEnergyRunningReport',
    pagePath: '/pages/energy/energy-running-report',
  },
  appEnergyClassPerformance: {
    iconFile: 'feature-3',
    i18nKey: 'system.homeFeatureEnergyClassPerformance',
    pagePath: '/pages/energy/energy-class',
  },
  appEnergyThermalAnalysis: {
    iconFile: 'feature-3',
    i18nKey: 'system.homeFeatureEnergyThermalAnalysis',
    pagePath: '/pages/energy/energy-thermal-analysis',
  },
  appProductionPanel: {
    iconFile: 'feature-8',
    i18nKey: 'system.homeFeatureProductionPanel',
    pagePath: '/pages/production/production-panel',
  },
  appProductionMonitor: {
    iconFile: 'feature-8',
    i18nKey: 'system.homeFeatureProductionMonitor',
    pagePath: '/pages/production/production-monitor?disFrom=opMonitor',
  },
  manuMonitor: {
    iconFile: 'feature-8',
    i18nKey: 'system.homeFeatureProductionMonitor',
    pagePath: '/pages/production/production-monitor?disFrom=opMonitor',
  },
  appProductionShiftHandover: {
    iconFile: 'feature-8',
    i18nKey: 'system.homeFeatureProductionShiftHandover',
    pagePath: '/pages/production/shift-handover',
  },
  appQualityFactoryNotice: {
    iconFile: 'feature-5',
    i18nKey: 'quality.matchTaskTitle',
    pagePath: '/pages/quality/quality-match-list',
  },
  appDeviceMaintenance: {
    iconFile: 'feature-4',
    i18nKey: 'system.homeFeatureDeviceMaintenance',
    pagePath: '/pages/maintenance/maintenance',
  },
  appEquipmentMaintenance: {
    iconFile: 'feature-4',
    i18nKey: 'system.homeFeatureDeviceMaintenance',
    pagePath: '/pages/maintenance/maintenance',
  },
  appDeviceAlarm: {
    iconFile: 'feature-2',
    i18nKey: 'system.homeFeatureDeviceAlarm',
    pagePath: '/pages/device-alarm/device-alarm',
  },
  appEquipmentLedger: {
    iconFile: 'feature-1',
    i18nKey: 'system.homeFeatureEquipmentLedger',
    pagePath: '/pages/device-ledger/device-ledger',
  },
  appEquipmentCockpit: {
    iconFile: 'feature-1',
    i18nKey: 'system.homeFeatureDeviceCockpit',
    pagePath: '/pages/cockpit/cockpit-equipment',
  },
  appSafetyCockpit: {
    iconFile: 'feature-2',
    i18nKey: 'system.homeFeatureSafetyCockpit',
    pagePath: '/pages/cockpit/cockpit-safe',
  },

  // 驾驶舱 Tab 宫格（menuNo 与旧版 appletOverview* / 新版 appOverview* 对齐）
  appletOverviewGeneral: {
    i18nKey: 'cockpit.compositeName',
    pagePath: '/pages/cockpit/cockpit-composite',
  },
  appOverviewGeneral: {
    i18nKey: 'cockpit.compositeName',
    pagePath: '/pages/cockpit/cockpit-composite',
  },
  appletOverviewEquipment: {
    i18nKey: 'common.cockpitEquipment',
    pagePath: '/pages/cockpit/cockpit-equipment',
  },
  appOverviewEquipment: {
    i18nKey: 'common.cockpitEquipment',
    pagePath: '/pages/cockpit/cockpit-equipment',
  },
  appletOverviewQuality: {
    i18nKey: 'cockpit.qualityName',
    pagePath: '/pages/cockpit/cockpit-quality',
  },
  appOverviewQuality: {
    i18nKey: 'cockpit.qualityName',
    pagePath: '/pages/cockpit/cockpit-quality',
  },
  appletOverviewEnvironmental: {
    i18nKey: 'cockpit.environmentalName',
    pagePath: '/pages/cockpit/cockpit-environmental',
  },
  appOverviewEnvironmental: {
    i18nKey: 'cockpit.environmentalName',
    pagePath: '/pages/cockpit/cockpit-environmental',
  },
  appOverviewEnergy: {
    i18nKey: 'cockpit.productionName',
    pagePath: '/pages/cockpit/cockpit-energy',
  },
  appOverviewSafety: {
    i18nKey: 'cockpit.safetyName',
    pagePath: '/pages/cockpit/cockpit-safe',
  },
  eqtInfo: {
    iconFile: 'feature-1',
    i18nKey: 'system.homeFeatureEquipmentLedger',
    pagePath: '/pages/device-ledger/device-ledger',
  },
  appEquipmentAlarm: {
    iconFile: 'feature-2',
    i18nKey: 'system.homeFeatureDeviceAlarm',
    pagePath: '/pages/device-alarm/device-alarm',
  },
  equipmentAlarm: {
    iconFile: 'feature-2',
    i18nKey: 'system.homeFeatureDeviceAlarm',
    pagePath: '/pages/device-alarm/device-alarm',
  },
  deviceAlarm: {
    iconFile: 'feature-2',
    i18nKey: 'system.homeFeatureDeviceAlarm',
    pagePath: '/pages/device-alarm/device-alarm',
  },

  // 兼容旧/示例 menuNo。后端统一后可以逐步删除这些别名。
  productionPanel: {
    iconFile: 'feature-8',
    i18nKey: 'system.homeFeatureProductionPanel',
    pagePath: '/pages/production/production-panel',
  },
  appletOverviewEnergy: {
    i18nKey: 'cockpit.productionName',
    pagePath: '/pages/cockpit/cockpit-energy',
  },
  appletEnergyRunningReport: {
    iconFile: 'feature-3',
    i18nKey: 'system.homeFeatureEnergyRunningReport',
    pagePath: '/pages/energy/energy-running-report',
  },
  appletEnergyElectricityAnalysis: {
    iconFile: 'feature-3',
    i18nKey: 'system.homeFeatureEnergyElectricityAnalysis',
    pagePath: '/pages/energy/energy-electricity-analysis',
  },
  appletEnergyThermalAnalysis: {
    iconFile: 'feature-3',
    i18nKey: 'system.homeFeatureEnergyThermalAnalysis',
    pagePath: '/pages/energy/energy-thermal-analysis',
  },
  appletEnergyPeakAvoidance: {
    iconFile: 'feature-3',
    i18nKey: 'system.homeFeatureEnergyPeakAvoidance',
    pagePath: '/pages/energy/energy-peak-avoidance',
  },
  appletOverviewSafety: {
    i18nKey: 'cockpit.safetyName',
    pagePath: '/pages/cockpit/cockpit-safe',
  },

  appEquipmentHazard: {
    iconFile: 'feature-4',
    i18nKey: 'system.homeFeatureHazardManagement',
    pagePath: '/pages/hidden-danger-manage/hidden-danger-manage',
  },
  appEquipmentRepair: {
    iconFile: 'feature-6',
    i18nKey: 'system.homeFeatureDeviceRepair',
    pagePath: '/pages/repair/repair',
  },
  appEquipmentStatistics: {
    iconFile: 'feature-10',
    i18nKey: 'system.homeFeatureStatAnalysis',
    pagePath: '/pages/stat-analysis/stat-analysis',
  },
  appEquipmentInspectionTask: {
    iconFile: 'feature-4',
    i18nKey: 'device.repairFlowSourcePatrol',
    pagePath: '/pages/inspection-task/inspection-task',
  },
};

/** 与 `pages.json` tabBar list 路径一致，需走 switchTab */
const TAB_BAR_PAGE_PATHS = new Set([
  '/pages/home/home',
  '/pages/todo/todo',
  '/pages/cockpit/cockpit',
  '/pages/mine/mine',
]);

/** 与 `pages.json` tabBar.midButton 路径一致，优先走 switchTab，失败后按普通页面打开 */
const TAB_BAR_MID_BUTTON_PAGE_PATHS = new Set(['/pages/ai/ai']);

/**
 * 按注册表路由跳转：tab 页用 switchTab，其余 navigateTo。
 * @param {string} url 须为站内路径，如 `/pages/foo/bar` 或带 query
 * @param {() => void} [onFail]
 */
export function navigateAppFeaturePage(url, onFail) {
  const raw = String(url || '').trim();
  if (!raw) {
    onFail?.();
    return;
  }
  const full = raw.startsWith('/') ? raw : `/${raw}`;
  const pathOnly = full.split('?')[0];
  if (TAB_BAR_PAGE_PATHS.has(pathOnly)) {
    uni.switchTab({
      url: pathOnly,
      fail: () => onFail?.(),
    });
    return;
  }
  if (TAB_BAR_MID_BUTTON_PAGE_PATHS.has(pathOnly)) {
    uni.switchTab({
      url: pathOnly,
      fail: () => {
        uni.navigateTo({
          url: full,
          fail: () => onFail?.(),
        });
      },
    });
    return;
  }
  uni.navigateTo({
    url: full,
    fail: () => onFail?.(),
  });
}

/**
 * 将单条宫格数据按 menuNo 合并前端静态配置（图标、展示名、可跳转路径）。
 * @param {Record<string, any>} item 与首页宫格项一致（含 menuNo、icon、label 等）
 * @param {(key: string) => string} t i18n 翻译函数
 */
export function enrichDeskMenuFeatureItem(item, t) {
  if (!item) {
    return item;
  }
  const mn = item.menuNo != null ? String(item.menuNo).trim() : '';
  const entry = mn ? APP_FUNCTION_MENU_REGISTRY[mn] : null;
  if (!entry || !entry.pagePath) {
    return {
      ...item,
      appRegistryMatched: false,
      appNavigateUrl: '',
    };
  }

  const icon = entry.iconFile ? resolveMenuIconPath(entry.iconFile) : item.icon;
  const label =
    entry.i18nKey && typeof t === 'function' ? t(entry.i18nKey) : item.label;
  const pagePath = String(entry.pagePath).trim();
  const appNavigateUrl = pagePath.startsWith('/') ? pagePath : `/${pagePath}`;

  return {
    ...item,
    icon,
    label,
    appRegistryMatched: true,
    appNavigateUrl,
  };
}
