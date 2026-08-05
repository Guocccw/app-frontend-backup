<template>
  <u-popup
    :show="show"
    mode="bottom"
    round="16"
    :close-on-click-overlay="closeOnClickOverlay"
    @close="onClose"
  >
    <view class="custom-voice-input-popup">
      <view class="custom-voice-input-popup__header">
        <text class="custom-voice-input-popup__title">{{ resolvedTitle }}</text>
        <view
          class="custom-voice-input-popup__close"
          hover-class="custom-voice-input-popup__close--hover"
          :hover-stay-time="100"
          @click="onClose"
        >
          <u-icon name="close" size="32rpx" color="#999999" />
        </view>
      </view>

      <view v-if="showTextSection" class="custom-voice-input-popup__section">
        <view class="custom-voice-input-popup__section-head">
          <view class="custom-voice-input-popup__section-bar" />
          <text class="custom-voice-input-popup__section-title">{{
            resolvedTextLabel
          }}</text>
        </view>
        <textarea
          v-model="textValue"
          class="custom-voice-input-popup__textarea"
          :placeholder="resolvedTextPlaceholder"
          placeholder-class="custom-voice-input-popup__textarea-ph"
          :maxlength="maxTextLength"
          :show-confirm-bar="false"
          :disabled="isRecording"
        />
      </view>

      <view class="custom-voice-input-popup__record-area">
        <view class="custom-voice-input-popup__record-wrap">
          <!-- 录音中显示外环进度（对齐 UI：灰底轨 + 蓝色弧） -->
          <view
            v-if="isRecording"
            class="custom-voice-input-popup__record-ring custom-voice-input-popup__record-ring--track"
          />
          <view
            v-if="isRecording"
            class="custom-voice-input-popup__record-ring custom-voice-input-popup__record-ring--progress"
            :style="recordRingStyle"
          />
          <view
            class="custom-voice-input-popup__record-btn"
            :class="{
              'custom-voice-input-popup__record-btn--recording': isRecording,
            }"
            hover-class="custom-voice-input-popup__record-btn--hover"
            :hover-stay-time="100"
            @click="onToggleRecord"
          >
            <view
              v-if="isRecording"
              class="custom-voice-input-popup__stop-icon"
            />
            <u-icon v-else name="mic" size="56rpx" color="#ffffff" />
          </view>
        </view>
        <text class="custom-voice-input-popup__record-tip">{{ recordTip }}</text>
      </view>

      <view
        v-if="draftAudioPath && !isRecording"
        class="custom-voice-input-popup__playback"
      >
        <view
          class="custom-voice-input-popup__playback-play"
          @tap.stop="onPlayAudio"
        >
          <u-icon
            :name="isAudioPlaying ? 'pause' : 'play-right-fill'"
            size="24rpx"
            color="#006fff"
          />
        </view>
        <view
          class="custom-voice-input-popup__playback-wave"
          @tap.stop="onPlayAudio"
        >
          <view
            v-for="n in 12"
            :key="n"
            class="custom-voice-input-popup__playback-bar"
            :style="{ height: waveBarHeights[n - 1] }"
          />
        </view>
        <text
          class="custom-voice-input-popup__playback-duration"
          @tap.stop="onPlayAudio"
        >{{
          playbackDuration
        }}</text>
        <view
          class="custom-voice-input-popup__playback-del"
          @tap.stop="onDeleteDraftAudio"
        >
          <u-icon name="trash" size="32rpx" color="#999999" />
        </view>
      </view>

      <view class="custom-voice-input-popup__footer">
        <view
          class="custom-voice-input-popup__footer-btn custom-voice-input-popup__footer-btn--ghost"
          hover-class="custom-voice-input-popup__footer-btn--hover"
          :hover-stay-time="100"
          @click="onReRecord"
        >
          <text
            class="custom-voice-input-popup__footer-btn-txt custom-voice-input-popup__footer-btn-txt--ghost"
          >{{ $t('common.voiceInputReRecord') }}</text>
        </view>
        <view
          class="custom-voice-input-popup__footer-btn custom-voice-input-popup__footer-btn--primary"
          hover-class="custom-voice-input-popup__footer-btn--hover"
          :hover-stay-time="100"
          @click="onConfirm"
        >
          <text class="custom-voice-input-popup__footer-btn-txt">{{
            $t('common.confirm')
          }}</text>
        </view>
      </view>
    </view>
  </u-popup>
</template>

<script setup>

import { computed, onUnmounted, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import {
  createVoiceInputRecorder,
  formatAudioDurationMmSs,
} from '@/utils/voice-input-recorder.js';

const props = defineProps({
  show: { type: Boolean, default: false },
  title: { type: String, default: '' },
  textLabel: { type: String, default: '' },
  textPlaceholder: { type: String, default: '' },
  initialText: { type: String, default: '' },
  maxTextLength: { type: Number, default: 500 },
  maxRecordSec: { type: Number, default: 60 },
  showTextSection: { type: Boolean, default: true },
  closeOnClickOverlay: { type: Boolean, default: false },
});

const emit = defineEmits(['close', 'confirm', 'update:show']);

const { t } = useI18n();

const textValue = ref('');
const draftAudio = ref(null);
const isRecording = ref(false);
const isAudioPlaying = ref(false);
const recordElapsedSec = ref(0);
/** 毫秒级已录时长，用于平滑驱动环形进度 */
const recordElapsedMs = ref(0);
const recordStatusMessage = ref('');
const confirmAfterStop = ref(false);
const waveBarHeights = [
  '12rpx',
  '20rpx',
  '16rpx',
  '24rpx',
  '14rpx',
  '22rpx',
  '18rpx',
  '26rpx',
  '16rpx',
  '20rpx',
  '14rpx',
  '18rpx',
];

let recordTimer = null;
let recordAnimTimer = null;

const RECORD_RING_COLOR = '#006fff';
/** 无时长上限时，动画按该周期循环一圈（仅视觉，不截断录音） */
const RECORD_RING_VISUAL_CYCLE_SEC = 60;

const resolvedTitle = computed(
  () => props.title || t('common.voiceInputTitle')
);
const resolvedTextLabel = computed(
  () => props.textLabel || t('common.voiceInputTextSection')
);
const resolvedTextPlaceholder = computed(
  () => props.textPlaceholder || t('common.voiceInputTextPlaceholder')
);

const draftAudioPath = computed(
  () => draftAudio.value?.url || draftAudio.value?.filePath || ''
);

/** maxRecordSec <= 0 表示不限制录音时长 */
const hasRecordTimeLimit = computed(() => props.maxRecordSec > 0);

const playbackDuration = computed(() => {
  if (isRecording.value) {
    return formatAudioDurationMmSs(recordElapsedSec.value);
  }
  if (draftAudio.value?.durationSec != null) {
    return formatAudioDurationMmSs(draftAudio.value.durationSec);
  }
  return draftAudio.value?.duration || '00:00';
});

const recordRingStyle = computed(() => {
  const cycleSec = hasRecordTimeLimit.value
    ? Math.max(1, props.maxRecordSec)
    : RECORD_RING_VISUAL_CYCLE_SEC;
  const cycleMs = cycleSec * 1000;
  const elapsedInCycle = hasRecordTimeLimit.value
    ? Math.min(recordElapsedMs.value, cycleMs)
    : recordElapsedMs.value % cycleMs;
  const deg = Math.min(360, (elapsedInCycle / cycleMs) * 360);
  // 用 conic 画蓝色进度弧；灰轨由底层 track 节点承担，避免 0% 时看不见环
  return {
    background: `conic-gradient(from -90deg, ${RECORD_RING_COLOR} 0deg, ${RECORD_RING_COLOR} ${deg}deg, transparent ${deg}deg, transparent 360deg)`,
  };
});

const recordTip = computed(() => {
  if (recordStatusMessage.value) {
    return recordStatusMessage.value;
  }
  if (isRecording.value) {
    return t('common.voiceInputTapToCancel');
  }
  return t('common.voiceInputTapToRecord');
});

const clearRecordTimer = () => {
  if (recordTimer) {
    clearInterval(recordTimer);
    recordTimer = null;
  }
  if (recordAnimTimer) {
    clearInterval(recordAnimTimer);
    recordAnimTimer = null;
  }
};

const startRecordTimer = () => {
  clearRecordTimer();
  recordElapsedSec.value = 0;
  recordElapsedMs.value = 0;
  const startedAt = Date.now();

  // 约 16fps 刷新环进度，避免每秒跳变
  recordAnimTimer = setInterval(() => {
    recordElapsedMs.value = Date.now() - startedAt;
    recordElapsedSec.value = Math.floor(recordElapsedMs.value / 1000);
  }, 60);

  recordTimer = setInterval(() => {
    if (
      hasRecordTimeLimit.value &&
      recordElapsedSec.value >= props.maxRecordSec
    ) {
      audioRecorder.stopClickRecord();
    }
  }, 200);
};

const audioRecorder = createVoiceInputRecorder({
  maxRecordSec: props.maxRecordSec,
  onStarted: () => {
    isRecording.value = true;
    startRecordTimer();
  },
  onStopped: res => {
    const shouldConfirm = confirmAfterStop.value;
    confirmAfterStop.value = false;
    isRecording.value = false;
    clearRecordTimer();
    const tempFilePath = res?.tempFilePath || '';
    if (!tempFilePath) {
      return;
    }
    const durationSec = Math.ceil((Number(res?.duration) || 0) / 1000);
    if (durationSec < 1) {
      recordStatusMessage.value = t('common.voiceInputRecordTooShort');
      return;
    }
    draftAudio.value = audioRecorder.buildLocalAudioItem(res);
    if (shouldConfirm) {
      confirmDraft();
    }
  },
  onError: () => {
    confirmAfterStop.value = false;
    isRecording.value = false;
    clearRecordTimer();
  },
  onPlayStateChange: playing => {
    isAudioPlaying.value = playing;
  },
});

const resetPopupState = () => {
  textValue.value = props.initialText || '';
  draftAudio.value = null;
  isRecording.value = false;
  isAudioPlaying.value = false;
  recordElapsedSec.value = 0;
  recordElapsedMs.value = 0;
  recordStatusMessage.value = '';
  confirmAfterStop.value = false;
  clearRecordTimer();
  audioRecorder.stopPlayback();
};

const stopActiveRecording = () => {
  if (isRecording.value) {
    audioRecorder.stopClickRecord();
  }
};

watch(
  () => props.show,
  visible => {
    if (visible) {
      resetPopupState();
      return;
    }
    stopActiveRecording();
    audioRecorder.stopPlayback();
    clearRecordTimer();
  }
);

const onClose = () => {
  confirmAfterStop.value = false;
  stopActiveRecording();
  audioRecorder.stopPlayback();
  emit('update:show', false);
  emit('close');
};

const onToggleRecord = () => {
  if (isRecording.value) {
    audioRecorder.stopClickRecord();
    return;
  }
  audioRecorder.stopPlayback();
  isAudioPlaying.value = false;
  recordStatusMessage.value = '';
  audioRecorder.startClickRecord();
};

const onPlayAudio = () => {
  if (!draftAudioPath.value || isRecording.value) {
    return;
  }
  audioRecorder.play(
    draftAudioPath.value,
    draftAudio.value?.rawFilePath || ''
  );
};

const onDeleteDraftAudio = () => {
  audioRecorder.stopPlayback();
  isAudioPlaying.value = false;
  draftAudio.value = null;
};

const onReRecord = () => {
  confirmAfterStop.value = false;
  stopActiveRecording();
  audioRecorder.stopPlayback();
  isAudioPlaying.value = false;
  draftAudio.value = null;
  recordElapsedSec.value = 0;
  recordElapsedMs.value = 0;
  recordStatusMessage.value = '';
};

function confirmDraft() {
  audioRecorder.stopPlayback();
  emit('confirm', {
    text: textValue.value,
    audioItem: draftAudio.value,
  });
  emit('update:show', false);
}

const onConfirm = () => {
  if (isRecording.value) {
    // 确认即结束当前录音，待录音回调拿到文件后再提交，避免在底部弹窗上方叠加全局提示。
    confirmAfterStop.value = true;
    audioRecorder.stopClickRecord();
    return;
  }
  confirmDraft();
};

onUnmounted(() => {
  clearRecordTimer();
  audioRecorder.destroy();
});
</script>

<style lang="scss" scoped>
.custom-voice-input-popup {
  padding: 32rpx 32rpx calc(32rpx + env(safe-area-inset-bottom));
  background-color: $appLightBgColor;
  box-sizing: border-box;
}

.custom-voice-input-popup__header {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 48rpx;
  margin-bottom: 32rpx;
}

.custom-voice-input-popup__title {
  font-size: 32rpx;
  font-weight: 600;
  color: #111111;
  line-height: 44rpx;
  text-align: center;
  padding: 0 64rpx;
}

.custom-voice-input-popup__close {
  position: absolute;
  top: 0;
  right: 0;
  width: 48rpx;
  height: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.custom-voice-input-popup__close--hover {
  opacity: 0.75;
}

.custom-voice-input-popup__section {
  margin-bottom: 40rpx;
}

.custom-voice-input-popup__section-head {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 16rpx;
}

.custom-voice-input-popup__section-bar {
  width: 6rpx;
  height: 28rpx;
  border-radius: 3rpx;
  background-color: $mainColor;
  flex-shrink: 0;
}

.custom-voice-input-popup__section-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #333333;
  line-height: 42rpx;
}

.custom-voice-input-popup__textarea {
  width: 100%;
  min-height: 160rpx;
  padding: 24rpx;
  border-radius: 12rpx;
  background-color: #f5f6f8;
  font-size: 28rpx;
  color: #333333;
  line-height: 42rpx;
  box-sizing: border-box;
}

.custom-voice-input-popup__textarea-ph {
  color: #b5b5b5;
  font-size: 28rpx;
}

.custom-voice-input-popup__record-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16rpx 0 32rpx;
}

.custom-voice-input-popup__record-wrap {
  position: relative;
  width: 200rpx;
  height: 200rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.custom-voice-input-popup__record-ring {
  position: absolute;
  top: 0;
  left: 0;
  width: 200rpx;
  height: 200rpx;
  border-radius: 50%;
  pointer-events: none;
  -webkit-mask: radial-gradient(
    farthest-side,
    transparent calc(100% - 12rpx),
    #000 calc(100% - 11rpx)
  );
  mask: radial-gradient(
    farthest-side,
    transparent calc(100% - 12rpx),
    #000 calc(100% - 11rpx)
  );
}

.custom-voice-input-popup__record-ring--track {
  background-color: #e8e8e8;
}

.custom-voice-input-popup__record-ring--progress {
  z-index: 1;
}

.custom-voice-input-popup__record-btn {
  position: relative;
  z-index: 1;
  width: 160rpx;
  height: 160rpx;
  border-radius: 50%;
  background-color: $mainColor;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 12rpx 32rpx rgba($mainColor, 0.28);
}

.custom-voice-input-popup__record-btn--recording {
  box-shadow: 0 8rpx 24rpx rgba($mainColor, 0.32);
}

.custom-voice-input-popup__stop-icon {
  width: 36rpx;
  height: 36rpx;
  border-radius: 8rpx;
  background-color: $appLightBgColor;
}

.custom-voice-input-popup__record-btn--hover {
  opacity: 0.92;
}

.custom-voice-input-popup__record-tip {
  margin-top: 20rpx;
  font-size: 28rpx;
  color: #666666;
  line-height: 40rpx;
}

.custom-voice-input-popup__playback {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 16rpx;
  min-height: 80rpx;
  margin-bottom: 32rpx;
  padding: 0 20rpx;
  border-radius: 40rpx;
  background-color: #f5f6f8;
  box-sizing: border-box;
}

.custom-voice-input-popup__playback-play {
  width: 48rpx;
  height: 48rpx;
  border-radius: 50%;
  background-color: rgba($mainColor, 0.12);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.custom-voice-input-popup__playback-wave {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 6rpx;
  height: 36rpx;
}

.custom-voice-input-popup__playback-bar {
  width: 4rpx;
  border-radius: 2rpx;
  background-color: #c8d8ef;
}

.custom-voice-input-popup__playback-duration {
  font-size: 28rpx;
  color: #666666;
  line-height: 40rpx;
  flex-shrink: 0;
}

.custom-voice-input-popup__playback-del {
  width: 48rpx;
  height: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.custom-voice-input-popup__footer {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 24rpx;
}

.custom-voice-input-popup__footer-btn {
  flex: 1;
  height: 88rpx;
  border-radius: 8rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.custom-voice-input-popup__footer-btn--ghost {
  background-color: $appLightBgColor;
  border: 2rpx solid $mainColor;
}

.custom-voice-input-popup__footer-btn--primary {
  background-color: $mainColor;
}

.custom-voice-input-popup__footer-btn--hover {
  opacity: 0.9;
}

.custom-voice-input-popup__footer-btn-txt {
  font-size: 32rpx;
  font-weight: 600;
  color: $appLightBgColor;
  line-height: 44rpx;
}

.custom-voice-input-popup__footer-btn-txt--ghost {
  color: $mainColor;
  font-weight: 500;
}
</style>
