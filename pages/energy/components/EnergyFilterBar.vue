<template>
  <view class="energy-filter-bar" :class="rootClass">
    <view
      v-if="showSelector"
      class="energy-filter-bar__selector"
      :class="`energy-filter-bar__selector--${selectorVariant}`"
      @click="onSelectorClick"
    >
      <text>{{ selectorText || selectorPlaceholder || $t('energy.selectProductionLine') }}</text>
      <text class="energy-filter-bar__arrow">v</text>
    </view>

    <view
      v-if="showDate || tabs.length"
      class="energy-filter-bar__time"
      :class="`energy-filter-bar__time--${timeVariant}`"
    >
      <view
        v-if="showDate"
        class="energy-filter-bar__date"
        :class="{ 'energy-filter-bar__date--emphasis': dateEmphasis }"
        @click="onDateClick"
      >
        <text>{{ dateText }}</text>
        <text class="energy-filter-bar__date-arrow">▼</text>
      </view>

      <view v-if="tabs.length" class="energy-filter-bar__tabs">
        <view
          v-for="(tab, index) in tabs"
          :key="index"
          class="energy-filter-bar__tab"
          :class="{ 'energy-filter-bar__tab--active': activeTab === index }"
          @click="onTabClick(index)"
        >
          {{ tab }}
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
defineProps({
  selectorText: {
    type: String,
    default: '',
  },
  selectorPlaceholder: {
    type: String,
    default: '',
  },
  dateText: {
    type: String,
    default: '',
  },
  tabs: {
    type: Array,
    default: () => [],
  },
  activeTab: {
    type: Number,
    default: 0,
  },
  showSelector: {
    type: Boolean,
    default: true,
  },
  showDate: {
    type: Boolean,
    default: true,
  },
  rootClass: {
    type: [String, Array, Object],
    default: '',
  },
  selectorVariant: {
    type: String,
    default: 'solid',
  },
  timeVariant: {
    type: String,
    default: 'gradient',
  },
  dateEmphasis: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['selectorClick', 'dateClick', 'tabChange']);

const onSelectorClick = () => {
  emit('selectorClick');
};

const onDateClick = () => {
  emit('dateClick');
};

const onTabClick = index => {
  emit('tabChange', index);
};
</script>

<style scoped lang="scss">
.energy-filter-bar {
  padding: 20rpx 24rpx;
}

.energy-filter-bar__selector {
  display: inline-flex;
  align-items: center;
  padding: 10rpx 24rpx;
  border-radius: 30rpx;
  font-size: 28rpx;
  margin-bottom: 24rpx;
  gap: 16rpx;
}

.energy-filter-bar__selector--solid {
  background: #3A8DFE;
  color: #FFF;
}

.energy-filter-bar__selector--ghost {
  background: rgba(255, 255, 255, 0.85);
  border: 1rpx solid rgba(22, 119, 255, 0.2);
  color: #2F2F2F;
}

.energy-filter-bar__arrow {
  font-size: 24rpx;
  transform: scaleX(1.5);
}

.energy-filter-bar__time {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12rpx 16rpx;
  border-radius: 16rpx;
}

.energy-filter-bar__time--gradient {
  background: var(--app-white-panel-gradient, linear-gradient(180deg, rgba(255, 255, 255, 0.75) 0%, #ffffff 100%));
}

.energy-filter-bar__time--solid {
  background: #FFF;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.05);
}

.energy-filter-bar__date {
  display: flex;
  align-items: center;
  gap: 8rpx;
  font-size: 28rpx;
  color: #666;
  padding-left: 12rpx;
}

.energy-filter-bar__date--emphasis {
  color: #333;
  font-weight: 500;
}

.energy-filter-bar__date-arrow {
  font-size: 20rpx;
}

.energy-filter-bar__tabs {
  display: flex;
  align-items: center;
  padding: 4rpx;
  background: #F8F8F8;
  border-radius: 30rpx;
}

.energy-filter-bar__tab {
  padding: 8rpx 24rpx;
  border-radius: 40rpx;
  font-size: 28rpx;
  color: #999999;
  transition: all 0.3s;
}

.energy-filter-bar__tab--active {
  background: var(--app-energy-tab-active-bg, #e8f3ff);
  color: #1677FF;
  font-weight: 500;
  box-shadow: none;
}
</style>
