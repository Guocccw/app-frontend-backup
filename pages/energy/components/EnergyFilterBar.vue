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
        <u-icon
          class="energy-filter-bar__date-arrow"
          name="arrow-down-fill"
          size="18rpx"
        />
      </view>

      <view
        v-if="tabs.length"
        class="energy-filter-bar__tabs"
        :class="{ 'energy-filter-bar__tabs--single-character': singleCharacterTabs }"
      >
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
import { computed } from 'vue';

const props = defineProps({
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

const singleCharacterTabs = computed(
  () =>
    props.tabs.length > 2 &&
    props.tabs.every(tab => Array.from(String(tab)).length === 1)
);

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
  min-height: 80rpx;
  padding: 8rpx 16rpx;
  border-radius: 16rpx;
  box-sizing: border-box;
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
  font-size: 30rpx;
  color: #666;
  padding-left: 12rpx;
}

.energy-filter-bar__date--emphasis {
  color: #333;
  font-weight: 500;
}

.energy-filter-bar__date-arrow {
  color: #777;
}

.energy-filter-bar__tabs {
  display: flex;
  align-items: center;
  width: 204rpx;
  padding: 4rpx;
  background: #EFF5FF;
  border-radius: 36rpx;
  box-sizing: border-box;
}

.energy-filter-bar__tabs--single-character {
  width: auto;
}

.energy-filter-bar__tab {
  flex: 1;
  min-width: 0;
  padding: 8rpx 0;
  border-radius: 32rpx;
  font-size: 28rpx;
  color: #7BAAFF;
  line-height: 40rpx;
  text-align: center;
  transition: all 0.3s;
}

.energy-filter-bar__tabs--single-character .energy-filter-bar__tab {
  flex: 0 0 1em;
  width: 1em;
  padding-right: 16rpx;
  padding-left: 16rpx;
}

.energy-filter-bar__tab--active {
  background: #FFF;
  color: #1677FF;
  font-weight: 500;
  box-shadow: 0 2rpx 8rpx rgba(22, 119, 255, 0.06);
}
</style>
