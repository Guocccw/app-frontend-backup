import {
  emitMessageMenuRefresh,
} from '@/config/message-route-registry.js';
import { onMessageSocketSignal } from './message-socket.js';

export const MESSAGE_SYNC_EVENT = 'message-realtime-synced';
export const MESSAGE_NEW_EVENT = 'message-realtime-new';

let syncPromise = null;
let syncQueued = false;
let syncCooldownTimer = null;
let connectedSyncTimer = null;
let lastSyncStartedAt = 0;
let syncListenerReady = false;
let hasInitialSnapshot = false;
let syncGeneration = 0;
const seenMessageIds = new Set();

// 登录、首页 onShow 和 WebSocket 连接成功可能在同一时间触发同步。
// 后端消息接口对短时间重复请求有限制，这里合并同一短窗口内的同步。
const SYNC_COOLDOWN_MS = 1000;
const HOME_SHOW_COOLDOWN_MS = 5000;
const CONNECTED_SYNC_DELAY_MS = 1500;
const CONNECTED_SYNC_COOLDOWN_MS = 3000;

function parseResponse(response) {
  if (typeof response !== 'string') return response || {};
  try {
    return JSON.parse(response);
  } catch (error) {
    console.warn('[MessageSync] 解析 HTTP 消息响应失败:', error);
    return {};
  }
}

function normalizeMessageRow(row) {
  const msg = row?.msg;
  if (!row?.id || !msg?.id) return null;

  return {
    id: row.id,
    msg: {
      id: msg.id,
      msgLevel: msg.msgLevel,
      menuNo: msg.menuNo,
      dataId: msg.dataId,
      subject: msg.subject,
      content: msg.content,
      receiveDate: msg.receiveDate,
    },
  };
}

function readMessageRows(response) {
  const result = parseResponse(response);
  const rows = Array.isArray(result?.data) ? result.data : [];
  return rows.map(normalizeMessageRow).filter(Boolean);
}

function readMessageCounts(response) {
  const result = parseResponse(response);
  const data = result?.data || {};
  return {
    urgent: Number(data.priorityWorkCount) || 0,
    todo: Number(data.toDoCount) || 0,
    alarm: Number(data.messageAlertCount) || 0,
  };
}

function rememberMessageIds(rows) {
  rows.forEach(row => {
    seenMessageIds.add(row.msg.id);
  });

  while (seenMessageIds.size > 200) {
    const oldestId = seenMessageIds.values().next().value;
    seenMessageIds.delete(oldestId);
  }
}

async function requestMessageSnapshot() {
  const api = uni.$API?.home;
  if (!api) throw new Error('消息 API 尚未初始化');

  const [countResponse, listResponse] = await Promise.all([
    api.getHomeUnreadMessagesCountForApp(),
    api.getHomeMessageList({ page: 0, size: 50 }),
  ]);

  return {
    counts: readMessageCounts(countResponse),
    messages: readMessageRows(listResponse),
  };
}

async function syncOnce(options = {}) {
  const generation = syncGeneration;
  const snapshot = await requestMessageSnapshot();
  if (generation !== syncGeneration) return null;

  const newMessages = hasInitialSnapshot
    ? snapshot.messages.filter(row => !seenMessageIds.has(row.msg.id))
    : [];

  rememberMessageIds(snapshot.messages);
  hasInitialSnapshot = true;

  newMessages.forEach(emitMessageMenuRefresh);
  uni.$emit(MESSAGE_SYNC_EVENT, {
    ...snapshot,
    newMessages,
    reason: options.reason || 'signal',
  });
  if (newMessages.length && options.notify !== false) {
    uni.$emit(MESSAGE_NEW_EVENT, newMessages);
  }

  return {
    ...snapshot,
    newMessages,
  };
}

export function syncMessageState(options = {}) {
  if (syncPromise) {
    // 连接、首页切换和短时间多次 message-count 都合并到当前快照。
    if (
      options.reason !== 'connected' &&
      options.reason !== 'home-show' &&
      options.reason !== 'message-count'
    ) {
      syncQueued = true;
    }
    return syncPromise;
  }

  const elapsed = Date.now() - lastSyncStartedAt;
  const cooldown =
    options.reason === 'connected'
      ? CONNECTED_SYNC_COOLDOWN_MS
      : options.reason === 'home-show'
        ? HOME_SHOW_COOLDOWN_MS
        : SYNC_COOLDOWN_MS;
  if (lastSyncStartedAt && elapsed < cooldown) {
    if (
      options.reason === 'connected' ||
      options.reason === 'home-show' ||
      options.reason === 'message-count'
    ) {
      return Promise.resolve(null);
    }
    if (!syncCooldownTimer) {
      syncCooldownTimer = setTimeout(() => {
        syncCooldownTimer = null;
        syncMessageState(options);
      }, SYNC_COOLDOWN_MS - elapsed);
    }
    return Promise.resolve(null);
  }

  lastSyncStartedAt = Date.now();
  let currentPromise;
  currentPromise = syncOnce(options)
    .catch(error => {
      console.warn('[MessageSync] HTTP 消息同步失败:', error);
      return null;
    })
    .finally(async () => {
      // 会话失效时 resetMessageSyncState 会放弃旧 promise；旧请求完成后不得清理新会话的状态。
      if (syncPromise !== currentPromise) return;
      syncPromise = null;
      if (syncQueued) {
        syncQueued = false;
        const elapsedSinceStart = Date.now() - lastSyncStartedAt;
        const delay = Math.max(0, SYNC_COOLDOWN_MS - elapsedSinceStart);
        if (delay) {
          if (!syncCooldownTimer) {
            syncCooldownTimer = setTimeout(() => {
              syncCooldownTimer = null;
              syncMessageState({ reason: 'queued-signal' });
            }, delay);
          }
        } else {
          await syncMessageState({ reason: 'queued-signal' });
        }
      }
    });
  syncPromise = currentPromise;

  return syncPromise;
}

export function ensureMessageSyncListener() {
  if (syncListenerReady) return;
  syncListenerReady = true;
  onMessageSocketSignal(signal => {
    const reason = signal?.reason || 'socket-signal';
    if (reason === 'connected') {
      if (connectedSyncTimer) clearTimeout(connectedSyncTimer);
      connectedSyncTimer = setTimeout(() => {
        connectedSyncTimer = null;
        syncMessageState({ reason: 'connected' });
      }, CONNECTED_SYNC_DELAY_MS);
      return;
    }
    if (connectedSyncTimer) {
      clearTimeout(connectedSyncTimer);
      connectedSyncTimer = null;
    }
    syncMessageState({ reason });
  });
}

export function resetMessageSyncState() {
  syncGeneration += 1;
  syncPromise = null;
  seenMessageIds.clear();
  hasInitialSnapshot = false;
  syncQueued = false;
  lastSyncStartedAt = 0;
  if (connectedSyncTimer) {
    clearTimeout(connectedSyncTimer);
    connectedSyncTimer = null;
  }
  if (syncCooldownTimer) {
    clearTimeout(syncCooldownTimer);
    syncCooldownTimer = null;
  }
}
