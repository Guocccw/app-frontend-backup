<template>
  <view class="ck-equipment-view">
    <view v-if="pageLoading" class="ck-equipment-view__loading">
      <u-loading-icon mode="circle" size="42" />
    </view>

    <template v-else>
      <view class="ck-equipment-view__top">
        <equipment-online-monitor-card :data="monitorStat" />
      </view>

      <view class="ck-equipment-view__period">
        <cockpit-period-tabs
          variant="process"
          :active-period="activePeriod"
          @update:active-period="onPeriodChange"
        />
      </view>

      <view class="ck-equipment-view__boards">
        <view v-if="periodLoading" class="ck-equipment-view__loading">
          <u-loading-icon mode="circle" size="42" />
        </view>
        <template v-else>
          <equipment-operation-rate-card :data="operationRateStat" />
          <equipment-om-board-card
            :active-tab="activeOmTab"
            :data="currentOmBoardStat"
            @tab-change="onOmTabChange"
          />
          <equipment-alarm-top5-card :items="alarmTop5" />
        </template>
      </view>
    </template>
  </view>
</template>

<script setup>

import { computed, onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import CockpitPeriodTabs from './cockpit-period-tabs.vue';
import EquipmentOnlineMonitorCard from './device/equipment-online-monitor-card.vue';
import EquipmentOperationRateCard from './device/equipment-operation-rate-card.vue';
import EquipmentOmBoardCard from './device/equipment-om-board-card.vue';
import EquipmentAlarmTop5Card from './device/equipment-alarm-top5-card.vue';
import {
  createEmptyOnlineMonitorStat,
  createEmptyOperationRateStat,
  createEmptyOmBoardStat,
  loadEquipmentCockpitPageData,
  loadEquipmentCockpitPeriodData,
} from '../utils/equipment-cockpit-data.js';

const { t } = useI18n();

const pageLoading = ref(false);
const periodLoading = ref(false);
const activePeriod = ref('yesterday');
const monitorStat = ref(createEmptyOnlineMonitorStat());
const operationRateStat = ref(createEmptyOperationRateStat());
const omBoardByTab = ref({});
const activeOmTab = ref('inspection');
const alarmTop5 = ref([]);

const currentOmBoardStat = computed(
  () =>
    omBoardByTab.value[activeOmTab.value] ||
    createEmptyOmBoardStat(activeOmTab.value)
);

function onOmTabChange(tab) {
  activeOmTab.value = tab;
}

async function loadPageData() {
  pageLoading.value = true;
  try {
    const data = await loadEquipmentCockpitPageData(activePeriod.value);
    monitorStat.value = data.monitorStat;
    operationRateStat.value = data.operationRateStat;
    omBoardByTab.value = data.omBoardByTab;
    alarmTop5.value = data.alarmTop5;
  } catch (error) {
    console.error('[设备驾驶舱] 加载失败:', error);
    monitorStat.value = createEmptyOnlineMonitorStat();
    operationRateStat.value = createEmptyOperationRateStat();
    omBoardByTab.value = {
      inspection: createEmptyOmBoardStat('inspection'),
    };
    alarmTop5.value = [];
    showNoticeModal({
      title: t('cockpit.equipmentLoadFail'),
      icon: 'none',
    });
  } finally {
    pageLoading.value = false;
  }
}

/** 切换时间分段时仅刷新下方三个看板，在线监测不受 period 影响 */
async function onPeriodChange(period) {
  if (period === activePeriod.value) {
    return;
  }
  activePeriod.value = period;
  periodLoading.value = true;
  try {
    const data = await loadEquipmentCockpitPeriodData(period);
    operationRateStat.value = data.operationRateStat;
    omBoardByTab.value = data.omBoardByTab;
    alarmTop5.value = data.alarmTop5;
  } catch (error) {
    console.error('[设备驾驶舱] 分段数据加载失败:', error);
    operationRateStat.value = createEmptyOperationRateStat();
    omBoardByTab.value = {
      inspection: createEmptyOmBoardStat('inspection'),
    };
    alarmTop5.value = [];
    showNoticeModal({
      title: t('cockpit.equipmentLoadFail'),
      icon: 'none',
    });
  } finally {
    periodLoading.value = false;
  }
}

onMounted(() => {
  loadPageData();
});
</script>

<style lang="scss" scoped>
.ck-equipment-view {
  display: flex;
  flex-direction: column;
  min-height: 0;
  padding: 0 24rpx 32rpx;
  box-sizing: border-box;
}

.ck-equipment-view__loading {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 400rpx;
}

.ck-equipment-view__top {
  margin-bottom: 0;
}

.ck-equipment-view__period {
  margin: 24rpx 0;
}

.ck-equipment-view__boards {
  display: flex;
  flex-direction: column;
}
</style>
