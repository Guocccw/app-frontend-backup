<template>
  <cockpit-dashboard-layout
    :title="$t('device.cockpit.pageTitle')"
    @back="goBack"
  >
    <view v-if="pageLoading" class="loading-wrap">
      <u-loading-icon mode="circle" size="42" />
    </view>

    <template v-else>
      <view class="equipment-cockpit-top">
        <equipment-online-monitor-card :data="monitorStat" />
        <cockpit-period-segment
          v-model="activePeriod"
          @change="onPeriodChange"
        />
      </view>

      <view class="equipment-cockpit-boards">
        <view v-if="periodLoading" class="loading-wrap loading-wrap--boards">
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
  </cockpit-dashboard-layout>
</template>

<script setup>
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import CockpitDashboardLayout from './components/cockpit-dashboard-layout.vue';
import CockpitPeriodSegment from './components/cockpit-period-segment.vue';
import EquipmentOnlineMonitorCard from './components/equipment-online-monitor-card.vue';
import EquipmentOperationRateCard from './components/equipment-operation-rate-card.vue';
import EquipmentOmBoardCard from './components/equipment-om-board-card.vue';
import EquipmentAlarmTop5Card from './components/equipment-alarm-top5-card.vue';
import {
  createEmptyOnlineMonitorStat,
  createEmptyOperationRateStat,
  createEmptyOmBoardStat,
  loadEquipmentCockpitPageData,
  loadEquipmentCockpitPeriodData,
} from './utils/equipment-cockpit-data.js';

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
  () => omBoardByTab.value[activeOmTab.value] || createEmptyOmBoardStat(activeOmTab.value)
);

function goBack() {
  uni.navigateBack({
    fail: () => {
      uni.switchTab({ url: '/pages/home/home' });
    },
  });
}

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
    console.log('omBoardByTab',omBoardByTab)
    alarmTop5.value = data.alarmTop5;
  } catch (error) {
    console.error('[设备驾驶舱] 加载失败:', error);
    monitorStat.value = createEmptyOnlineMonitorStat();
    operationRateStat.value = createEmptyOperationRateStat();
    omBoardByTab.value = {
      inspection: createEmptyOmBoardStat('inspection'),
    };
    alarmTop5.value = [];
    uni.showToast({
      title: t('device.cockpit.loadFail'),
      icon: 'none',
    });
  } finally {
    pageLoading.value = false;
  }
}

/** 切换时间分段时仅刷新下方三个看板，在线监测不受 period 影响 */
async function onPeriodChange(period) {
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
    uni.showToast({
      title: t('device.cockpit.loadFail'),
      icon: 'none',
    });
  } finally {
    periodLoading.value = false;
  }
}

onLoad(() => {
  loadPageData();
});
</script>

<style lang="scss" scoped>
.loading-wrap {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 400rpx;
}

.loading-wrap--boards {
  flex: none;
}

.equipment-cockpit-top {
  margin-bottom: 24rpx;
}

.equipment-cockpit-boards {
  display: flex;
  flex-direction: column;
}

.card-layout{
  padding: 24rpx;
  margin-top: 24rpx;
}
</style>
