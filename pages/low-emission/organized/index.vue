<template>
  <view class="organized-page">
    <view class="tabs-wrap">
      <view v-if="groupTabList.length > 0" class="group-tabs">
        <u-tabs
          :list="groupTabList"
          :current="activeGroupTab"
          :scrollable="false"
          line-color="#0f56db"
          line-width="44rpx"
          line-height="4rpx"
          :active-style="{
            color: '#0f56db',
            fontWeight: 600,
            fontSize: '30rpx',
          }"
          :inactive-style="{ color: '#37578d', fontSize: '30rpx' }"
          item-style="height:72rpx;padding:0;"
          @change="handleGroupTabChange"
        />
      </view>

      <view class="toolbar">
        <view class="toolbar-left">
          <text class="toolbar-title">设备点位</text>
          <text class="toolbar-count"
            >已选 {{ selectedPointIds.length }} 项</text
          >
        </view>
        <view class="toolbar-actions">
          <u-button size="small" type="primary" @click="handleViewTrend">
            {{ TREND_TEXT }}
          </u-button>
          <u-button size="small" plain @click="clearSelected">{{
            CLEAR_TEXT
          }}</u-button>
        </view>
      </view>
    </view>

    <OrganizedGroupList
      :points="activeGroupPoints"
      :selected-ids="selectedPointIds"
      :is-loading="isLoading"
      :loading-text="LOADING_TEXT"
      :empty-text="EMPTY_TEXT"
      @toggle-point="handleTogglePoint"
    />

    <OrganizedTrendPopup
      ref="trendPopupRef"
      v-model:show="showTrendPopup"
      :title="TREND_POPUP_TITLE"
      :start-label="START_TIME_TEXT"
      :end-label="END_TIME_TEXT"
      :start-text="trendStartText"
      :end-text="trendEndText"
      :loading="trendLoading"
      :has-data="trendHasData"
      :loading-text="LOADING_TEXT"
      :empty-text="EMPTY_TEXT"
      @pick-start="showTrendStartPicker = true"
      @pick-end="showTrendEndPicker = true"
      @close="handleTrendPopupClose"
    />

    <u-datetime-picker
      :show="showTrendStartPicker"
      mode="datetime"
      :model-value="trendRange.start"
      @confirm="handleTrendStartConfirm"
      @cancel="showTrendStartPicker = false"
      @close="showTrendStartPicker = false"
    />

    <u-datetime-picker
      :show="showTrendEndPicker"
      mode="datetime"
      :model-value="trendRange.end"
      @confirm="handleTrendEndConfirm"
      @cancel="showTrendEndPicker = false"
      @close="showTrendEndPicker = false"
    />
  </view>
</template>

<script setup>
import { computed, nextTick, reactive, ref, watch } from 'vue';
import { onLoad, onUnload } from '@dcloudio/uni-app';
import { formatDateTime } from '@/common/utils';
import { userInfoStore } from '@/stores/user';
import OrganizedGroupList from './components/OrganizedGroupList.vue';
import OrganizedTrendPopup from './components/OrganizedTrendPopup.vue';

// 常量文案
const TREND_TEXT = '曲线图查看';
const CLEAR_TEXT = '清空选择';
const TREND_POPUP_TITLE = '趋势数据展示';
const START_TIME_TEXT = '开始';
const END_TIME_TEXT = '结束';
const LOADING_TEXT = '加载中...';
const EMPTY_TEXT = '暂无数据';
const ERROR_LOAD_TEXT = '数据加载失败';
const TREND_ERROR_TEXT = '趋势数据加载失败';
const MISSING_ORG_TEXT = '缺少组织信息';
const NO_SELECTED_TEXT = '请选择要查看趋势的点位';
const NO_TAG_TEXT = '所选点位缺少趋势标签';

// 趋势图颜色池
const TREND_COLORS = [
  '#FF6B6B',
  '#4ECDC4',
  '#45B7D1',
  '#96CEB4',
  '#FECA57',
  '#FF9FF3',
  '#54A0FF',
  '#5F27CD',
  '#0ABFBC',
  '#1DD1A1',
];

const userStore = userInfoStore();

// 页面状态
const activeGroupTab = ref(0);
const isLoading = ref(false);
const rawGroups = ref([]);
const selectedPointIds = ref([]);

// 趋势弹窗与图表状态
const showTrendPopup = ref(false);
const trendLoading = ref(false);
const trendSourceData = ref([]);
const showTrendStartPicker = ref(false);
const showTrendEndPicker = ref(false);
const trendPopupRef = ref(null);
let trendChartInstance = null;

// 默认查询范围：最近 2 小时
const trendRange = reactive({
  start: Date.now() - 2 * 60 * 60 * 1000,
  end: Date.now(),
});

// 派生数据
const currentOrgId = computed(
  () =>
    userStore.userInfo?.currentOrgId ||
    userStore.userInfo?.orgId ||
    userStore.userInfo?.orgUnit?.id ||
    ''
);
const trendStartText = computed(() => formatDateTime(trendRange.start));
const trendEndText = computed(() => formatDateTime(trendRange.end));

const allPoints = computed(() =>
  rawGroups.value.flatMap(group => group.points)
);

const pointMap = computed(() => {
  const map = new Map();
  allPoints.value.forEach(point => {
    map.set(String(point.id), point);
  });
  return map;
});

const selectedPoints = computed(() => {
  return selectedPointIds.value
    .map(id => pointMap.value.get(String(id)))
    .filter(Boolean);
});

// 当前页面不使用车间/类别筛选，直接消费归一化后的分组数据
const filteredGroups = computed(() => rawGroups.value);

const groupTabList = computed(() =>
  filteredGroups.value.map(group => ({ name: group.groupName }))
);

const activeGroupPoints = computed(() => {
  const groups = filteredGroups.value;
  if (!groups.length) return [];

  const index = activeGroupTab.value;
  if (index < 0 || index >= groups.length) {
    return groups[0]?.points || [];
  }

  return groups[index]?.points || [];
});

// 趋势图表数据
const trendChartPayload = computed(() => {
  const legendData = [];
  const seriesData = [];

  trendSourceData.value.forEach((device, index) => {
    const points = (device?.values || [])
      .filter(item => Array.isArray(item) && item.length >= 2)
      .map(item => [Number(item[0]), Number(item[1])])
      .filter(item => Number.isFinite(item[0]) && Number.isFinite(item[1]))
      .sort((a, b) => a[0] - b[0]);

    if (!points.length) return;

    const name = device?.name || device?.tagCode || `Series-${index + 1}`;
    const color = TREND_COLORS[index % TREND_COLORS.length];

    legendData.push(name);
    seriesData.push({
      name,
      color,
      data: points,
    });
  });

  return {
    legendData,
    seriesData,
  };
});

const trendHasData = computed(
  () => trendChartPayload.value.seriesData.length > 0
);

// 通用工具
const showToast = title => {
  uni.showToast({
    title,
    icon: 'none',
  });
};

const resolveTabIndex = (payload, index) => {
  if (typeof index === 'number') return index;
  if (typeof payload === 'number') return payload;
  if (payload && typeof payload.index === 'number') return payload.index;
  return 0;
};

const normalizeString = value => {
  if (value === null || value === undefined) return '';
  return String(value).trim();
};

const pickFirst = (...values) => {
  for (const value of values) {
    if (value !== undefined && value !== null && value !== '') {
      return value;
    }
  }
  return '';
};

const extractArrayData = data => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.data?.records)) return data.data.records;
  if (Array.isArray(data?.data?.list)) return data.data.list;
  if (Array.isArray(data?.records)) return data.records;
  if (Array.isArray(data?.list)) return data.list;
  return [];
};

const formatMetricValue = value => {
  if (value === null || value === undefined || value === '') return '--';
  const num = Number(value);
  return Number.isFinite(num) ? num.toFixed(2) : String(value);
};

const isNodeActive = value => {
  const num = Number(value);
  if (Number.isFinite(num)) return num !== 0;
  return Boolean(value);
};

// 将后端节点结构映射为统一点位模型，屏蔽不同层级字段差异
const mapPoint = (node, group, child, fallbackId) => {
  const pointName = pickFirst(
    node?.pointName,
    node?.name,
    node?.eqtName,
    child?.pointName,
    child?.eqtName,
    child?.name,
    '--'
  );

  const point = {
    id: normalizeString(
      pickFirst(
        node?.id,
        `${pickFirst(group?.id, group?.groupId, 'group')}-${pickFirst(
          child?.id,
          child?.eqtName,
          'child'
        )}-${fallbackId}`
      )
    ),
    pointName: normalizeString(pointName) || '--',
    eqtName: normalizeString(pickFirst(child?.eqtName, node?.eqtName)),
    onOffTag: normalizeString(pickFirst(node?.onOffTag, child?.onOffTag)),
    powerTag: normalizeString(pickFirst(node?.powerTag, child?.powerTag)),
    onOffTagValue: pickFirst(node?.onOffTagValue, child?.onOffTagValue),
    powerTagValue: formatMetricValue(
      pickFirst(node?.powerTagValue, node?.value, child?.powerTagValue)
    ),
    active: isNodeActive(pickFirst(node?.onOffTagValue, child?.onOffTagValue)),
    workshopId: normalizeString(
      pickFirst(
        node?.belongWorkshopId,
        node?.workshopId,
        child?.belongWorkshopId,
        child?.workshopId,
        group?.belongWorkshopId,
        group?.workshopId
      )
    ),
    categoryCode: normalizeString(
      pickFirst(
        node?.eqtAttributeCode,
        node?.eqtAttribute,
        child?.eqtAttributeCode,
        child?.eqtAttribute,
        group?.eqtAttributeCode,
        group?.eqtAttribute
      )
    ),
    categoryName: normalizeString(
      pickFirst(
        node?.eqtAttributeName,
        node?.eqtAttributeOrName,
        child?.eqtAttributeName,
        child?.eqtAttributeOrName,
        group?.eqtAttributeName,
        group?.eqtAttributeOrName
      )
    ),
  };

  return point;
};

// 归一化树结构并按 point.id 去重，确保列表渲染稳定
const normalizeGroups = source => {
  const list = Array.isArray(source) ? source : [];

  return list
    .map((group, groupIndex) => {
      const children = Array.isArray(group?.children) ? group.children : [];
      const points = [];

      if (!children.length) {
        points.push(mapPoint(group, group, null, 0));
      } else {
        children.forEach((child, childIndex) => {
          const pointNodes =
            Array.isArray(child?.children) && child.children.length
              ? child.children
              : [child];

          pointNodes.forEach((node, pointIndex) => {
            points.push(
              mapPoint(node, group, child, `${childIndex}-${pointIndex}`)
            );
          });
        });
      }

      const uniquePoints = [];
      const cache = new Set();
      points.forEach(point => {
        const key = String(point.id);
        if (!cache.has(key)) {
          cache.add(key);
          uniquePoints.push(point);
        }
      });

      return {
        id: normalizeString(
          pickFirst(group?.id, group?.groupId, `group-${groupIndex}`)
        ),
        groupName:
          normalizeString(
            pickFirst(group?.groupName, group?.name, group?.groupId)
          ) || `分组${groupIndex + 1}`,
        points: uniquePoints,
      };
    })
    .filter(group => group.points.length > 0);
};

// 拉取分组树并同步清理已失效的选中点位
const fetchTreeData = async () => {
  isLoading.value = true;
  try {
    const res = await uni.$API.lowEmission.getOrganizedTreeData({});
    rawGroups.value = normalizeGroups(extractArrayData(res));

    const validPointIds = new Set(
      rawGroups.value.flatMap(group =>
        group.points.map(point => String(point.id))
      )
    );
    selectedPointIds.value = selectedPointIds.value.filter(id =>
      validPointIds.has(String(id))
    );
  } catch (error) {
    rawGroups.value = [];
    selectedPointIds.value = [];
    console.error('[organized] get tree data failed:', error);
    showToast(ERROR_LOAD_TEXT);
  } finally {
    isLoading.value = false;
  }
};

// 事件处理
const handleGroupTabChange = (payload, index) => {
  activeGroupTab.value = resolveTabIndex(payload, index);
};

const handleTogglePoint = point => {
  const pointId = String(point?.id || '');
  if (!pointId) return;

  const index = selectedPointIds.value.findIndex(id => String(id) === pointId);
  if (index >= 0) {
    selectedPointIds.value.splice(index, 1);
    return;
  }

  selectedPointIds.value.push(pointId);
};

const clearSelected = () => {
  selectedPointIds.value = [];
};

// 基于已选点位构建趋势查询参数，按 tagCode 去重
const buildTrendParamList = () => {
  const map = new Map();

  selectedPoints.value.forEach(point => {
    const onOffTag = normalizeString(point.onOffTag);
    const powerTag = normalizeString(point.powerTag);

    if (onOffTag && !map.has(onOffTag)) {
      map.set(onOffTag, {
        name: point.pointName,
        tagCode: onOffTag,
        orgId: currentOrgId.value,
      });
    }

    if (powerTag && !map.has(powerTag)) {
      map.set(powerTag, {
        name: `${point.pointName}-电流`,
        tagCode: powerTag,
        orgId: currentOrgId.value,
      });
    }
  });

  return [...map.values()];
};

// 趋势图流程
const scheduleTrendChartResize = () => {
  setTimeout(() => {
    trendChartInstance?.resize?.();
  }, 80);
};

const getTrendChartOption = () => ({
  color: trendChartPayload.value.seriesData.map(item => item.color),
  tooltip: {
    trigger: 'axis',
    formatter: params => {
      if (!Array.isArray(params) || !params.length) return '';
      const value = Array.isArray(params[0].value)
        ? params[0].value[0]
        : params[0].axisValue;
      const title = formatDateTime(value);
      const lines = params.map(item => {
        const metric = Array.isArray(item.value) ? item.value[1] : item.value;
        return `${item.marker}${item.seriesName}: ${metric ?? '--'}`;
      });
      // #ifdef H5
      return `${title}<br/>${lines.join('<br/>')}`;
      // #endif
      // #ifndef H5
      return `${title}\n${lines.join('\n')}`;
      // #endif
    },
  },
  legend: {
    data: trendChartPayload.value.legendData,
    top: 0,
    type: 'scroll',
  },
  grid: {
    left: '3%',
    right: '4%',
    bottom: '8%',
    top: 36,
    containLabel: true,
  },
  xAxis: {
    type: 'time',
    boundaryGap: false,
    axisLabel: {
      hideOverlap: true,
    },
  },
  yAxis: {
    type: 'value',
    splitLine: {
      show: true,
    },
  },
  series: trendChartPayload.value.seriesData.map(item => ({
    name: item.name,
    type: 'line',
    smooth: true,
    showSymbol: false,
    data: item.data,
    itemStyle: {
      color: item.color,
    },
    lineStyle: {
      color: item.color,
      width: 2,
    },
  })),
});

const applyTrendChartOption = option => {
  if (!trendChartInstance) return;
  trendChartInstance.setOption(option, true);
  scheduleTrendChartResize();
};

const renderTrendChart = () => {
  if (!trendHasData.value) {
    trendChartInstance?.clear?.();
    return;
  }

  nextTick().then(() => {
    const chartRef = trendPopupRef.value?.getChartRef();
    if (!chartRef) return;

    const option = getTrendChartOption();
    chartRef.init(
      null,
      chart => {
        trendChartInstance = chart;
        applyTrendChartOption(option);
      },
      null,
      { locale: 'zh-CN' }
    );
  });
};

// 拉取趋势数据并驱动图表渲染
const fetchTrendData = async (paramList = buildTrendParamList()) => {
  if (!paramList.length) {
    trendSourceData.value = [];
    trendChartInstance?.clear?.();
    return;
  }

  trendLoading.value = true;
  try {
    const res = await uni.$API.lowEmission.getOrganizedTrendData({
      startTime: trendRange.start,
      endTime: trendRange.end,
      isSplit: false,
      realParamList: paramList,
    });

    trendSourceData.value = extractArrayData(res);
    renderTrendChart();
  } catch (error) {
    trendSourceData.value = [];
    trendChartInstance?.clear?.();
    console.error('[organized] get trend data failed:', error);
    showToast(TREND_ERROR_TEXT);
  } finally {
    trendLoading.value = false;
  }
};

const handleViewTrend = async () => {
  if (!selectedPoints.value.length) {
    showToast(NO_SELECTED_TEXT);
    return;
  }

  if (!currentOrgId.value) {
    showToast(MISSING_ORG_TEXT);
    return;
  }

  const paramList = buildTrendParamList();
  if (!paramList.length) {
    showToast(NO_TAG_TEXT);
    return;
  }

  showTrendPopup.value = true;
  await fetchTrendData(paramList);
};

const closeTrendPickers = () => {
  showTrendStartPicker.value = false;
  showTrendEndPicker.value = false;
};

const handleTrendPopupClose = () => {
  closeTrendPickers();
  scheduleTrendChartResize();
};

// 更新时间范围，并在弹窗打开时自动刷新趋势数据
const updateTrendRange = async (type, payload) => {
  const value = Number(payload?.value);
  if (!Number.isFinite(value)) return;

  if (type === 'start') {
    trendRange.start = value;
    if (trendRange.end < value) trendRange.end = value;
  } else {
    trendRange.end = value;
    if (trendRange.start > value) trendRange.start = value;
  }

  if (showTrendPopup.value) {
    await fetchTrendData();
  }
};

const handleTrendStartConfirm = async payload => {
  showTrendStartPicker.value = false;
  await updateTrendRange('start', payload);
};

const handleTrendEndConfirm = async payload => {
  showTrendEndPicker.value = false;
  await updateTrendRange('end', payload);
};

watch(
  filteredGroups,
  groups => {
    if (!groups.length) {
      activeGroupTab.value = 0;
      return;
    }

    if (activeGroupTab.value >= groups.length) {
      activeGroupTab.value = 0;
    }
  },
  { immediate: true }
);

// 生命周期
onLoad(() => {
  fetchTreeData();
});

onUnload(() => {
  trendChartInstance?.dispose?.();
  trendChartInstance = null;
});
</script>

<style lang="scss" scoped>
.organized-page {
  min-height: 100vh;
  background: #edf2f8;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
}

.toolbar {
  height: 88rpx;
  padding: 0 16rpx;
  background: #ffffff;
  border-bottom: 1rpx solid #e8eef5;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-sizing: border-box;
}

.toolbar-left {
  display: flex;
  align-items: center;
  min-width: 0;
}

.toolbar-title {
  color: #173152;
  font-size: 28rpx;
  font-weight: 600;
}

.toolbar-count {
  margin-left: 16rpx;
  color: #5b708a;
  font-size: 24rpx;
}

.toolbar-actions {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.toolbar-actions :deep(.u-button) {
  min-width: 150rpx;
  height: 58rpx;
}

.tabs-wrap {
  position: sticky;
  top: 0;
  z-index: 100;
}

.group-tabs {
  background: #ffffff;
  border-bottom: 1rpx solid #e8eef5;
}

.group-tabs :deep(.u-tabs) {
  width: 100%;
}

.group-tabs :deep(.u-tabs__wrapper__nav) {
  height: 72rpx;
  align-items: center;
}

.group-tabs :deep(.u-tabs__wrapper__nav__line) {
  bottom: 10rpx;
  border-radius: 4rpx;
}
</style>
