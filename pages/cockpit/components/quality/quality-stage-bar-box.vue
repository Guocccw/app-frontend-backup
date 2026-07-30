<template>
  <view
    class="ck-quality-process__item"
    :class="{
      'ck-quality-process__item--active': active,
    }"
    hover-class="ck-quality-process__item--hover"
    :hover-stay-time="100"
    @tap.stop="onSelect"
  >
    <text class="ck-quality-process__name">{{ t(tab.labelKey) }}</text>

    <!-- 选中异常态展示摘要；选中正常/关注展示白字状态；未选中展示彩色徽标 -->
    <view
      v-if="active && isAbnormal && tab.anomalyLabelKey"
      class="ck-quality-process__anomaly"
    >
      <view class="ck-quality-process__anomaly-txt">
        {{ t(tab.anomalyLabelKey) }}
      </view>
      <view class="ck-quality-process__anomaly-txt">
        {{ anomalyCountText }}
      </view>
    </view>
    <view v-else-if="active" class="ck-quality-process__anomaly">
      <text class="ck-quality-process__anomaly-txt">{{
        statusLabel(tab.status)
      }}</text>
    </view>
    <view
      v-else
      class="ck-quality-process__badge"
      :class="`ck-quality-process__badge--${tab.status}`"
    >
      <text class="ck-quality-process__badge-txt">
        {{ statusLabel(tab.status) }}
      </text>
    </view>

    <view v-if="active" class="ck-quality-process__pointer" aria-hidden="true" />
  </view>
</template>

<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { QUALITY_PROCESS_STATUS } from '../../utils/cockpit-quality-mock.js';
import { getQualityStatusI18nKey } from '../../utils/cockpit-quality-i18n.js';

const props = defineProps({
  tab: {
    type: Object,
    default: () => ({}),
  },
  active: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['select']);

const { t } = useI18n();

const isAbnormal = computed(
  () => props.tab?.status === QUALITY_PROCESS_STATUS.abnormal
);

/** 异常数量行：与设计稿「N项」两行摘要对齐 */
const anomalyCountText = computed(() =>
  t('cockpit.qualityAnomalyCount', { count: props.tab?.anomalyCount ?? 0 })
);

const statusLabel = status => {
  const key = getQualityStatusI18nKey(status);
  return key ? t(key) : '';
};

const onSelect = () => {
  if (props.tab?.key) {
    emit('select', props.tab.key);
  }
};
</script>

<style lang="scss" scoped>
@import '../../utils/cockpit-quality-shared.scss';

.ck-quality-process__item {
  position: relative;
  flex: 1;
  height: 164rpx;
  padding: 16rpx 8rpx 22rpx;
  border-radius: 16rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10rpx;
  box-sizing: border-box;
  border: 2rpx solid #fff;
  background: linear-gradient(180deg, #eff6ffcc 0%, #ffffffcc 120.73%);
  font-family: 'PingFang SC';
}

.ck-quality-process__item--active {
  background: $qualityProcessActive;
  box-shadow: 0 8rpx 20rpx rgba(44, 118, 246, 0.28);
}

.ck-quality-process__item--hover {
  opacity: 0.92;
}

.ck-quality-process__name {
  font-size: 28rpx;
  line-height: 36rpx;
  color: $textColor;
  font-weight: 500;
  font-family: 'PingFang SC';
}

.ck-quality-process__item--active .ck-quality-process__name {
  color: $appLightBgColor;
  font-weight: 600;
}

.ck-quality-process__badge {
  max-width: 100%;
  padding: 2rpx 10rpx;
  border-radius: 999rpx;
  box-sizing: border-box;
}

.ck-quality-process__badge--normal {
  background: $qualityStatusNormalBg;
}

.ck-quality-process__badge--abnormal {
  background: $qualityStatusAbnormalBg;
}

.ck-quality-process__badge--attention {
  background: $qualityStatusAttentionBg;
}

.ck-quality-process__badge-txt {
  font-size: $app-font-size-xs;
  line-height: 28rpx;
  white-space: nowrap;
}

.ck-quality-process__badge--normal .ck-quality-process__badge-txt {
  color: $qualityStatusNormalText;
}

.ck-quality-process__badge--abnormal .ck-quality-process__badge-txt {
  color: $qualityStatusAbnormalText;
}

.ck-quality-process__badge--attention .ck-quality-process__badge-txt {
  color: $qualityStatusAttentionText;
}

.ck-quality-process__anomaly {
  max-width: 100%;
  padding: 0 4rpx;
  box-sizing: border-box;
}

.ck-quality-process__anomaly-txt {
  font-size: $app-font-size-xs;
  line-height: 28rpx;
  color: rgba($appLightBgColor, 0.92);
  text-align: center;
}

.ck-quality-process__pointer {
  position: absolute;
  left: 50%;
  bottom: -10rpx;
  width: 0;
  height: 0;
  margin-left: -10rpx;
  border-left: 10rpx solid transparent;
  border-right: 10rpx solid transparent;
  border-top: 12rpx solid $qualityProcessActive;
}
</style>
