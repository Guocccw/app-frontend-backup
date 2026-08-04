<template>
  <app-page-shell
    :title="$t('energy.classDetailReport')"
    page-class="app-energy-page energy-class-detail-page"
    header-class="app-energy-page__header energy-class-detail-page__header"
    nav-tint-color="#2F2F2F"
    nav-title-align="left"
    @back="goBack"
  >
    <template #header>
      <view class="filter-section">
        <view class="date-selector" @click="showDatePicker = true">
          <text>{{ currentDate }}</text>
          <text class="arrow">⌄</text>
        </view>
      </view>
    </template>

    <view class="content-area">
      <u-empty mode="data" :text="$t('common.noData')" />
    </view>

    <app-date-single-picker
      v-model:show="showDatePicker"
      type="month"
      :allowed-types="['month']"
      :model-value="currentDate"
      @confirm="onDateConfirm"
    />
  </app-page-shell>
  <custom-global-modal />
</template>

<script setup>
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import {
  AppDateSinglePicker,
  formatDateValue,
} from '@/components/common/date-picker';
import AppPageShell from '@/components/app-page-shell/app-page-shell.vue';

const { t } = useI18n();
const currentDate = ref(formatDateValue(new Date(), t('energy.dateFmtYearMonth')));
const showDatePicker = ref(false);

const goBack = () => {
  uni.navigateBack();
};

const onDateConfirm = ({ date }) => {
  currentDate.value = formatDateValue(date, t('energy.dateFmtYearMonth'));
};
</script>

<style lang="scss" scoped>
.filter-section {
  display: flex;
  justify-content: flex-end;
}

.date-selector {
  display: flex;
  gap: 8rpx;
  align-items: center;
}

.content-area {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
}
</style>
