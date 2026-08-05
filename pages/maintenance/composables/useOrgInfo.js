/**
 * 组织信息相关工具函数
 * 从登录态中获取 orgId / orgUuid，供保养派工等页面使用
 */
import { userInfoStore } from '@/stores/user.js';

export function readLoginUserInfo() {
  try {
    const raw = uni.getStorageSync('userInfo');
    if (raw) {
      return typeof raw === 'string' ? JSON.parse(raw) : raw;
    }
  } catch (error) {
    console.warn('[保养派工] 读取登录用户信息失败:', error);
  }
  const store = userInfoStore();
  return store.userInfo || {};
}

export function getCurrentOrgId() {
  return readLoginUserInfo().currentOrgId || '';
}

export function getCurrentOrgUuid() {
  return readLoginUserInfo().currentOrgUuid || '';
}
