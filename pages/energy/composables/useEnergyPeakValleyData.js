
import { computed, reactive, ref } from 'vue';

import {
  applyElectCostData,
  buildElectricityCountQueryParams,
  buildPeakValleyQueryParams,
  buildPriceRankList,
  buildStatsCardsFromElectricityCount,
  extractAreaListFromPowerTree,
} from '../utils/energy-peak-valley.js';
import { normalizeEnergyLineOptions } from '../utils/energy-scope-selector.js';

export const useEnergyPeakValleyData = ({
  t,
  orgId,
  currentDatetime,
  sourceSpanCode,
  charts,
}) => {
  const lineList = ref([]);
  const currentLineName = ref('');
  const currentObjId = ref('');
  const lineOptions = computed(() => normalizeEnergyLineOptions(lineList.value));
  const lineLoading = ref(false);
  const lineErrorText = ref('');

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
      showNoticeModal({
        title: t('common.orgMissing'),
        icon: 'none',
      });
      return;
    }

    lineLoading.value = true;
    lineErrorText.value = '';
    try {
      const res = await uni.$API.energy.getPowerTree(orgId.value);
      lineList.value = extractAreaListFromPowerTree(res?.data);
      const firstLine = normalizeEnergyLineOptions(lineList.value)[0];
      if (firstLine) {
        currentLineName.value = firstLine.name;
        currentObjId.value = firstLine.id;
      } else {
        currentLineName.value = '';
        currentObjId.value = '';
        showNoticeModal({
          title: t('energy.peakValleyNoLine'),
          icon: 'none',
        });
      }
    } catch (error) {
      console.error('加载产线列表失败:', error);
      lineList.value = [];
      lineErrorText.value = t('energy.peakValleyLoadLineFail');
      showNoticeModal({
        title: t('energy.peakValleyLoadLineFail'),
        icon: 'none',
      });
    } finally {
      lineLoading.value = false;
    }
  };

  const buildQueryParams = () =>
    buildPeakValleyQueryParams({
      currentObjId: currentObjId.value,
      currentDatetime: currentDatetime.value,
      sourceSpanCode: sourceSpanCode.value,
    });

  const buildCountQueryParams = () =>
    buildElectricityCountQueryParams({
      currentObjId: currentObjId.value,
      currentDatetime: currentDatetime.value,
      sourceSpanCode: sourceSpanCode.value,
      orgId: orgId.value,
    });

  const loadData = async () => {
    if (!currentObjId.value || !currentDatetime.value) return;

    try {
      uni.showLoading({ title: t('common.loadingMore') });
      const params = buildQueryParams();
      const [
        electCostRes,
        dailyPriceRes,
        electricDetailRes,
        electricityCountRes,
      ] = await Promise.all([
        uni.$API.energy.getElectricityConsumptionAndCost(params),
        uni.$API.energy.getDailyPrice(params),
        uni.$API.energy.getElectricDetail(params),
        uni.$API.energy.getElectricityCount(buildCountQueryParams()),
      ]);

      // 每次查询都覆盖电价详情，避免切换产线或周期后空结果沿用上一次数据。
      const detail = Array.isArray(electricDetailRes.data)
        ? electricDetailRes.data[0]
        : null;
      const actualPrice = Number(detail?.price);
      const targetPrice = Number(detail?.targetPrice);
      electricDetail.price = Number.isFinite(actualPrice) ? actualPrice : 0;
      electricDetail.targetPrice = Number.isFinite(targetPrice)
        ? targetPrice
        : 0;

      if (electCostRes.data && electCostRes.data.length > 0) {
        applyElectCostData(electCostData, electCostRes.data[0]);
        charts.updatePieCharts();
        charts.updateAreaBarChart();
        priceRankList.value = buildPriceRankList(electCostData.children);
      }

      statsCards.value = buildStatsCardsFromElectricityCount({
        data: electricityCountRes.data,
        sourceSpanCode: sourceSpanCode.value,
        t,
      });

      if (dailyPriceRes.data) {
        charts.updatePriceTrendChart(dailyPriceRes.data);
      }

      uni.hideLoading();
    } catch (error) {
      uni.hideLoading();
      console.error('加载数据失败:', error);
      showNoticeModal({
        title: t('common.loadFailed'),
        icon: 'none',
      });
    }
  };

  const onLineConfirm = ({ node }) => {
    currentLineName.value = node.name;
    currentObjId.value = node.id;
    loadData();
  };

  return {
    lineList,
    currentLineName,
    currentObjId,
    lineOptions,
    lineLoading,
    lineErrorText,
    electCostData,
    electricDetail,
    statsCards,
    priceRankList,
    loadLineList,
    loadData,
    onLineConfirm,
  };
};
