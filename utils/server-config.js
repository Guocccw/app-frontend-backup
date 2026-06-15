/** 内置固定生产环境配置 id，与业务侧自定义项区分 */
export const FIXED_PRODUCTION_ENV_ID = '__fixed_production_env__';

export const FIXED_PRODUCTION_ENV_IP = '113.143.38.182';
export const FIXED_PRODUCTION_ENV_PORT = '8040';
export const FIXED_PRODUCTION_ENV_NAME = '生产环境';

/** 固定生产环境配置项，始终展示在服务器列表首位 */
export const FIXED_PRODUCTION_ENV_CONFIG = {
  id: FIXED_PRODUCTION_ENV_ID,
  name: FIXED_PRODUCTION_ENV_NAME,
  serverIp: FIXED_PRODUCTION_ENV_IP,
  serverPort: FIXED_PRODUCTION_ENV_PORT,
  ip: `${FIXED_PRODUCTION_ENV_IP}:${FIXED_PRODUCTION_ENV_PORT}`,
  isFixed: true,
};

const SELECTED_SERVICE_ITEM_KEY = 'login_selected_service_config_item';

/**
 * 获取固定生产环境的完整请求地址（含 http 协议）
 * @returns {string}
 */
export function getFixedProductionBaseUrl() {
  return `http://${FIXED_PRODUCTION_ENV_IP}:${FIXED_PRODUCTION_ENV_PORT}`;
}

/**
 * 判断配置项是否为内置固定生产环境
 * @param {Object} item
 * @returns {boolean}
 */
export function isFixedProductionEnv(item) {
  if (!item) return false;
  return (
    item.id === FIXED_PRODUCTION_ENV_ID ||
    (item.isFixed === true &&
      item.serverIp === FIXED_PRODUCTION_ENV_IP &&
      item.serverPort === FIXED_PRODUCTION_ENV_PORT)
  );
}

/**
 * 读取当前选中的服务器配置项
 * @returns {Object|null}
 */
export function getSelectedServiceConfigItem() {
  try {
    const raw = uni.getStorageSync(SELECTED_SERVICE_ITEM_KEY);
    if (!raw) return null;
    return typeof raw === 'string' ? JSON.parse(raw) : raw;
  } catch (e) {
    console.error('[ServerConfig] 读取已选服务器配置失败:', e);
    return null;
  }
}

/**
 * 当前是否选中内置固定生产环境
 * @returns {boolean}
 */
export function isFixedProductionEnvSelected() {
  return isFixedProductionEnv(getSelectedServiceConfigItem());
}

/**
 * 合并用户配置列表与固定生产环境项（固定项始终置顶）
 * @param {Array} list
 * @returns {Array}
 */
export function mergeWithFixedProductionConfig(list) {
  const arr = Array.isArray(list) ? list.filter(x => !isFixedProductionEnv(x)) : [];
  return [FIXED_PRODUCTION_ENV_CONFIG, ...arr];
}
