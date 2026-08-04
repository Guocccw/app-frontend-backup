/**
 * 对齐 Util.getAppFunction ↔ app-operation WebBrowserPresenter 契约。
 * type: get_tmp / get_tmp_quick / get_acc / get_acc_quick / get_speed /
 *       get_speed_quick / is_s60 / thermal
 *
 * 优先调用自定义基座原生插件 Imom-AppFunction（内含 app-operation 测温测振能力），
 * 再尝试其它别名插件。
 */

const PLUGIN_CANDIDATES = [
  'Imom-AppFunction',
  'ImomAppFunction',
  'AppFunction',
  'getAppFunction',
];

const METHOD_CANDIDATES = ['getAppFunction', 'invoke', 'call', 'execute'];

function getNativePlugin() {
  if (
    typeof uni === 'undefined' ||
    typeof uni.requireNativePlugin !== 'function'
  ) {
    return null;
  }
  for (let i = 0; i < PLUGIN_CANDIDATES.length; i += 1) {
    try {
      const plugin = uni.requireNativePlugin(PLUGIN_CANDIDATES[i]);
      if (plugin) {
        return plugin;
      }
    } catch (error) {
      // 继续尝试下一个插件名
    }
  }
  return null;
}

function resolvePluginMethod(plugin) {
  if (!plugin) {
    return null;
  }
  if (typeof plugin === 'function') {
    return plugin.bind(null);
  }
  for (let i = 0; i < METHOD_CANDIDATES.length; i += 1) {
    const name = METHOD_CANDIDATES[i];
    if (typeof plugin[name] === 'function') {
      return plugin[name].bind(plugin);
    }
  }
  return null;
}

/** 自定义基座是否已打入 Imom-AppFunction（测温/测振/热成像） */
export function isAppFunctionPluginReady() {
  // #ifndef APP-PLUS
  return false;
  // #endif
  // #ifdef APP-PLUS
  return !!resolvePluginMethod(getNativePlugin());
  // #endif
}

/**
 * @param {{ type: string, from?: string }} param 与归档 option.param 一致
 * @returns {Promise<string|null>} 原生回调字符串；取消/失败返回 null；quick 无连接可返回 ''
 */
export function getAppFunction(param = {}) {
  const type = String(param?.type || '').trim();
  if (!type) {
    return Promise.resolve(null);
  }

  return new Promise(resolve => {
    // #ifndef APP-PLUS
    resolve(null);
    // #endif

    // #ifdef APP-PLUS
    const plugin = getNativePlugin();
    const method = resolvePluginMethod(plugin);
    if (!method) {
      console.warn('[getAppFunction] 未找到 Imom-AppFunction 原生插件', type);
      resolve(null);
      return;
    }

    let settled = false;
    const finish = value => {
      if (settled) {
        return;
      }
      settled = true;
      if (value == null) {
        resolve(null);
        return;
      }
      resolve(typeof value === 'string' ? value : String(value));
    };

    try {
      const payload = { type, from: param.from || '' };
      // UniModule 常见签名：method(options, callback)
      const ret = method(payload, result => finish(result));
      if (ret && typeof ret.then === 'function') {
        ret.then(finish).catch(() => finish(null));
        return;
      }
      // 同步返回且非空
      if (ret != null && ret !== undefined && typeof ret !== 'object') {
        finish(ret);
        return;
      }
      // 部分插件无回调时给超时兜底（测温测振 Activity 可能较长）
      setTimeout(() => {
        if (!settled) {
          finish(null);
        }
      }, 120000);
    } catch (error) {
      console.warn('[getAppFunction] 调用失败', type, error);
      finish(null);
    }
    // #endif
  });
}

/** 是否 S60 热成像机型（严格对齐原生 Build.MODEL.equals("S60")） */
export async function detectIsS60Device() {
  const res = await getAppFunction({ type: 'is_s60' });
  if (res != null && res !== '') {
    return String(res).toLowerCase() === 'true';
  }
  // 插件未接入时：仅用设备型号启发式（不能替代原生）
  // #ifdef APP-PLUS
  try {
    const model = String(plus?.device?.model || '').toUpperCase();
    return model === 'S60';
  } catch (error) {
    return false;
  }
  // #endif
  // #ifndef APP-PLUS
  return false;
  // #endif
}
