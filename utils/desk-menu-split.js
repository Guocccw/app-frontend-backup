import { APP_FUNCTION_MENU_REGISTRY } from '@/config/app-function-menu-registry.js';

/**
 * 「报表中心」与「常用功能」桌面菜单拆分规则。
 * 后端约定：报表类菜单 parentNo / 分类节点 id 与业务菜单编码在此维护。
 */

/**
 * 已登记为小程序功能页的 menuNo 不参与「名称/编码像报表」的启发式归类。
 * 例如 appEnergyRunningReport（运行报告）名称以「报表」结尾，但属于能源业务功能页。
 */
function isRegisteredAppFeatureMenuNo(menuNo) {
  const mn = menuNo != null ? String(menuNo).trim() : '';
  return !!(mn && APP_FUNCTION_MENU_REGISTRY[mn]?.pagePath);
}

/** 桌面偏好里，父菜单号为下列之一则归入首页报表区，不进常用功能 */
export const REPORT_DESK_PARENT_NOS = new Set([
  'CATE_REPORT',
]);

/** 桌面偏好里，menuNo 以前缀匹配则归入报表区（按需追加） */
export const REPORT_DESK_MENU_NO_PREFIXES = [];

/** 授权树第一层 Tab：节点 id 命中则整 Tab 跳过（报表大类） */
export const REPORT_CATEGORY_TREE_NODE_IDS = new Set([
  'CATE_REPORT',
]);

export function isReportCenterDeskMenu(dto) {
  if (!dto) {
    return false;
  }
  const parentNo = String(dto.parentNo || '');
  if (REPORT_DESK_PARENT_NOS.has(parentNo)) {
    return true;
  }
  // 后端常见：父级编码含 CATE_ 且含 REPORT 段（不限定必须等于 CATE_REPORT）
  if (/CATE_.*REPORT/i.test(parentNo)) {
    return true;
  }
  const menuNo = String(dto.menuNo || '');
  for (const pre of REPORT_DESK_MENU_NO_PREFIXES) {
    if (pre && menuNo.startsWith(pre)) {
      return true;
    }
  }
  return false;
}

/** 授权树 Tab 节点是否为「报表中心」分类（整栏不在更多功能里展示） */
export function isReportCategoryTreeNode(node) {
  if (!node) {
    return false;
  }
  const id = String(node.id ?? '').trim();
  if (REPORT_CATEGORY_TREE_NODE_IDS.has(id)) {
    return true;
  }
  if (/CATE_.*REPORT/i.test(id)) {
    return true;
  }
  // 后端树节点 id 不一定带 REPORT，但展示名常为「报表中心」
  const name = String(node.name || node.data?.menuName || '').trim();
  if (name.includes('报表中心')) {
    return true;
  }
  return false;
}

/**
 * 授权树叶子节点：名称以「报表」结尾，或 id/menuNo 以 Report 结尾（如 appPowerReport、生产记录报表）
 */
export function isReportLikeLeafTreeNode(node) {
  if (!node) {
    return false;
  }
  const kids = node.children || [];
  if (kids.length > 0) {
    return false;
  }
  const name = String(node.name || node.data?.menuName || '').trim();
  const id = String(node.id ?? '').trim();
  const mn = String(node.data?.menuNo ?? '').trim();
  if (isRegisteredAppFeatureMenuNo(mn)) {
    return false;
  }
  if (/报表$/.test(name)) {
    return true;
  }
  if (id && /report$/i.test(id)) {
    return true;
  }
  if (mn && /report$/i.test(mn)) {
    return true;
  }
  return false;
}

/**
 * getDeskMenus 扁平项：与树叶子同一套「报表类」启发（无树或树未返回时仍能拆分）
 */
export function isReportLikeDeskMenu(dto) {
  if (!dto) {
    return false;
  }
  const name = String(dto.menuName || dto.shortName || '').trim();
  const mn = String(dto.menuNo || '');
  if (isRegisteredAppFeatureMenuNo(mn)) {
    return false;
  }
  if (/报表$/.test(name)) {
    return true;
  }
  if (mn && /report$/i.test(mn)) {
    return true;
  }
  return false;
}

/**
 * 从 getAuthorizedMenus4App 收集报表类 menuNo：
 * 1) 全树 DFS：叶子且符合 isReportLikeLeafTreeNode（解决与「生产管理」同级平铺的 xxx报表）
 * 2) 「报表中心」目录子树内全部叶子（名称不一定以报表结尾）
 */
export function collectReportMenuNosFromAuthorizedTree(apiRoots) {
  const set = new Set();
  const roots = Array.isArray(apiRoots) ? apiRoots : [];

  const walkLeaves = (nodes, acc) => {
    if (!Array.isArray(nodes)) {
      return;
    }
    for (const n of nodes) {
      const kids = n.children || [];
      if (kids.length > 0) {
        walkLeaves(kids, acc);
      } else if (n.data?.menuNo) {
        acc.add(String(n.data.menuNo));
      }
    }
  };

  const walkReportLikeLeaves = nodes => {
    if (!Array.isArray(nodes)) {
      return;
    }
    for (const n of nodes) {
      const kids = n.children || [];
      if (kids.length > 0) {
        walkReportLikeLeaves(kids);
      } else if (isReportLikeLeafTreeNode(n) && n.data?.menuNo) {
        set.add(String(n.data.menuNo));
      }
    }
  };

  for (const root of roots) {
    walkReportLikeLeaves([root]);
  }

  for (const root of roots) {
    const mid = root.children || [];
    if (mid.length > 0) {
      for (const node of mid) {
        if (!isReportCategoryTreeNode(node)) {
          continue;
        }
        walkLeaves(node.children || [], set);
        if ((!node.children || node.children.length === 0) && node.data?.menuNo) {
          set.add(String(node.data.menuNo));
        }
      }
    } else if (isReportCategoryTreeNode(root)) {
      walkLeaves(root.children || [], set);
      if ((!root.children || root.children.length === 0) && root.data?.menuNo) {
        set.add(String(root.data.menuNo));
      }
    }
  }

  return set;
}

/**
 * getDeskMenus 扁平列表：按是否报表拆分（有效且有名称即展示，不要求 isOnDesk）。
 * @param {Set<string>|null|undefined} reportMenuNoSet 授权树报表 Tab 下叶子 menuNo；命中则归入报表（弥补 parentNo 与树不一致）
 */
export function splitDeskMenuRowsForHome(rows, reportMenuNoSet) {
  const commonRows = [];
  const reportRows = [];
  for (const row of rows || []) {
    // 至少要有 menuNo 或名称其一，避免空白占位；仅后端编码时也展示 menuNo 作标题
    const hasTitle =
      !!(row.menuName || row.shortName || row.menuNo);
    if (!row || row.isValid === false || !hasTitle) {
      continue;
    }
    const mn = row.menuNo != null ? String(row.menuNo) : '';
    const inReportTree =
      reportMenuNoSet &&
      reportMenuNoSet.size > 0 &&
      mn &&
      reportMenuNoSet.has(mn);
    if (isReportCenterDeskMenu(row) || inReportTree || isReportLikeDeskMenu(row)) {
      reportRows.push(row);
    } else {
      commonRows.push(row);
    }
  }
  const sortFn = (a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0);
  commonRows.sort(sortFn);
  reportRows.sort(sortFn);
  return { commonRows, reportRows };
}
