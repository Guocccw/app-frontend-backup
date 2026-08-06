import { $t } from '@/locale/index.js';
import { resetMessageSyncState } from '@/utils/realtime/message-sync.js';
import { stopMessageRealtime } from '@/utils/realtime/message-socket.js';
import { clearSessionCookie } from '@/utils/auth-session-cookie.js';
import {
  getAuthSessionSnapshot,
  sanitizeAuthUrl,
} from '@/utils/auth-session-context.js';

const LOGIN_PATH = '/pages/login/login';

const AUTH_STORAGE_KEYS = [
  'token',
  'userInfo',
  'menuPermissions',
  'aiSearchAuthorizedMenus',
  'tanentId',
  'solutionId',
];

let isRedirectingToLogin = false;

function isLoginPage() {
  try {
    const pages = getCurrentPages();
    const current = pages[pages.length - 1];
    return current?.route ? `/${current.route}` === LOGIN_PATH : false;
  } catch (error) {
    return false;
  }
}

/** 清理完整会话边界：实时连接、同步状态和所有认证缓存必须一起失效。 */
export function clearAuthStorage() {
  stopMessageRealtime();
  resetMessageSyncState();

  AUTH_STORAGE_KEYS.forEach(key => {
    uni.removeStorageSync(key);
  });
  clearSessionCookie();
}

function redirectToLogin() {
  if (isRedirectingToLogin || isLoginPage()) return;

  isRedirectingToLogin = true;
  showNoticeModal({ title: $t('common.apiUnauthorized'), icon: 'none' });
  uni.reLaunch({
    url: LOGIN_PATH,
    complete: () => {
      setTimeout(() => {
        isRedirectingToLogin = false;
      }, 1000);
    },
  });
}

/**
 * 处理当前会话的鉴权失效。
 * 旧请求返回 401 时只拒绝请求，不得清理已经建立的新会话。
 */
export function handleUnauthorizedSession({
  requestSession,
  requestUrl = '',
} = {}) {
  const currentSession = getAuthSessionSnapshot();
  const capturedSession = requestSession || {};
  const traceUrl = sanitizeAuthUrl(requestUrl);
  const isCurrentSession =
    capturedSession.token === currentSession.token &&
    capturedSession.sessionCookie === currentSession.sessionCookie;

  if (!isCurrentSession) {
    console.warn(
      '[AuthSession] 忽略旧会话请求的 401，保留当前登录态:',
      traceUrl
    );
    return false;
  }

  console.error('[AuthSession] 当前会话失效，清理并跳转登录页:', traceUrl);
  clearAuthStorage();
  redirectToLogin();
  return true;
}
