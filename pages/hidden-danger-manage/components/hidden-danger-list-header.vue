<template>
  <view
    class="hd-header app-gradient-header"
    :class="{ 'hd-header--gap': !filterVisible }"
  >
    <custom-nav-bar
      :title="$t('device.hazardManage.pageTitle')"
      :show-back="true"
      bg-color="transparent"
      :tint-color="'#ffffff'"
      :blur="false"
    />

    <view class="hd-search-row">
      <view class="hd-search-box">
        <u-icon
          class="hd-search-icon"
          name="search"
          size="32rpx"
          color="#999999"
        />
        <input
          :value="searchKeyword"
          class="hd-search-input"
          type="text"
          confirm-type="search"
          :placeholder="$t('device.inspectionSearchPlaceholder')"
          placeholder-class="hd-search-ph"
          @input="onSearchInput"
          @confirm="$emit('search')"
        />
        <view
          class="hd-search-btn"
          hover-class="hd-search-btn--active"
          :hover-stay-time="100"
          @click="$emit('search')"
        >
          <text class="hd-search-btn-txt">{{
            $t('device.repairSearch')
          }}</text>
        </view>
      </view>
      <view
        class="hd-scan-wrap"
        hover-class="hd-scan-wrap--active"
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

    <view class="hd-tabs-bar">
      <scroll-view class="hd-tabs-scroll" scroll-x :show-scrollbar="false">
        <view class="hd-tabs-inner">
          <view
            v-for="(tab, index) in tabs"
            :key="tab.key"
            class="hd-tab"
            :class="{ 'hd-tab--active': activeTabIndex === index }"
            hover-class="hd-tab--hover"
            :hover-stay-time="100"
            @click="$emit('tab-change', tab, index)"
          >
            <text class="hd-tab-txt">{{ tab.label }}</text>
            <view v-if="tab.badge" class="hd-tab-badge">{{ tab.badge }}</view>
          </view>
        </view>
      </scroll-view>
      <view
        class="hd-filter-btn"
        :class="{ 'hd-filter-btn--open': filterVisible }"
        hover-class="hd-filter-btn--active"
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

    <hidden-danger-list-filter-panel
      v-if="filterVisible"
      :status-options="statusOptions"
      :is-status-active="isStatusActive"
      @select-status="$emit('select-status', $event)"
      @reset="$emit('filter-reset')"
      @confirm="$emit('filter-confirm')"
    />
  </view>
</template>

<script setup>
import HiddenDangerListFilterPanel from './hidden-danger-list-filter-panel.vue';

defineProps({
  searchKeyword: { type: String, default: '' },
  tabs: { type: Array, default: () => [] },
  activeTabIndex: { type: Number, default: 0 },
  filterVisible: { type: Boolean, default: false },
  statusOptions: { type: Array, default: () => [] },
  isStatusActive: { type: Function, required: true },
});

const emit = defineEmits([
  'update:searchKeyword',
  'search',
  'scan',
  'tab-change',
  'filter-open',
  'select-status',
  'filter-reset',
  'filter-confirm',
]);

const onSearchInput = event => {
  emit('update:searchKeyword', event.detail.value);
};
</script>

<style lang="scss" scoped>
.hd-header {
  flex-shrink: 0;
  padding-bottom: 0;

  &--gap {
    padding-bottom: 32rpx;
  }
}

@import '../utils/hidden-danger-list-shared.scss';
</style>
