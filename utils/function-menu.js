import { resolveMenuIconPath } from '@/utils/menu-icon.js';
import {
  isReportCenterDeskMenu,
  isReportCategoryTreeNode,
  isReportLikeDeskMenu,
  splitDeskMenuRowsForHome,
} from '@/utils/desk-menu-split.js';
import { APP_FUNCTION_MENU_REGISTRY } from '@/config/app-function-menu-registry.js';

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
 * 菜单名国际化解析：
 * 1. 优先使用 data.internationalKey 查翻译
 * 2. internationalKey 为空时，兜底用 "menu." + menuNo 查翻译
 * 3. 翻译结果等于 key 本身（未翻译）时，使用 menuName 兜底
 */
export const resolveMenuI18nName = (data, t, te) => {
  if (!data) return '';
  const internationalKey = String(data.internationalKey || '').trim();
  const menuNo = String(data.menuNo || '').trim();
  const fallbackName = String(data.menuName || data.shortName || '').trim();

  if (internationalKey) {
    const translated = t(internationalKey);
    if (translated && translated !== internationalKey) {
      return translated;
    }
  }

  if (menuNo) {
    const fallbackKey = `menu.${menuNo}`;
    const translated = t(fallbackKey);
    if (translated && translated !== fallbackKey) {
      return translated;
    }
  }

  return fallbackName;
};

/**
 * 将 SysMenuDTO 转为更多功能页宫格项（与首页常用功能字段对齐，便于跳转与 setDeskMenus）。
 */
export function sysMenuDtoToFeatureItem(item, t, te) {
  if (!item) return null;
  // 与首页 `mapDeskMenusToFeatureItems` 一致，保证宫格 key 与接口主键策略统一
  const key = String(item.id ?? item.uuid ?? item.menuNo ?? '').trim();
  if (!key) return null;
  const label =
    resolveMenuI18nName(item, t, te) ||
    String(item.menuName || item.shortName || item.menuNo || '').trim() ||
    '';
  return {
    key,
    label,
    icon: resolveMenuIconPath(item.menuIcon),
    menuHref: item.menuHref,
    menuNo: item.menuNo,
    id: item.id,
    uuid: item.uuid,
    internationalKey: item.internationalKey,
  };
}

/**
 * 已筛好的 SysMenuDTO → 宫格项（不再判断 isOnDesk，供拆分后继续映射）。
 * `getDeskMenus` 的数组顺序就是账号桌面偏好顺序，不能再按菜单自身的
 * `displayOrder` 重排，否则 setDeskMenus 保存的 `sortOrder` 不会在首页生效。
 */
export function menuRowsToFeatureItems(rows, t, te) {
  return (rows || [])
    .filter(
      item =>
        item &&
        item.isValid !== false &&
        (item.menuName || item.shortName || item.menuNo)
    )
    .map(item => sysMenuDtoToFeatureItem(item, t, te))
    .filter(Boolean);
}

/**
 * getDeskMenus → 「常用功能」：非报表项（不筛 isOnDesk，接口返回的项均参与展示）。
 * @param {Set<string>|null|undefined} reportMenuNoSet 与 collectReportMenuNosFromAuthorizedTree 一致
 */
export function deskMenuRowsToFeatures(
  rows,
  reportMenuNoSet,
  t,
  te
) {
  const { commonRows } = splitDeskMenuRowsForHome(rows, reportMenuNoSet);
  return menuRowsToFeatureItems(commonRows, t, te);
}

/**
 * getDeskMenus → 首页「报表中心」：报表项（不筛 isOnDesk）。
 * @param {Set<string>|null|undefined} reportMenuNoSet 与 collectReportMenuNosFromAuthorizedTree 一致
 */
export function deskMenuRowsToReportItems(
  rows,
  reportMenuNoSet,
  t,
  te
) {
  const { reportRows } = splitDeskMenuRowsForHome(rows, reportMenuNoSet);
  return menuRowsToFeatureItems(reportRows, t, te);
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
function firstLevelTreeNodeToTab(node, reportMenuNoSet, t, te) {
  const key = String(node.id ?? node.data?.menuNo ?? '').trim();
  const label =
    resolveMenuI18nName(node.data, t, te) ||
    String(node.name || node.data?.menuName || '').trim();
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
    .map(item => sysMenuDtoToFeatureItem(item, t, te))
    .filter(Boolean);

  return { key, label, features };
}

/**
 * 授权接口失败时的本地兜底：将 APP_FUNCTION_MENU_REGISTRY 全部条目构建为单个 Tab，
 * 按 pagePath 去重（同一页面仅保留首个 menuNo），保证离线/接口异常时仍可展示所有本地菜单。
 * @param {(key: string) => string} t i18n 翻译函数
 * @returns {{ key: string, label: string, features: object[] }[]}
 */
export function buildLocalFallbackCategoryTabs(t) {
  const seenPaths = new Set();
  const features = [];

  for (const [menuNo, entry] of Object.entries(APP_FUNCTION_MENU_REGISTRY)) {
    const pagePath = String(entry.pagePath || '').trim();
    if (!pagePath || seenPaths.has(pagePath)) {
      continue;
    }
    seenPaths.add(pagePath);
    features.push({
      key: menuNo,
      label:
        entry.i18nKey && typeof t === 'function'
          ? t(entry.i18nKey)
          : menuNo,
      icon: resolveMenuIconPath(entry.iconFile),
      menuNo,
      id: menuNo,
      uuid: '',
      menuHref: '',
      internationalKey: entry.i18nKey || '',
    });
  }

  if (features.length === 0) {
    return [];
  }

  return [
    {
      key: 'local-all',
      label: typeof t === 'function'
        ? t('system.homeFunctionListLocalFallbackTab')
        : '全部功能',
      features,
    },
  ];
}

/**
 * getAuthorizedMenus4App 返回的 TreeNode 根列表 → 更多功能页 Tab。
 * 规则：每个「业务根」下的第一层子节点作为一个 Tab；Tab 内宫格为子树中全部叶子菜单。
 * @param {Set<string>|null|undefined} reportMenuNoSet 与 desk-menu-split 中报表叶子集合一致，用于从其它 Tab 剔除报表菜单
 */
export function appAuthorizedTreeToCategoryTabs(
  apiRoots,
  reportMenuNoSet,
  t,
  te
) {
  const roots = Array.isArray(apiRoots) ? apiRoots : [];
  const tabs = [];

  for (const root of roots) {
    const mid = root.children || [];
    if (mid.length > 0) {
      for (const node of mid) {
        if (isReportCategoryTreeNode(node)) {
          continue;
        }
        const tab = firstLevelTreeNodeToTab(
          node,
          reportMenuNoSet,
          t,
          te
        );
        if (tab.key && tab.label && tab.features.length > 0) {
          tabs.push(tab);
        }
      }
    } else {
      const tab = firstLevelTreeNodeToTab(
        root,
        reportMenuNoSet,
        t,
        te
      );
      if (tab.key && tab.label && tab.features.length > 0) {
        tabs.push(tab);
      }
    }
  }

  return tabs;
}
