import { Client } from '@stomp/stompjs';
import { useConfigStore } from '@/stores/config';
import {
  getAuthHeaders,
  getAuthSessionSnapshot,
} from '@/utils/auth-session-context.js';
import { createSocketTaskAdapter } from './socket-task-adapter.js';

const SOCKET_PATH = '/gs-guide-websocket/websocket';
// 实时连接必须与登录和 HTTP 请求使用同一终端类型，否则服务端会把
// 当前 APP 会话识别为另一端登录，随后消息接口返回 401。
const TERMINAL_TYPE = 'APP';
const RECONNECT_DELAY = 10000;
const CONNECTION_TIMEOUT = 10000;
const HEARTBEAT_INTERVAL = 10000;

let stompClient = null;
let socketAdapter = null;
let currentUser = null;
let currentConnectionKey = '';
let connectionState = 'idle';
let manualStop = true;
let reconnectPromise = null;
let reconnectTimer = null;
const signalListeners = new Set();
const authInvalidListeners = new Set();
const activeSubscriptions = new Set();

function readStoredUserInfo() {
  const raw = uni.getStorageSync('userInfo');
  if (!raw) return {};
  if (typeof raw === 'string') {
    try {
      return JSON.parse(raw);
    } catch (error) {
      console.warn('[MessageSocket] 解析 userInfo 失败:', error);
      return {};
    }
  }
  return raw;
}

function hasValue(value) {
  return value !== null && value !== undefined && value !== '';
}

function validateUserInfo(userInfo) {
  const missingFields = ['websocketToken', 'accountUuid', 'accountName'].filter(
    field => !hasValue(userInfo?.[field])
  );

  if (missingFields.length) {
    console.warn(
      '[MessageSocket] 登录响应缺少实时连接字段，跳过连接:',
      missingFields
    );
    return false;
  }

  return true;
}

function getConnectionKey(userInfo, session) {
  return [
    userInfo.websocketToken,
    userInfo.accountUuid,
    userInfo.accountName,
    session.sessionVersion,
  ].join('|');
}

function readLatestUserInfo(fallbackUserInfo = {}) {
  const storedUserInfo = readStoredUserInfo();
  return validateUserInfo(storedUserInfo) ? storedUserInfo : fallbackUserInfo;
}

function getSocketBaseUrl() {
  const configStore = useConfigStore();
  return configStore.fullBaseUrl;
}

function buildH5DevelopmentSocketUrl(userInfo) {
  const protocol = location.protocol === 'https:' ? 'wss' : 'ws';
  const proxyBase = import.meta.env.VITE_PROXY_H5_API || '/lapi';
  return `${protocol}://${location.host}${proxyBase}${SOCKET_PATH}?websocketToken=${encodeURIComponent(
    userInfo.websocketToken
  )}&terminalType=${TERMINAL_TYPE}`;
}

function buildSocketUrl(userInfo) {
  const baseUrl = getSocketBaseUrl();
  if (!baseUrl) {
    throw new Error('实时消息服务器地址未配置');
  }

  // H5 开发环境的 HTTP 请求通过 Vite 代理完成登录，WebSocket 也必须走同一代理，
  // 让浏览器携带代理域下的登录会话；App/Harmony 仍然直连动态服务器地址。
  // #ifdef H5
  if (import.meta.env.DEV) return buildH5DevelopmentSocketUrl(userInfo);
  // #endif

  const socketBaseUrl = baseUrl.replace(/^http/i, 'ws').replace(/\/$/, '');
  return `${socketBaseUrl}${SOCKET_PATH}?websocketToken=${encodeURIComponent(
    userInfo.websocketToken
  )}&terminalType=${TERMINAL_TYPE}`;
}

function emitSignal(signal) {
  signalListeners.forEach(listener => {
    try {
      listener(signal);
    } catch (error) {
      console.error('[MessageSocket] 信号监听处理失败:', error);
    }
  });
}

function emitAuthInvalid(kind) {
  authInvalidListeners.forEach(listener => {
    try {
      listener({ kind });
    } catch (error) {
      console.error('[MessageSocket] 登录失效监听处理失败:', error);
    }
  });
}

function sanitizeStompDebugMessage(message) {
  return String(message)
    .replace(/([?&]websocketToken=)[^&\s]*/gi, '$1[REDACTED]')
    .replace(/(websocketToken\s*[:=]\s*)[^\s,;]+/gi, '$1[REDACTED]')
    .replace(/(Authentication\s*:\s*)[^\r\n]*/gi, '$1[REDACTED]')
    .replace(/(Cookie\s*:\s*)[^\r\n]*/gi, '$1[REDACTED]');
}

function clearSubscriptions() {
  activeSubscriptions.forEach(subscription => {
    try {
      subscription.unsubscribe();
    } catch (error) {
      console.warn('[MessageSocket] 清理订阅失败:', error);
    }
  });
  activeSubscriptions.clear();
}

function subscribeTopics() {
  const accountName = currentUser.accountName;
  const accountUuid = currentUser.accountUuid;

  activeSubscriptions.add(stompClient.subscribe(
    `/user/${accountName}/${TERMINAL_TYPE}/shotOut/messageTip`,
    () => emitAuthInvalid('SHOTOUT')
  ));
  activeSubscriptions.add(stompClient.subscribe(
    `/user/${accountName}/${TERMINAL_TYPE}/forceLogin/messageTip`,
    () => emitAuthInvalid('FORCELOGIN')
  ));
  activeSubscriptions.add(stompClient.subscribe(
    `/user/${accountUuid}/${TERMINAL_TYPE}/messageCount/messageTip`,
    () => emitSignal({ reason: 'message-count' })
  ));
}

function createStompClient(userInfo) {
  const client = new Client({
    webSocketFactory: () => {
      // STOMP 自动建立底层连接时重新读取最新会话，不能闭包保留旧 token/cookie。
      const latestUserInfo = readLatestUserInfo(userInfo);
      const session = getAuthSessionSnapshot();
      socketAdapter = createSocketTaskAdapter({
        url: buildSocketUrl(latestUserInfo),
        header: getAuthHeaders({
          session,
          includeCookie: true,
          header: { 'terminal-type': TERMINAL_TYPE },
        }),
      });
      return socketAdapter;
    },
    connectHeaders: {
      websocketToken: userInfo.websocketToken,
      terminalType: TERMINAL_TYPE,
    },
    connectionTimeout: CONNECTION_TIMEOUT,
    // 关闭 STOMP 内置重连，统一由下方重建 client，确保 URL、用户和会话同步更新。
    reconnectDelay: 0,
    heartbeatIncoming: HEARTBEAT_INTERVAL,
    heartbeatOutgoing: HEARTBEAT_INTERVAL,
    debug: message => {
      if (import.meta.env.DEV) {
        console.debug('[MessageSocket]', sanitizeStompDebugMessage(message));
      }
    },
  });

  client.onConnect = () => {
    if (client !== stompClient) return;
    if (reconnectTimer) {
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }
    connectionState = 'connected';
    clearSubscriptions();
    subscribeTopics();
    emitSignal({ reason: 'connected' });
  };

  client.onStompError = frame => {
    console.error('[MessageSocket] STOMP 错误:', frame?.headers?.message);
  };

  client.onWebSocketError = error => {
    if (client !== stompClient) return;
    connectionState = 'idle';
    console.warn('[MessageSocket] WebSocket 错误:', error);
    scheduleReconnect();
  };

  client.onWebSocketClose = () => {
    if (client !== stompClient) return;
    connectionState = 'idle';
    clearSubscriptions();
    scheduleReconnect();
  };

  client.onDisconnect = () => {
    if (client !== stompClient) return;
    if (connectionState !== 'connected') connectionState = 'idle';
  };

  return client;
}

export function onMessageSocketSignal(listener) {
  if (typeof listener !== 'function') return () => {};
  signalListeners.add(listener);
  return () => signalListeners.delete(listener);
}

export function onMessageSocketAuthInvalid(listener) {
  if (typeof listener !== 'function') return () => {};
  authInvalidListeners.add(listener);
  return () => authInvalidListeners.delete(listener);
}

export function isMessageSocketConnected() {
  return connectionState === 'connected';
}

function clearReconnectTimer() {
  if (!reconnectTimer) return;
  clearTimeout(reconnectTimer);
  reconnectTimer = null;
}

function scheduleReconnect() {
  if (manualStop || reconnectTimer || !stompClient) return;
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    reconnectMessageSocket();
  }, RECONNECT_DELAY);
}

export function connectMessageSocket(userInfo = readStoredUserInfo()) {
  const nextUser = readLatestUserInfo(userInfo || {});
  const session = getAuthSessionSnapshot();
  if (!session.token) {
    console.warn('[MessageSocket] 当前没有有效登录 token，跳过连接');
    return Promise.resolve(false);
  }
  if (!validateUserInfo(nextUser)) return Promise.resolve(false);

  const nextKey = getConnectionKey(nextUser, session);
  if (stompClient && currentConnectionKey !== nextKey) {
    disconnectMessageSocket();
    manualStop = false;
  }

  if (stompClient) {
    manualStop = false;
    return Promise.resolve(true);
  }

  manualStop = false;
  currentUser = nextUser;
  currentConnectionKey = nextKey;
  connectionState = 'connecting';

  try {
    stompClient = createStompClient(nextUser);
    stompClient.activate();
    return Promise.resolve(true);
  } catch (error) {
    connectionState = 'idle';
    stompClient = null;
    socketAdapter = null;
    console.error('[MessageSocket] 启动连接失败:', error);
    return Promise.resolve(false);
  }
}

export function reconnectMessageSocket(userInfo = currentUser || readStoredUserInfo()) {
  if (manualStop) return Promise.resolve(false);
  const nextUser = readLatestUserInfo(userInfo || {});
  const session = getAuthSessionSnapshot();
  if (!session.token || !validateUserInfo(nextUser)) {
    disconnectMessageSocket();
    return Promise.resolve(false);
  }

  const nextKey = getConnectionKey(nextUser, session);
  if (!stompClient) return connectMessageSocket(nextUser);
  if (
    currentConnectionKey === nextKey &&
    (connectionState === 'connected' || connectionState === 'connecting')
  ) {
    return Promise.resolve(true);
  }
  if (reconnectPromise) return reconnectPromise;

  const client = stompClient;
  clearReconnectTimer();
  clearSubscriptions();
  stompClient = null;
  socketAdapter = null;
  connectionState = 'idle';
  reconnectPromise = client
    .deactivate({ force: true })
    .catch(error => {
      console.warn('[MessageSocket] 立即重连关闭旧连接失败:', error);
    })
    .then(() => {
      if (manualStop) return false;
      currentUser = nextUser;
      currentConnectionKey = nextKey;
      connectionState = 'connecting';
      try {
        stompClient = createStompClient(nextUser);
        stompClient.activate();
        return true;
      } catch (error) {
        connectionState = 'idle';
        stompClient = null;
        socketAdapter = null;
        console.error('[MessageSocket] 重建连接失败:', error);
        return false;
      }
    })
    .finally(() => {
      reconnectPromise = null;
    });

  return reconnectPromise;
}

export function checkMessageSocket() {
  const userInfo = readLatestUserInfo(currentUser || readStoredUserInfo());
  const session = getAuthSessionSnapshot();
  if (!session.token) return Promise.resolve(false);
  const nextKey = validateUserInfo(userInfo)
    ? getConnectionKey(userInfo, session)
    : '';
  if (stompClient && nextKey && currentConnectionKey !== nextKey) {
    disconnectMessageSocket();
    manualStop = false;
  }
  if (!stompClient) return connectMessageSocket(userInfo);
  if (connectionState === 'connecting' || isMessageSocketConnected()) {
    return Promise.resolve(true);
  }
  if (!isMessageSocketConnected()) return reconnectMessageSocket(userInfo);
  return Promise.resolve(true);
}

export function disconnectMessageSocket() {
  manualStop = true;
  clearReconnectTimer();
  connectionState = 'idle';
  currentUser = null;
  currentConnectionKey = '';
  clearSubscriptions();

  const client = stompClient;
  const adapter = socketAdapter;
  stompClient = null;
  socketAdapter = null;
  if (client) {
    client.deactivate({ force: true }).catch(error => {
      console.warn('[MessageSocket] 断开实时消息连接失败:', error);
    });
  }

  if (adapter) {
    adapter.close();
  }
}

export const startMessageRealtime = connectMessageSocket;
export const stopMessageRealtime = disconnectMessageSocket;
export const checkMessageRealtime = checkMessageSocket;
export const reconnectMessageRealtime = reconnectMessageSocket;
