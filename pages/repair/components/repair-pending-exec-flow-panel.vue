<template>
  <scroll-view class="rpef-scroll" scroll-y :show-scrollbar="false">
    <view class="rpef-flow-empty">
      <u-empty mode="list" :text="$t('device.repairPendingExecFlowEmpty')" margin-top="120" />
    </view>
  </scroll-view>
</template>

<script setup>
import { useI18n } from 'vue-i18n';

const { t: $t } = useI18n();
</script>

<style lang="scss" scoped>
.rpef-scroll {
  flex: 1;
  height: 0;
  min-height: 0;
  box-sizing: border-box;
}

.rpef-flow-empty {
  min-height: 60vh;
  padding: 24rpx;
  box-sizing: border-box;
}
</style>
