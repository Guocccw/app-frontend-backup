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
      <view class="report-card" v-for="(group, gIndex) in reportList" :key="gIndex">

        <view class="table-column-header">
          <text class="col-item">{{ $t('energy.classDetailDate') }}</text>
          <text class="col-item">{{ $t('energy.classDetailShift') }}</text>
          <text class="col-item">{{ $t('energy.classDetailItemA') }}</text>
          <text class="col-item">{{ $t('energy.classDetailItemA') }}</text>
          <text class="col-item">{{ $t('energy.classDetailItemA') }}</text>
          <text class="col-item">{{ $t('energy.classDetailItemA') }}</text>
        </view>

        <view class="group-header-row">
          <text class="group-name">{{ group.name }}</text>
          <view class="group-info-right">
            <text class="score-label">{{ $t('energy.scoreValue', { score: group.score }) }}</text>
            <text class="more-toggle" @click="toggleExpand(gIndex)">
              {{ group.expanded ? '收起' : '更多' }}
            </text>
          </view>
        </view>

        <view class="detail-rows" v-if="group.expanded">
          <view class="data-row" v-for="(row, rIndex) in group.details" :key="rIndex">
            <text class="td-item">{{ row.date }}</text>
            <text class="td-item shift-text">{{ row.shift }}</text>
            <text class="td-item val-text">XXXXX</text>
            <text class="td-item val-text">XXXXX</text>
            <text class="td-item val-text">XXXXX</text>
            <text class="td-item val-text">XXXXX</text>
          </view>

          <view class="data-row average-row">
            <text class="td-item avg-label">{{ $t('energy.classDetailAvg') }}</text>
            <text class="td-item"></text> <text class="td-item avg-val">XXXXX</text>
            <text class="td-item avg-val">XXXXX</text>
            <text class="td-item avg-val">XXXXX</text>
            <text class="td-item avg-val">XXXXX</text>
          </view>
        </view>
      </view>
    </view>

    <app-date-single-picker v-model:show="showDatePicker" type="month" :allowed-types="['month']"
      :model-value="currentDate" @confirm="onDateConfirm" />
  </app-page-shell>
</template>

<script setup>
import { useI18n } from 'vue-i18n';

import { ref } from 'vue'
import { AppDateSinglePicker, formatDateValue } from '@/components/common/date-picker'
import AppPageShell from '@/components/app-page-shell/app-page-shell.vue'
const { t } = useI18n();

const currentDate = ref(formatDateValue(new Date(), t('energy.dateFmtYearMonth')))
const showDatePicker = ref(false)

const goBack = () => {
  uni.navigateBack()
}

const reportList = ref([
  {
    name: t('energy.classTeamA'),
    score: 98,
    expanded: false,
    details: [
      { date: t('energy.axisDayLabel', { day: 31 }), shift: t('energy.shiftMiddle') },
      { date: t('energy.axisDayLabel', { day: 30 }), shift: t('energy.shiftMiddle') },
      { date: t('energy.axisDayLabel', { day: 29 }), shift: t('energy.shiftMiddle') }
    ]
  },
  {
    name: t('energy.classTeamB'),
    score: 98,
    expanded: true,
    details: [
      { date: t('energy.axisDayLabel', { day: 31 }), shift: t('energy.shiftMiddle') },
      { date: t('energy.axisDayLabel', { day: 30 }), shift: t('energy.shiftMiddle') },
      { date: t('energy.axisDayLabel', { day: 29 }), shift: t('energy.shiftMiddle') }
    ]
  }
])

const toggleExpand = (index) => {
  reportList.value[index].expanded = !reportList.value[index].expanded
}

const onDateConfirm = ({ date }) => {
  currentDate.value = formatDateValue(date, t('energy.dateFmtYearMonth'))
  showDatePicker.value = false
}
</script>

<style scoped lang="scss">
:deep(.energy-class-detail-page) {
  padding-bottom: 40rpx;
}

:deep(.energy-class-detail-page__header) {
  padding-bottom: 108rpx;
}

.filter-section {
  padding: 24rpx 28rpx 0;
}

.date-selector {
  display: inline-flex;
  align-items: center;
  height: 58rpx;
  padding: 0 24rpx;
  background: rgba(255, 255, 255, 0.85);
  border-radius: 30rpx;
  color: #2F2F2F;
  font-size: 26rpx;
  border: 1rpx solid rgba(22, 119, 255, 0.2);
  gap: 28rpx;
}

.arrow {
  font-size: 34rpx;
  transform: translateY(-4rpx);
}

.content-area {
  position: relative;
  z-index: 2;
  padding: 0 22rpx;
  margin-top: -62rpx;
}

.report-card {
  display: flex;
  width: 100%;
  padding: 24rpx;
  flex-direction: column;
  align-items: flex-start;
  gap: 0;
  border-radius: 16rpx;
  background: #FFFFFF;
  margin-bottom: 20rpx;
  box-sizing: border-box;
}

.table-column-header {
  display: flex;
  width: 100%;
  padding: 20rpx 0;
  background: #F8FAFF;
  border-radius: 12rpx 12rpx 0 0;

  .col-item {
    flex: 1;
    text-align: center;
    color: #86909C;
    font-size: 22rpx;
  }
}

.group-header-row {
  display: flex;
  height: 82rpx;
  padding: 0 24rpx;
  justify-content: space-between;
  align-items: center;
  align-self: stretch;
  border-bottom: 1px solid #F0F0F0;
  background: linear-gradient(180deg, #E4EDFF 0%, rgba(255, 255, 255, 0) 100%);

  .group-name {
    font-size: 26rpx;
    font-weight: 500;
    color: #1D2129;
  }

  .group-info-right {
    display: flex;
    align-items: center;
    gap: 20rpx;

    .score-label {
      font-size: 24rpx;
      color: #4E5969;
    }

    .more-toggle {
      font-size: 24rpx;
      color: #0095FF;
    }
  }
}

.data-row {
  display: flex;
  width: 100%;
  height: 82rpx;
  align-items: center;
  border-bottom: 1px solid #F0F0F0;

  .td-item {
    flex: 1;
    text-align: center;
    font-size: 22rpx;
    color: #4E5969;
  }

  .shift-text {
    color: #86909C;
    font-size: 22rpx;
    line-height: 32rpx;
  }

  .val-text {
    color: #C9CDD4;
  }
}

.average-row {
  background-color: #F8FAFF;
  border-bottom: none;

  .avg-label {
    color: #0095FF;
    font-family: "PingFang SC";
    font-size: 22rpx;
    font-weight: 400;
  }

  .avg-val {
    color: #0095FF;
    font-size: 22rpx;
  }
}

.detail-rows {
  width: 100%;
}
</style>
