/** 隐患登记录音：App/小程序用 uni.getRecorderManager，H5 用 MediaRecorder 降级 */

import { $t } from '@/locale';
import { normalizeLocalImagePath } from './bug-report-attachment.js';

const RECORD_MAX_MS = 60000;
const RECORD_HOLD_DELAY_MS = 400;

function getRecordFormat() {
  // #ifdef MP-WEIXIN
  return 'aac';
  // #endif
  // #ifndef MP-WEIXIN
  return 'mp3';
  // #endif
}

function getRecordExtension() {
  // #ifdef H5
  return 'webm';
  // #endif
  return getRecordFormat() === 'aac' ? 'aac' : 'mp3';
}

export function formatAudioDuration(seconds) {
  const sec = Math.max(0, Math.round(Number(seconds) || 0));
  if (sec <= 0) {
    return '';
  }
  const pad = n => String(n).padStart(2, '0');
  return sec >= 60 ? `${Math.floor(sec / 60)}'${pad(sec % 60)}` : `${sec}"`;
}

function canUseUniRecorder() {
  if (typeof uni?.getRecorderManager !== 'function') {
    return false;
  }
  try {
    const manager = uni.getRecorderManager();
    return !!(manager && typeof manager.onStart === 'function');
  } catch (error) {
    return false;
  }
}

function canUseInnerAudioContext() {
  if (typeof uni?.createInnerAudioContext !== 'function') {
    return false;
  }
  try {
    const ctx = uni.createInnerAudioContext();
    if (ctx && typeof ctx.play === 'function') {
      ctx.destroy?.();
      return true;
    }
  } catch (error) {
    return false;
  }
  return false;
}

function canUseH5Recorder() {
  // #ifdef H5
  return !!(
    typeof navigator !== 'undefined' &&
    navigator.mediaDevices &&
    typeof navigator.mediaDevices.getUserMedia === 'function' &&
    typeof MediaRecorder !== 'undefined'
  );
  // #endif
  return false;
}

function createUniRecorderBackend({ onStarted, onStopped, onError }) {
  let recorderManager = null;

  const ensureRecorder = () => {
    if (recorderManager) {
      return recorderManager;
    }
    recorderManager = uni.getRecorderManager();
    recorderManager.onStart(() => {
      onStarted();
    });
    recorderManager.onStop(res => {
      onStopped(res);
    });
    recorderManager.onError(err => {
      onError(err);
      uni.showToast({
        title: $t('ehs.hiddenDanger.audio.recordFailed'),
        icon: 'none',
      });
    });
    return recorderManager;
  };

  return {
    start() {
      ensureRecorder().start({
        duration: RECORD_MAX_MS,
        sampleRate: 16000,
        numberOfChannels: 1,
        encodeBitRate: 96000,
        format: getRecordFormat(),
      });
    },
    stop() {
      if (recorderManager) {
        recorderManager.stop();
      }
    },
    destroy() {
      if (recorderManager) {
        try {
          recorderManager.stop();
        } catch (error) {
          // ignore
        }
      }
      recorderManager = null;
    },
  };
}

function createH5RecorderBackend({ onStarted, onStopped, onError }) {
  let mediaRecorder = null;
  let mediaStream = null;
  let chunks = [];
  let recordStartTime = 0;
  let maxDurationTimer = null;
  let starting = false;

  const cleanupStream = () => {
    if (mediaStream) {
      mediaStream.getTracks().forEach(track => track.stop());
      mediaStream = null;
    }
  };

  const clearMaxDurationTimer = () => {
    if (maxDurationTimer) {
      clearTimeout(maxDurationTimer);
      maxDurationTimer = null;
    }
  };

  return {
    async start() {
      if (starting || (mediaRecorder && mediaRecorder.state === 'recording')) {
        return;
      }
      if (!canUseH5Recorder()) {
        uni.showToast({
          title: $t('ehs.hiddenDanger.audio.notSupported'),
          icon: 'none',
        });
        onError(new Error('h5 recorder unsupported'));
        return;
      }
      starting = true;
      try {
        mediaStream = await navigator.mediaDevices.getUserMedia({
          audio: true,
          video: false,
        });
        chunks = [];
        recordStartTime = Date.now();
        mediaRecorder = new MediaRecorder(mediaStream);
        mediaRecorder.ondataavailable = event => {
          if (event.data && event.data.size > 0) {
            chunks.push(event.data);
          }
        };
        mediaRecorder.onstop = () => {
          clearMaxDurationTimer();
          starting = false;
          cleanupStream();
          const mimeType = mediaRecorder?.mimeType || 'audio/webm';
          const blob = new Blob(chunks, { type: mimeType });
          if (!blob.size) {
            onError(new Error('empty recording'));
            mediaRecorder = null;
            chunks = [];
            return;
          }
          const tempFilePath = URL.createObjectURL(blob);
          const ext = mimeType.includes('ogg') ? 'ogg' : 'webm';
          const fileName = `${Date.now()}.${ext}`;
          const file = new File([blob], fileName, { type: mimeType });
          onStopped({
            tempFilePath,
            duration: Date.now() - recordStartTime,
            blob,
            file,
            fileName,
          });
          mediaRecorder = null;
          chunks = [];
        };
        mediaRecorder.onerror = event => {
          clearMaxDurationTimer();
          starting = false;
          cleanupStream();
          mediaRecorder = null;
          onError(event);
          uni.showToast({
            title: $t('ehs.hiddenDanger.audio.recordFailed'),
            icon: 'none',
          });
        };
        mediaRecorder.start();
        onStarted();
        maxDurationTimer = setTimeout(() => {
          if (mediaRecorder && mediaRecorder.state === 'recording') {
            mediaRecorder.stop();
          }
        }, RECORD_MAX_MS);
      } catch (error) {
        starting = false;
        cleanupStream();
        onError(error);
        uni.showToast({
          title: $t('ehs.hiddenDanger.audio.micDenied'),
          icon: 'none',
        });
      }
    },
    stop() {
      clearMaxDurationTimer();
      if (mediaRecorder && mediaRecorder.state === 'recording') {
        mediaRecorder.stop();
        return;
      }
      if (starting) {
        starting = false;
        cleanupStream();
      }
    },
    destroy() {
      clearMaxDurationTimer();
      if (mediaRecorder && mediaRecorder.state === 'recording') {
        try {
          mediaRecorder.stop();
        } catch (error) {
          // ignore
        }
      }
      cleanupStream();
      mediaRecorder = null;
      chunks = [];
      starting = false;
    },
  };
}

function normalizePlaybackSrc(src) {
  if (!src) {
    return '';
  }
  const value = String(src).trim();
  if (!value) {
    return '';
  }
  if (/^(https?:|blob:|data:)/i.test(value)) {
    return value;
  }
  return normalizeLocalImagePath(value);
}

function createUniPlayerBackend({ onPlayStateChange }) {
  let innerAudioContext = null;
  let playing = false;
  let pendingPlayTimer = null;
  let canplayHandler = null;

  const clearPendingPlay = () => {
    if (pendingPlayTimer) {
      clearTimeout(pendingPlayTimer);
      pendingPlayTimer = null;
    }
    if (innerAudioContext && canplayHandler) {
      innerAudioContext.offCanplay(canplayHandler);
      canplayHandler = null;
    }
  };

  const ensurePlayer = () => {
    if (innerAudioContext) {
      return innerAudioContext;
    }
    innerAudioContext = uni.createInnerAudioContext();
    // 真机静音开关下仍可播放预览
    innerAudioContext.obeyMuteSwitch = false;
    innerAudioContext.onEnded(() => {
      playing = false;
      onPlayStateChange(false);
    });
    innerAudioContext.onStop(() => {
      playing = false;
      onPlayStateChange(false);
    });
    innerAudioContext.onError(() => {
      playing = false;
      onPlayStateChange(false);
      clearPendingPlay();
      uni.showToast({
        title: $t('ehs.hiddenDanger.audio.playFailed'),
        icon: 'none',
      });
    });
    return innerAudioContext;
  };

  return {
    play(src) {
      if (!src) {
        return;
      }
      const normalizedSrc = normalizePlaybackSrc(src);
      if (!normalizedSrc) {
        return;
      }
      const player = ensurePlayer();
      clearPendingPlay();

      if (playing && player.src === normalizedSrc) {
        player.stop();
        playing = false;
        onPlayStateChange(false);
        return;
      }

      let started = false;
      const startPlay = () => {
        if (started) {
          return;
        }
        started = true;
        clearPendingPlay();
        try {
          player.play();
          playing = true;
          onPlayStateChange(true);
        } catch (error) {
          playing = false;
          onPlayStateChange(false);
        }
      };

      player.stop();
      // 录音刚结束立刻点播：等 stop 完成并 onCanplay 后再 play（App 真机常见失败点）
      setTimeout(() => {
        canplayHandler = () => startPlay();
        player.onCanplay(canplayHandler);
        player.src = normalizedSrc;
        pendingPlayTimer = setTimeout(() => startPlay(), 300);
      }, 80);
    },
    stop() {
      clearPendingPlay();
      if (innerAudioContext) {
        innerAudioContext.stop();
      }
      if (playing) {
        onPlayStateChange(false);
      }
      playing = false;
    },
    destroy() {
      clearPendingPlay();
      this.stop();
      if (innerAudioContext) {
        innerAudioContext.destroy();
        innerAudioContext = null;
      }
    },
  };
}

function createHtmlAudioPlayerBackend({ onPlayStateChange }) {
  let htmlAudio = null;
  let playing = false;
  let currentSrc = '';

  const ensurePlayer = () => {
    if (htmlAudio) {
      return htmlAudio;
    }
    htmlAudio = new Audio();
    htmlAudio.addEventListener('ended', () => {
      playing = false;
      onPlayStateChange(false);
    });
    htmlAudio.addEventListener('pause', () => {
      if (htmlAudio && htmlAudio.currentTime > 0 && !htmlAudio.ended) {
        return;
      }
      playing = false;
      onPlayStateChange(false);
    });
    htmlAudio.addEventListener('error', () => {
      playing = false;
      onPlayStateChange(false);
      uni.showToast({
        title: $t('ehs.hiddenDanger.audio.playFailed'),
        icon: 'none',
      });
    });
    return htmlAudio;
  };

  return {
    play(src) {
      if (!src) {
        return;
      }
      const player = ensurePlayer();
      if (playing && currentSrc === src) {
        player.pause();
        player.currentTime = 0;
        playing = false;
        onPlayStateChange(false);
        return;
      }
      player.pause();
      currentSrc = src;
      player.src = src;
      player
        .play()
        .then(() => {
          playing = true;
          onPlayStateChange(true);
        })
        .catch(() => {
          playing = false;
          onPlayStateChange(false);
          uni.showToast({
            title: $t('ehs.hiddenDanger.audio.playFailed'),
            icon: 'none',
          });
        });
    },
    stop() {
      if (htmlAudio) {
        htmlAudio.pause();
        htmlAudio.currentTime = 0;
      }
      if (playing) {
        onPlayStateChange(false);
      }
      playing = false;
      currentSrc = '';
    },
    destroy() {
      this.stop();
      htmlAudio = null;
    },
  };
}

export function createBugReportAudioRecorder(options = {}) {
  const {
    onStarted = () => {},
    onStopped = () => {},
    onError = () => {},
    onPlayStateChange = () => {},
  } = options;

  let pressTimer = null;
  let recording = false;
  const useUniRecorder = canUseUniRecorder();
  const recorderBackend = useUniRecorder
    ? createUniRecorderBackend({
        onStarted: () => {
          recording = true;
          onStarted();
        },
        onStopped: res => {
          recording = false;
          onStopped(res);
        },
        onError: err => {
          recording = false;
          onError(err);
        },
      })
    : createH5RecorderBackend({
        onStarted: () => {
          recording = true;
          onStarted();
        },
        onStopped: res => {
          recording = false;
          onStopped(res);
        },
        onError: err => {
          recording = false;
          onError(err);
        },
      });

  const playerBackend = canUseInnerAudioContext()
    ? createUniPlayerBackend({ onPlayStateChange })
    : createHtmlAudioPlayerBackend({ onPlayStateChange });

  const startRecord = () => {
    if (recording) {
      return;
    }
    if (!useUniRecorder && !canUseH5Recorder()) {
      uni.showToast({
        title: $t('ehs.hiddenDanger.audio.notSupported'),
        icon: 'none',
      });
      return;
    }
    recorderBackend.start();
  };

  const stopRecord = () => {
    if (!recording) {
      recorderBackend.stop();
      return;
    }
    recorderBackend.stop();
  };

  const onPressStart = () => {
    if (recording) {
      return;
    }
    pressTimer = setTimeout(() => {
      pressTimer = null;
      startRecord();
    }, RECORD_HOLD_DELAY_MS);
  };

  const onPressEnd = () => {
    if (pressTimer) {
      clearTimeout(pressTimer);
      pressTimer = null;
      return;
    }
    stopRecord();
  };

  const onPressCancel = () => {
    if (pressTimer) {
      clearTimeout(pressTimer);
      pressTimer = null;
    }
    stopRecord();
  };

  const destroy = () => {
    if (pressTimer) {
      clearTimeout(pressTimer);
      pressTimer = null;
    }
    recorderBackend.destroy();
    playerBackend.destroy();
    recording = false;
  };

  const buildLocalAudioItem = res => {
    const tempFilePath = normalizePlaybackSrc(res?.tempFilePath || '');
    const durationSec = Math.ceil((Number(res?.duration) || 0) / 1000);
    const ext = res?.fileName?.split('.').pop() || getRecordExtension();
    return {
      url: tempFilePath,
      filePath: tempFilePath,
      blob: res?.blob || null,
      file: res?.file || null,
      duration: formatAudioDuration(durationSec),
      durationSec,
      fileName: res?.fileName || `${Date.now()}.${ext}`,
      attachment: null,
    };
  };

  return {
    get isRecording() {
      return recording;
    },
    get isPlaying() {
      return false;
    },
    onPressStart,
    onPressEnd,
    onPressCancel,
    play: src => playerBackend.play(src),
    stopPlayback: () => playerBackend.stop(),
    destroy,
    buildLocalAudioItem,
  };
}
