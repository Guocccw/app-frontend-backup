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
        {{ mode === 'history' ? '查看历史' : '实时监控' }}
      </view>

      <view class="camera-brief">
        <text class="brief-text">摄像头：{{ cameraName }}</text>
        <text class="brief-text">编号：{{ cameraCode }}</text>
      </view>

      <view v-if="mode === 'history'" class="time-range">
        <view class="time-item" @click="showStartPicker = true">
          <text class="time-label">开始时间</text>
          <text class="time-value">{{ startText }}</text>
        </view>
        <text class="time-separator">-</text>
        <view class="time-item" @click="showEndPicker = true">
          <text class="time-label">结束时间</text>
          <text class="time-value">{{ endText }}</text>
        </view>
      </view>

      <view class="player-wrap">
        <view v-if="statusTip" class="status-tip">{{ statusTip }}</view>
        <view v-show="!statusTip" :id="pluginContainerId" class="plugin-wrap"></view>
      </view>

      <view v-if="mode === 'history'" class="history-actions">
        <u-button type="primary" @click="handleStartPlayback">开始回放</u-button>
      </view>
    </view>

    <u-datetime-picker
      :show="showStartPicker"
      mode="datetime"
      :model-value="timeRange.start"
      @confirm="handleStartConfirm"
      @cancel="showStartPicker = false"
      @close="showStartPicker = false"
    />

    <u-datetime-picker
      :show="showEndPicker"
      mode="datetime"
      :model-value="timeRange.end"
      @confirm="handleEndConfirm"
      @cancel="showEndPicker = false"
      @close="showEndPicker = false"
    />
  </u-popup>
</template>

<script setup>
import { computed, nextTick, reactive, ref, watch } from 'vue';
import { formatDateTime } from '@/common/utils';

const HIK_WEB_VIDEO_CTRL = '/static/hikvision/webVideoCtrl.js';
const pluginContainerId = 'hik-plugin-container';

const props = defineProps({
  show: {
    type: Boolean,
    default: false,
  },
  mode: {
    type: String,
    default: 'live',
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

const statusTip = ref('');
const showStartPicker = ref(false);
const showEndPicker = ref(false);
const pluginInited = ref(false);
let scriptLoadingPromise = null;

const timeRange = reactive({
  start: Date.now() - 60 * 60 * 1000,
  end: Date.now(),
});

const popupVisible = computed({
  get: () => props.show,
  set: value => emit('update:show', value),
});

const cameraName = computed(() => String(props.camera?.name || '--'));
const cameraCode = computed(() => String(props.camera?.code || '--'));
const startText = computed(() => formatDateTime(timeRange.start));
const endText = computed(() => formatDateTime(timeRange.end));

const pickFirst = (...values) => {
  for (const value of values) {
    if (value !== undefined && value !== null && value !== '') return value;
  }
  return '';
};

const getDeviceInfo = () => {
  const ip = String(
    pickFirst(props.video?.ip, props.video?.host, props.video?.deviceIp)
  );
  const port = String(pickFirst(props.video?.port, props.video?.devicePort, '80'));
  const username = String(
    pickFirst(props.video?.username, props.video?.userName, props.video?.user)
  );
  const password = String(pickFirst(props.video?.password, props.video?.passwd));

  return {
    ip,
    port,
    username,
    password,
    identify: `${ip}_${port}`,
  };
};

const normalizePlaybackTime = value => {
  const date = new Date(Number(value));
  const fill = num => String(num).padStart(2, '0');
  return `${date.getFullYear()}-${fill(date.getMonth() + 1)}-${fill(
    date.getDate()
  )} ${fill(date.getHours())}:${fill(date.getMinutes())}:${fill(date.getSeconds())}`;
};

const showUnsupported = () => {
  statusTip.value = '当前端暂不支持海康插件播放，请使用 H5 端查看';
};

const validateDeviceInfo = () => {
  const { ip, username, password } = getDeviceInfo();
  if (!ip || !username || !password) {
    statusTip.value = '摄像头登录信息不完整，无法播放';
    return false;
  }
  return true;
};

const ensurePlaybackRange = () => {
  if (timeRange.end < timeRange.start) {
    timeRange.end = timeRange.start;
  }
};

const resetTip = () => {
  statusTip.value = '';
};

const loadScript = src =>
  new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`load script failed: ${src}`));
    document.head.appendChild(script);
  });

const ensureWebVideoCtrl = async () => {
  // #ifndef H5
  showUnsupported();
  return false;
  // #endif

  // #ifdef H5
  if (window.WebVideoCtrl) return true;
  if (!scriptLoadingPromise) {
    scriptLoadingPromise = loadScript(HIK_WEB_VIDEO_CTRL).finally(() => {
      scriptLoadingPromise = null;
    });
  }
  await scriptLoadingPromise;
  return Boolean(window.WebVideoCtrl);
  // #endif
};

const initPlugin = () =>
  new Promise((resolve, reject) => {
    // #ifndef H5
    reject(new Error('not support'));
    return;
    // #endif

    // #ifdef H5
    const controller = window.WebVideoCtrl;
    if (!controller) {
      reject(new Error('WebVideoCtrl 不存在'));
      return;
    }

    const supportNoPlugin = controller.I_SupportNoPlugin?.();
    if (!supportNoPlugin) {
      reject(new Error('当前浏览器不支持海康无插件播放'));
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

const loginDevice = () =>
  new Promise((resolve, reject) => {
    // #ifndef H5
    reject(new Error('not support'));
    return;
    // #endif

    // #ifdef H5
    const controller = window.WebVideoCtrl;
    const { ip, port, username, password } = getDeviceInfo();
    const ret = controller.I_Login(ip, 1, port, username, password, {
      success: () => resolve(),
      error: () => reject(new Error('登录摄像头失败')),
    });

    if (ret === -1) {
      resolve();
    }
    // #endif
  });

const stopPlay = () => {
  // #ifdef H5
  if (window.WebVideoCtrl?.I_StopAll) {
    window.WebVideoCtrl.I_StopAll();
  }
  // #endif
};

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

const startLive = () =>
  new Promise((resolve, reject) => {
    // #ifndef H5
    reject(new Error('not support'));
    return;
    // #endif

    // #ifdef H5
    const controller = window.WebVideoCtrl;
    const { identify } = getDeviceInfo();
    const channel = Number(props.camera?.channelNumber);

    if (!Number.isFinite(channel) || channel <= 0) {
      reject(new Error('无效的通道号'));
      return;
    }

    controller.I_StartRealPlay(identify, {
      iPort: '7681',
      iStreamType: 1,
      iChannelID: channel,
      bZeroChannel: false,
      bProxy: false,
      success: () => resolve(),
      error: status => {
        if (status === 403) {
          reject(new Error('设备不支持 WebSocket 取流'));
          return;
        }
        reject(new Error('实时监控启动失败'));
      },
    });
    // #endif
  });

const startHistory = () =>
  new Promise((resolve, reject) => {
    // #ifndef H5
    reject(new Error('not support'));
    return;
    // #endif

    // #ifdef H5
    const controller = window.WebVideoCtrl;
    const { identify } = getDeviceInfo();
    const channel = Number(props.camera?.channelNumber);

    if (!Number.isFinite(channel) || channel <= 0) {
      reject(new Error('无效的通道号'));
      return;
    }

    ensurePlaybackRange();
    const startTime = normalizePlaybackTime(timeRange.start);
    const endTime = normalizePlaybackTime(timeRange.end);

    controller.I_Stop({
      success: () => {
        controller.I_StartPlayback(identify, {
          iPort: '7681',
          iStreamType: 1,
          iChannelID: channel,
          szStartTime: startTime,
          szEndTime: endTime,
          success: () => resolve(),
          error: () => reject(new Error('历史回放启动失败')),
        });
      },
      error: () => {
        controller.I_StartPlayback(identify, {
          iPort: '7681',
          iStreamType: 1,
          iChannelID: channel,
          szStartTime: startTime,
          szEndTime: endTime,
          success: () => resolve(),
          error: () => reject(new Error('历史回放启动失败')),
        });
      },
    });
    // #endif
  });

const preparePlayer = async () => {
  if (!validateDeviceInfo()) return;

  const isReady = await ensureWebVideoCtrl();
  if (!isReady) {
    statusTip.value = 'WebVideoCtrl 加载失败';
    return;
  }

  await nextTick();
  resetTip();
  await initPlugin();
  await loginDevice();
};

const handleStartPlayback = async () => {
  try {
    await preparePlayer();
    await startHistory();
  } catch (error) {
    const message = error?.message || '播放失败';
    statusTip.value = message;
    uni.showToast({
      title: message,
      icon: 'none',
    });
  }
};

const handleStartConfirm = payload => {
  showStartPicker.value = false;
  const value = Number(payload?.value);
  if (Number.isFinite(value)) {
    timeRange.start = value;
    ensurePlaybackRange();
  }
};

const handleEndConfirm = payload => {
  showEndPicker.value = false;
  const value = Number(payload?.value);
  if (Number.isFinite(value)) {
    timeRange.end = value;
    ensurePlaybackRange();
  }
};

const closeTimePickers = () => {
  showStartPicker.value = false;
  showEndPicker.value = false;
};

const handleClose = () => {
  closeTimePickers();
  stopAndLogout();
  emit('close');
};

watch(
  () => props.show,
  async visible => {
    if (!visible) {
      stopAndLogout();
      return;
    }
    try {
      await preparePlayer();
      if (props.mode === 'live') {
        await startLive();
      }
    } catch (error) {
      const message = error?.message || '播放失败';
      statusTip.value = message;
      uni.showToast({
        title: message,
        icon: 'none',
      });
    }
  }
);

watch(
  () => props.mode,
  async () => {
    if (!props.show) return;
    try {
      await preparePlayer();
      if (props.mode === 'live') {
        await startLive();
      } else {
        stopPlay();
      }
    } catch (error) {
      const message = error?.message || '播放失败';
      statusTip.value = message;
      uni.showToast({
        title: message,
        icon: 'none',
      });
    }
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
