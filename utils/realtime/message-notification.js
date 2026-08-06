import { navigateMessageByRoute } from '@/config/message-route-registry.js';
import {
  MESSAGE_NEW_EVENT,
  MESSAGE_SYNC_EVENT,
  syncMessageState,
} from './message-sync.js';
import { isMessageSocketConnected } from './message-socket.js';

let initialized = false;
let pushClickHandler = null;

function getMessageTitle(record) {
  return record?.msg?.subject || record?.msg?.content || '新消息';
}

function getMessageContent(record) {
  return record?.msg?.content || record?.msg?.subject || '收到一条新消息';
}

function parsePayload(value) {
  if (!value) return null;
  if (typeof value === 'object') return value;
  if (typeof value !== 'string') return null;
  try {
    return JSON.parse(value);
  } catch (error) {
    return null;
  }
}

function readPushRecord(event) {
  const payload = event?.payload ?? event?.data ?? event;
  return parsePayload(payload);
}

function updateApplicationBadge(count) {
  const value = Number(count) || 0;

  // Android/iOS 使用 5+ 的应用角标；权限和系统开关由宿主系统控制。
  // #ifdef APP-PLUS
  try {
    if (typeof plus !== 'undefined' && plus.runtime?.setBadgeNumber) {
      plus.runtime.setBadgeNumber(value);
    }
  } catch (error) {
    console.warn('[MessageNotification] 更新 App 角标失败:', error);
  }
  // #endif

  // 鸿蒙使用 uni-app 的应用角标 API，参数就是最终数量，不做本地累加。
  // #ifdef APP-HARMONY
  try {
    if (typeof uni.setAppBadgeNumber === 'function') {
      uni.setAppBadgeNumber(value);
    }
  } catch (error) {
    console.warn('[MessageNotification] 更新鸿蒙 App 角标失败:', error);
  }
  // #endif
}

function createLocalNotification(record) {
  // 本地通知只在 App/Harmony 创建；H5 只显示前台提示，不伪造浏览器推送。
  // #ifdef APP-PLUS || APP-HARMONY
  if (typeof uni.createPushMessage !== 'function') return;
  uni.createPushMessage({
    title: getMessageTitle(record),
    content: getMessageContent(record),
    payload: JSON.stringify(record),
    fail: error => {
      console.warn('[MessageNotification] 创建本地通知失败:', error);
    },
  });
  // #endif
}

function showForegroundNotification(record) {
  showNoticeModal({
    title: getMessageTitle(record),
    icon: 'none',
    duration: 3000,
  });
}

function handlePushClick(event) {
  const record = readPushRecord(event);
  if (!record?.id || !record?.msg?.id) return;
  handleMessageClick(record);
}

function registerPushClickListener() {
  if (pushClickHandler) return;
  pushClickHandler = handlePushClick;

  // #ifdef APP-PLUS
  if (typeof plus !== 'undefined' && plus.push) {
    plus.push.addEventListener('click', pushClickHandler, false);
  }
  // #endif

  // #ifdef APP-HARMONY
  if (typeof uni.onPushMessage === 'function') {
    uni.onPushMessage(event => {
      if (event?.type === 'click') handlePushClick(event.data);
    });
  }
  // #endif
}

export async function handleMessageClick(record) {
  const api = uni.$API?.home;
  if (!record?.id) return false;

  try {
    if (api?.markHomeMessagesAsRead) {
      await api.markHomeMessagesAsRead([record.id]);
    }
    // WebSocket 已连接时，标记已读会由服务端 message-count 回推触发同步。
    // 只在实时连接不可用时主动补拉，避免同一次点击重复请求未读数。
    if (!isMessageSocketConnected()) {
      await syncMessageState({ reason: 'message-read', notify: false });
    }
  } catch (error) {
    console.warn('[MessageNotification] 标记消息已读失败:', error);
  }

  // 已读同步失败不应阻断已有业务页面的打开。
  return navigateMessageByRoute(record);
}

export function initializeMessageNotifications() {
  if (initialized) return;
  initialized = true;
  registerPushClickListener();

  uni.$on(MESSAGE_NEW_EVENT, records => {
    records.forEach(record => {
      showForegroundNotification(record);
      createLocalNotification(record);
    });
  });

  uni.$on(MESSAGE_SYNC_EVENT, payload => {
    updateApplicationBadge(payload?.counts?.alarm || 0);
  });
}
