export const FIXED_PRODUCTION_ENV_ID = '__fixed_production_env__';

// iOS 上架外网包固定使用该服务地址，不再开放服务器域名配置。
const FIXED_PRODUCTION_ENV_PROTOCOL = 'https';
const FIXED_PRODUCTION_ENV_HOST = 'app.nkiec.com';
const FIXED_PRODUCTION_ENV_PORT = '30101';
const FIXED_PRODUCTION_ENV_URL = `${FIXED_PRODUCTION_ENV_PROTOCOL}://${FIXED_PRODUCTION_ENV_HOST}:${FIXED_PRODUCTION_ENV_PORT}`;
const FIXED_PRODUCTION_ENV_NAME = '生产环境';
const SERVICE_CONFIG_LIST_KEY = 'serviceConfigList';
const SELECTED_SERVICE_ITEM_KEY = 'login_selected_service_config_item';
const SERVER_URL_KEY = 'SERVER_URL';
const SERVER_IP_KEY = 'SERVER_IP';
const SERVER_PORT_KEY = 'SERVER_PORT';

const fixedProductionEnv = {
  baseUrl: FIXED_PRODUCTION_ENV_URL,
  serverIp: FIXED_PRODUCTION_ENV_HOST,
  serverPort: FIXED_PRODUCTION_ENV_PORT,
};

export const FIXED_PRODUCTION_ENV_CONFIG = fixedProductionEnv
  ? {
      id: FIXED_PRODUCTION_ENV_ID,
      name: FIXED_PRODUCTION_ENV_NAME,
      serverIp: fixedProductionEnv.serverIp,
      serverPort: fixedProductionEnv.serverPort,
      ip: `${fixedProductionEnv.serverIp}:${fixedProductionEnv.serverPort}`,
      baseUrl: fixedProductionEnv.baseUrl,
      isFixed: true,
    }
  : null;

export function getFixedProductionBaseUrl() {
  return fixedProductionEnv?.baseUrl || '';
}

export function getFixedProductionConfig() {
  return FIXED_PRODUCTION_ENV_CONFIG ? { ...FIXED_PRODUCTION_ENV_CONFIG } : null;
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
  return getFixedProductionConfig();
}

export function isFixedProductionEnvSelected() {
  return Boolean(fixedProductionEnv);
}

export function mergeWithFixedProductionConfig(list) {
  return FIXED_PRODUCTION_ENV_CONFIG ? [getFixedProductionConfig()] : [];
}

export function persistFixedProductionConfigSelection() {
  const fixedConfig = getFixedProductionConfig();
  if (!fixedConfig) return null;
  try {
    // 清掉历史内网服务列表，仅保留当前固定外网环境作为已选项。
    uni.removeStorageSync(SERVICE_CONFIG_LIST_KEY);
    uni.setStorageSync(SELECTED_SERVICE_ITEM_KEY, JSON.stringify(fixedConfig));
    uni.setStorageSync(SERVER_URL_KEY, fixedConfig.baseUrl);
    uni.setStorageSync(SERVER_IP_KEY, fixedConfig.serverIp);
    uni.setStorageSync(SERVER_PORT_KEY, fixedConfig.serverPort);
  } catch (e) {
    console.error('[ServerConfig] 写入固定生产环境失败:', e);
  }
  return fixedConfig;
}

export function applyFixedProductionConfigToConfigStore(configStore) {
  const fixedConfig = persistFixedProductionConfigSelection();
  if (!configStore || !fixedConfig) return fixedConfig;
  configStore.updateServerConfig(
    fixedConfig.serverIp,
    fixedConfig.serverPort,
    fixedConfig.baseUrl
  );
  return fixedConfig;
}

/**
 * 将选中的服务器配置项同步到 configStore。
 * iOS 上架版本不再接受动态配置，始终回落到代码内置外网环境。
 */
export function applyServiceItemToConfigStore(configStore, item) {
  const fixedConfig = applyFixedProductionConfigToConfigStore(configStore);
  if (fixedConfig) {
    console.log('[ServerConfig] 已同步固定外网环境到 configStore:', fixedConfig.baseUrl);
  }
}
