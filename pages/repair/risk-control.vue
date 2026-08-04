<template>
  <view class="rc-page">
    <custom-nav-bar
      :title="$t('repair.repairTaskRiskControl')"
      :show-back="true"
      :bg-color="REPAIR_THEME.navBg"
      :blur="false"
      @back="onGoBack"
    />

    <scroll-view class="rc-scroll" scroll-y :show-scrollbar="false">
      <view class="rc-toolbar">
        <text class="rc-toolbar-title">{{
          $t('repair.repairTaskRiskItemSection')
        }}</text>
        <text
          class="rc-toolbar-add"
          hover-class="rc-toolbar-add--hover"
          :hover-stay-time="100"
          @click="onAddItem"
        >
          {{ $t('repair.repairTaskRiskAdd') }}
        </text>
      </view>

      <view v-if="riskList.length" class="rc-list">
        <view
          v-for="(item, index) in riskList"
          :key="item.localKey"
          class="rc-card"
        >
          <view class="rc-card-head">
            <view class="rc-card-head-left">
              <view class="rc-card-dot" />
              <text class="rc-card-head-title">{{
                getRiskItemTitle(index)
              }}</text>
            </view>
            <view
              class="rc-card-trash"
              hover-class="rc-card-trash--hover"
              :hover-stay-time="100"
              @click="onRemoveItem(index)"
            >
              <u-icon name="trash" size="40rpx" :color="REPAIR_THEME.iconSub" />
            </view>
          </view>

          <view class="rc-field">
            <text class="rc-field-label">{{
              $t('repair.repairTaskRiskAnalysis')
            }}</text>
            <textarea
              v-model="item.riskAnalysis"
              class="rc-textarea"
              :placeholder="$t('common.maxLength200')"
              placeholder-class="rc-textarea-ph"
              maxlength="200"
              :show-confirm-bar="false"
              :auto-height="false"
            />
          </view>

          <view class="rc-field">
            <text class="rc-field-label">{{
              $t('repair.repairTaskRiskControlMeasures')
            }}</text>
            <textarea
              v-model="item.controlMeasures"
              class="rc-textarea"
              :placeholder="$t('common.maxLength200')"
              placeholder-class="rc-textarea-ph"
              maxlength="200"
              :show-confirm-bar="false"
              :auto-height="false"
            />
          </view>
        </view>
      </view>
    </scroll-view>

    <view class="rc-footer">
      <view
        class="rc-footer-btn"
        hover-class="rc-footer-btn--active"
        :hover-stay-time="100"
        @click="onConfirm"
      >
        <text class="rc-footer-btn-txt">{{ $t('common.ok') }}</text>
      </view>
    </view>
  </view>
  <custom-global-modal />
</template>

<script setup>

import { REPAIR_THEME } from './utils/repair-theme.js';
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';

const { t } = useI18n();

import {
  RISK_CONTROL_DRAFT_KEY,
  RISK_CONTROL_SELECTION_KEY,
} from './utils/risk-control-nav.js';

const riskList = ref([]);
let localKeySeed = 0;

const nextLocalKey = () => {
  localKeySeed += 1;
  return `risk-${Date.now()}-${localKeySeed}`;
};

const createRiskItem = () => ({
  localKey: nextLocalKey(),
  sortOrder: 0,
  riskAnalysis: '',
  controlMeasures: '',
  remark: '',
});

const getRiskItemTitle = index => {
  return t('repair.repairTaskRiskItemTitle', { index: index + 1 });
};

const loadDraft = () => {
  const draft = uni.getStorageSync(RISK_CONTROL_DRAFT_KEY);
  uni.removeStorageSync(RISK_CONTROL_DRAFT_KEY);
  const list = draft?.list;
  if (!Array.isArray(list) || !list.length) {
    riskList.value = [];
    return;
  }
  riskList.value = list.map(item => ({
    localKey: item.localKey || nextLocalKey(),
    sortOrder: item.sortOrder || 0,
    riskAnalysis: item.riskAnalysis || '',
    controlMeasures: item.controlMeasures || '',
    remark: item.remark || '',
  }));
};

/** 返回前校验：空列表允许；有项时风险分析与控制措施均必填 */
const validateRiskList = () => {
  if (!riskList.value.length) {
    return true;
  }
  const hasEmpty = riskList.value.some(item => {
    return (
      !String(item.riskAnalysis || '').trim() ||
      !String(item.controlMeasures || '').trim()
    );
  });
  if (hasEmpty) {
    showNoticeModal({
      title: t('repair.repairTaskRiskDataRequired'),
      icon: 'none',
    });
    return false;
  }
  return true;
};

/** 校验通过后将列表写入 storage，供上一页 onShow 中 consumeRiskControlSelection 消费 */
const saveRiskSelection = () => {
  if (!validateRiskList()) {
    return false;
  }
  const normalized = riskList.value.map((item, index) => ({
    localKey: item.localKey,
    sortOrder: index + 1,
    riskAnalysis: String(item.riskAnalysis || '').trim(),
    controlMeasures: String(item.controlMeasures || '').trim(),
    remark: item.remark || '',
  }));
  uni.setStorageSync(RISK_CONTROL_SELECTION_KEY, {
    list: normalized,
    time: Date.now(),
  });
  return true;
};

/** 导航栏返回：可主动 navigateBack */
const onGoBack = () => {
  if (!saveRiskSelection()) {
    return;
  }
  uni.navigateBack();
};

/** 底部确定：与返回一致，校验后回写并返回上一页 */
const onConfirm = () => {
  onGoBack();
};

const onAddItem = () => {
  riskList.value.push(createRiskItem());
};

const onRemoveItem = index => {
  uni.showModal({
    title: '',
    content: t('repair.repairTaskRiskDeleteConfirm'),
    confirmText: t('common.confirm'),
    cancelText: t('common.cancel'),
    success: res => {
      if (res.confirm) {
        riskList.value.splice(index, 1);
      }
    },
  });
};

function initRiskControlPage() {
  loadDraft();
}

// 物理返回键：校验通过后 return false 走系统默认返回，不可在 onBackPress 内调用 navigateBack
function handleRiskControlBackPress() {
  if (!saveRiskSelection()) {
    return true;
  }
  return false;
}

riskControlPageApi.initRiskControlPage = initRiskControlPage;
riskControlPageApi.handleRiskControlBackPress = handleRiskControlBackPress;
</script>

<script>
/** script setup 与选项式生命周期作用域隔离，通过桥接对象注册页面回调 */
const riskControlPageApi = {};

export default {
  onLoad() {
    riskControlPageApi.initRiskControlPage?.();
  },
  onBackPress() {
    return riskControlPageApi.handleRiskControlBackPress?.();
  },
};
</script>

<style lang="scss" scoped>
.rc-page {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background-color: $appLightBgColor;
  box-sizing: border-box;
  padding-bottom: calc(136rpx + env(safe-area-inset-bottom));
}

.rc-scroll {
  flex: 1;
  height: 0;
  min-height: 0;
  box-sizing: border-box;
}

.rc-footer {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 100;
  padding: 24rpx 24rpx calc(24rpx + env(safe-area-inset-bottom));
  background-color: $appLightBgColor;
  box-shadow: 0 -4rpx 24rpx rgba(0, 0, 0, 0.06);
  box-sizing: border-box;
}

.rc-footer-btn {
  width: 100%;
  height: 88rpx;
  border-radius: 8rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: $mainColor;
  box-sizing: border-box;
}

.rc-footer-btn--active {
  opacity: 0.92;
}

.rc-footer-btn-txt {
  font-size: 32rpx;
  font-weight: 600;
  color: $appLightBgColor;
  line-height: 44rpx;
}

.rc-toolbar {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  padding: 24rpx 32rpx;
  box-sizing: border-box;
}

.rc-toolbar-title {
  font-size: 32rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 44rpx;
}

.rc-toolbar-add {
  font-size: 28rpx;
  color: $mainColor;
  line-height: 40rpx;
}

.rc-toolbar-add--hover {
  opacity: 0.85;
}

.rc-list {
  padding: 0 0 32rpx;
}

.rc-card {
  margin-bottom: 16rpx;
  background-color: $appLightBgColor;
}

.rc-card-head {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 32rpx;
  background-color: $uni-bg-color-grey;
  box-sizing: border-box;
}

.rc-card-head-left {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12rpx;
  min-width: 0;
}

.rc-card-dot {
  width: 12rpx;
  height: 12rpx;
  border-radius: 50%;
  background-color: $mainColor;
  flex-shrink: 0;
}

.rc-card-head-title {
  font-size: 28rpx;
  color: $textColor;
  line-height: 40rpx;
}

.rc-card-trash {
  width: 56rpx;
  height: 56rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.rc-card-trash--hover {
  opacity: 0.85;
}

.rc-field {
  padding: 24rpx 32rpx 0;
  box-sizing: border-box;
}

.rc-field:last-child {
  padding-bottom: 24rpx;
}

.rc-field-label {
  display: block;
  margin-bottom: 16rpx;
  font-size: 28rpx;
  color: $textColor;
  line-height: 40rpx;
}

.rc-textarea {
  width: 100%;
  min-height: 160rpx;
  font-size: 28rpx;
  color: $textColor;
  line-height: 44rpx;
  box-sizing: border-box;
}

.rc-textarea-ph {
  color: $textLighterColor;
  font-size: 28rpx;
}
</style>
