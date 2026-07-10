/** 语音录入录音：App/小程序用 uni.getRecorderManager，H5 用 MediaRecorder 降级 */

import { $t } from '@/locale';
import {
  getOssRequestHeaders,
  normalizeLocalMediaPath,
} from '@/utils/attachment.js';

const DEFAULT_RECORD_MAX_MS = 60000;
/** uni 录音 API 允许的单次最长时长（10 分钟） */
const PLATFORM_RECORD_MAX_MS = 600000;
const RECORD_HOLD_DELAY_MS = 400;

function isUnlimitedRecordSec(maxRecordSec) {
  return maxRecordSec == null || Number(maxRecordSec) <= 0;
}

function resolveMaxRecordMs(maxRecordSec) {
  if (isUnlimitedRecordSec(maxRecordSec)) {
    return PLATFORM_RECORD_MAX_MS;
  }
  return Math.max(1, Number(maxRecordSec) || 60) * 1000;
}

function getRecordFormat() {
  // #ifdef MP-WEIXIN || APP-PLUS || APP-HARMONY
  return 'aac';
  // #endif
  // #ifndef MP-WEIXIN || APP-PLUS || APP-HARMONY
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

/** 弹窗播放条：mm:ss 展示 */
export function formatAudioDurationMmSs(seconds) {
  const sec = Math.max(0, Math.round(Number(seconds) || 0));
  const pad = n => String(n).padStart(2, '0');
  return `${pad(Math.floor(sec / 60))}:${pad(sec % 60)}`;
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

function createUniRecorderBackend({
  maxRecordMs,
  onStarted,
  onStopped,
  onError,
}) {
  let recorderManager = null;
  let recordStartTime = 0;
  let pendingStartTime = 0;
  let isActive = false;

  const resetRecordTiming = () => {
    recordStartTime = 0;
    pendingStartTime = 0;
    isActive = false;
  };

  const ensureRecorder = () => {
    if (recorderManager) {
      return recorderManager;
    }
    recorderManager = uni.getRecorderManager();
    recorderManager.onStart(() => {
      recordStartTime = pendingStartTime || Date.now();
      pendingStartTime = 0;
      isActive = true;
      onStarted();
    });
    recorderManager.onStop(res => {
      const baseTime = recordStartTime || pendingStartTime;
      const elapsedMs = baseTime ? Date.now() - baseTime : 0;
      const wasActive = isActive;
      resetRecordTiming();

      if (!wasActive && !res?.tempFilePath) {
        onError(new Error('record not started'));
        return;
      }

      onStopped({
        ...res,
        duration: resolveRecordDurationMs(res?.duration, elapsedMs),
      });
    });
    recorderManager.onError(err => {
      resetRecordTiming();
      onError(err);
      uni.showToast({
        title: $t('common.voiceInput.recordFailed'),
        icon: 'none',
      });
    });
    return recorderManager;
  };

  return {
    start() {
      pendingStartTime = Date.now();
      ensureRecorder().start({
        duration: maxRecordMs,
        sampleRate: 16000,
        numberOfChannels: 1,
        encodeBitRate: 96000,
        format: getRecordFormat(),
      });
    },
    stop() {
      if (!recorderManager) {
        pendingStartTime = 0;
        return;
      }
      if (!isActive && !pendingStartTime) {
        return;
      }
      recorderManager.stop();
    },
    destroy() {
      if (recorderManager && (isActive || pendingStartTime)) {
        try {
          recorderManager.stop();
        } catch (error) {
          // ignore
        }
      }
      resetRecordTiming();
      recorderManager = null;
    },
  };
}

function createH5RecorderBackend({
  maxRecordMs,
  unlimited,
  onStarted,
  onStopped,
  onError,
}) {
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
          title: $t('common.voiceInput.notSupported'),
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
            title: $t('common.voiceInput.recordFailed'),
            icon: 'none',
          });
        };
        mediaRecorder.start();
        onStarted();
        // 无时长限制时仅依赖用户手动结束，不设置自动停止定时器
        if (!unlimited) {
          maxDurationTimer = setTimeout(() => {
            if (mediaRecorder && mediaRecorder.state === 'recording') {
              mediaRecorder.stop();
            }
          }, maxRecordMs);
        }
      } catch (error) {
        starting = false;
        cleanupStream();
        onError(error);
        uni.showToast({
          title: $t('common.voiceInput.micDenied'),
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

/** 合并平台 duration 与本地计时，兼容 Android 真机返回 0 或秒级单位 */
function resolveRecordDurationMs(rawDuration, elapsedMs) {
  const api = Number(rawDuration) || 0;
  const elapsed = Math.max(0, Number(elapsedMs) || 0);
  if (api <= 0) {
    return elapsed;
  }
  // uni 文档为毫秒；部分 Android 真机误返回秒
  const apiMs = api < 1000 && elapsed >= 1000 ? api * 1000 : api;
  return Math.max(elapsed, apiMs);
}

function normalizePlaybackSrc(src) {
  if (!src) {
    return '';
  }
  const value = String(src).trim();
  if (!value) {
    return '';
  }
  if (/^(https?:|blob:|data:|file:|wxfile:)/i.test(value)) {
    return value;
  }
  return normalizeLocalMediaPath(value);
}

/** 本地录音回放：归一化路径与原始 tempFilePath 在真机上兼容性不同，需依次尝试 */
function getLocalPlaybackCandidates(src, fallbackSrc = '') {
  const list = [src, fallbackSrc]
    .map(item => String(item || '').trim())
    .filter(Boolean);
  const candidates = [];
  list.forEach(item => {
    const normalized = normalizePlaybackSrc(item);
    if (normalized) {
      candidates.push(normalized);
    }
    if (item !== normalized) {
      candidates.push(item);
    }
  });
  return [...new Set(candidates)];
}

function isRemoteHttpSrc(src) {
  return /^https?:\/\//i.test(String(src || '').trim());
}

/** 远程 OSS 附件需带鉴权头，InnerAudioContext 无法直链播放，先 download 到临时目录 */
const remoteAudioCache = new Map();

function downloadRemoteAudioSrc(url) {
  const key = String(url || '').trim();
  if (!key) {
    return Promise.reject(new Error('empty url'));
  }
  if (remoteAudioCache.has(key)) {
    return Promise.resolve(remoteAudioCache.get(key));
  }
  return new Promise((resolve, reject) => {
    uni.downloadFile({
      url: key,
      header: getOssRequestHeaders(),
      success: res => {
        if (res.statusCode === 200 && res.tempFilePath) {
          const localPath = normalizeLocalMediaPath(res.tempFilePath);
          remoteAudioCache.set(key, localPath);
          resolve(localPath);
          return;
        }
        reject(new Error(`download failed: ${res.statusCode}`));
      },
      fail: reject,
    });
  });
}

function resolvePlaybackSrcForPlatform(src) {
  const normalizedSrc = normalizePlaybackSrc(src);
  if (!normalizedSrc) {
    return Promise.resolve('');
  }
  // #ifndef H5
  if (isRemoteHttpSrc(normalizedSrc)) {
    return downloadRemoteAudioSrc(normalizedSrc);
  }
  // #endif
  return Promise.resolve(normalizedSrc);
}

function createUniPlayerBackend({ onPlayStateChange }) {
  let innerAudioContext = null;
  let playing = false;
  let pendingPlayTimer = null;
  let playGeneration = 0;
  let currentPlayKey = '';
  let playbackCandidates = [];
  let playbackCandidateIndex = 0;

  const clearPendingPlayTimer = () => {
    if (pendingPlayTimer) {
      clearTimeout(pendingPlayTimer);
      pendingPlayTimer = null;
    }
  };

  const resetPlaybackState = () => {
    playbackCandidates = [];
    playbackCandidateIndex = 0;
    playGeneration += 1;
    clearPendingPlayTimer();
  };

  const failPlayback = () => {
    playing = false;
    currentPlayKey = '';
    resetPlaybackState();
    onPlayStateChange(false);
    uni.showToast({
      title: $t('common.voiceInput.playFailed'),
      icon: 'none',
    });
  };

  const safeStopPlayer = () => {
    if (!innerAudioContext || !playing) {
      playing = false;
      return;
    }
    try {
      innerAudioContext.stop();
    } catch (error) {
      // ignore
    }
    playing = false;
  };

  const ensurePlayer = () => {
    if (innerAudioContext) {
      return innerAudioContext;
    }
    innerAudioContext = uni.createInnerAudioContext();
    innerAudioContext.obeyMuteSwitch = false;
    innerAudioContext.onEnded(() => {
      playing = false;
      currentPlayKey = '';
      resetPlaybackState();
      onPlayStateChange(false);
    });
    innerAudioContext.onStop(() => {
      if (!playing) {
        return;
      }
      playing = false;
      currentPlayKey = '';
      resetPlaybackState();
      onPlayStateChange(false);
    });
    innerAudioContext.onError(() => {
      clearPendingPlayTimer();
      playGeneration += 1;
      if (playbackCandidateIndex + 1 < playbackCandidates.length) {
        playbackCandidateIndex += 1;
        loadAndPlaySrc(
          playbackCandidates[playbackCandidateIndex],
          currentPlayKey
        );
        return;
      }
      failPlayback();
    });
    return innerAudioContext;
  };

  const loadAndPlaySrc = (resolvedSrc, playKey) => {
    if (!resolvedSrc) {
      if (playbackCandidateIndex + 1 < playbackCandidates.length) {
        playbackCandidateIndex += 1;
        loadAndPlaySrc(playbackCandidates[playbackCandidateIndex], playKey);
        return;
      }
      failPlayback();
      return;
    }

    const player = ensurePlayer();
    const generation = ++playGeneration;
    clearPendingPlayTimer();

    const startPlay = () => {
      if (generation !== playGeneration) {
        return;
      }
      try {
        player.play();
        playing = true;
        currentPlayKey = playKey;
        onPlayStateChange(true);
      } catch (error) {
        if (playbackCandidateIndex + 1 < playbackCandidates.length) {
          playbackCandidateIndex += 1;
          loadAndPlaySrc(playbackCandidates[playbackCandidateIndex], playKey);
          return;
        }
        failPlayback();
      }
    };

    const assignSrc = () => {
      if (generation !== playGeneration) {
        return;
      }
      try {
        player.src = resolvedSrc;
        pendingPlayTimer = setTimeout(startPlay, 120);
      } catch (error) {
        if (playbackCandidateIndex + 1 < playbackCandidates.length) {
          playbackCandidateIndex += 1;
          loadAndPlaySrc(playbackCandidates[playbackCandidateIndex], playKey);
          return;
        }
        failPlayback();
      }
    };

    // 不读取 player.src，不调用 offCanplay，避免真机内部 indexOf 报错
    if (playing) {
      safeStopPlayer();
      setTimeout(assignSrc, 80);
      return;
    }
    assignSrc();
  };

  const playResolvedSrc = (playKey, candidates) => {
    const list = (candidates || []).filter(Boolean);
    if (!list.length) {
      return;
    }

    if (playing && currentPlayKey === playKey) {
      safeStopPlayer();
      currentPlayKey = '';
      resetPlaybackState();
      onPlayStateChange(false);
      return;
    }

    resetPlaybackState();
    playbackCandidates = list;
    playbackCandidateIndex = 0;
    currentPlayKey = playKey;
    loadAndPlaySrc(list[0], playKey);
  };

  return {
    play(src, fallbackSrc = '') {
      const candidates = getLocalPlaybackCandidates(src, fallbackSrc);
      if (!candidates.length) {
        return;
      }
      const playKey = candidates[0];
      const remoteCandidate = candidates.find(item => isRemoteHttpSrc(item));
      if (remoteCandidate) {
        resolvePlaybackSrcForPlatform(remoteCandidate)
          .then(resolvedSrc => {
            const merged = getLocalPlaybackCandidates(resolvedSrc, fallbackSrc);
            playResolvedSrc(playKey, merged.length ? merged : candidates);
          })
          .catch(() => {
            playResolvedSrc(playKey, candidates);
          });
        return;
      }
      playResolvedSrc(playKey, candidates);
    },
    stop() {
      const wasPlaying = playing;
      resetPlaybackState();
      safeStopPlayer();
      currentPlayKey = '';
      if (wasPlaying) {
        onPlayStateChange(false);
      }
    },
    destroy() {
      resetPlaybackState();
      safeStopPlayer();
      if (innerAudioContext) {
        try {
          innerAudioContext.destroy();
        } catch (error) {
          // ignore
        }
        innerAudioContext = null;
      }
      currentPlayKey = '';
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
        title: $t('common.voiceInput.playFailed'),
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
            title: $t('common.voiceInput.playFailed'),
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

/**
 * 创建语音录入录音器（支持长按与点击两种触发方式）
 * @param {Object} options
 * @param {number} [options.maxRecordSec=60] 最长录音秒数；0 或负数表示不限制（uni 端受平台 10 分钟上限约束）
 */
export function createVoiceInputRecorder(options = {}) {
  const {
    maxRecordSec = 60,
    onStarted = () => {},
    onStopped = () => {},
    onError = () => {},
    onPlayStateChange = () => {},
  } = options;

  const unlimited = isUnlimitedRecordSec(maxRecordSec);
  const maxRecordMs = resolveMaxRecordMs(maxRecordSec);
  let pressTimer = null;
  let recording = false;
  let starting = false;
  const useUniRecorder = canUseUniRecorder();
  const recorderBackend = useUniRecorder
    ? createUniRecorderBackend({
        maxRecordMs,
        onStarted: () => {
          starting = false;
          recording = true;
          onStarted();
        },
        onStopped: res => {
          starting = false;
          recording = false;
          onStopped(res);
        },
        onError: err => {
          starting = false;
          recording = false;
          onError(err);
        },
      })
    : createH5RecorderBackend({
        maxRecordMs,
        unlimited,
        onStarted: () => {
          starting = false;
          recording = true;
          onStarted();
        },
        onStopped: res => {
          starting = false;
          recording = false;
          onStopped(res);
        },
        onError: err => {
          starting = false;
          recording = false;
          onError(err);
        },
      });

  const playerBackend = canUseInnerAudioContext()
    ? createUniPlayerBackend({ onPlayStateChange })
    : createHtmlAudioPlayerBackend({ onPlayStateChange });

  const startRecord = () => {
    if (recording || starting) {
      return;
    }
    if (!useUniRecorder && !canUseH5Recorder()) {
      uni.showToast({
        title: $t('common.voiceInput.notSupported'),
        icon: 'none',
      });
      return;
    }
    starting = true;
    recorderBackend.start();
  };

  const stopRecord = () => {
    if (!recording && !starting) {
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
      starting = false;
      return;
    }
    stopRecord();
  };

  const onPressCancel = () => {
    if (pressTimer) {
      clearTimeout(pressTimer);
      pressTimer = null;
    }
    starting = false;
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
    starting = false;
  };

  const buildLocalAudioItem = res => {
    const rawFilePath = String(res?.tempFilePath || '').trim();
    const tempFilePath = normalizePlaybackSrc(rawFilePath);
    const durationSec = Math.ceil((Number(res?.duration) || 0) / 1000);
    const ext = res?.fileName?.split('.').pop() || getRecordExtension();
    return {
      url: tempFilePath,
      filePath: tempFilePath,
      rawFilePath,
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
    onPressStart,
    onPressEnd,
    onPressCancel,
    startClickRecord: startRecord,
    stopClickRecord: stopRecord,
    toggleClickRecord: () => {
      if (recording) {
        stopRecord();
        return;
      }
      startRecord();
    },
    play: (src, fallbackSrc = '') => playerBackend.play(src, fallbackSrc),
    stopPlayback: () => playerBackend.stop(),
    destroy,
    buildLocalAudioItem,
  };
}

/** @deprecated 使用 createVoiceInputRecorder */
export const createBugReportAudioRecorder = createVoiceInputRecorder;

