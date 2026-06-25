/**
 * 组织信息相关工具函数
 * 从登录态中获取 orgId / orgUuid，供保养派工等页面使用
 */
import { userInfoStore } from '@/stores/user.js';

function pickFirst(source, paths) {
  for (const path of paths) {
    const value = path.split('.').reduce((acc, key) => acc?.[key], source);
    if (value !== null && value !== undefined && value !== '') return value;
  }
  return '';
}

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
  const info = readLoginUserInfo();
  return (
    pickFirst(info, ['currentOrgId', 'orgId', 'orgUnit.id', 'orgUnit.orgId', 'org.id', 'person.org.id']) ||
    uni.getStorageSync('currentOrgId') ||
    uni.getStorageSync('orgId') ||
    ''
  );
}

export function getCurrentOrgUuid() {
  const info = readLoginUserInfo();
  const orgId = getCurrentOrgId();
  const orgUnits = Array.isArray(info.orgUnits) ? info.orgUnits : [];
  const matchedOrg = orgUnits.find(
    item => String(item.id) === String(orgId) || String(item.orgId) === String(orgId)
  );
  // 组织 UUID 优先从登录态读取，与 AccountDTO.orgUuid / OrganizationDTO.uuid 对齐
  return (
    pickFirst(info, [
      'orgUuid',
      'currentOrgUuid',
      'orgUnit.uuid',
      'org.uuid',
      'person.org.uuid',
      'orgUnit.orgUuid',
      'org.orgUuid',
    ]) ||
    matchedOrg?.uuid ||
    ''
  );
}
