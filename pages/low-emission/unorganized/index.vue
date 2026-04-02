<template>
  <!-- 非组织设备页面主容器 -->
  <view class="unorganized-page">
    <view class="tabs-wrap">
      <!-- 车间选择标签栏 -->
      <view class="workshop-tabs">
        <u-tabs
          :list="workshopTabList"
          :current="activeWorkshop"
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
          @change="handleWorkshopChange"
        />
      </view>

      <!-- 设备类别选择标签栏 -->
      <view class="category-tabs">
        <u-tabs
          :list="categoryTabList"
          :current="activeCategory"
          :scrollable="true"
          line-color="#0f56db"
          line-width="44rpx"
          line-height="4rpx"
          :active-style="{
            color: '#0f56db',
            fontWeight: 600,
            fontSize: '28rpx',
          }"
          :inactive-style="{
            color: '#0d3c69',
            fontWeight: 500,
            fontSize: '28rpx',
          }"
          item-style="height:64rpx;padding:0 24rpx;"
          @change="handleCategoryChange"
        /> </view
    ></view>

    <!-- 设备组数据展示区域 -->
    <view class="sections-wrap">
      <!-- 设备组卡片 -->
      <u-card
        v-for="section in sections"
        :key="section.id"
        class="process-card"
        :show-head="false"
        :show-foot="false"
        :border="false"
        margin="0 0 16rpx 0"
        padding-body="0"
      >
        <template #body>
          <!-- 设备组头部 -->
          <view class="process-head">
            <text class="process-title">{{ section.title }}</text>
            <!-- 设备组标题 -->
            <!-- 查看趋势链接 -->
            <view class="trend-link-wrap" @click="handleViewTrend(section)">
              <text class="trend-link-text">{{ TREND_TEXT }}</text>
              <u-icon name="arrow-right" color="#90c860" size="12"></u-icon>
            </view>
          </view>

          <!-- 设备组主体 -->
          <view class="process-body">
            <template
              v-for="(row, rowIndex) in section.rows"
              :key="`${section.id}-${rowIndex}`"
            >
              <!-- 设备节点行 -->
              <u-row
                v-if="row.type === 'nodes'"
                class="node-row"
                justify="center"
                align="center"
              >
                <!-- 设备节点卡片 -->
                <view
                  v-for="node in row.nodes"
                  :key="node.id"
                  class="node-card"
                >
                  <text class="node-name">{{ node.name }}</text>
                  <!-- 设备名称 -->
                  <!-- 设备指标 -->
                  <view class="node-metric">
                    <!-- 状态指示器 -->
                    <u-badge
                      :is-dot="true"
                      :bg-color="node.active ? '#10e562' : '#ffffff'"
                      custom-style="box-shadow: 0 0 5px;"
                    />
                    <!-- 指标值 -->
                    <text
                      class="metric-value"
                      :class="{ 'metric-value-active': !isNaN(node.value) }"
                    >
                      {{ node.value }}
                    </text>
                  </view>
                </view>
              </u-row>
              <!-- 节点连接线 -->
              <view v-else class="node-connector-wrap">
                <u-line
                  direction="col"
                  length="42rpx"
                  color="rgba(33, 177, 219, 0.85)"
                ></u-line>
              </view>
            </template>
          </view>
        </template>
      </u-card>
      <!-- 加载状态提示 -->
      <view v-if="isLoading" class="state-tip">{{ LOADING_TEXT }}</view>
      <!-- 无数据状态提示 -->
      <view v-else-if="sections.length === 0" class="state-tip">{{
        EMPTY_TEXT
      }}</view>
    </view>

    <!-- 趋势数据弹窗 -->
    <u-popup
      v-model:show="showTrendPopup"
      mode="center"
      :round="16"
      :close-on-click-overlay="true"
      closeable
      bg-color="#ffffff"
      @close="handleTrendPopupClose"
    >
      <view class="trend-popup">
        <view class="trend-popup-title">{{ TREND_POPUP_TITLE }}</view>
        <!-- 弹窗标题 -->
        <!-- 时间范围选择 -->
        <view class="trend-time-range">
          <!-- 开始时间选择 -->
          <view class="trend-time-item" @click="showTrendStartPicker = true">
            <text class="trend-time-label">{{ START_TIME_TEXT }}</text>
            <text class="trend-time-value">{{ trendStartText }}</text>
          </view>
          <text class="trend-time-separator">-</text>
          <!-- 结束时间选择 -->
          <view class="trend-time-item" @click="showTrendEndPicker = true">
            <text class="trend-time-label">{{ END_TIME_TEXT }}</text>
            <text class="trend-time-value">{{ trendEndText }}</text>
          </view>
        </view>
        <!-- 趋势图表区域 -->
        <view class="trend-chart-area">
          <!-- 加载状态 -->
          <view v-if="trendLoading" class="trend-state-tip">{{
            LOADING_TEXT
          }}</view>
          <!-- 无数据状态 -->
          <view v-else-if="!trendHasData" class="trend-state-tip">{{
            EMPTY_TEXT
          }}</view>
          <!-- 图表 -->
          <l-echart
            v-if="trendHasData"
            ref="trendChartRef"
            class="trend-echart"
          />
        </view>
      </view>
    </u-popup>

    <!-- 开始时间选择器 -->
    <u-datetime-picker
      :show="showTrendStartPicker"
      mode="datetime"
      :model-value="trendRange.start"
      @confirm="handleTrendStartConfirm"
      @cancel="showTrendStartPicker = false"
      @close="showTrendStartPicker = false"
    />

    <!-- 结束时间选择器 -->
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
import { computed, nextTick, reactive, ref } from 'vue';
import { onLoad, onUnload } from '@dcloudio/uni-app';
import { DictUtils, formatDateTime } from '@/common/utils';
import { userInfoStore } from '@/stores/user';

// 常量定义
const TREND_TEXT = '查看趋势';
const TREND_POPUP_TITLE = '趋势数据展示';
const START_TIME_TEXT = '开始';
const END_TIME_TEXT = '结束';
const LOADING_TEXT = '加载中...';
const EMPTY_TEXT = '暂无数据';
const ERROR_LOAD_TEXT = '数据加载失败';
const MISSING_GROUP_TEXT = '分组ID不存在';
const MISSING_ORG_TEXT = '缺少组织信息';
const TREND_ERROR_TEXT = '趋势数据加载失败';
// 定义"全部"选项的名称常量
const ALL_OPTION_NAME = '全部';

// 趋势图表颜色配置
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

// 用户信息存储
const userStore = userInfoStore();

// 创建"全部"选项对象的函数
const createAllOption = () => ({ id: '', name: ALL_OPTION_NAME });

// 响应式数据
const activeWorkshop = ref(0); // 当前选中的车间索引
const activeCategory = ref(0); // 当前选中的类别索引
const isLoading = ref(false); // 数据加载状态
const sections = ref([]); // 设备组数据

// 趋势相关数据
const trendDataMap = ref({}); // 趋势数据映射，按groupId存储
const showTrendPopup = ref(false); // 趋势弹窗显示状态
const trendLoading = ref(false); // 趋势数据加载状态
const trendGroupId = ref(''); // 当前趋势查询的分组ID
const showTrendStartPicker = ref(false); // 开始时间选择器显示状态
const showTrendEndPicker = ref(false); // 结束时间选择器显示状态
const trendChartRef = ref(null); // 趋势图表引用
let trendChartInstance = null; // 趋势图表实例

// 趋势查询时间范围
const trendRange = reactive({
  // 默认查询范围：最近2小时
  start: Date.now() - 2 * 60 * 60 * 1000,
  end: Date.now(),
});

// 选项数据
const workshopOptions = ref([createAllOption()]); // 车间选项列表，初始包含"全部"选项
const categoryOptions = ref([createAllOption()]); // 类别选项列表，初始包含"全部"选项

// 搜索条件对象
const search = reactive({
  belongWorkshopId: '', // 所属车间ID
  eqtAttributeOrName: ALL_OPTION_NAME, // 设备属性或名称，默认值为"全部"
});

// 计算属性
// 车间标签列表，用于u-tabs组件
const workshopTabList = computed(() =>
  workshopOptions.value.map(item => ({ name: item.name }))
);
// 类别标签列表，用于u-tabs组件
const categoryTabList = computed(() =>
  categoryOptions.value.map(item => ({ name: item.name }))
);

// 当前组织ID，从用户信息中获取，优先级为currentOrgId > orgId > orgUnit.id
const currentOrgId = computed(
  () =>
    userStore.userInfo?.currentOrgId ||
    userStore.userInfo?.orgId ||
    userStore.userInfo?.orgUnit?.id ||
    ''
);

// 格式化后的趋势开始时间
const trendStartText = computed(() => formatDateTime(trendRange.start));
// 格式化后的趋势结束时间
const trendEndText = computed(() => formatDateTime(trendRange.end));
// 当前趋势分组的数据源
const trendSourceData = computed(
  () => trendDataMap.value[trendGroupId.value] || []
);

// 趋势图表数据处理
const trendChartPayload = computed(() => {
  const legendData = []; // 图例数据
  const seriesData = []; // 系列数据

  trendSourceData.value.forEach((device, index) => {
    // 处理数据点，确保格式正确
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

// 判断是否有趋势数据
const trendHasData = computed(
  () => trendChartPayload.value.seriesData.length > 0
);

// 获取趋势图表配置
const getTrendChartOption = () => ({
  color: trendChartPayload.value.seriesData.map(item => item.color),
  tooltip: {
    trigger: 'axis',
    formatter: params => {
      if (!Array.isArray(params) || !params.length) return '';
      const title = formatDateTime(params[0].value?.[0] || params[0].axisValue);
      const lines = params.map(item => {
        const value = Array.isArray(item.value) ? item.value[1] : item.value;
        return `${item.marker}${item.seriesName}: ${value ?? '--'}`;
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

// 调度趋势图表 resize
const scheduleTrendChartResize = () => {
  setTimeout(() => {
    trendChartInstance?.resize?.();
  }, 80);
};

// 应用趋势图表配置
const applyTrendChartOption = option => {
  if (!trendChartInstance) return;
  trendChartInstance.setOption(option, true);
  scheduleTrendChartResize();
};

// 渲染趋势图表
const renderTrendChart = async () => {
  if (!trendHasData.value) {
    trendChartInstance?.clear?.();
    return;
  }

  await nextTick();
  if (!trendChartRef.value) return;

  const option = getTrendChartOption();

  trendChartRef.value.init(
    null,
    chart => {
      trendChartInstance = chart;
      applyTrendChartOption(option);
    },
    null,
    { locale: 'zh-CN' }
  );
};

// 解析标签索引
const resolveTabIndex = (payload, index) => {
  if (typeof index === 'number') return index;
  if (typeof payload === 'number') return payload;
  if (payload && typeof payload.index === 'number') return payload.index;
  return 0;
};

// 构建选项列表
const buildOptions = (source = []) => {
  return [
    createAllOption(),
    ...source.map(item => {
      return { id: item.key, name: item.internationalKey };
    }),
  ];
};

// 同步激活标签索引
const syncActiveTabIndex = () => {
  const workshopIndex = workshopOptions.value.findIndex(
    item => String(item.id) === String(search.belongWorkshopId)
  );
  activeWorkshop.value = workshopIndex >= 0 ? workshopIndex : 0;

  const categoryIndex = categoryOptions.value.findIndex(
    item => item.name === search.eqtAttributeOrName
  );
  activeCategory.value = categoryIndex >= 0 ? categoryIndex : 0;
};

// 格式化指标值
const formatMetricValue = value => {
  if (value === null || value === undefined || value === '') return '--';
  const num = Number(value);
  return Number.isFinite(num) ? num.toFixed(2) : String(value);
};

// 判断节点是否激活
const isNodeActive = value => {
  const num = Number(value);
  return Number.isFinite(num) ? num !== 0 : Boolean(value);
};

// 映射节点数据
const mapNode = (item, index) => ({
  id: String(item?.id ?? `${item?.groupId ?? 'group'}-${index}`),
  name: item?.eqtName || item?.name || '--',
  value: formatMetricValue(item?.powerTagValue),
  active: isNodeActive(item?.onOffTagValue),
});

// 构建设备组数据
const buildSections = list => {
  const source = Array.isArray(list) ? list : [];

  // 构建子设备映射，按groupId分组
  const childrenByGroup = source.reduce((map, item) => {
    if (item?.isMain) return map; // 跳过主设备

    const groupId = String(item?.groupId ?? '');
    if (!groupId) return map;

    if (!map.has(groupId)) {
      map.set(groupId, []);
    }
    map.get(groupId).push(item);
    return map;
  }, new Map());

  // 构建设备组
  return source
    .filter(item => item?.isMain) // 只处理主设备
    .map((mainItem, mainIndex) => {
      const rawGroupId = mainItem?.groupId ?? mainItem?.id ?? mainIndex;
      const groupId = String(rawGroupId);
      const children = childrenByGroup.get(groupId) || [];

      // 构建设备组行数据
      const rows = [{ type: 'nodes', nodes: [mapNode(mainItem, 0)] }];
      if (children.length > 0) {
        rows.push({ type: 'connector' }); // 添加连接线
        rows.push({
          type: 'nodes',
          nodes: children.map((child, childIndex) =>
            mapNode(child, childIndex + 1)
          ),
        });
      }

      return {
        id: `section-${groupId}`,
        groupId,
        title:
          mainItem?.groupId ||
          mainItem?.groupName ||
          mainItem?.eqtGroupName ||
          mainItem?.eqtName ||
          '--',
        rows,
      };
    });
};

// 从字典初始化选项
const initOptionsFromDict = () => {
  const workshopDict = DictUtils.getDictsByCategoryKey('workshop');
  const categoryDict = DictUtils.getDictsByCategoryKey('equipmentAttributes');
  workshopOptions.value = buildOptions(workshopDict, false);
  categoryOptions.value = buildOptions(categoryDict, true);
  syncActiveTabIndex();
};

// 提取数组数据
const extractArrayData = data => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.data?.records)) return data.data.records;
  if (Array.isArray(data?.data?.list)) return data.data.list;
  if (Array.isArray(data?.records)) return data.records;
  if (Array.isArray(data?.list)) return data.list;
  return [];
};

// 搜索数据
const searchData = async () => {
  isLoading.value = true;

  try {
    const res = await uni.$API.lowEmission.getUnorganizedEquipmentList({
      page: 1,
      size: 10000,
      belongWorkshopId: search.belongWorkshopId,
      eqtAttributeOrName:
        search.eqtAttributeOrName === ALL_OPTION_NAME
          ? ''
          : search.eqtAttributeOrName,
    });

    const list = extractArrayData(res);
    sections.value = buildSections(list);
  } catch (error) {
    sections.value = [];
    console.error('[unorganized] get equipment list failed:', error);
    uni.showToast({
      title: ERROR_LOAD_TEXT,
      icon: 'none',
    });
  } finally {
    isLoading.value = false;
  }
};

// 获取趋势数据
const fetchTrendData = async () => {
  if (!trendGroupId.value) return;

  trendLoading.value = true;
  try {
    const res = await uni.$API.lowEmission.getUnorganizedEquipmentTrendData({
      orgId: currentOrgId.value,
      groupId: trendGroupId.value,
      startTime: trendRange.start,
      endTime: trendRange.end,
    });

    trendDataMap.value[trendGroupId.value] = extractArrayData(res);
    await renderTrendChart();
  } catch (error) {
    console.error('[unorganized] get trend data failed:', error);
    uni.showToast({
      title: TREND_ERROR_TEXT,
      icon: 'none',
    });
  } finally {
    trendLoading.value = false;
  }
};

// 处理车间切换
const handleWorkshopChange = (payload, index) => {
  const nextIndex = resolveTabIndex(payload, index);
  activeWorkshop.value = nextIndex;
  search.belongWorkshopId = workshopOptions.value[nextIndex]?.id ?? '';
  searchData();
};

// 处理类别切换
const handleCategoryChange = (payload, index) => {
  const nextIndex = resolveTabIndex(payload, index);
  activeCategory.value = nextIndex;
  search.eqtAttributeOrName =
    categoryOptions.value[nextIndex]?.name ?? ALL_OPTION_NAME;
  searchData();
};

// 处理查看趋势
const handleViewTrend = async section => {
  if (!section?.groupId) {
    uni.showToast({
      title: MISSING_GROUP_TEXT,
      icon: 'none',
    });
    return;
  }

  if (!currentOrgId.value) {
    uni.showToast({
      title: MISSING_ORG_TEXT,
      icon: 'none',
    });
    return;
  }

  trendGroupId.value = String(section.groupId);
  showTrendPopup.value = true;
  await fetchTrendData();
};

// 关闭趋势时间选择器
const closeTrendPickers = () => {
  showTrendStartPicker.value = false;
  showTrendEndPicker.value = false;
};

// 处理趋势弹窗关闭
const handleTrendPopupClose = () => {
  closeTrendPickers();
  trendChartInstance?.resize?.();
};

// 更新趋势时间范围
const updateTrendRange = async (type, payload) => {
  const value = Number(payload?.value);
  if (!Number.isFinite(value)) return;

  if (type === 'start') {
    trendRange.start = value;
    if (trendRange.end < value) {
      trendRange.end = value;
    }
  } else {
    trendRange.end = value;
    if (trendRange.start > value) {
      trendRange.start = value;
    }
  }

  await fetchTrendData();
};

// 处理开始时间确认
const handleTrendStartConfirm = async payload => {
  showTrendStartPicker.value = false;
  await updateTrendRange('start', payload);
};

// 处理结束时间确认
const handleTrendEndConfirm = async payload => {
  showTrendEndPicker.value = false;
  await updateTrendRange('end', payload);
};

// 页面加载时初始化
onLoad(() => {
  initOptionsFromDict();
  searchData();
});

// 页面卸载时清理
onUnload(() => {
  trendChartInstance?.dispose?.();
  trendChartInstance = null;
});
</script>

<style lang="scss" scoped>
/* 非组织设备页面主容器 */
.unorganized-page {
  min-height: 100vh;
  background: #0b4d63;
  box-sizing: border-box;
}

/* 车间标签栏样式 */
.workshop-tabs {
  background: #ffffff;
  height: 72rpx;
  display: flex;
  align-items: center;
}

.tabs-wrap {
  position: sticky;
  top: 0;
  z-index: 100;
}

/* 车间标签栏内部样式调整 */
.workshop-tabs :deep(.u-tabs) {
  width: 100%;
}

.workshop-tabs :deep(.u-tabs__wrapper__nav) {
  height: 72rpx;
  align-items: center;
}

.workshop-tabs :deep(.u-tabs__wrapper__nav__line) {
  bottom: 10rpx;
  border-radius: 4rpx;
}

/* 类别标签栏样式 */
.category-tabs {
  background: #ffffff;
  border-bottom: 1rpx solid rgba(11, 74, 96, 0.2);
}

/* 类别标签栏内部样式调整 */
.category-tabs :deep(.u-tabs__wrapper__nav) {
  height: 64rpx;
  align-items: center;
}

.category-tabs :deep(.u-tabs__wrapper__nav__line) {
  bottom: 8rpx;
  border-radius: 4rpx;
}

/* 设备组数据展示区域 */
.sections-wrap {
  padding: 14rpx 12rpx 0;
}

/* 状态提示文本 */
.state-tip {
  padding: 32rpx 0;
  color: #ddf2ff;
  font-size: 26rpx;
  text-align: center;
}

/* 趋势弹窗样式 */
.trend-popup {
  width: 680rpx;
  max-width: calc(100vw - 80rpx);
  padding: 24rpx;
  box-sizing: border-box;
}

/* 趋势弹窗标题 */
.trend-popup-title {
  color: #173152;
  font-size: 30rpx;
  font-weight: 600;
}

/* 时间范围选择区域 */
.trend-time-range {
  margin-top: 18rpx;
  margin-bottom: 16rpx;
  display: flex;
  align-items: center;
}

/* 时间选择项 */
.trend-time-item {
  flex: 1;
  padding: 12rpx 14rpx;
  border-radius: 8rpx;
  border: 1rpx solid #d8e6f3;
  background: #f7fbff;
  box-sizing: border-box;
}

/* 时间标签 */
.trend-time-label {
  display: block;
  color: #627893;
  font-size: 20rpx;
  line-height: 1.2;
}

/* 时间值 */
.trend-time-value {
  display: block;
  margin-top: 8rpx;
  color: #1c3652;
  font-size: 22rpx;
  line-height: 1.25;
}

/* 时间分隔符 */
.trend-time-separator {
  width: 36rpx;
  text-align: center;
  color: #5f7894;
}

/* 趋势图表区域 */
.trend-chart-area {
  height: 500rpx;
  border: 1rpx solid #d8e6f3;
  border-radius: 8rpx;
  background: #ffffff;
  overflow: hidden;
}

/* 趋势图表 */
.trend-echart {
  width: 100%;
  height: 100%;
}

/* 趋势图表状态提示 */
.trend-state-tip {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #6c7f94;
  font-size: 24rpx;
}

/* 设备组卡片 */
.process-card {
  border: 1rpx solid #149ac2;
  border-radius: 6rpx;
  background: #0d4a60;
  box-shadow: none !important;
  min-height: 375rpx;
}

/* 设备组卡片头部 */
.process-head {
  height: 64rpx;
  padding: 0 16rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

/* 设备组标题 */
.process-title {
  color: #19d74d;
  font-size: 26rpx;
  font-weight: 600;
}

/* 趋势链接容器 */
.trend-link-wrap {
  display: flex;
  align-items: baseline;
  flex-shrink: 0;
}

/* 趋势链接文本 */
.trend-link-text {
  color: #90c860;
  font-size: 22rpx;
  margin-right: 4rpx;
}

/* 设备组卡片主体 */
.process-body {
  padding: 16rpx 14rpx 20rpx;
  border-top: 1rpx solid rgba(20, 154, 194, 0.35);
  display: flex;
  flex-direction: column;
  min-height: 300rpx;
}

/* 当只有一行设备节点时，保持垂直居中 */
.process-body > .node-row:only-child {
  flex: 1;
  align-items: center;
  justify-content: center;
}

/* 设备节点行 */
.node-row {
  width: 100%;
  gap: 10px;
}

/* 设备节点卡片 */
.node-card {
  width: 206rpx;
  min-height: 106rpx;
  border: 1rpx solid #239ab7;
  border-radius: 8rpx;
  background: linear-gradient(180deg, #1b6881 0%, #145a72 100%);
  box-shadow: inset 0 0 10rpx rgba(20, 164, 206, 0.35);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  padding: 8rpx;
}

/* 设备名称 */
.node-name {
  color: #ddf2ff;
  font-size: 20rpx;
  text-align: center;
  line-height: 1.35;
}

/* 设备指标容器 */
.node-metric {
  margin-top: 8rpx;
  display: flex;
  align-items: baseline;
}

/* 指标值 */
.metric-value {
  color: #ffffff;
  font-size: 27rpx;
  font-weight: 500;
  line-height: 1;
  margin-left: 15rpx;
}

/* 激活状态的指标值 */
.metric-value-active {
  color: #18e75d;
}

/* 节点连接线容器 */
.node-connector-wrap {
  width: 100%;
  display: flex;
  justify-content: center;
  margin: 10rpx auto;
}
</style>
