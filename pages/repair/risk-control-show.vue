<template>
  <view class="rcs-page">
    <custom-nav-bar
      :title="$t('repair.repairTaskRiskControl')"
      :show-back="true"
      :bg-color="REPAIR_THEME.navBg"
      :blur="false"
    />

    <scroll-view class="rcs-scroll" scroll-y :show-scrollbar="false">
      <view v-if="displayList.length" class="rcs-list">
        <view
          v-for="(item, index) in displayList"
          :key="`${item.sortOrder}-${index}`"
          class="rcs-card"
        >
          <view class="rcs-card-head">
            <text class="rcs-card-index">{{ item.sortOrder }}、</text>
            <text class="rcs-card-head-title">{{
              $t('repair.repairTaskRiskAnalysis')
            }}</text>
          </view>
          <text class="rcs-card-body">{{ item.riskAnalysis || '—' }}</text>
          <text class="rcs-card-subtitle">{{
            $t('repair.repairTaskRiskControlMeasures')
          }}</text>
          <text class="rcs-card-body rcs-card-body--last">{{
            item.controlMeasures || '—'
          }}</text>
        </view>
      </view>
      <view v-else class="rcs-empty">
        <u-empty
          mode="list"
          :text="$t('repair.repairTaskRiskShowEmpty')"
          margin-top="120"
        />
      </view>
    </scroll-view>
  </view>
  <custom-global-modal />
</template>

<script setup>
import { REPAIR_THEME } from './utils/repair-theme.js';
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { RISK_CONTROL_SHOW_DRAFT_KEY } from './utils/risk-control-nav.js';

const { t } = useI18n();

const riskList = ref([]);

const displayList = computed(() => {
  const list = (riskList.value || []).map(row => ({
    sortOrder: row.sortOrder || 0,
    riskAnalysis: row.riskAnalysis || '',
    controlMeasures: row.controlMeasures || '',
  }));
  return list.sort((a, b) => a.sortOrder - b.sortOrder);
});

const loadDraft = () => {
  const draft = uni.getStorageSync(RISK_CONTROL_SHOW_DRAFT_KEY);
  uni.removeStorageSync(RISK_CONTROL_SHOW_DRAFT_KEY);
  const list = draft?.list;
  riskList.value = Array.isArray(list) ? list : [];
};

function initRiskControlShowPage() {
  loadDraft();
}

riskControlShowPageApi.initRiskControlShowPage = initRiskControlShowPage;
</script>

<script>
/** script setup 与选项式生命周期作用域隔离，通过桥接对象注册页面回调 */
const riskControlShowPageApi = {};

export default {
  onLoad() {
    riskControlShowPageApi.initRiskControlShowPage?.();
  },
};
</script>

<style lang="scss" scoped>
.rcs-page {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background-color: $uni-bg-color-grey;
  box-sizing: border-box;
}

.rcs-scroll {
  flex: 1;
  height: 0;
  min-height: 0;
  box-sizing: border-box;
}

.rcs-list {
  padding: 16rpx 0 32rpx;
}

.rcs-card {
  margin: 0 30rpx 16rpx;
  padding: 20rpx 30rpx;
  background-color: $appLightBgColor;
  box-sizing: border-box;
}

.rcs-card-head {
  display: flex;
  flex-direction: row;
  align-items: center;
  margin-bottom: 12rpx;
}

.rcs-card-index,
.rcs-card-head-title {
  font-size: 28rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 40rpx;
}

.rcs-card-body {
  display: block;
  margin: 0 0 24rpx 50rpx;
  font-size: 28rpx;
  color: $textLighterColor;
  line-height: 44rpx;
  word-break: break-all;
}

.rcs-card-subtitle {
  display: block;
  margin: 0 0 12rpx 50rpx;
  font-size: 28rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 40rpx;
}

.rcs-card-body--last {
  margin-bottom: 0;
}

.rcs-empty {
  padding: 32rpx 0;
}
</style>
