/**
 * 功能菜单图标静态资源目录：后端 `menuIcon` 仅返回文件名（可带或不带 .png），
 * 前端统一拼接为该目录下的 `.png`（全量素材由前端在包内维护）。
 */
export const MENU_ICON_STATIC_DIR = '/static/image/menu/';

/**
 * 将后端 menuIcon 转为本地 png 路径。
 * @param {string} [menuIcon] 如 `feature-1` 或 `feature-1.png`
 * @returns {string} 以 `/static/image/menu/` 为根的 png 路径
 */
export function resolveMenuIconPath(menuIcon) {
  let name = String(menuIcon == null ? '' : menuIcon).trim();
  if (!name) {
    return `${MENU_ICON_STATIC_DIR}feature-1.png`;
  }
  name = name.replace(/\.png$/i, '');
  return `${MENU_ICON_STATIC_DIR}${name}.png`;
}
