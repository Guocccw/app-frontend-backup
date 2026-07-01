import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import {
  getFixedProductionBaseUrl,
  isFixedProductionEnvSelected,
} from '@/utils/server-config';

// Storage Key 常量
const SERVER_URL_KEY = 'SERVER_URL';
const SERVER_IP_KEY = 'SERVER_IP';
const SERVER_PORT_KEY = 'SERVER_PORT';

/**
 * 服务器配置 Store
 * 用于管理后端地址的动态配置（内网多环境）
 *
 * 注意：
 * - App 环境下：直接使用该动态 IP，不再依赖 Vite Proxy
 * - H5 开发环境下：仍然使用 Vite Proxy 配置（便于本地开发调试）
 */
export const useConfigStore = defineStore('config', () => {
  // ==================== State ====================

  /**
   * 基础 URL
   * 初始值优先从 LocalStorage 读取，否则为空字符串
   */
  const baseUrl = ref('');

  /**
   * 服务器 IP
   */
  const serverIp = ref('');

  /**
   * 服务器端口
   */
  const serverPort = ref('');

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
   * 初始化配置
   * 从 LocalStorage 读取保存的配置
   */
  const initConfig = () => {
    try {
      const savedUrl = uni.getStorageSync(SERVER_URL_KEY);
      const savedIp = uni.getStorageSync(SERVER_IP_KEY);
      const savedPort = uni.getStorageSync(SERVER_PORT_KEY);

      if (savedUrl) {
        baseUrl.value = savedUrl;
      }
      if (savedIp) {
        serverIp.value = savedIp;
      }
      if (savedPort) {
        serverPort.value = savedPort;
      }

      // 兼容性处理：如果有 IP 和端口但没有 URL，自动构建 URL
      if (!baseUrl.value && savedIp && savedPort) {
        baseUrl.value = `${savedIp}:${savedPort}`;
      }
    } catch (e) {
      console.error('[ConfigStore] 初始化配置失败:', e);
    }
  };

  /**
   * 更新服务器基础 URL
   * @param {string} url - 服务器地址（如：192.168.1.100:8080）
   */
  const updateBaseUrl = url => {
    try {
      baseUrl.value = url;
      uni.setStorageSync(SERVER_URL_KEY, url);
      console.log('[ConfigStore] 服务器地址已更新:', url);
    } catch (e) {
      console.error('[ConfigStore] 更新服务器地址失败:', e);
    }
  };

  /**
   * 更新服务器 IP 和端口
   * @param {string} ip - 服务器 IP
   * @param {string} port - 服务器端口
   */
  const updateServerConfig = (ip, port) => {
    try {
      serverIp.value = ip;
      serverPort.value = port;

      // 同时更新 baseUrl
      const url = `${ip}:${port}`;
      baseUrl.value = url;

      // 保存到 LocalStorage
      uni.setStorageSync(SERVER_IP_KEY, ip);
      uni.setStorageSync(SERVER_PORT_KEY, port);
      uni.setStorageSync(SERVER_URL_KEY, url);

      console.log('[ConfigStore] 服务器配置已更新:', { ip, port, url });
    } catch (e) {
      console.error('[ConfigStore] 更新服务器配置失败:', e);
    }
  };

  /**
   * 清空配置
   */
  const clearConfig = () => {
    try {
      baseUrl.value = '';
      serverIp.value = '';
      serverPort.value = '';
      uni.removeStorageSync(SERVER_URL_KEY);
      uni.removeStorageSync(SERVER_IP_KEY);
      uni.removeStorageSync(SERVER_PORT_KEY);
      console.log('[ConfigStore] 配置已清空');
    } catch (e) {
      console.error('[ConfigStore] 清空配置失败:', e);
    }
  };

  /**
   * 获取当前请求的基础 URL
   * 根据环境返回不同的地址：
   * - H5 开发环境：使用 Vite Proxy 代理路径（/lapi）
   * - H5 生产环境：使用动态配置的 IP:端口
   * - App/小程序：使用动态配置的 IP:端口
   *
   * @returns {string} 基础 URL
   */
  const getRequestBaseUrl = () => {
    // #ifdef H5
    // H5 环境：开发走代理，生产走配置；选中固定生产环境时直连该地址
    if (import.meta.env.DEV) {
      if (isFixedProductionEnvSelected()) {
        return getFixedProductionBaseUrl();
      }
      // 开发环境：使用 Vite Proxy 代理路径
      return import.meta.env.VITE_PROXY_H5_API || '';
    }
    // 生产环境：使用动态配置的地址
    return fullBaseUrl.value;
    // #endif

    // #ifdef APP-PLUS
    // App 环境下使用动态配置的地址
    return fullBaseUrl.value;
    // #endif

    // #ifdef APP-HARMONY
    // 鸿蒙端同样走登录后配置的服务器地址（无 plus / 无 H5 代理）
    return fullBaseUrl.value;
    // #endif

    // #ifdef MP-WEIXIN
    // 微信小程序环境下使用动态配置的地址
    return fullBaseUrl.value;
    // #endif

    // 默认返回动态配置的地址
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
    getRequestBaseUrl,
  };
});

