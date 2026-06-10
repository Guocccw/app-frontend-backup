<template>
  <energy-card card-class="table-card">
    <view v-if="tableData.length === 0" class="empty-state small">
      <text class="empty-text">{{ $t('energy.energyEnergyClass.d6d818') }}</text>
    </view>

    <view v-else>
      <view class="table-header">
        <view class="th flex-2">{{ $t('energy.energyEnergyClass.67d3ae') }}</view>
        <view v-for="(header, index) in tableHeaders" :key="index" class="th">{{ header }}</view>
      </view>

      <view class="table-body">
        <view class="table-row" v-for="(item, index) in tableData" :key="index">
          <view class="td flex-2">{{ item.project || $t('energy.energyEnergyClass.351053') }}</view>
          <view
            v-for="(header, hIndex) in tableHeaders"
            :key="hIndex"
            class="td"
            :class="{ 'status-text': item[header] === noDataLabel || item[header] === null || item[header] === '' }"
          >
            {{ item[header] || '-' }}
          </view>
        </view>
      </view>
    </view>
  </energy-card>
</template>

<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import EnergyCard from '@/components/energy-card/energy-card.vue';

const { t } = useI18n();

const props = defineProps({
  tableData: { type: Array, default: () => [] }
});

const noDataLabel = computed(() => t('energy.energyEnergyClass.43543c'));

const tableHeaders = computed(() => {
  if (props.tableData.length > 0) {
    return Object.keys(props.tableData[0]).filter(key => key !== 'project');
  }
  return [];
});
</script>

<style scoped lang="scss">
.table-card {
  margin-top: 0;
  padding: 0;
  overflow: hidden;
}

.empty-state.small {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60rpx 0;
  min-height: 200rpx;

  .empty-text {
    font-size: 28rpx;
    color: #999;
    text-align: center;
  }
}

.table-header {
  display: flex;
  background: #F8FAFF;
  padding: 20rpx 0;

  .th {
    flex: 1;
    text-align: center;
    font-size: 26rpx;
    color: #999;
  }
}

.table-row {
  display: flex;
  padding: 24rpx 0;
  border-bottom: 1px solid #F0F0F0;

  .td {
    flex: 1;
    text-align: center;
    font-size: 26rpx;
    color: #333;
  }
}

.flex-2 {
  flex: 2 !important;
  text-align: left !important;
  padding-left: 30rpx;
}

.status-text {
  color: #BBB;
}
</style>
