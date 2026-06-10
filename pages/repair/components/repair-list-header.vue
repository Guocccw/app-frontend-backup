<template>
  <view class="rp-header app-gradient-header rp-header--gap">
    <custom-nav-bar
      :title="$t('device.repairPageTitle')"
      :show-back="true"
      bg-color="transparent"
      :tint-color="'#ffffff'"
      :blur="false"
    />

    <view class="rp-search-row">
      <view class="rp-search-box">
        <u-icon
          class="rp-search-icon"
          name="search"
          size="32rpx"
          color="#999999"
        />
        <input
          :value="searchKeyword"
          class="rp-search-input"
          type="text"
          confirm-type="search"
          :placeholder="$t('device.repairSearchPlaceholder')"
          placeholder-class="rp-search-ph"
          @input="onSearchInput"
          @confirm="$emit('search')"
        />
        <view
          class="rp-search-btn"
          hover-class="rp-search-btn--active"
          :hover-stay-time="100"
          @click="$emit('search')"
        >
          <text class="rp-search-btn-txt">{{ $t('device.repairSearch') }}</text>
        </view>
      </view>
      <view
        class="rp-scan-wrap"
        hover-class="rp-scan-wrap--active"
        :hover-stay-time="100"
        @click="$emit('scan')"
      >
        <image
          class="scan-icon"
          src="/static/image/topbar/scan.svg"
          mode="aspectFit"
        />
      </view>
    </view>

    <view class="rp-tabs-bar">
      <scroll-view class="rp-tabs-scroll" scroll-x :show-scrollbar="false">
        <view class="rp-tabs-inner">
          <view
            v-for="(tab, index) in tabs"
            :key="tab.key"
            class="rp-tab"
            :class="{ 'rp-tab--active': activeTabIndex === index }"
            hover-class="rp-tab--hover"
            :hover-stay-time="100"
            @click="$emit('tab-change', tab, index)"
          >
            <text class="rp-tab-txt">{{ tab.label }}</text>
            <view v-if="tab.badge" class="rp-tab-badge">{{ tab.badge }}</view>
          </view>
        </view>
      </scroll-view>
      <view
        class="rp-filter-btn"
        :class="{ 'rp-filter-btn--open': filterVisible }"
        hover-class="rp-filter-btn--active"
        :hover-stay-time="100"
        @click="$emit('filter-open')"
      >
        <image
          class="filter-icon"
          src="/static/image/hidden-danger-manage/filter-box.png"
          mode="aspectFit"
        />
      </view>
    </view>
  </view>
</template>

<script setup>
defineProps({
  searchKeyword: { type: String, default: '' },
  tabs: { type: Array, default: () => [] },
  activeTabIndex: { type: Number, default: 0 },
  filterVisible: { type: Boolean, default: false },
});

const emit = defineEmits([
  'update:searchKeyword',
  'search',
  'scan',
  'tab-change',
  'filter-open',
]);

const onSearchInput = event => {
  emit('update:searchKeyword', event.detail.value);
};
</script>

<style lang="scss" scoped>
.rp-header {
  flex-shrink: 0;
  padding-bottom: 0;

  &--gap {
    padding-bottom: 32rpx;
  }
}

.rp-search-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  padding: 8rpx 24rpx 20rpx;
  box-sizing: border-box;
  gap: 16rpx;
}

.rp-search-box {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: row;
  align-items: center;
  background-color: #ffffff;
  border-radius: 100rpx;
  padding: 4rpx 4rpx 4rpx 20rpx;
  box-sizing: border-box;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.06);
}

.rp-search-icon {
  flex-shrink: 0;
  margin-right: 12rpx;
}

.rp-search-input {
  flex: 1;
  min-width: 0;
  height: 50rpx;
  font-size: 28rpx;
  color: $textColor;
}

.rp-search-ph {
  color: #bbbbbb;
}

.rp-search-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 56rpx;
  padding: 0 28rpx;
  flex-shrink: 0;
  border-radius: 56rpx;
  background: linear-gradient(280deg, #185bff 1.47%, #179eff 89.84%);
}

.rp-search-btn--active {
  opacity: 0.88;
}

.rp-search-btn-txt {
  font-size: 26rpx;
  color: #ffffff;
  font-weight: 500;
}

.rp-scan-wrap {
  width: 72rpx;
  height: 72rpx;
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;

  .scan-icon {
    width: 48rpx;
    height: 48rpx;
    object-fit: contain;
    object-position: center;
  }
}

.filter-icon {
  width: 20px;
  height: 20px;
  object-fit: contain;
  object-position: center;
}

.rp-scan-wrap--active {
  opacity: 0.85;
}

.rp-tabs-bar {
  display: flex;
  flex-direction: row;
  align-items: stretch;
  padding: 0 8rpx 0 0;
  box-sizing: border-box;
}

.rp-tabs-scroll {
  flex: 1;
  min-width: 0;
  height: 88rpx;
}

.rp-tabs-inner {
  display: inline-flex;
  flex-direction: row;
  align-items: center;
  height: 88rpx;
  padding-left: 16rpx;
  padding-right: 8rpx;
  box-sizing: border-box;
}

.rp-tab {
  position: relative;
  flex-shrink: 0;
  padding: 0 22rpx;
  height: 88rpx;
  display: inline-flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
}

.rp-tab-txt {
  font-size: 28rpx;
  color: rgba(255, 255, 255, 0.75);
  white-space: nowrap;
  line-height: 40rpx;
}

.rp-tab--active .rp-tab-txt {
  color: #ffffff;
  font-weight: 600;
}

.rp-tab--active::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 8rpx;
  transform: translateX(-50%);
  width: 48rpx;
  height: 6rpx;
  background-color: #ffffff;
  border-radius: 6rpx;
}

.rp-tab--hover {
  opacity: 0.88;
}

.rp-tab-badge {
  position: absolute;
  top: 8rpx;
  right: 2rpx;
  min-width: 36rpx;
  height: 32rpx;
  padding: 0 8rpx;
  border-radius: 20rpx;
  background: linear-gradient(135deg, #ff4d4f 0%, #ff7875 100%);
  color: #ffffff;
  font-size: 20rpx;
  line-height: 32rpx;
  text-align: center;
  box-shadow: 0 2rpx 8rpx rgba(255, 77, 79, 0.35);
}

.rp-filter-btn {
  width: 88rpx;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.rp-filter-btn--active {
  opacity: 0.8;
}

.rp-filter-btn--open {
  opacity: 1;
}
</style>
