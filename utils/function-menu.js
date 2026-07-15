import { resolveMenuIconPath } from '@/utils/menu-icon.js';
import {
  isReportCenterDeskMenu,
  isReportCategoryTreeNode,
  isReportLikeDeskMenu,
  splitDeskMenuRowsForHome,
} from '@/utils/desk-menu-split.js';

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
 * 后端国际化列表 → internationalKey: internationalValue 字典。
 * 兼容接口直接返回数组或包在 RestDTO.data 中的两种结构。
 */
export function internationalsApiResultToMap(apiResult) {
  return normalizeDeskMenusApiResult(apiResult).reduce((dict, item) => {
    const key = String(item?.internationalKey || '').trim();
    const value = String(item?.internationalValue || '').trim();
    if (key && value) {
      dict[key] = value;
    }
    return dict;
  }, {});
}

const resolveMenuInternationalValue = (item, internationals) => {
  const internationalKey = String(item?.internationalKey || '').trim();
  if (!internationalKey) {
    return '';
  }
  return String(internationals?.[internationalKey] || '').trim();
};

/**
 * 将 SysMenuDTO 转为更多功能页宫格项（与首页常用功能字段对齐，便于跳转与 setDeskMenus）。
 */
export function sysMenuDtoToFeatureItem(item, internationals) {
  if (!item) return null;
  // 与首页 `mapDeskMenusToFeatureItems` 一致，保证宫格 key 与接口主键策略统一
  const key = String(item.id ?? item.uuid ?? item.menuNo ?? '').trim();
  if (!key) return null;
  const label =
    resolveMenuInternationalValue(item, internationals) ||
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
export function menuRowsToFeatureItems(rows, internationals) {
  return (rows || [])
    .filter(
      item =>
        item &&
        item.isValid !== false &&
        (item.menuName || item.shortName || item.menuNo)
    )
    .map(item => sysMenuDtoToFeatureItem(item, internationals))
    .filter(Boolean);
}

/**
 * getDeskMenus → 「常用功能」：非报表项（不筛 isOnDesk，接口返回的项均参与展示）。
 * @param {Set<string>|null|undefined} reportMenuNoSet 与 collectReportMenuNosFromAuthorizedTree 一致
 */
export function deskMenuRowsToFeatures(
  rows,
  reportMenuNoSet,
  internationals
) {
  const { commonRows } = splitDeskMenuRowsForHome(rows, reportMenuNoSet);
  return menuRowsToFeatureItems(commonRows, internationals);
}

/**
 * getDeskMenus → 首页「报表中心」：报表项（不筛 isOnDesk）。
 * @param {Set<string>|null|undefined} reportMenuNoSet 与 collectReportMenuNosFromAuthorizedTree 一致
 */
export function deskMenuRowsToReportItems(
  rows,
  reportMenuNoSet,
  internationals
) {
  const { reportRows } = splitDeskMenuRowsForHome(rows, reportMenuNoSet);
  return menuRowsToFeatureItems(reportRows, internationals);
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
function firstLevelTreeNodeToTab(node, reportMenuNoSet, internationals) {
  const key = String(node.id ?? node.data?.menuNo ?? '').trim();
  const label =
    resolveMenuInternationalValue(node.data, internationals) ||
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
    .map(item => sysMenuDtoToFeatureItem(item, internationals))
    .filter(Boolean);

  return { key, label, features };
}

/**
 * getAuthorizedMenus4App 返回的 TreeNode 根列表 → 更多功能页 Tab。
 * 规则：每个「业务根」下的第一层子节点作为一个 Tab；Tab 内宫格为子树中全部叶子菜单。
 * @param {Set<string>|null|undefined} reportMenuNoSet 与 desk-menu-split 中报表叶子集合一致，用于从其它 Tab 剔除报表菜单
 */
export function appAuthorizedTreeToCategoryTabs(
  apiRoots,
  reportMenuNoSet,
  internationals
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
          internationals
        );
        if (tab.key && tab.label && tab.features.length > 0) {
          tabs.push(tab);
        }
      }
    } else {
      const tab = firstLevelTreeNodeToTab(
        root,
        reportMenuNoSet,
        internationals
      );
      if (tab.key && tab.label && tab.features.length > 0) {
        tabs.push(tab);
      }
    }
  }

  return tabs;
}
