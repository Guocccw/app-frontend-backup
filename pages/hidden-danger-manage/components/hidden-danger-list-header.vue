<template>
  <view
    class="hd-header"
    :class="{ 'hd-header--filter-open': filterVisible }"
  >
    <custom-nav-bar
      :title="$t('ehs.hiddenDanger.listPageTitle')"
      :show-back="true"
      bg-color="transparent"
      :tint-color="HIDDEN_DANGER_THEME.navTint"
      :blur="false"
    />

    <view class="hd-search-row">
      <view class="hd-search-box">
        <image
          class="hd-search-icon"
          src="/static/image/stat-analysis/search.png"
          mode="aspectFit"
        />
        <input
          :value="searchKeyword"
          class="hd-search-input"
          type="text"
          confirm-type="search"
          :placeholder="$t('ehs.hiddenDanger.listSearchPlaceholder')"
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
          <text class="hd-search-btn-txt">{{ $t('ehs.hiddenDanger.listSearchBtn') }}</text>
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
          src="/static/image/stat-analysis/scan-code.png"
          mode="aspectFit"
        />
      </view>
    </view>

    <view class="hd-tabs-wrap">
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
            src="/static/image/stat-analysis/filter.png"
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
  </view>
</template>

<script setup>
import { HIDDEN_DANGER_THEME } from '../utils/hidden-danger-theme.js';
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
@import '../utils/hidden-danger-list-shared.scss';
</style>

