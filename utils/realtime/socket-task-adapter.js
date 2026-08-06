/**
 * 将 uni.connectSocket 返回的 SocketTask 适配成 STOMP Client 需要的 WebSocket 形态。
 * uni-app 官方建议使用 SocketTask 管理多条连接，这里不调用全局 socket API。
 */
export function createSocketTaskAdapter(options = {}) {
  const { url, header, protocols } = options;
  const task = uni.connectSocket({
    url,
    header,
    protocols,
    complete: () => {},
  });

  if (!task) {
    throw new Error('创建实时消息 SocketTask 失败');
  }

  let readyState = 0;
  let openEvent = null;
  let closeEvent = null;
  let errorEvent = null;
  let onopen = null;
  let onmessage = null;
  let onclose = null;
  let onerror = null;
  const eventListeners = new Map();

  const dispatch = (type, event) => {
    const propertyHandler = {
      open: onopen,
      message: onmessage,
      close: onclose,
      error: onerror,
    }[type];

    if (typeof propertyHandler === 'function') {
      propertyHandler(event);
    }

    const listeners = eventListeners.get(type) || [];
    listeners.slice().forEach(listener => listener(event));
  };

  const socket = {
    CONNECTING: 0,
    OPEN: 1,
    CLOSING: 2,
    CLOSED: 3,
    get readyState() {
      return readyState;
    },
    send(data) {
      task.send({
        data,
        fail: error => {
          errorEvent = error;
          dispatch('error', error);
        },
      });
    },
    close(code = 1000, reason = '') {
      if (readyState === 2 || readyState === 3) return;
      readyState = 2;
      task.close({ code, reason });
    },
    addEventListener(type, listener) {
      if (typeof listener !== 'function') return;
      const listeners = eventListeners.get(type) || [];
      if (!listeners.includes(listener)) listeners.push(listener);
      eventListeners.set(type, listeners);
    },
    removeEventListener(type, listener) {
      const listeners = eventListeners.get(type) || [];
      eventListeners.set(
        type,
        listeners.filter(item => item !== listener)
      );
    },
  };

  Object.defineProperties(socket, {
    onopen: {
      configurable: true,
      get: () => onopen,
      set: handler => {
        onopen = handler;
        if (readyState === 1 && typeof handler === 'function') {
          Promise.resolve().then(() => handler(openEvent || {}));
        }
      },
    },
    onmessage: {
      configurable: true,
      get: () => onmessage,
      set: handler => {
        onmessage = handler;
      },
    },
    onclose: {
      configurable: true,
      get: () => onclose,
      set: handler => {
        onclose = handler;
        if (readyState === 3 && typeof handler === 'function') {
          Promise.resolve().then(() => handler(closeEvent || {}));
        }
      },
    },
    onerror: {
      configurable: true,
      get: () => onerror,
      set: handler => {
        onerror = handler;
        if (errorEvent && typeof handler === 'function') {
          Promise.resolve().then(() => handler(errorEvent));
        }
      },
    },
  });

  task.onOpen(event => {
    readyState = 1;
    openEvent = event || {};
    dispatch('open', openEvent);
  });

  task.onMessage(event => {
    dispatch('message', { data: event?.data });
  });

  task.onError(error => {
    errorEvent = error || {};
    dispatch('error', errorEvent);
  });

  task.onClose(event => {
    readyState = 3;
    closeEvent = event || {};
    dispatch('close', closeEvent);
  });

  return socket;
}
