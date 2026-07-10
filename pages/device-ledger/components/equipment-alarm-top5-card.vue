<template>
  <view class="ec-card ec-card--last equipment-alarm-top5-card">
    <text class="equipment-alarm-top5-card__title">{{
      $t('device.cockpit.alarmTop5Title')
    }}</text>

    <view v-if="!displayItems.length" class="equipment-alarm-top5-card__empty">
      <u-empty mode="data" :text="$t('common.noData')" margin-top="24" />
    </view>

    <view v-else class="equipment-alarm-top5-card__list">
      <view
        v-for="(item, index) in displayItems"
        :key="`${item.name}-${index}`"
        class="equipment-alarm-top5-card__item"
      >
        <view class="equipment-alarm-top5-card__rank">
          <image
            v-if="getRankMedal(index)"
            class="equipment-alarm-top5-card__rank-medal"
            :src="getRankMedal(index)"
            mode="aspectFit"
          />
          <text v-else class="equipment-alarm-top5-card__rank-num"
            >TOP{{ index + 1 }}</text
          >
        </view>

        <view class="equipment-alarm-top5-card__body">
          <view class="equipment-alarm-top5-card__head">
            <text class="equipment-alarm-top5-card__name">{{ item.name }}</text>
            <text class="equipment-alarm-top5-card__count">{{
              $t('device.cockpit.alarmCountTimes', { count: item.count })
            }}</text>
          </view>
          <view class="equipment-alarm-top5-card__bar-track">
            <view
              class="equipment-alarm-top5-card__bar-fill"
              :style="buildBarStyle(item.count, maxCount)"
            />
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue';
import { buildAlarmTop5BarStyle } from '../utils/equipment-cockpit-chart.js';

const RANK_MEDALS = [
  '/static/image/cockpit/top1.png',
  '/static/image/cockpit/top2.png',
  '/static/image/cockpit/top3.png',
  '/static/image/cockpit/top4.png',
  '/static/image/cockpit/top5.png',
];

const props = defineProps({
  items: {
    type: Array,
    default: () => [],
  },
});

const displayItems = computed(() => (props.items || []).slice(0, 5));

const maxCount = computed(() => {
  const values = displayItems.value.map(item => Number(item.count) || 0);
  return values.length ? Math.max(...values) : 1;
});

function getRankMedal(index) {
  return RANK_MEDALS[index] || '';
}

function buildBarStyle(count, max) {
  return buildAlarmTop5BarStyle(count, max);
}
</script>

<style lang="scss" scoped>
.equipment-alarm-top5-card__title {
  display: block;
  margin-bottom: 24rpx;
  font-size: 30rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 42rpx;
}

.equipment-alarm-top5-card__empty {
  padding: 16rpx 0 8rpx;
}

.equipment-alarm-top5-card__list {
  display: flex;
  flex-direction: column;
  gap: 28rpx;
}

.equipment-alarm-top5-card__item {
  display: flex;
  align-items: center;
  gap: 16rpx;
  box-sizing: border-box;
}

.equipment-alarm-top5-card__rank {
  flex-shrink: 0;
  width: 56rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  align-self: center;
}

.equipment-alarm-top5-card__rank-medal {
  width: 48rpx;
  height: 48rpx;
}

.equipment-alarm-top5-card__rank-num {
  font-size: 22rpx;
  font-weight: 600;
  color: $textLighterColor;
  line-height: 30rpx;
}

.equipment-alarm-top5-card__body {
  flex: 1;
  min-width: 0;
}

.equipment-alarm-top5-card__head {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 12rpx;
}

.equipment-alarm-top5-card__name {
  flex: 1;
  min-width: 0;
  font-size: 26rpx;
  color: #666666;
  line-height: 40rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.equipment-alarm-top5-card__count {
  flex-shrink: 0;
  font-size: 24rpx;
  color: #666666;
  line-height: 34rpx;
}

.equipment-alarm-top5-card__bar-track {
  height: 16rpx;
  border-radius: 16rpx;
  background: #e9ecf9;
  overflow: hidden;
}

.equipment-alarm-top5-card__bar-fill {
  height: 100%;
  border-radius: 16rpx;
  background: linear-gradient(90deg, rgba(107, 147, 255, 0.5) 0%, #1677ff 100%);
  min-width: 16rpx;
}
</style>
