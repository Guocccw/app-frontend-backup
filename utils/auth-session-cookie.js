const SESSION_COOKIE_STORAGE_KEY = 'authSessionCookie';

function normalizeSessionCookie(cookie) {
  if (typeof cookie !== 'string') return '';
  const cookiePair = cookie.split(';', 1)[0].trim();
  const separatorIndex = cookiePair.indexOf('=');
  if (separatorIndex <= 0) return '';

  const cookieName = cookiePair.slice(0, separatorIndex).trim();
  return cookieName.toUpperCase() === 'SESSION' ? cookiePair : '';
}

/** 保存登录响应 `res.cookies` 中的 SESSION，仅保留握手需要的 name=value。 */
export function persistSessionCookie(cookies) {
  const sessionCookie = Array.isArray(cookies)
    ? cookies.map(normalizeSessionCookie).find(Boolean) || ''
    : '';
  if (sessionCookie) {
    uni.setStorageSync(SESSION_COOKIE_STORAGE_KEY, sessionCookie);
  } else {
    clearSessionCookie();
  }
  return sessionCookie;
}

export function readSessionCookie() {
  return normalizeSessionCookie(
    String(uni.getStorageSync(SESSION_COOKIE_STORAGE_KEY) || '')
  );
}

export function clearSessionCookie() {
  uni.removeStorageSync(SESSION_COOKIE_STORAGE_KEY);
}
