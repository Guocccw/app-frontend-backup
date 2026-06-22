import { computed, reactive, ref } from 'vue';

import {
  applyElectCostData,
  buildPeakValleyQueryParams,
  buildPriceRankList,
  buildStatsCardsFromRoot,
  extractAreaListFromPowerTree,
} from '../utils/energy-peak-valley.js';

export const useEnergyPeakValleyData = ({
  t,
  orgId,
  activeTab,
  currentDatetime,
  sourceSpanCode,
  charts,
}) => {
  const lineList = ref([]);
  const currentLineName = ref('');
  const currentObjId = ref('');
  const lineColumns = computed(() => [lineList.value.map(item => item.name)]);

  const electCostData = reactive({
    totalKwh: 0,
    totalExpense: 0,
    ftotalKwh: 0,
    gtotalKwh: 0,
    ptotalKwh: 0,
    jtotalKwh: 0,
    ftotalExpense: 0,
    gtotalExpense: 0,
    ptotalExpense: 0,
    jtotalExpense: 0,
    children: [],
  });

  const electricDetail = reactive({ price: 0, targetPrice: 0 });
  const statsCards = ref([]);
  const priceRankList = ref([]);

  const loadLineList = async () => {
    if (!orgId.value) {
      uni.showToast({
        title: t('energy.energyEnergyElectricityAnalysis.f3e15d'),
        icon: 'none',
      });
      return;
    }

    try {
      const res = await uni.$API.energy.getPowerTree(orgId.value);
      lineList.value = extractAreaListFromPowerTree(res?.data);
      if (lineList.value.length > 0) {
        currentLineName.value = lineList.value[0].name;
        currentObjId.value = lineList.value[0].id;
      } else {
        currentLineName.value = '';
        currentObjId.value = '';
        uni.showToast({
          title: t('energy.energyEnergyPeakValley.87eafd'),
          icon: 'none',
        });
      }
    } catch (error) {
      console.error('加载产线列表失败:', error);
      uni.showToast({
        title: t('energy.energyEnergyPeakValley.5660ac'),
        icon: 'none',
      });
    }
  };

  const buildQueryParams = () =>
    buildPeakValleyQueryParams({
      currentObjId: currentObjId.value,
      currentDatetime: currentDatetime.value,
      sourceSpanCode: sourceSpanCode.value,
    });

  const loadData = async () => {
    if (!currentObjId.value || !currentDatetime.value) return;

    try {
      uni.showLoading({ title: t('energy.energyEnergyCompareDetail.b5d12f') });
      const params = buildQueryParams();
      const [electCostRes, dailyPriceRes, electricDetailRes] =
        await Promise.all([
          uni.$API.energy.getElectricityConsumptionAndCost(params),
          uni.$API.energy.getDailyPrice(params),
          uni.$API.energy.getElectricDetail(params),
        ]);

      if (electricDetailRes.data && electricDetailRes.data.length > 0) {
        const detail = electricDetailRes.data[0];
        electricDetail.price = detail.price || 0;
        electricDetail.targetPrice = detail.targetPrice || 0;
      }

      if (electCostRes.data && electCostRes.data.length > 0) {
        const data = applyElectCostData(electCostData, electCostRes.data[0]);
        charts.updatePieCharts();
        charts.updateAreaBarChart();
        priceRankList.value = buildPriceRankList(electCostData.children);
        statsCards.value = buildStatsCardsFromRoot({
          data,
          activeTab: activeTab.value,
          t,
        });
      }

      if (dailyPriceRes.data) {
        charts.updatePriceTrendChart(dailyPriceRes.data);
      }

      uni.hideLoading();
    } catch (error) {
      uni.hideLoading();
      console.error('加载数据失败:', error);
      uni.showToast({
        title: t('energy.energyEnergyCompareDetail.65dc46'),
        icon: 'none',
      });
    }
  };

  const onLineConfirm = e => {
    const selectedLineName = e.value[0];
    const selectedLine = lineList.value.find(
      item => item.name === selectedLineName
    );
    if (selectedLine) {
      currentLineName.value = selectedLine.name;
      currentObjId.value = selectedLine.id;
      loadData();
    }
  };

  return {
    lineList,
    currentLineName,
    currentObjId,
    lineColumns,
    electCostData,
    electricDetail,
    statsCards,
    priceRankList,
    loadLineList,
    loadData,
    onLineConfirm,
  };
};
