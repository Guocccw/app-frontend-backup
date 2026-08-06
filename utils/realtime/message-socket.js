import { Client } from '@stomp/stompjs';
import { useConfigStore } from '@/stores/config';
import { createSocketTaskAdapter } from './socket-task-adapter.js';

const SOCKET_PATH = '/gs-guide-websocket/websocket';
// 必须与本项目登录请求使用的终端类型保持一致，否则实时连接可能使 APP 会话失效。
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

function getConnectionKey(userInfo) {
  return [
    userInfo.websocketToken,
    userInfo.accountUuid,
    userInfo.accountName,
  ].join('|');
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
    .replace(/(websocketToken:)[^\r\n]*/gi, '$1[REDACTED]')
    .replace(/(Authentication:)[^\r\n]*/gi, '$1[REDACTED]');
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
  const socketUrl = buildSocketUrl(userInfo);
  const authToken = uni.getStorageSync('token');

  const client = new Client({
    webSocketFactory: () => {
      socketAdapter = createSocketTaskAdapter({
        url: socketUrl,
        header: authToken
          ? {
              Authentication: authToken,
            }
          : undefined,
      });
      return socketAdapter;
    },
    connectHeaders: {
      websocketToken: userInfo.websocketToken,
      terminalType: TERMINAL_TYPE,
    },
    connectionTimeout: CONNECTION_TIMEOUT,
    reconnectDelay: RECONNECT_DELAY,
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
  };

  client.onWebSocketClose = () => {
    if (client !== stompClient) return;
    connectionState = 'idle';
    clearSubscriptions();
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

export function connectMessageSocket(userInfo = readStoredUserInfo()) {
  const nextUser = userInfo || {};
  if (!uni.getStorageSync('token')) {
    console.warn('[MessageSocket] 当前没有有效登录 token，跳过连接');
    return Promise.resolve(false);
  }
  if (!validateUserInfo(nextUser)) return Promise.resolve(false);

  const nextKey = getConnectionKey(nextUser);
  if (stompClient && currentConnectionKey !== nextKey) {
    disconnectMessageSocket();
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
  if (!stompClient) return connectMessageSocket(userInfo);
  if (connectionState === 'connected' || connectionState === 'connecting') {
    return Promise.resolve(true);
  }
  if (reconnectPromise) return reconnectPromise;

  const client = stompClient;
  reconnectPromise = client
    .deactivate({ force: true })
    .catch(error => {
      console.warn('[MessageSocket] 立即重连关闭旧连接失败:', error);
    })
    .then(() => {
      if (manualStop || client !== stompClient) return false;
      connectionState = 'connecting';
      client.activate();
      return true;
    })
    .finally(() => {
      reconnectPromise = null;
    });

  return reconnectPromise;
}

export function checkMessageSocket() {
  const userInfo = currentUser || readStoredUserInfo();
  if (!stompClient) return connectMessageSocket(userInfo);
  if (connectionState === 'connecting' || isMessageSocketConnected()) {
    return Promise.resolve(true);
  }
  if (!isMessageSocketConnected()) return reconnectMessageSocket(userInfo);
  return Promise.resolve(true);
}

export function disconnectMessageSocket() {
  manualStop = true;
  connectionState = 'idle';
  currentUser = null;
  currentConnectionKey = '';
  clearSubscriptions();

  const client = stompClient;
  stompClient = null;
  if (client) {
    client.deactivate({ force: true }).catch(error => {
      console.warn('[MessageSocket] 断开实时消息连接失败:', error);
    });
  }

  if (socketAdapter) {
    socketAdapter.close();
    socketAdapter = null;
  }
}

export const startMessageRealtime = connectMessageSocket;
export const stopMessageRealtime = disconnectMessageSocket;
export const checkMessageRealtime = checkMessageSocket;
export const reconnectMessageRealtime = reconnectMessageSocket;
