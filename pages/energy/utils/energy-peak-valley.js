export const formatNumber = num => {
  if (num === null || num === undefined) return '0.00';
  const value = parseFloat(num);
  return isNaN(value) ? '0.00' : value.toFixed(2);
};

export const extractAreaListFromPowerTree = treeData => {
  const rootNodes = Array.isArray(treeData)
    ? treeData
    : treeData
      ? [treeData]
      : [];
  const areaList = [];
  const fallbackList = [];

  const walk = node => {
    if (!node) return;
    const id = String(node.id ?? node.data?.id ?? '');
    const name = node.name || node.data?.name || '';
    const type = String(node.type || node.data?.type || '').toUpperCase();

    if (id && name) {
      fallbackList.push({ id, name });
      if (type === 'AREA') {
        areaList.push({ id, name });
      }
    }

    const children = Array.isArray(node.children) ? node.children : [];
    children.forEach(walk);
  };

  rootNodes.forEach(walk);
  const rawList = areaList.length ? areaList : fallbackList;
  const uniqueMap = new Map();

  rawList.forEach(item => {
    if (!uniqueMap.has(item.id)) {
      uniqueMap.set(item.id, item);
    }
  });

  return Array.from(uniqueMap.values());
};

export const buildPeakValleyQueryParams = ({
  currentObjId,
  currentDatetime,
  sourceSpanCode,
}) => {
  const now = new Date(currentDatetime);
  let startTime;
  let endTime;

  if (sourceSpanCode === 'DAY') {
    endTime = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      23,
      59,
      59
    );
    startTime = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      0,
      0,
      0
    );
  } else {
    endTime = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
    startTime = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0);
  }

  return {
    nodeType: 'AREA',
    nodeDataId: currentObjId,
    startDate: startTime.getTime(),
    endDate: endTime.getTime(),
  };
};

export const buildElectricityCountQueryParams = ({
  currentObjId,
  currentDatetime,
  sourceSpanCode,
  orgId,
}) => ({
  nodeType: 'AREA',
  nodeDataId: currentObjId,
  orgId,
  datetime: currentDatetime,
  gran: sourceSpanCode === 'DAY' ? ['DAY', 'MONTH'] : ['MONTH', 'YEAR'],
});

export const applyElectCostData = (target, rootNode) => {
  const data = rootNode?.data || {};

  target.totalKwh = data.totalKwh || 0;
  target.totalExpense = data.totalExpense || 0;
  target.ftotalKwh = data.ftotalKwh || 0;
  target.gtotalKwh = data.gtotalKwh || 0;
  target.ptotalKwh = data.ptotalKwh || 0;
  target.jtotalKwh = data.jtotalKwh || 0;
  target.ftotalExpense = data.ftotalExpense || 0;
  target.gtotalExpense = data.gtotalExpense || 0;
  target.ptotalExpense = data.ptotalExpense || 0;
  target.jtotalExpense = data.jtotalExpense || 0;
  target.children = rootNode?.children || [];

  return data;
};

export const buildStatsCardsFromElectricityCount = ({
  data,
  sourceSpanCode,
  t,
}) => {
  if (sourceSpanCode === 'DAY') {
    return [
      {
        label: t('energy.peakValleyYesterdayPower'),
        value: formatNumber(data?.DAY?.last),
        unit: 'kWh',
      },
      {
        label: t('energy.peakValleyYesterdayCost'),
        value: formatNumber(data?.DAY?.lastPowerRate),
        unit: t('energy.unitYuan'),
      },
      {
        label: t('energy.peakValleyMonthPower'),
        value: formatNumber(data?.MONTH?.this),
        unit: 'kWh',
      },
      {
        label: t('energy.peakValleyMonthCost'),
        value: formatNumber(data?.MONTH?.thisPowerRate),
        unit: t('energy.unitYuan'),
      },
    ];
  }

  return [
    {
      label: t('energy.peakValleyLastMonthPower'),
      value: formatNumber(data?.MONTH?.last),
      unit: 'kWh',
    },
    {
      label: t('energy.peakValleyLastMonthCost'),
      value: formatNumber(data?.MONTH?.lastPowerRate),
      unit: t('energy.unitYuan'),
    },
    {
      label: t('energy.peakValleyYearPower'),
      value: formatNumber(data?.YEAR?.this),
      unit: 'kWh',
    },
    {
      label: t('energy.peakValleyYearCost'),
      value: formatNumber(data?.YEAR?.thisPowerRate),
      unit: t('energy.unitYuan'),
    },
  ];
};

export const buildPriceRankList = children => {
  if (!children?.length) return [];

  const rankData = children
    .map(item => {
      const kwh = (item.data || {}).totalKwh || 0;
      const expense = (item.data || {}).totalExpense || 0;
      return {
        name: item.name,
        price: kwh > 0 ? expense / kwh : 0,
        kwh,
      };
    })
    .filter(item => item.kwh > 0)
    .sort((a, b) => a.price - b.price);

  const maxPrice = Math.max(...rankData.map(item => item.price), 1);
  return rankData.map(item => ({
    ...item,
    percent: ((item.price / maxPrice) * 100).toFixed(0),
  }));
};
