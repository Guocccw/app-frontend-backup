<template>
  <view class="hg-header">
    <custom-nav-bar
      :title="$t('ehs.hgListTitle')"
      :show-back="true"
      bg-color="transparent"
      tint-color="#2F2F2F"
      :blur="false"
    />

    <view class="hg-search-row">
      <view class="hg-search-box">
        <image
          class="hg-search-icon"
          src="/static/image/stat-analysis/search.png"
          mode="aspectFit"
        />
        <input
          :value="searchKeyword"
          class="hg-search-input"
          type="text"
          confirm-type="search"
          :placeholder="$t('ehs.hgSearchPlaceholder')"
          placeholder-class="hg-search-ph"
          @input="onInput"
          @confirm="$emit('search')"
        />
      </view>
    </view>

    <view class="hg-tabs">
      <view
        v-for="tab in tabs"
        :key="tab.key"
        class="hg-tab"
        :class="{ 'hg-tab--active': activeTabKey === tab.key }"
        hover-class="hg-tab--hover"
        :hover-stay-time="100"
        @click="$emit('tab-change', tab)"
      >
        <text class="hg-tab-txt">{{ tab.label }}</text>
        <view v-if="tab.badge" class="hg-tab-badge">
          <text class="hg-tab-badge-txt">{{ tab.badge }}</text>
        </view>
        <view v-if="activeTabKey === tab.key" class="hg-tab-line" />
      </view>
    </view>
  </view>
</template>

<script setup>
defineProps({
  searchKeyword: { type: String, default: '' },
  tabs: { type: Array, default: () => [] },
  activeTabKey: { type: String, default: '' },
});

const emit = defineEmits([
  'update:searchKeyword',
  'search',
  'input',
  'tab-change',
]);

const onInput = event => {
  const value = event.detail.value;
  emit('update:searchKeyword', value);
  emit('input', value);
};
</script>

<style lang="scss" scoped>
@import '../utils/hazard-governance-list-shared.scss';

.hg-tab--hover {
  opacity: 0.88;
}
</style>
