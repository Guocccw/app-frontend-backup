<template>
  <view class="table-section">
    <view v-if="tableData.length === 0" class="table-empty-state">
      <text class="empty-text">{{ $t('energy.classNoTableData') }}</text>
    </view>

    <scroll-view v-else class="table-scroll" scroll-x>
      <view class="table-content">
        <view class="table-header">
          <view class="th">{{ $t('energy.classProject') }}</view>
          <view
            v-for="(header, index) in tableHeaders"
            :key="index"
            class="th"
            >{{ header }}</view
          >
        </view>

        <view class="table-body">
          <view
            class="table-row"
            v-for="(item, index) in tableData"
            :key="index"
          >
            <view class="td">{{
              item.project || $t('energy.classAssessProject')
            }}</view>
            <view
              v-for="(header, hIndex) in tableHeaders"
              :key="hIndex"
              class="td"
              :class="{
                'status-text':
                  item[header] === noDataLabel ||
                  item[header] === null ||
                  item[header] === '',
              }"
            >
              {{ formatCellValue(item[header]) }}
            </view>
          </view>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

const { t } = useI18n();

const props = defineProps({
  tableData: { type: Array, default: () => [] },
});

const noDataLabel = computed(() => t('energy.classNotStarted'));

const tableHeaders = computed(() => {
  if (props.tableData.length > 0) {
    return Object.keys(props.tableData[0]).filter(key => key !== 'project');
  }
  return [];
});

const formatCellValue = value => {
  if (value === null || value === undefined || value === '') return '-';
  return value;
};
</script>

<style scoped lang="scss">
.table-section {
  margin-top: 14rpx;
}

.table-empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 440rpx;

  .empty-text {
    color: #999999;
    font-size: 24rpx;
    line-height: 36rpx;
    text-align: center;
  }
}

.table-scroll {
  width: 100%;
  border: 1rpx solid #dfe5ee;
  border-radius: 12rpx;
  box-sizing: border-box;
  overflow: hidden;
}

.table-content {
  min-width: 100%;
  width: max-content;
}

.table-header {
  display: flex;
  height: 86rpx;
  background: #edf4fd;
  box-sizing: border-box;

  .th {
    display: flex;
    flex: 1 0 130rpx;
    align-items: center;
    justify-content: center;
    min-width: 130rpx;
    padding: 0 12rpx;
    box-sizing: border-box;
    color: #0b3a63;
    font-size: 28rpx;
    font-weight: 600;
    line-height: 40rpx;
    text-align: center;
    white-space: nowrap;
  }
}

.table-row {
  display: flex;
  min-height: 88rpx;
  border-top: 1rpx solid #e4e8ef;
  background: #ffffff;
  box-sizing: border-box;

  &:nth-child(even) {
    background: #f5f8fd;
  }

  .td {
    display: flex;
    flex: 1 0 130rpx;
    align-items: center;
    justify-content: center;
    min-width: 130rpx;
    padding: 16rpx 12rpx;
    box-sizing: border-box;
    color: #333333;
    font-size: 28rpx;
    line-height: 40rpx;
    text-align: center;
    word-break: break-word;
  }
}

.status-text {
  color: #999999 !important;
}
</style>
