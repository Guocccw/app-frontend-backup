<template>
  <view class="page-container">
    <view class="header-bg app-gradient-header">
      <custom-nav-bar :title="$t('energy.energyEnergyClassDetail.41c6a4')" :showBack="true" bgColor="transparent" tintColor="#ffffff" />

      <view class="filter-section">
        <view class="date-selector" @click="showDatePicker = true">
          <text>{{ currentDate }}</text>
          <text class="arrow">▼</text>
        </view>
      </view>
    </view>

    <view class="content-area">
      <view class="report-card" v-for="(group, gIndex) in reportList" :key="gIndex">

        <view class="table-column-header">
          <text class="col-item">{{ $t('energy.energyEnergyClassDetail.0691df') }}</text>
          <text class="col-item">{{ $t('energy.energyEnergyClassDetail.b536b5') }}</text>
          <text class="col-item">{{ $t('energy.energyEnergyClassDetail.a24fb2') }}</text>
          <text class="col-item">{{ $t('energy.energyEnergyClassDetail.a24fb2') }}</text>
          <text class="col-item">{{ $t('energy.energyEnergyClassDetail.a24fb2') }}</text>
          <text class="col-item">{{ $t('energy.energyEnergyClassDetail.a24fb2') }}</text>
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
            <text class="td-item avg-label">{{ $t('energy.energyEnergyClassDetail.13b793') }}</text>
            <text class="td-item"></text> <text class="td-item avg-val">XXXXX</text>
            <text class="td-item avg-val">XXXXX</text>
            <text class="td-item avg-val">XXXXX</text>
            <text class="td-item avg-val">XXXXX</text>
          </view>
        </view>
      </view>
    </view>

    <u-picker :show="showDatePicker" :columns="dateColumns" @confirm="onDateConfirm" @cancel="showDatePicker = false" />
  </view>
</template>

<script setup>
import { useI18n } from 'vue-i18n';

import { ref, reactive } from 'vue'
const { t } = useI18n();

// 状态管理
const currentDate = ref('2025年5月')
const showDatePicker = ref(false)
const dateColumns = [['2024年', '2025年', '2026年'], ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']]

// 报表数据模拟
const reportList = ref([
  {
    name: '班组甲',
    score: 98,
    expanded: false,
    details: [
      { date: '31日', shift: '中班' },
      { date: '30日', shift: '中班' },
      { date: '29日', shift: '中班' }
    ]
  },
  {
    name: '班组乙',
    score: 98,
    expanded: true,
    details: [
      { date: '31日', shift: '中班' },
      { date: '30日', shift: '中班' },
      { date: '29日', shift: '中班' }
    ]
  }
])

// 切换展开/收起
const toggleExpand = (index) => {
  reportList.value[index].expanded = !reportList.value[index].expanded
}

// 日期确认
const onDateConfirm = (e) => {
  currentDate.value = `${e.value[0]}${e.value[1]}`
  showDatePicker.value = false
}
</script>

<style scoped lang="scss">
.page-container {
  min-height: 100vh;
background-color: #F5F7FA;
}

/* 顶部复用样式 */
.header-bg {
  padding-top: var(--status-bar-height, 88rpx);
  padding-bottom: 40rpx;
}

.filter-section {
  padding: 20rpx 32rpx;
}

.date-selector {
  display: inline-flex;
  align-items: center;
  padding: 12rpx 24rpx;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 30rpx;
  color: #FFF;
  font-size: 28rpx;
  border: 1px solid rgba(255, 255, 255, 0.3);
  gap: 12rpx;
}

/* 内容区域 */
.content-area {
  padding: 0 24rpx;
  margin-top: -20rpx;
}

/* 卡片容器：对应你提供的 351px 宽度样式 */
.report-card {
  display: flex;
  width: 100%;
  /* 适配移动端使用 100% */
  padding: 32rpx 24rpx;
  flex-direction: column;
  align-items: flex-start;
  gap: 0;
  /* 内部行紧凑 */
  border-radius: 16rpx;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.2) 0%, #FFFFFF 100%);
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.05);
  margin-bottom: 24rpx;
  box-sizing: border-box;
}

/* 表格标题列 */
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

/* 班组概览行：对应你提供的 44px 高度和渐变背景样式 */
.group-header-row {
  display: flex;
  height: 88rpx;
  /* 44px * 2 */
  padding: 0 24rpx;
  justify-content: space-between;
  align-items: center;
  align-self: stretch;
  border-bottom: 1px solid #F0F0F0;
  background: linear-gradient(180deg, #E4EDFF 0%, rgba(255, 255, 255, 0) 100%);

  .group-name {
    font-size: 28rpx;
    font-weight: 500;
    color: #1D2129;
  }

  .group-info-right {
    display: flex;
    align-items: center;
    gap: 20rpx;

    .score-label {
      font-size: 26rpx;
      color: #4E5969;
    }

    .more-toggle {
      font-size: 26rpx;
      color: #0095FF;
    }
  }
}

/* 明细行样式 */
.data-row {
  display: flex;
  width: 100%;
  height: 88rpx;
  align-items: center;
  border-bottom: 1px solid #F0F0F0;

  .td-item {
    flex: 1;
    text-align: center;
    font-size: 22rpx;
    color: #4E5969;
  }

  /* 中班样式：对应你提供的 CSS */
  .shift-text {
    color: #86909C;
    font-family: "PingFang SC";
    font-size: 22rpx;
    /* 11px */
    line-height: 32rpx;
  }

  .val-text {
    color: #C9CDD4;
  }
}

/* 平均行样式：对应你提供的 CSS */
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
