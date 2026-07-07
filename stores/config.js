import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { getFixedProductionConfig } from '@/utils/server-config';

// Storage Key 常量
const SERVER_URL_KEY = 'SERVER_URL';
const SERVER_IP_KEY = 'SERVER_IP';
const SERVER_PORT_KEY = 'SERVER_PORT';

/**
 * 服务器配置 Store
 * 用于管理 iOS 上架外网包的固定后端地址
 *
 * 注意：
 * - App 环境下：直接使用代码内置外网地址，不再开放服务器配置
 * - H5 开发环境下：仍然使用 Vite Proxy 配置（便于本地开发调试）
 */
export const useConfigStore = defineStore('config', () => {
  // ==================== State ====================
  const fixedConfig = getFixedProductionConfig();

  /**
   * 基础 URL
   * iOS 上架包固定为代码内置外网地址
   */
  const baseUrl = ref(fixedConfig?.baseUrl || '');

  /**
   * 服务器 IP
   */
  const serverIp = ref(fixedConfig?.serverIp || '');

  /**
   * 服务器端口
   */
  const serverPort = ref(fixedConfig?.serverPort || '');

  // ==================== Getters ====================

  /**
   * 检查是否已配置服务器地址
   */
  const isConfigured = computed(() => {
    return !!baseUrl.value && !!serverIp.value && !!serverPort.value;
  });

  /**
   * 获取完整的请求 URL（带协议）
   */
  const fullBaseUrl = computed(() => {
    if (!baseUrl.value) return '';
    // 如果已经包含协议，直接返回
    if (/^https?:\/\//i.test(baseUrl.value)) {
      return baseUrl.value;
    }
    // 默认添加 http 协议
    return `http://${baseUrl.value}`;
  });

  // ==================== Actions ====================

  /**
   * 固定 iOS 外网服务地址，并覆盖历史版本留下的内网缓存。
   */
  const applyFixedServerConfig = () => {
    if (!fixedConfig) return;
    try {
      baseUrl.value = fixedConfig.baseUrl;
      serverIp.value = fixedConfig.serverIp;
      serverPort.value = fixedConfig.serverPort;
      uni.setStorageSync(SERVER_URL_KEY, fixedConfig.baseUrl);
      uni.setStorageSync(SERVER_IP_KEY, fixedConfig.serverIp);
      uni.setStorageSync(SERVER_PORT_KEY, fixedConfig.serverPort);
    } catch (e) {
      console.error('[ConfigStore] 固定服务器配置失败:', e);
    }
  };

  /**
   * 初始化配置
   * 上架分支不读取历史动态配置，避免覆盖安装后仍走 Android 内网地址。
   */
  const initConfig = () => {
    applyFixedServerConfig();
  };

  /**
   * 保留兼容方法签名，但 iOS 上架包不接受运行时改写服务器地址。
   * @param {string} url - 调用方传入的服务器地址
   */
  const updateBaseUrl = url => {
    applyFixedServerConfig();
    console.log('[ConfigStore] 已忽略运行时服务器地址改写:', url);
  };

  /**
   * 保留兼容方法签名，但 iOS 上架包固定使用外网地址。
   * @param {string} ip - 服务器 IP
   * @param {string} port - 服务器端口
   * @param {string} [fullBaseUrlOverride] - 完整 baseUrl（含协议，如 https://host:port）
   */
  const updateServerConfig = (ip, port, fullBaseUrlOverride) => {
    applyFixedServerConfig();
    console.log('[ConfigStore] 已忽略运行时服务器配置改写:', {
      ip,
      port,
      fullBaseUrlOverride,
    });
  };

  /**
   * 清空配置
   * iOS 上架包不能处于无服务地址状态，因此这里会恢复固定外网地址。
   */
  const clearConfig = () => {
    applyFixedServerConfig();
    console.log('[ConfigStore] 已恢复固定外网服务器配置');
  };

  /**
   * 获取当前请求的基础 URL
   * 根据环境返回不同的地址：
   * - H5 开发环境：使用 Vite Proxy 代理路径（/lapi）
   * - H5 生产环境：使用固定外网地址
   * - App/小程序：使用固定外网地址
   *
   * @returns {string} 基础 URL
   */
  const getRequestBaseUrl = () => {
    // #ifdef H5
    // H5 环境：开发走代理，生产走配置
    if (import.meta.env.DEV) {
      // 开发环境：使用 Vite Proxy 代理路径
      return import.meta.env.VITE_PROXY_H5_API || '';
    }
    // 生产环境：使用固定外网地址
    return fullBaseUrl.value;
    // #endif

    // #ifdef APP-PLUS
    // App 环境下使用固定外网地址
    return fullBaseUrl.value;
    // #endif

    // #ifdef MP-WEIXIN
    // 微信小程序环境下使用固定外网地址
    return fullBaseUrl.value;
    // #endif

    // 默认返回固定外网地址
    return fullBaseUrl.value;
  };

  // 初始化时自动加载配置
  initConfig();

  return {
    // State
    baseUrl,
    serverIp,
    serverPort,
    // Getters
    isConfigured,
    fullBaseUrl,
    // Actions
    initConfig,
    updateBaseUrl,
    updateServerConfig,
    clearConfig,
    applyFixedServerConfig,
    getRequestBaseUrl,
  };
});
