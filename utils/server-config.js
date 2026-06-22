export const FIXED_PRODUCTION_ENV_ID = '__fixed_production_env__';

const FIXED_PRODUCTION_ENV_URL = import.meta.env.VITE_FIXED_PRODUCTION_ENV_URL || '';
const FIXED_PRODUCTION_ENV_NAME = import.meta.env.VITE_FIXED_PRODUCTION_ENV_NAME || '生产环境';

function parseFixedProductionUrl() {
  if (!FIXED_PRODUCTION_ENV_URL) return null;
  try {
    const url = new URL(FIXED_PRODUCTION_ENV_URL);
    return {
      baseUrl: url.origin,
      serverIp: url.hostname,
      serverPort: url.port || (url.protocol === 'https:' ? '443' : '80'),
    };
  } catch (e) {
    return null;
  }
}

const fixedProductionEnv = parseFixedProductionUrl();

export const FIXED_PRODUCTION_ENV_CONFIG = fixedProductionEnv
  ? {
      id: FIXED_PRODUCTION_ENV_ID,
      name: FIXED_PRODUCTION_ENV_NAME,
      serverIp: fixedProductionEnv.serverIp,
      serverPort: fixedProductionEnv.serverPort,
      ip: `${fixedProductionEnv.serverIp}:${fixedProductionEnv.serverPort}`,
      isFixed: true,
    }
  : null;

const SELECTED_SERVICE_ITEM_KEY = 'login_selected_service_config_item';

export function getFixedProductionBaseUrl() {
  return fixedProductionEnv?.baseUrl || '';
}

export function isFixedProductionEnv(item) {
  if (!item) return false;
  if (item.id === FIXED_PRODUCTION_ENV_ID) return true;
  if (!fixedProductionEnv) return false;
  return (
    item.isFixed === true &&
    item.serverIp === fixedProductionEnv.serverIp &&
    item.serverPort === fixedProductionEnv.serverPort
  );
}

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

export function isFixedProductionEnvSelected() {
  return Boolean(fixedProductionEnv && isFixedProductionEnv(getSelectedServiceConfigItem()));
}

export function mergeWithFixedProductionConfig(list) {
  const arr = Array.isArray(list) ? list.filter(x => !isFixedProductionEnv(x)) : [];
  return FIXED_PRODUCTION_ENV_CONFIG ? [FIXED_PRODUCTION_ENV_CONFIG, ...arr] : arr;
}
