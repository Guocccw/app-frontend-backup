<template>
  <view class="equipment-om-board-card ec-card">
    <text class="equipment-om-board-card__title">{{
      $t('device.cockpit.omBoardTitle')
    }}</text>

    <view class="equipment-om-board-card__tabs">
      <view
        v-for="tab in tabs"
        :key="tab.key"
        class="equipment-om-board-card__tab"
        :class="{ 'equipment-om-board-card__tab--active': activeTab === tab.key }"
        hover-class="equipment-om-board-card__tab--hover"
        :hover-stay-time="100"
        @click="onTabClick(tab.key)"
      >
        <text class="equipment-om-board-card__tab-text">{{ tab.label }}</text>
      </view>
    </view>

    <view class="equipment-om-board-card__panel">
      <view class="equipment-om-board-card__chart">
        <app-echart :option="chartOption" />
      </view>
      <view class="equipment-om-board-card__legend">
        <view
          v-for="item in legendItems"
          :key="item.key"
          class="equipment-om-board-card__legend-item"
        >
          <view class="equipment-om-board-card__legend-labelCon">          
             <view  class="equipment-om-board-card__legend-dot"
            :style="{ backgroundColor: item.color }">
            </view>
            <text class="equipment-om-board-card__legend-label">{{ item.label }}</text> 
          </view>

          <text class="equipment-om-board-card__legend-count">{{ item.count }}</text>
          <text class="equipment-om-board-card__legend-percent"
            >{{ item.percent }}%</text
          >
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import AppEchart from '@/components/app-echart/app-echart.vue';
import { buildEquipmentCockpitDonutOption } from '../utils/equipment-cockpit-chart.js';

const props = defineProps({
  activeTab: {
    type: String,
    default: 'inspection',
  },
  data: {
    type: Object,
    default: () => ({}),
  },
});

const emit = defineEmits(['tab-change']);

const { t } = useI18n();
const chartOption = ref({});

const tabs = computed(() => [
  { key: 'inspection', label: t('device.cockpit.tabInspection') },
  { key: 'hazard', label: t('device.cockpit.tabHazard') },
  { key: 'lubrication', label: t('device.cockpit.tabLubrication') },
  { key: 'maintenance', label: t('device.cockpit.tabMaintenance') },
]);

const legendItems = computed(() => props.data?.legend || []);

function refreshChart() {
  const nextOption = buildEquipmentCockpitDonutOption(props.data?.segments || [], {
    centerTitle: props.data?.centerTitle || '',
    centerValue: props.data?.centerValue ?? 0,
  });
  chartOption.value = JSON.parse(JSON.stringify(nextOption));
}

watch(
  () => props.data,
  () => {
    refreshChart();
  },
  { immediate: true, deep: true }
);

function onTabClick(key) {
  if (key === props.activeTab) return;
  emit('tab-change', key);
}
</script>

<style lang="scss" scoped>
.equipment-om-board-card {
  margin-bottom: 20rpx;
  box-sizing: border-box;
}

.equipment-om-board-card__title {
  display: block;
  // margin-bottom: 20rpx;
  font-size: 30rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 42rpx;
}

.equipment-om-board-card__tabs {
  display: flex;
  align-items: center;
  gap: 24rpx;
  margin:24rpx 0;
}

.equipment-om-board-card__tab {
  flex: 1;
  height: 56rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 999rpx;
  background: $uni-bg-color-grey;
  box-sizing: border-box;
}

.equipment-om-board-card__tab-text {
  font-size: 24rpx;
  color: #2f2f2f;
  line-height: 36rpx;
}

.equipment-om-board-card__tab--active {
  background: $mainColor;
}

.equipment-om-board-card__tab--active .equipment-om-board-card__tab-text {
  color: $appLightBgColor;
  font-weight: 600;
}

.equipment-om-board-card__tab--hover {
  opacity: 0.88;
}

.equipment-om-board-card__panel {
  display: flex;
  align-items: center;
  gap: 12rpx;
  min-height: 224rpx;
  padding: 2rpx 40rpx 2rpx 24rpx;
}

.equipment-om-board-card__chart {
  // flex: 1;
  // min-width: 0;
  width: 220rpx;
  height: 220rpx;
}

.equipment-om-board-card__legend {
  display: flex;
  flex-direction: column;
  justify-content: center;
  // gap: 5rpx;
  flex-shrink: 0;
  // width: 248rpx;
  flex:1;
  margin-left: 30rpx;
}

.equipment-om-board-card__legend-item {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  gap: 10rpx;
  min-height: 48rpx;
  box-sizing: border-box;
}

.equipment-om-board-card__legend-labelCon,.equipment-om-board-card__legend-count,
.equipment-om-board-card__legend-percent{
  flex:1;
}

.equipment-om-board-card__legend-labelCon{
  display: flex;
  align-items: center;
}

.equipment-om-board-card__legend-dot {
  width: 12rpx;
  height: 12rpx;
  border-radius: 50%;
  flex-shrink: 0;
}

.equipment-om-board-card__legend-label {
  // flex-shrink: 0;
  font-size: 26rpx;
  color: #2f2f2f;
  line-height: 34rpx;
  white-space: nowrap;
  padding-left: 20rpx;
  display: flex;
  // align-items: center;
}

.equipment-om-board-card__legend-count {
  // flex-shrink: 0;
  font-size: 24rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 34rpx;
  text-align: center;
  // margin: 0 auto;
}

.equipment-om-board-card__legend-percent {
  // flex-shrink: 0;
  // margin-left: auto;
  font-size: 26rpx;
  color: #2f2f2f;
  line-height: 34rpx;
  white-space: nowrap;
}
</style>
