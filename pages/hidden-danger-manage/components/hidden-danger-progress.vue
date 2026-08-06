<template>
  <view class="hdp">
    <view v-if="loading" class="hdp-state">
      <text class="hdp-state-txt">{{
        $t('common.loadingMore')
      }}</text>
    </view>
    <view v-else-if="!steps.length" class="hdp-state">
      <u-empty
        mode="list"
        :text="
          $t('ehs.progressEmpty')
        "
        margin-top="80"
      />
    </view>
    <view v-else class="hdp-panel">
      <view
        class="hdp-head"
        hover-class="hdp-head--hover"
        :hover-stay-time="100"
        @click="expanded = !expanded"
      >
        <view class="hdp-head-icon">
          <u-icon name="clock-fill" size="32rpx" :color="HIDDEN_DANGER_THEME.iconInverse" />
        </view>
        <text class="hdp-head-title">{{
          $t(
            'ehs.progressSourceLabel'
          )
        }}</text>
        <u-icon
          :name="expanded ? 'arrow-up' : 'arrow-down'"
          :size="HIDDEN_DANGER_THEME.sectionChevronSize"
          :color="HIDDEN_DANGER_THEME.sectionChevronColor"
        />
      </view>

      <view v-if="expanded" class="hdp-body">
        <view v-for="(step, index) in steps" :key="index" class="hdp-item">
          <view class="hdp-track">
            <view
              class="hdp-node"
              :class="step.done ? 'hdp-node--done' : 'hdp-node--pending'"
            >
              <u-icon
                v-if="step.done"
                name="checkmark"
                size="22rpx"
                :color="HIDDEN_DANGER_THEME.iconInverse"
              />
              <view v-else class="hdp-node-dot" />
            </view>
            <view
              v-if="index < steps.length - 1"
              class="hdp-line"
              :class="
                step.done && steps[index + 1]?.done
                  ? 'hdp-line--done'
                  : step.done
                    ? 'hdp-line--half'
                    : 'hdp-line--pending'
              "
            />
          </view>

          <view class="hdp-card">
            <view
              class="hdp-avatar"
              :class="{ 'hdp-avatar--muted': !step.done }"
            >
              <u-icon
                name="account-fill"
                size="40rpx"
                :color="step.done ? HIDDEN_DANGER_THEME.iconInverse : HIDDEN_DANGER_THEME.iconStepPending"
              />
            </view>
            <view class="hdp-card-main">
              <text class="hdp-card-title">
                {{ $t('ehs.progressNodeName') }}：{{ step.nodeName }}
              </text>
              <text class="hdp-card-row">
                {{ $t('ehs.progressOperate') }}：{{ step.operate }}
              </text>
              <text class="hdp-card-row">
                {{ $t('ehs.progressHandler') }}：{{ step.handler }}
              </text>
              <text class="hdp-card-row">
                {{ $t('ehs.infoProcessTime') }}：{{ step.timeText }}
              </text>
              <text class="hdp-card-row hdp-card-row--opinion">
                {{ $t('ehs.processingOpinion') }}：{{ step.opinion }}
              </text>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>

import { HIDDEN_DANGER_THEME } from '../utils/hidden-danger-theme.js';
import { useI18n } from 'vue-i18n';
import { ref, watch } from 'vue';
import { API } from '@/api/index.js';
import {
  BUG_REPORT_PROGRESS_SOURCE,
  mapWorkFlowProgressSteps,
} from '../utils/bug-report-progress.js';
const { t } = useI18n();

const props = defineProps({
  recordId: {
    type: [String, Number],
    default: '',
  },
  source: {
    type: String,
    default: BUG_REPORT_PROGRESS_SOURCE,
  },
});

const loading = ref(false);
const expanded = ref(true);
const steps = ref([]);

const loadProgress = async () => {
  const id = props.recordId;
  if (!id) {
    steps.value = [];
    return;
  }
  loading.value = true;
  try {
    const res = await API.hiddenDanger.getAllWorkFlowInfo({
      id,
      source: props.source,
    });
    if (res?.status === 'success' && Array.isArray(res.data)) {
      steps.value = mapWorkFlowProgressSteps(res.data, props.source);
    } else {
      steps.value = [];
    }
  } catch (err) {
    console.error('[hidden-danger-progress] load failed', err);
    steps.value = [];
    showNoticeModal({
      title: t(
        'ehs.progressLoadFailed'
      ),
      icon: 'none',
    });
  } finally {
    loading.value = false;
  }
};

watch(
  () => [props.recordId, props.source],
  () => {
    loadProgress();
  },
  { immediate: true }
);
</script>

<style lang="scss" scoped>
.hdp {
  padding: 24rpx;
  box-sizing: border-box;
}

.hdp-state {
  min-height: 50vh;
  display: flex;
  align-items: center;
  justify-content: center;
}

.hdp-state-txt {
  font-size: 28rpx;
  color: $textLighterColor;
}

.hdp-panel {
  background-color: $uni-bg-color-grey;
  border-radius: 12rpx;
  overflow: hidden;
}

.hdp-head {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 16rpx;
  padding: 20rpx 24rpx;
  background-color: $appLightBgColor;
  box-sizing: border-box;
}

.hdp-head--hover {
  opacity: 0.92;
}

.hdp-head-icon {
  width: 48rpx;
  height: 48rpx;
  border-radius: 50%;
  background-color: $uni-color-success;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.hdp-head-title {
  flex: 1;
  min-width: 0;
  font-size: 30rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 42rpx;
}

.hdp-body {
  padding: 8rpx 24rpx 24rpx;
  box-sizing: border-box;
}

.hdp-item {
  display: flex;
  flex-direction: row;
  align-items: stretch;
  gap: 16rpx;
}

.hdp-track {
  width: 40rpx;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.hdp-node {
  width: 40rpx;
  height: 40rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  z-index: 1;
  box-sizing: border-box;
}

.hdp-node--done {
  background-color: $uni-color-success;
  box-shadow: 0 2rpx 8rpx rgba($uni-color-success, 0.35);
}

.hdp-node--pending {
  background-color: $appLightBgColor;
  border: 4rpx solid $borderLightColor;
}

.hdp-node-dot {
  width: 12rpx;
  height: 12rpx;
  border-radius: 50%;
  background-color: $textLighterColor;
}

.hdp-line {
  flex: 1;
  width: 4rpx;
  min-height: 48rpx;
  margin: 4rpx 0;
  border-radius: 2rpx;
}

.hdp-line--done {
  background-color: $uni-color-success;
}

.hdp-line--half {
  background: linear-gradient(
    to bottom,
    $uni-color-success 0%,
    $uni-color-success 50%,
    $borderLightColor 50%,
    $borderLightColor 100%
  );
}

.hdp-line--pending {
  background-color: $borderLightColor;
}

.hdp-card {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  gap: 20rpx;
  padding: 20rpx 24rpx;
  margin-bottom: 16rpx;
  background-color: $appLightBgColor;
  border-radius: 8rpx;
  box-sizing: border-box;
}

.hdp-avatar {
  width: 72rpx;
  height: 72rpx;
  border-radius: 50%;
  background-color: $mainColor;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.hdp-avatar--muted {
  background-color: rgba($mainColor, 0.12);
}

.hdp-card-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.hdp-card-title {
  font-size: 30rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 42rpx;
  word-break: break-all;
}

.hdp-card-row {
  font-size: 24rpx;
  color: $textLighterColor;
  line-height: 34rpx;
  word-break: break-all;
}

.hdp-card-row--opinion {
  color: $selectColor;
}
</style>
