<template>
  <view class="ck-quality-rate-section">
    <view class="ck-quality-rate-section__row ck-quality-rate-section__row--large">
      <quality-rate-card
        v-for="card in largeCards"
        :key="card.key"
        class="ck-quality-rate-section__large-item"
        :card-key="card.key"
        :title="t(card.titleKey)"
        size="large"
        :slides="card.slides"
        :show-deco="true"
        :active-period="activePeriod"
      />
    </view>

    <view class="ck-quality-rate-section__row ck-quality-rate-section__row--small">
      <quality-rate-card
        v-for="card in smallCards"
        :key="card.key"
        class="ck-quality-rate-section__small-item"
        :card-key="card.key"
        :title="t(card.titleKey)"
        size="small"
        :slides="card.slides"
        :active-period="activePeriod"
      />
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import QualityRateCard from './quality-rate-card.vue';

const props = defineProps({
  cards: {
    type: Array,
    default: () => [],
  },
  activePeriod: {
    type: String,
    default: 'today',
  },
});

const { t } = useI18n();

const largeCards = computed(() =>
  (props.cards || []).filter(item => item.size === 'large')
);

const smallCards = computed(() =>
  (props.cards || []).filter(item => item.size === 'small')
);
</script>

<style lang="scss" scoped>
@import '../../utils/cockpit-tokens.scss';

.ck-quality-rate-section {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  padding: 8rpx $cockpitPagePad 0;
  box-sizing: border-box;
}

.ck-quality-rate-section__row {
  display: flex;
  flex-direction: row;
  gap: 16rpx;
}

.ck-quality-rate-section__large-item {
  flex: 1;
  min-width: 0;
}

.ck-quality-rate-section__small-item {
  flex: 1;
  min-width: 0;
}
</style>
