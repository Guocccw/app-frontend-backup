/**
 * 更多功能页写死宫格的 `key`（p1、e1…）与后端 `uc_sys_menu.menu_no` 的对应关系。
 * 未配置的 key 在库里不存在，`setDeskMenus` 仅传 `menuNo: "p2"` 一类占位符会触发后端 406/服务异常。
 *
 * 填法：从菜单管理、或调用 `getDeskMenus`/`getAuthorizedMenus` 返回的 `SysMenuDTO.menuNo` 抄录。
 *
 * @type {Record<string, string>}
 */
export const DESK_STATIC_MENU_NO_BY_GRID_KEY = {
  // 示例：p1: 'appletOverviewSafety',
};

/** 前端占位用的 menu_no 格式（与真实业务编码区分） */
export function isPlaceholderGridMenuNo(menuNo) {
  return /^[pedq]\d+$/i.test(String(menuNo || '').trim());
}

/**
 * 组装 setDeskMenus 使用的 menuNo：优先映射表，其次非占位符的 item.menuNo。
 */
export function resolveDeskMenuNoForSave(item) {
  if (!item) return '';
  const mapped = DESK_STATIC_MENU_NO_BY_GRID_KEY[item.key];
  if (mapped && String(mapped).trim()) {
    return String(mapped).trim();
  }
  const mn = item.menuNo;
  if (mn && !isPlaceholderGridMenuNo(mn)) {
    return String(mn).trim();
  }
  return '';
}
