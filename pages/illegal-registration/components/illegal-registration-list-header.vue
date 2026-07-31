<template>
  <view class="ir-header">
    <custom-nav-bar
      :title="$t('ehs.illegalListTitle')"
      :show-back="true"
      bg-color="transparent"
      :tint-color="ILLEGAL_REGISTRATION_THEME.navTint"
      :blur="false"
    />

    <view class="ir-search-row">
      <view class="ir-search-box">
        <image
          class="ir-search-icon"
          src="/static/image/stat-analysis/search.png"
          mode="aspectFit"
        />
        <input
          :value="searchKeyword"
          class="ir-search-input"
          type="text"
          confirm-type="search"
          :placeholder="$t('ehs.illegalSearchPlaceholder')"
          placeholder-class="ir-search-ph"
          @input="onInput"
          @confirm="$emit('search')"
        />
      </view>
    </view>
  </view>
</template>

<script setup>
import { ILLEGAL_REGISTRATION_THEME } from '../utils/illegal-registration-theme.js';

defineProps({
  searchKeyword: { type: String, default: '' },
});

const emit = defineEmits(['update:searchKeyword', 'search', 'input']);

const onInput = event => {
  const value = event.detail.value;
  emit('update:searchKeyword', value);
  emit('input', value);
};
</script>

<style lang="scss" scoped>
@import '../utils/illegal-registration-list-shared.scss';
</style>
