<template>
  <view
    class="rp-header"
    :class="{ 'rp-header--filter-open': filterVisible }"
  >
    <custom-nav-bar
      :title="$t('repair.repairPageTitle')"
      :show-back="true"
      bg-color="transparent"
      :tint-color="REPAIR_THEME.navTint"
      :blur="false"
    />

    <view class="rp-search-row">
      <view class="rp-search-box">
        <image
          class="rp-search-icon"
          src="/static/image/stat-analysis/search.png"
          mode="aspectFit"
        />
        <input
          :value="searchKeyword"
          class="rp-search-input"
          type="text"
          confirm-type="search"
          :placeholder="$t('repair.repairSearchPlaceholder')"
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
          <text class="rp-search-btn-txt">{{ $t('repair.repairSearch') }}</text>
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
          src="/static/image/stat-analysis/scan-code.png"
          mode="aspectFit"
        />
      </view>
    </view>

    <view class="rp-tabs-wrap">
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
            src="/static/image/stat-analysis/filter.png"
            mode="aspectFit"
          />
        </view>
      </view>

      <repair-list-filter-panel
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
import { REPAIR_THEME } from '../utils/repair-theme.js';
import RepairListFilterPanel from './repair-list-filter-panel.vue';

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
@import '../utils/repair-list-shared.scss';
</style>
