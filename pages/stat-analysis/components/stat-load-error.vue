<template>
  <view class="stat-load-error">
    <u-empty mode="wifi" :text="message" margin-top="60" />
    <view
      class="stat-load-error__btn"
      hover-class="stat-load-error__btn--hover"
      :hover-stay-time="100"
      @click="onRetry"
    >
      <text class="stat-load-error__btn-txt">{{ retryLabel }}</text>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

const props = defineProps({
  text: {
    type: String,
    default: '',
  },
});

const emit = defineEmits(['retry']);
const { t } = useI18n();

const message = computed(
  () => props.text || t('statAnalysis.pageLoadFailed')
);
const retryLabel = computed(() => t('common.retry'));

function onRetry() {
  emit('retry');
}
</script>

<style lang="scss" scoped>
.stat-load-error {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80rpx 48rpx 120rpx;
  box-sizing: border-box;
}

.stat-load-error__btn {
  margin-top: 32rpx;
  min-width: 200rpx;
  height: 72rpx;
  padding: 0 48rpx;
  border-radius: 40rpx;
  background: #006fff;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-load-error__btn--hover {
  opacity: 0.88;
}

.stat-load-error__btn-txt {
  font-size: 28rpx;
  color: #ffffff;
  line-height: 28rpx;
  text-align: center;
}
</style>
