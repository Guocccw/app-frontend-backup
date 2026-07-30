<template>
  <view class="podium-section">
    <view v-if="rankingData.length === 0" class="podium-empty-state">
      <text class="empty-text">{{ $t('energy.classNoRankData') }}</text>
    </view>

    <view v-else class="podium-wrapper">
      <view
        v-for="item in podiumItems"
        :key="item.rank"
        :class="['podium-item', `podium-item--${item.type}`]"
      >
        <view class="podium-visual">
          <image class="rank-medal" :src="item.medal" mode="aspectFit" />
          <image
            class="team-icon"
            src="/static/image/energy-class/team-avatar.png"
            mode="aspectFit"
          />
        </view>
        <text class="name">{{ item.name }}</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  rankingData: { type: Array, default: () => [] },
});

const podiumItems = computed(() => [
  {
    rank: 2,
    type: 'silver',
    name: props.rankingData[1]?.name || '-',
    medal: '/static/image/energy-class/rank-medal-silver.png',
  },
  {
    rank: 1,
    type: 'gold',
    name: props.rankingData[0]?.name || '-',
    medal: '/static/image/energy-class/medal-gold.png',
  },
  {
    rank: 3,
    type: 'bronze',
    name: props.rankingData[2]?.name || '-',
    medal: '/static/image/energy-class/rank-medal-bronze.png',
  },
]);
</script>

<style scoped lang="scss">
.podium-section {
  margin-top: 32rpx;
}

.podium-empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 256rpx;

  .empty-text {
    color: #999999;
    font-size: 24rpx;
    line-height: 36rpx;
    text-align: center;
  }
}

.podium-wrapper {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  height: 256rpx;
  padding: 0 40rpx;
  box-sizing: border-box;
}

.podium-item {
  width: 158rpx;
  height: 224rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  background-image: url('/static/image/energy-class/podium-short.png');
  background-position: center;
  background-repeat: no-repeat;
  background-size: 100% 100%;
  box-sizing: border-box;

  &--gold {
    height: 256rpx;
    background-image: url('/static/image/energy-class/podium-tall.png');
  }

  .podium-visual {
    position: relative;
    width: 94rpx;
    height: 94rpx;
    margin-top: 28rpx;
  }

  .team-icon {
    width: 94rpx;
    height: 94rpx;
  }

  .rank-medal {
    position: absolute;
    top: -14rpx;
    left: -22rpx;
    width: 68rpx;
    height: 68rpx;
    z-index: 2;
  }

  .name {
    max-width: 132rpx;
    margin-top: 14rpx;
    color: #333333;
    font-size: 28rpx;
    font-weight: 500;
    line-height: 40rpx;
    text-align: center;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
</style>
