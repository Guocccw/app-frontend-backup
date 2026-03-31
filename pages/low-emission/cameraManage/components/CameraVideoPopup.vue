<template>
  <u-popup
    v-model:show="popupVisible"
    mode="center"
    :round="16"
    :close-on-click-overlay="true"
    closeable
    bg-color="#ffffff"
    @close="handleClose"
  >
    <view class="video-popup">
      <view class="popup-title">
        {{ popupTitle }}
      </view>

      <view class="camera-brief">
        <text class="brief-text">摄像头：{{ cameraName }}</text>
        <text class="brief-text">编号：{{ cameraCode }}</text>
      </view>

      <view v-if="isHistoryMode" class="time-range">
        <view class="time-item" @click="openTimePicker('start')">
          <text class="time-label">开始时间</text>
          <text class="time-value">{{ startText }}</text>
        </view>
        <text class="time-separator">-</text>
        <view class="time-item" @click="openTimePicker('end')">
          <text class="time-label">结束时间</text>
          <text class="time-value">{{ endText }}</text>
        </view>
      </view>

      <view class="player-wrap">
        <view v-if="hasStatusTip" class="status-tip">{{ statusTip }}</view>
        <view
          v-show="!hasStatusTip"
          :id="pluginContainerId"
          class="plugin-wrap"
        ></view>
      </view>

      <view v-if="isHistoryMode" class="history-actions">
        <u-button type="primary" @click="handleStartPlayback">
          开始回放
        </u-button>
      </view>
    </view>

    <u-datetime-picker
      :show="pickerVisible.start"
      mode="datetime"
      :model-value="timeRange.start"
      @confirm="handleTimeConfirm('start', $event)"
      @cancel="closeTimePicker('start')"
      @close="closeTimePicker('start')"
    />

    <u-datetime-picker
      :show="pickerVisible.end"
      mode="datetime"
      :model-value="timeRange.end"
      @confirm="handleTimeConfirm('end', $event)"
      @cancel="closeTimePicker('end')"
      @close="closeTimePicker('end')"
    />
  </u-popup>
</template>

<script setup>
import { computed, nextTick, reactive, ref, watch } from 'vue';
import { formatDateTime } from '@/common/utils';

const HIK_WEB_VIDEO_CTRL = '/static/hikvision/webVideoCtrl.js';
const pluginContainerId = 'hik-plugin-container';
const DEFAULT_DISPLAY_TEXT = '--';
const DEFAULT_DEVICE_PORT = '80';
const PLAY_PORT = '7681';
const MAIN_STREAM_TYPE = 1;
const LOGIN_PROTOCOL = 1;
const HISTORY_RANGE_DURATION = 60 * 60 * 1000;
const LIVE_MODE = 'live';
const HISTORY_MODE = 'history';

const TEXT = Object.freeze({
  historyTitle: '查看历史',
  liveTitle: '实时监控',
  unsupported: '当前端暂不支持海康插件播放，请使用 H5 端查看',
  incompleteDeviceInfo: '摄像头登录信息不完整，无法播放',
  controllerMissing: 'WebVideoCtrl 不存在',
  controllerLoadFailed: 'WebVideoCtrl 加载失败',
  browserUnsupported: '当前浏览器不支持海康无插件播放',
  loginFailed: '登录摄像头失败',
  invalidChannel: '无效的通道号',
  websocketUnsupported: '设备不支持 WebSocket 取流',
  liveStartFailed: '实时监控启动失败',
  historyStartFailed: '历史回放启动失败',
  playFailed: '播放失败',
});

/**
 * 弹窗接收的摄像头信息，当前只依赖名称、编号和通道号。
 *
 * @typedef {Object} CameraInfo
 * @property {string | number=} name
 * @property {string | number=} code
 * @property {string | number=} channelNumber
 */

/**
 * 海康设备信息。接口字段并不完全稳定，所以组件内部会做字段兜底。
 *
 * @typedef {Object} VideoInfo
 * @property {string=} ip
 * @property {string=} host
 * @property {string=} deviceIp
 * @property {string | number=} port
 * @property {string | number=} devicePort
 * @property {string=} username
 * @property {string=} userName
 * @property {string=} user
 * @property {string=} password
 * @property {string=} passwd
 */

/**
 * 归一化后的设备登录信息，供登录、播放和登出统一复用。
 *
 * @typedef {Object} DeviceLoginInfo
 * @property {string} ip
 * @property {string} port
 * @property {string} username
 * @property {string} password
 * @property {string} identify
 */

/**
 * u-datetime-picker confirm 事件返回的数据结构。
 *
 * @typedef {Object} DateTimePickerPayload
 * @property {string | number | Date=} value
 */

/**
 * 时间选择器字段名。
 *
 * @typedef {'start' | 'end'} TimeField
 */

const props = defineProps({
  show: {
    type: Boolean,
    default: false,
  },
  mode: {
    type: String,
    default: LIVE_MODE,
  },
  camera: {
    type: Object,
    default: () => ({}),
  },
  video: {
    type: Object,
    default: () => ({}),
  },
});

const emit = defineEmits(['update:show', 'close']);

// statusTip 既驱动占位提示文案，也控制插件容器的显隐。
const statusTip = ref('');
// pickerVisible 统一管理两个时间选择器，避免 start/end 各自维护一套方法。
const pickerVisible = reactive({
  start: false,
  end: false,
});
// 组件生命周期内只初始化一次插件，后续复用容器和实例。
const pluginInited = ref(false);
// 缓存脚本加载 Promise，避免多次打开弹窗时重复注入同一个 SDK。
let scriptLoadingPromise = null;

const timeRange = reactive({
  start: Date.now() - HISTORY_RANGE_DURATION,
  end: Date.now(),
});

const popupVisible = computed({
  get: () => props.show,
  set: value => emit('update:show', value),
});

const isHistoryMode = computed(() => props.mode === HISTORY_MODE);
const popupTitle = computed(() =>
  isHistoryMode.value ? TEXT.historyTitle : TEXT.liveTitle
);
const hasStatusTip = computed(() => Boolean(statusTip.value));
const cameraName = computed(() => normalizeDisplayText(props.camera?.name));
const cameraCode = computed(() => normalizeDisplayText(props.camera?.code));
const startText = computed(() => formatDateTime(timeRange.start));
const endText = computed(() => formatDateTime(timeRange.end));

/**
 * 按优先级取第一个有效值，兼容后端字段名不稳定的情况。
 *
 * @param {...any} values
 * @returns {any}
 */
const pickFirst = (...values) => {
  for (const value of values) {
    if (value !== undefined && value !== null && value !== '') return value;
  }
  return '';
};

/**
 * 统一组件展示文本的兜底规则，模板层只负责渲染，不再写重复判空。
 *
 * @param {any} value
 * @returns {string}
 */
const normalizeDisplayText = value => {
  if (value === undefined || value === null || value === '') {
    return DEFAULT_DISPLAY_TEXT;
  }
  return String(value);
};

/**
 * 把未知错误对象归一化为可展示文案。
 *
 * @param {any} error
 * @returns {string}
 */
const getErrorMessage = error => {
  if (typeof error?.message === 'string' && error.message) {
    return error.message;
  }
  return TEXT.playFailed;
};

/**
 * 所有播放链路统一走这里报错，确保页面提示与 toast 行为一致。
 *
 * @param {any} error
 */
const handlePlayerError = error => {
  const message = getErrorMessage(error);
  statusTip.value = message;
  uni.showToast({
    title: message,
    icon: 'none',
  });
};

const clearStatusTip = () => {
  statusTip.value = '';
};

/**
 * 时间范围始终保证“结束时间 >= 开始时间”，避免回放接口收到非法时间段。
 */
const ensurePlaybackRange = () => {
  if (timeRange.end < timeRange.start) {
    timeRange.end = timeRange.start;
  }
};

/**
 * 把时间戳转换成海康回放接口要求的 `YYYY-MM-DD HH:mm:ss` 格式。
 *
 * @param {string | number | Date} value
 * @returns {string}
 */
const normalizePlaybackTime = value => {
  const date = new Date(Number(value));
  const fill = number => String(number).padStart(2, '0');

  return `${date.getFullYear()}-${fill(date.getMonth() + 1)}-${fill(
    date.getDate()
  )} ${fill(date.getHours())}:${fill(date.getMinutes())}:${fill(
    date.getSeconds()
  )}`;
};

/**
 * 归一化海康设备登录信息，所有登录、播放、登出逻辑都从这里取值。
 *
 * @returns {DeviceLoginInfo}
 */
const getDeviceInfo = () => {
  const ip = String(
    pickFirst(props.video?.ip, props.video?.host, props.video?.deviceIp)
  );
  const port = String(
    pickFirst(props.video?.port, props.video?.devicePort, DEFAULT_DEVICE_PORT)
  );
  const username = String(
    pickFirst(props.video?.username, props.video?.userName, props.video?.user)
  );
  const password = String(
    pickFirst(props.video?.password, props.video?.passwd)
  );

  return {
    ip,
    port,
    username,
    password,
    identify: ip ? `${ip}_${port}` : '',
  };
};

/**
 * 进入播放器链路前统一校验设备登录信息，缺失时直接抛出业务错误中断后续流程。
 *
 * @returns {DeviceLoginInfo}
 */
const ensureDeviceInfo = () => {
  const deviceInfo = getDeviceInfo();

  if (!deviceInfo.ip || !deviceInfo.username || !deviceInfo.password) {
    throw new Error(TEXT.incompleteDeviceInfo);
  }

  return deviceInfo;
};

/**
 * 当前组件只支持单通道播放，通道号无效时阻断播放，避免把错误传给 SDK。
 *
 * @returns {number}
 */
const getPlaybackChannel = () => {
  const channel = Number(props.camera?.channelNumber);

  if (!Number.isFinite(channel) || channel <= 0) {
    throw new Error(TEXT.invalidChannel);
  }

  return channel;
};

/**
 * 构造实时预览与历史回放共用的基础参数。
 *
 * @param {number} channel
 * @returns {{ iPort: string, iStreamType: number, iChannelID: number }}
 */
const createStreamOptions = channel => ({
  iPort: PLAY_PORT,
  iStreamType: MAIN_STREAM_TYPE,
  iChannelID: channel,
});

/**
 * 动态注入海康播放器脚本。这里不直接依赖构建期 import，避免 uni-app 多端打包报错。
 *
 * @param {string} src
 * @returns {Promise<void>}
 */
const loadScript = src =>
  new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(TEXT.controllerLoadFailed));
    document.head.appendChild(script);
  });

/**
 * 获取海康播放器控制器实例。调用方默认已经在 H5 且脚本已准备完毕。
 *
 * @returns {any}
 */
const getWebVideoCtrl = () => {
  // #ifndef H5
  throw new Error(TEXT.unsupported);
  // #endif

  // #ifdef H5
  const controller = window.WebVideoCtrl;

  if (!controller) {
    throw new Error(TEXT.controllerMissing);
  }

  return controller;
  // #endif
};

/**
 * 确保 WebVideoCtrl 全局对象可用。
 * 1. 非 H5 端直接中断
 * 2. H5 首次进入时动态加载脚本
 * 3. 多次打开弹窗时复用同一个加载 Promise
 */
const ensureWebVideoCtrl = async () => {
  // #ifndef H5
  throw new Error(TEXT.unsupported);
  // #endif

  // #ifdef H5
  if (window.WebVideoCtrl) return;

  if (!scriptLoadingPromise) {
    scriptLoadingPromise = loadScript(HIK_WEB_VIDEO_CTRL).finally(() => {
      scriptLoadingPromise = null;
    });
  }

  await scriptLoadingPromise;

  if (!window.WebVideoCtrl) {
    throw new Error(TEXT.controllerLoadFailed);
  }
  // #endif
};

/**
 * 初始化海康无插件播放器。初始化成功后会把对象插入到固定容器中。
 *
 * @returns {Promise<void>}
 */
const initPlugin = () =>
  new Promise((resolve, reject) => {
    // #ifndef H5
    reject(new Error(TEXT.unsupported));
    return;
    // #endif

    // #ifdef H5
    let controller;

    try {
      controller = getWebVideoCtrl();
    } catch (error) {
      reject(error);
      return;
    }

    if (!controller.I_SupportNoPlugin?.()) {
      reject(new Error(TEXT.browserUnsupported));
      return;
    }

    if (pluginInited.value) {
      resolve();
      return;
    }

    controller.I_InitPlugin(1000, 560, {
      bWndFull: true,
      iWndowType: 1,
      bNoPlugin: true,
      cbInitPluginComplete: () => {
        controller.I_InsertOBJECTPlugin(pluginContainerId);
        pluginInited.value = true;
        resolve();
      },
      cbPluginErrorHandler: () => {},
    });
    // #endif
  });

/**
 * 登录摄像头设备。海康 SDK 已登录时通常返回 -1，这里按可继续播放处理。
 *
 * @returns {Promise<void>}
 */
const loginDevice = () =>
  new Promise((resolve, reject) => {
    // #ifndef H5
    reject(new Error(TEXT.unsupported));
    return;
    // #endif

    // #ifdef H5
    let controller;

    try {
      controller = getWebVideoCtrl();
    } catch (error) {
      reject(error);
      return;
    }

    const { ip, port, username, password } = ensureDeviceInfo();
    const ret = controller.I_Login(
      ip,
      LOGIN_PROTOCOL,
      port,
      username,
      password,
      {
        success: () => resolve(),
        error: () => reject(new Error(TEXT.loginFailed)),
      }
    );

    if (ret === -1) {
      resolve();
    }
    // #endif
  });

/**
 * 停止当前播放窗口中的内容。该操作是幂等的，关闭、切模式、重新回放都可安全调用。
 */
const stopPlay = () => {
  // #ifdef H5
  window.WebVideoCtrl?.I_StopAll?.();
  // #endif
};

/**
 * 关闭弹窗或页面卸载时统一清理播放器资源，避免设备会话残留。
 */
const stopAndLogout = () => {
  // #ifndef H5
  return;
  // #endif

  // #ifdef H5
  const controller = window.WebVideoCtrl;

  if (!controller) return;

  stopPlay();

  const { identify } = getDeviceInfo();
  if (identify && controller.I_Logout) {
    controller.I_Logout(identify);
  }
  // #endif
};

/**
 * 启动实时预览。
 *
 * @returns {Promise<void>}
 */
const startLive = () =>
  new Promise((resolve, reject) => {
    // #ifndef H5
    reject(new Error(TEXT.unsupported));
    return;
    // #endif

    // #ifdef H5
    let controller;

    try {
      controller = getWebVideoCtrl();
    } catch (error) {
      reject(error);
      return;
    }

    const { identify } = ensureDeviceInfo();
    const channel = getPlaybackChannel();

    controller.I_StartRealPlay(identify, {
      ...createStreamOptions(channel),
      bZeroChannel: false,
      bProxy: false,
      success: () => resolve(),
      error: status => {
        if (status === 403) {
          reject(new Error(TEXT.websocketUnsupported));
          return;
        }

        reject(new Error(TEXT.liveStartFailed));
      },
    });
    // #endif
  });

/**
 * 历史回放前先停止当前窗口，再按选中的时间段发起播放。
 *
 * @returns {Promise<void>}
 */
const startHistory = async () => {
  // #ifndef H5
  throw new Error(TEXT.unsupported);
  // #endif

  // #ifdef H5
  const controller = getWebVideoCtrl();
  const { identify } = ensureDeviceInfo();
  const channel = getPlaybackChannel();

  ensurePlaybackRange();

  const startTime = normalizePlaybackTime(timeRange.start);
  const endTime = normalizePlaybackTime(timeRange.end);

  await new Promise(resolve => {
    controller.I_Stop?.({
      success: () => resolve(),
      error: () => resolve(),
    });
  });

  await new Promise((resolve, reject) => {
    controller.I_StartPlayback(identify, {
      ...createStreamOptions(channel),
      szStartTime: startTime,
      szEndTime: endTime,
      success: () => resolve(),
      error: () => reject(new Error(TEXT.historyStartFailed)),
    });
  });
  // #endif
};

/**
 * 统一准备播放器运行环境：
 * 1. 校验设备信息
 * 2. 确保 SDK 已加载
 * 3. 等待弹窗 DOM 渲染完成
 * 4. 初始化插件并登录设备
 */
const preparePlayer = async () => {
  ensureDeviceInfo();
  await ensureWebVideoCtrl();
  await nextTick();
  clearStatusTip();
  await initPlugin();
  await loginDevice();
};

/**
 * 统一包裹播放器异步流程，避免 watch 和按钮事件重复写 try/catch。
 *
 * @param {() => Promise<void>} task
 */
const runPlayerTask = async task => {
  clearStatusTip();

  try {
    await task();
  } catch (error) {
    handlePlayerError(error);
  }
};

/**
 * 打开对应时间选择器。
 *
 * @param {TimeField} field
 */
const openTimePicker = field => {
  pickerVisible[field] = true;
};

/**
 * 关闭对应时间选择器。
 *
 * @param {TimeField} field
 */
const closeTimePicker = field => {
  pickerVisible[field] = false;
};

const closeAllTimePickers = () => {
  pickerVisible.start = false;
  pickerVisible.end = false;
};

/**
 * 时间确认后按字段写回到 timeRange，并在必要时修正结束时间。
 *
 * @param {TimeField} field
 * @param {DateTimePickerPayload} payload
 */
const handleTimeConfirm = (field, payload) => {
  closeTimePicker(field);

  const value = Number(payload?.value);
  if (!Number.isFinite(value)) return;

  timeRange[field] = value;
  ensurePlaybackRange();
};

/**
 * 历史模式下手动触发回放。
 */
const handleStartPlayback = () => {
  runPlayerTask(async () => {
    await preparePlayer();
    await startHistory();
  });
};

/**
 * popup 关闭时做 UI 与播放器资源清理。实际 show 状态同步仍交给 v-model。
 */
const handleClose = () => {
  closeAllTimePickers();
  stopAndLogout();
  emit('close');
};

// 负责弹窗显隐时的初始化与清理：打开时准备播放器，关闭时停止播放并登出。
watch(
  () => props.show,
  visible => {
    if (!visible) {
      stopAndLogout();
      return;
    }

    void runPlayerTask(async () => {
      await preparePlayer();

      if (!isHistoryMode.value) {
        await startLive();
      }
    });
  }
);

// 负责已打开状态下的模式切换：实时模式直接拉流，历史模式只保留播放器待命状态。
watch(
  () => props.mode,
  () => {
    if (!props.show) return;

    void runPlayerTask(async () => {
      await preparePlayer();

      if (isHistoryMode.value) {
        stopPlay();
        return;
      }

      await startLive();
    });
  }
);

defineExpose({
  stopAndLogout,
});
</script>

<style lang="scss" scoped>
.video-popup {
  width: 700rpx;
  max-width: calc(100vw - 60rpx);
  padding: 24rpx;
  box-sizing: border-box;
}

.popup-title {
  color: #173152;
  font-size: 30rpx;
  font-weight: 600;
}

.camera-brief {
  margin-top: 12rpx;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.brief-text {
  color: #4f6885;
  font-size: 24rpx;
}

.time-range {
  margin-top: 18rpx;
  margin-bottom: 14rpx;
  display: flex;
  align-items: center;
}

.time-item {
  flex: 1;
  padding: 12rpx;
  border-radius: 8rpx;
  border: 1rpx solid #d9e5f3;
  background: #f7fbff;
  box-sizing: border-box;
}

.time-label {
  display: block;
  color: #627893;
  font-size: 20rpx;
}

.time-value {
  display: block;
  margin-top: 8rpx;
  color: #1d3d61;
  font-size: 22rpx;
}

.time-separator {
  width: 30rpx;
  text-align: center;
  color: #5f7894;
}

.player-wrap {
  height: 500rpx;
  border: 1rpx solid #d8e6f3;
  border-radius: 8rpx;
  background: #ffffff;
  overflow: hidden;
}

.status-tip {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  color: #60778f;
  font-size: 24rpx;
  padding: 0 24rpx;
  box-sizing: border-box;
}

.plugin-wrap {
  width: 100%;
  height: 100%;
}

.history-actions {
  margin-top: 18rpx;
}
</style>
