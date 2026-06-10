<template>
  <energy-card card-class="podium-card">
    <view v-if="rankingData.length === 0" class="empty-state small">
      <text class="empty-text">{{ $t('energy.energyEnergyClass.df04d2') }}</text>
    </view>

    <view v-else class="podium-wrapper">
      <view v-for="item in podiumItems" :key="item.rank" :class="['podium-item', `podium-item--${item.type}`]">
        <view class="podium-visual">
          <image class="rank-medal" :src="item.medal" mode="aspectFit" />
          <view class="team-icon-shell">
            <image class="team-icon" src="/static/image/energy-class/team-icon.png" mode="aspectFit" />
          </view>
        </view>
        <text class="name">{{ item.name }}</text>
      </view>
    </view>
  </energy-card>
</template>

<script setup>
import { computed } from 'vue';
import EnergyCard from '@/components/energy-card/energy-card.vue';

const props = defineProps({
  rankingData: { type: Array, default: () => [] }
});

const podiumItems = computed(() => [
  {
    rank: 2,
    type: 'silver',
    name: props.rankingData[1]?.name || '-',
    medal: '/static/image/energy-class/medal-silver.png'
  },
  {
    rank: 1,
    type: 'gold',
    name: props.rankingData[0]?.name || '-',
    medal: '/static/image/energy-class/medal-gold.png'
  },
  {
    rank: 3,
    type: 'bronze',
    name: props.rankingData[2]?.name || '-',
    medal: '/static/image/energy-class/medal-bronze.png'
  }
]);
</script>

<style scoped lang="scss">
.podium-card {
  padding: 0 22px 10px;
  box-shadow: none;
}

.empty-state.small {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60rpx 0;
  min-height: 200rpx;

  .empty-text {
    font-size: 28rpx;
    color: #999;
    text-align: center;
  }
}

.podium-wrapper {
  display: flex;
  justify-content: center;
  align-items: flex-end;
  gap: clamp(18px, 5vw, 24px);
  min-height: clamp(140px, 34vw, 170px);
  padding: 6px 0 0;
}

.podium-item {
  --podium-width: clamp(92px, 22vw, 116px);
  --podium-icon-size: clamp(72px, 58%, 72px);
  --podium-medal-size: clamp(34px, 43%, 48px);

  width: var(--podium-width);
  aspect-ratio: 79 / 120;
  border-radius: 8px 8px 0 0;
  background: linear-gradient(180deg, #E4EDFF 0%, rgba(255, 255, 255, 0) 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: calc(var(--podium-width) * 0.215);
  box-sizing: border-box;

  &--gold {
    margin-bottom: calc(var(--podium-width) * 0.24);
  }

  .podium-visual {
    position: relative;
    width: var(--podium-icon-size);
    height: var(--podium-icon-size);
  }

  .team-icon-shell {
    width: var(--podium-icon-size);
    height: var(--podium-icon-size);
    border-radius: 50%;
    border: 0.5px solid rgba(255, 255, 255, 0.62);
    background: radial-gradient(50% 50% at 50% 50%, rgba(255, 255, 255, 0.5) 0%, rgba(186, 218, 255, 0.5) 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    box-sizing: border-box;
  }

  .team-icon {
    width: var(--podium-icon-size);
    height: var(--podium-icon-size);
  }

  .rank-medal {
    position: absolute;
    top: calc(var(--podium-medal-size) * -0.38);
    left: calc(var(--podium-medal-size) * -0.29);
    width: var(--podium-medal-size);
    height: var(--podium-medal-size);
    z-index: 2;
  }

  .name {
    margin-top: calc(var(--podium-width) * 0.177);
    max-width: calc(var(--podium-width) - 13px);
    font-size: clamp(15px, 4vw, 18px);
    line-height: 1.4;
    color: #333333;
    text-align: center;
    font-weight: 400;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
</style>
