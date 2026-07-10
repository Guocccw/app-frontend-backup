<template>
  <view class="ck-env-ai-card">
    <view class="ck-env-ai-card__head">
      <image
        class="ck-env-ai-card__icon"
        :src="COCKPIT_ASSETS.aiRobot"
        mode="aspectFit"
      />
      <text class="ck-env-ai-card__title">{{ $t(titleKey) }}</text>
    </view>
    <text class="ck-env-ai-card__content">{{ $t(contentKey) }}</text>
  </view>
</template>

<script setup>
import { COCKPIT_ASSETS } from '../utils/cockpit-assets.js';

defineProps({
  titleKey: {
    type: String,
    default: 'cockpit.envAiDiagnosisTitle',
  },
  contentKey: {
    type: String,
    default: 'cockpit.envAiDiagnosisContent',
  },
});
</script>

<style lang="scss" scoped>
@import '../utils/cockpit-environmental-shared.scss';
</style>
