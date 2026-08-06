import { readSessionCookie } from '@/utils/auth-session-cookie.js';

let lastSessionValue = null;
let sessionVersion = 0;

function readAuthToken() {
  return uni.getStorageSync('token') || '';
}

/** 请求开始时固定本次会话快照，响应回来后用它判断是否仍属于当前会话。 */
export function getAuthSessionSnapshot() {
  const token = readAuthToken();
  const sessionCookie = readSessionCookie();
  const nextSessionValue = `${token}\u0000${sessionCookie}`;
  if (nextSessionValue !== lastSessionValue) {
    lastSessionValue = nextSessionValue;
    sessionVersion += 1;
  }

  return {
    token,
    sessionCookie,
    sessionVersion,
  };
}

/** 日志只允许输出脱敏后的地址，避免 query 中的 token/signature 泄漏。 */
export function sanitizeAuthUrl(url) {
  return String(url || '').replace(
    /([?&](?:token|access_token|authentication|authorization|websocketToken|signature)=)[^&]*/gi,
    '$1[REDACTED]'
  );
}

/** 统一生成鉴权请求头，禁止调用方用旧 token 覆盖本次会话快照。 */
export function getAuthHeaders({
  session = getAuthSessionSnapshot(),
  header = {},
  includeCookie = false,
} = {}) {
  const requestHeader = {};
  Object.entries(header || {}).forEach(([key, value]) => {
    const normalizedKey = key.toLowerCase();
    if (
      normalizedKey === 'authentication' ||
      normalizedKey === 'authorization' ||
      normalizedKey === 'cookie'
    ) {
      return;
    }
    requestHeader[key] = value;
  });

  if (session.token) {
    requestHeader.Authentication = session.token;
  }
  if (includeCookie && session.sessionCookie) {
    requestHeader.Cookie = session.sessionCookie;
  }
  return requestHeader;
}
