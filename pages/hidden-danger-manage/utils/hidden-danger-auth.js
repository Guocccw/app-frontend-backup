/**
 * 隐患菜单权限：对齐归档 bugmain.authFlags
 * - opBugRecord：隐患登记（含新建）
 * - opBugVerify：隐患审核
 */

export const BUG_RECORD_MENU_NO = 'opBugRecord';
export const BUG_VERIFY_MENU_NO = 'opBugVerify';

/** 递归判断菜单树是否包含指定 menuNo */
export function menuNodeHasMenuNo(node, menuNo) {
  if (!node || typeof node !== 'object' || !menuNo) {
    return false;
  }
  const data = node.data || {};
  const current = String(
    node.menuNo || data.menuNo || node.id || data.id || ''
  );
  if (current === String(menuNo)) {
    return true;
  }
  const children = node.children || data.children || [];
  return (
    Array.isArray(children) &&
    children.some(child => menuNodeHasMenuNo(child, menuNo))
  );
}

export function hasMenuNo(menuPermissions, menuNo) {
  if (!Array.isArray(menuPermissions) || !menuPermissions.length) {
    return false;
  }
  return menuPermissions.some(row => menuNodeHasMenuNo(row, menuNo));
}

/**
 * 是否可新建隐患（对齐归档：需 opBugRecord）
 * 菜单树未下发登记/审核细分权限时不拦截，避免仅配入口菜单时误伤
 */
export function canCreateBugReport(menuPermissions) {
  if (!Array.isArray(menuPermissions) || !menuPermissions.length) {
    return true;
  }
  const hasRecord = hasMenuNo(menuPermissions, BUG_RECORD_MENU_NO);
  const hasVerify = hasMenuNo(menuPermissions, BUG_VERIFY_MENU_NO);
  if (hasRecord || hasVerify) {
    return hasRecord;
  }
  return true;
}
