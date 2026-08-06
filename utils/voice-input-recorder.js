
/** 语音录入录音：App/小程序用 uni.getRecorderManager，H5 用 MediaRecorder 降级 */

import { $t } from '@/locale';
import {
  getOssRequestHeaders,
  handleOssUnauthorizedResponse,
  normalizeLocalMediaPath,
} from '@/utils/attachment.js';
import { getAuthSessionSnapshot } from '@/utils/auth-session-context.js';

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
  // H5 上 getRecorderManager 为空实现：typeof 仍是 function，但一调用就会打
  //「method not supported」且无可用实例，探测阶段直接跳过，走 MediaRecorder
  // #ifdef H5
  return false;
  // #endif
  // #ifndef H5
  if (typeof uni?.getRecorderManager !== 'function') {
    return false;
  }
  try {
    const manager = uni.getRecorderManager();
    return !!(manager && typeof manager.onStart === 'function');
  } catch (error) {
    return false;
  }
  // #endif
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
      showNoticeModal({
        title: $t('common.voiceInputRecordFailed'),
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
        showNoticeModal({
          title: $t('common.voiceInputNotSupported'),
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
          showNoticeModal({
            title: $t('common.voiceInputRecordFailed'),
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
        showNoticeModal({
          title: $t('common.voiceInputMicDenied'),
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

/** App 本地路径常见几种形态，真机 InnerAudio 兼容性不同，需一并尝试 */
function expandLocalPathCandidates(path) {
  const raw = String(path || '').trim();
  if (!raw) {
    return [];
  }
  if (isRemoteHttpSrc(raw)) {
    return [raw];
  }
  const set = new Set();
  const add = value => {
    const next = String(value || '').trim();
    if (next) {
      set.add(next);
    }
  };
  add(raw);
  add(normalizePlaybackSrc(raw));
  const stripped = raw.replace(/^file:\/\//i, '');
  if (stripped && stripped !== raw) {
    add(stripped);
    add(normalizePlaybackSrc(stripped));
  }
  const normalized = normalizeLocalMediaPath(stripped || raw);
  if (normalized && !/^file:/i.test(normalized) && normalized.startsWith('/')) {
    add(`file://${normalized}`);
  }
  return [...set];
}

/** 本地录音回放：归一化路径与原始 tempFilePath 在真机上兼容性不同，需依次尝试 */
function getLocalPlaybackCandidates(src, fallbackSrc = '') {
  const list = [src, fallbackSrc]
    .map(item => String(item || '').trim())
    .filter(Boolean);
  const candidates = [];
  list.forEach(item => {
    expandLocalPathCandidates(item).forEach(path => {
      candidates.push(path);
    });
  });
  return [...new Set(candidates)];
}

function isRemoteHttpSrc(src) {
  return /^https?:\/\//i.test(String(src || '').trim());
}

/** 远程 OSS 附件需带鉴权头，InnerAudioContext 无法直链播放，先 download 到临时目录 */
const remoteAudioCache = new Map();

/** 真机 InnerAudio 依赖扩展名识别格式；downloadFile 临时路径常无后缀，需补齐 */
function ensurePlayableLocalAudioPath(tempFilePath, sourceUrl) {
  const path = String(tempFilePath || '').trim();
  if (!path) {
    return Promise.resolve('');
  }
  if (/\.(mp3|aac|wav|m4a|ogg|webm|amr)$/i.test(path.split('?')[0])) {
    return Promise.resolve(normalizeLocalMediaPath(path));
  }
  const match = String(sourceUrl || '').match(
    /\.(mp3|aac|wav|m4a|ogg|webm|amr)(\?|$)/i
  );
  const ext = (match && match[1]) || 'aac';

  // #ifdef APP-PLUS
  return new Promise(resolve => {
    if (typeof plus === 'undefined' || !plus?.io?.resolveLocalFileSystemURL) {
      resolve(normalizeLocalMediaPath(path));
      return;
    }
    plus.io.resolveLocalFileSystemURL(
      path,
      entry => {
        entry.getParent(
          parent => {
            const name = `voice_${Date.now()}.${ext}`;
            entry.copyTo(
              parent,
              name,
              newEntry => {
                // 复制刚完成立即赋给 InnerAudio 时，部分真机会首次 onError，稍延后交给调用方
                const finish = local => {
                  setTimeout(() => resolve(local), 60);
                };
                try {
                  finish(
                    plus.io.convertLocalFileSystemURL(newEntry.fullPath) ||
                      newEntry.fullPath
                  );
                } catch (error) {
                  finish(normalizeLocalMediaPath(path));
                }
              },
              () => resolve(normalizeLocalMediaPath(path))
            );
          },
          () => resolve(normalizeLocalMediaPath(path))
        );
      },
      () => resolve(normalizeLocalMediaPath(path))
    );
  });
  // #endif
  // #ifndef APP-PLUS
  return Promise.resolve(normalizeLocalMediaPath(path));
  // #endif
}

function downloadRemoteAudioSrc(url) {
  const key = String(url || '').trim();
  if (!key) {
    return Promise.reject(new Error('empty url'));
  }
  // 缓存 Promise，避免连点重复下载；失败后清除以便重试
  if (remoteAudioCache.has(key)) {
    return remoteAudioCache.get(key);
  }
  const requestSession = getAuthSessionSnapshot();
  const task = new Promise((resolve, reject) => {
    uni.downloadFile({
      url: key,
      header: getOssRequestHeaders(requestSession),
      success: res => {
        if (handleOssUnauthorizedResponse(res.statusCode, requestSession, key)) {
          reject(new Error('音频下载鉴权失效'));
          return;
        }
        if (res.statusCode === 200 && res.tempFilePath) {
          ensurePlayableLocalAudioPath(res.tempFilePath, key)
            .then(localPath => {
              if (!localPath) {
                reject(new Error('download empty path'));
                return;
              }
              resolve(localPath);
            })
            .catch(reject);
          return;
        }
        reject(new Error(`download failed: ${res.statusCode}`));
      },
      fail: reject,
    });
  }).catch(err => {
    remoteAudioCache.delete(key);
    throw err;
  });
  remoteAudioCache.set(key, task);
  return task;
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
  /** 同路径静默重试：真机常「第一次失败、第二次成功」 */
  let sameSrcRetryCount = 0;
  /**
   * 真机 play 失败时可能先打 onStop 再打 onError。
   * 若 onStop 里清空候选，onError 无法静默重试，会立刻 toast「播放失败」。
   */
  let ignoreStopEvent = false;
  /** 预热赋 src 阶段，忽略 onError，避免误走正式播放重试 / toast */
  let isPreparing = false;
  let preparedSrc = '';
  let preparedReady = false;

  const clearPendingPlayTimer = () => {
    if (pendingPlayTimer) {
      clearTimeout(pendingPlayTimer);
      pendingPlayTimer = null;
    }
  };

  const resetPlaybackState = () => {
    playbackCandidates = [];
    playbackCandidateIndex = 0;
    sameSrcRetryCount = 0;
    playGeneration += 1;
    clearPendingPlayTimer();
  };

  const destroyPlayerInstance = () => {
    if (!innerAudioContext) {
      return;
    }
    ignoreStopEvent = true;
    try {
      innerAudioContext.stop();
    } catch (error) {
      // ignore
    }
    try {
      innerAudioContext.destroy();
    } catch (error) {
      // ignore
    }
    innerAudioContext = null;
    ignoreStopEvent = false;
    preparedSrc = '';
    preparedReady = false;
  };

  const failPlayback = () => {
    playing = false;
    currentPlayKey = '';
    resetPlaybackState();
    destroyPlayerInstance();
    onPlayStateChange(false);
    showNoticeModal({
      title: $t('common.voiceInputPlayFailed'),
      icon: 'none',
    });
  };

  const safeStopPlayer = () => {
    if (!innerAudioContext || !playing) {
      playing = false;
      return;
    }
    ignoreStopEvent = true;
    try {
      innerAudioContext.stop();
    } catch (error) {
      // ignore
    }
    ignoreStopEvent = false;
    playing = false;
  };

  const tryNextCandidateOrFail = playKey => {
    if (playbackCandidateIndex + 1 < playbackCandidates.length) {
      sameSrcRetryCount = 0;
      playbackCandidateIndex += 1;
      destroyPlayerInstance();
      pendingPlayTimer = setTimeout(() => {
        loadAndPlaySrc(playbackCandidates[playbackCandidateIndex], playKey);
      }, 120);
      return;
    }
    failPlayback();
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
      preparedReady = false;
      preparedSrc = '';
      onPlayStateChange(false);
    });
    innerAudioContext.onStop(() => {
      // 失败恢复 / 主动 stop / destroy 时不要清候选，否则 onError 无法重试
      if (ignoreStopEvent || !playing) {
        return;
      }
      playing = false;
      currentPlayKey = '';
      preparedReady = false;
      onPlayStateChange(false);
    });
    innerAudioContext.onError(() => {
      if (isPreparing) {
        preparedReady = false;
        return;
      }
      clearPendingPlayTimer();
      const failedSrc = playbackCandidates[playbackCandidateIndex] || preparedSrc;
      const failedKey = currentPlayKey;
      const failedCandidates = playbackCandidates.slice();
      const failedIndex = playbackCandidateIndex;
      playGeneration += 1;
      playing = false;
      onPlayStateChange(false);

      // 恢复候选（防止与 onStop 竞态后列表被清空）
      if (!playbackCandidates.length && failedCandidates.length) {
        playbackCandidates = failedCandidates;
        playbackCandidateIndex = failedIndex;
      }

      // 同路径静默重试最多 2 次，覆盖「首次点击必失败」
      if (failedSrc && sameSrcRetryCount < 2) {
        sameSrcRetryCount += 1;
        destroyPlayerInstance();
        playbackCandidates = failedCandidates.length
          ? failedCandidates
          : [failedSrc];
        playbackCandidateIndex = Math.min(
          failedIndex,
          Math.max(0, playbackCandidates.length - 1)
        );
        pendingPlayTimer = setTimeout(() => {
          loadAndPlaySrc(failedSrc, failedKey);
        }, 320 + sameSrcRetryCount * 180);
        return;
      }
      tryNextCandidateOrFail(failedKey);
    });
    return innerAudioContext;
  };

  const loadAndPlaySrc = (resolvedSrc, playKey, options = {}) => {
    const { reusePrepared = false } = options;
    if (!resolvedSrc) {
      tryNextCandidateOrFail(playKey);
      return;
    }

    const player = ensurePlayer();
    const generation = ++playGeneration;
    clearPendingPlayTimer();
    currentPlayKey = playKey;

    const startPlay = () => {
      if (generation !== playGeneration) {
        return;
      }
      try {
        player.play();
        playing = true;
        preparedSrc = resolvedSrc;
        preparedReady = true;
        onPlayStateChange(true);
      } catch (error) {
        tryNextCandidateOrFail(playKey);
      }
    };

    // 预热成功后首次点击：只 play，不再重新赋 src（避免真机再次触发首载失败）
    if (reusePrepared && preparedReady && preparedSrc === resolvedSrc) {
      startPlay();
      return;
    }

    const assignSrc = () => {
      if (generation !== playGeneration) {
        return;
      }
      let started = false;
      // 不读取 player.src、不调用 offCanplay，避免真机内部 indexOf 报错
      const tryStart = () => {
        if (started || generation !== playGeneration) {
          return;
        }
        started = true;
        clearPendingPlayTimer();
        startPlay();
      };
      try {
        preparedReady = false;
        preparedSrc = resolvedSrc;
        player.src = resolvedSrc;
        try {
          player.onCanplay(tryStart);
        } catch (error) {
          // 部分端 onCanplay 不可用，走超时兜底
        }
        pendingPlayTimer = setTimeout(tryStart, 420);
      } catch (error) {
        tryNextCandidateOrFail(playKey);
      }
    };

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
      onPlayStateChange(false);
      return;
    }

    const canReusePrepared =
      preparedReady && preparedSrc && list.includes(preparedSrc);

    resetPlaybackState();
    playbackCandidates = list;
    playbackCandidateIndex = canReusePrepared
      ? Math.max(0, list.indexOf(preparedSrc))
      : 0;
    currentPlayKey = playKey;
    loadAndPlaySrc(list[playbackCandidateIndex], playKey, {
      reusePrepared: canReusePrepared,
    });
  };

  /** 预下载后预热 InnerAudio，使首次用户点击只需 play() */
  const prepareLocalSrc = localSrc => {
    const variants = expandLocalPathCandidates(localSrc);
    const target = variants[0];
    if (!target) {
      return Promise.resolve('');
    }
    destroyPlayerInstance();
    const player = ensurePlayer();
    preparedSrc = target;
    preparedReady = false;
    isPreparing = true;
    return new Promise(resolve => {
      let settled = false;
      const finish = ok => {
        if (settled) {
          return;
        }
        settled = true;
        isPreparing = false;
        preparedReady = !!ok;
        if (!ok) {
          preparedSrc = '';
        }
        resolve(ok ? target : '');
      };
      try {
        player.onCanplay(() => finish(true));
        player.src = target;
        // 未收到 canplay 时仍乐观标记就绪：多数真机只需「已赋 src」即可首次 play
        setTimeout(() => finish(true), 560);
      } catch (error) {
        finish(false);
      }
    });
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
            // App 端必须用本地临时文件播放，勿回退到需鉴权的远程直链
            if (merged.length) {
              playResolvedSrc(playKey, merged);
              return;
            }
            showNoticeModal({
              title: $t('common.voiceInputPlayFailed'),
              icon: 'none',
            });
          })
          .catch(() => {
            const localOnly = candidates.filter(item => !isRemoteHttpSrc(item));
            if (localOnly.length) {
              playResolvedSrc(playKey, localOnly);
              return;
            }
            showNoticeModal({
              title: $t('common.voiceInputPlayFailed'),
              icon: 'none',
            });
          });
        return;
      }
      playResolvedSrc(playKey, candidates);
    },
    /** 详情进入时预下载并预热播放器，避免首次点击边下边播失败 */
    prefetch(src) {
      const normalized = normalizePlaybackSrc(src);
      if (!normalized) {
        return Promise.resolve('');
      }
      if (!isRemoteHttpSrc(normalized)) {
        return prepareLocalSrc(normalized);
      }
      return resolvePlaybackSrcForPlatform(normalized)
        .then(local => (local ? prepareLocalSrc(local) : ''))
        .catch(() => '');
    },
    stop() {
      const wasPlaying = playing;
      safeStopPlayer();
      currentPlayKey = '';
      if (wasPlaying) {
        onPlayStateChange(false);
      }
    },
    destroy() {
      resetPlaybackState();
      destroyPlayerInstance();
      playing = false;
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
      showNoticeModal({
        title: $t('common.voiceInputPlayFailed'),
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
          showNoticeModal({
            title: $t('common.voiceInputPlayFailed'),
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
      showNoticeModal({
        title: $t('common.voiceInputNotSupported'),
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
    prefetch: src =>
      typeof playerBackend.prefetch === 'function'
        ? playerBackend.prefetch(src)
        : Promise.resolve(''),
    stopPlayback: () => playerBackend.stop(),
    destroy,
    buildLocalAudioItem,
  };
}

/** @deprecated 使用 createVoiceInputRecorder */
export const createBugReportAudioRecorder = createVoiceInputRecorder;
