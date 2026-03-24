<template>
  <view class="unorganized-page">
    <u-navbar
      class="page-navbar"
      :title="NAVBAR_TITLE"
      left-icon="arrow-left"
      right-icon="list"
      title-color="#ffffff"
      left-icon-color="#ffffff"
      bg-color="#0d55d8"
      :auto-back="false"
      :fixed="false"
      :border="true"
      :safe-area-inset-top="true"
      @left-click="handleNavbarLeft"
      @right-click="handleNavbarRight"
    />

    <view class="workshop-tabs">
      <u-tabs
        :list="workshopTabList"
        :current="activeWorkshop"
        :scrollable="false"
        line-color="#0f56db"
        line-width="44rpx"
        line-height="4rpx"
        :active-style="{ color: '#0f56db', fontWeight: 600, fontSize: '30rpx' }"
        :inactive-style="{ color: '#37578d', fontSize: '30rpx' }"
        item-style="height:72rpx;padding:0;"
        @change="handleWorkshopChange"
      />
    </view>

    <view class="category-tabs">
      <u-tabs
        :list="categoryTabList"
        :current="activeCategory"
        :scrollable="true"
        line-color="#0f56db"
        line-width="44rpx"
        line-height="4rpx"
        :active-style="{ color: '#0f56db', fontWeight: 600, fontSize: '28rpx' }"
        :inactive-style="{
          color: '#0d3c69',
          fontWeight: 500,
          fontSize: '28rpx',
        }"
        item-style="height:64rpx;padding:0 24rpx;"
        @change="handleCategoryChange"
      />
    </view>

    <view class="sections-wrap">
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
          <view class="process-head">
            <text class="process-title">{{ section.title }}</text>
            <view class="trend-link-wrap" @click="handleViewTrend(section)">
              <text class="trend-link-text">{{ TREND_TEXT }}</text>
              <u-icon name="arrow-right" color="#90c860" size="12"></u-icon>
            </view>
          </view>

          <view class="process-body">
            <template
              v-for="(row, rowIndex) in section.rows"
              :key="`${section.id}-${rowIndex}`"
            >
              <u-row
                v-if="row.type === 'nodes'"
                class="node-row"
                justify="center"
                align="center"
              >
                <view
                  v-for="node in row.nodes"
                  :key="node.id"
                  class="node-card"
                >
                  <text class="node-name">{{ node.name }}</text>
                  <view class="node-metric">
                    <u-badge
                      :is-dot="true"
                      :bg-color="node.active ? '#10e562' : '#ffffff'"
                      custom-style="box-shadow: 0 0 5px;"
                    />
                    <text
                      class="metric-value"
                      :class="{ 'metric-value-active': node.active }"
                    >
                      {{ node.value }}
                    </text>
                  </view>
                </view>
              </u-row>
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
      <view v-if="isLoading" class="state-tip">{{ LOADING_TEXT }}</view>
      <view v-else-if="sections.length === 0" class="state-tip">{{
        EMPTY_TEXT
      }}</view>
    </view>
  </view>
</template>

<script setup>
import { computed, reactive, ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { DictUtils } from '@/common/utils';
import { userInfoStore } from '@/stores/user';

const NAVBAR_TITLE = '无组织排放图表';
const TREND_TEXT = '查看趋势';
const LOADING_TEXT = '加载中...';
const EMPTY_TEXT = '暂无数据';
const ERROR_LOAD_TEXT = '数据加载失败';
const MISSING_GROUP_TEXT = '分组ID不存在';
const MISSING_ORG_TEXT = '缺少组织信息';
const TREND_UPDATED_TEXT = '趋势数据已更新';
const TREND_ERROR_TEXT = '趋势数据加载失败';
const MENU_TEXT = '菜单';
const ALL_OPTION_NAME = '全部';

const userStore = userInfoStore();

const activeWorkshop = ref(0);
const activeCategory = ref(0);
const isLoading = ref(false);
const sections = ref([]);
const trendDataMap = ref({});

const workshopOptions = ref([{ id: '', name: ALL_OPTION_NAME }]);
const categoryOptions = ref([{ id: '', name: ALL_OPTION_NAME }]);

const search = reactive({
  belongWorkshopId: '',
  eqtAttributeOrName: ALL_OPTION_NAME,
});

const workshopTabList = computed(() =>
  workshopOptions.value.map(item => ({ name: item.name }))
);
const categoryTabList = computed(() =>
  categoryOptions.value.map(item => ({ name: item.name }))
);

const currentOrgId = computed(
  () =>
    userStore.userInfo?.currentOrgId ||
    userStore.userInfo?.orgId ||
    userStore.userInfo?.orgUnit?.id ||
    ''
);

const resolveTabIndex = (payload, index) => {
  if (typeof index === 'number') return index;
  if (typeof payload === 'number') return payload;
  if (payload && typeof payload.index === 'number') return payload.index;
  return 0;
};

const normalizeOption = item => {
  const rawName = item?.name ?? item?.label ?? item?.value ?? '';
  if (rawName === '' || rawName === null || rawName === undefined) {
    return null;
  }
  const rawId = item?.id ?? item?.key ?? item?.code ?? item?.value ?? '';
  return {
    id: String(rawId ?? ''),
    name: String(rawName),
  };
};

const buildOptions = (source = [], dedupeByName = false) => {
  const optionMap = new Map();
  source.forEach(item => {
    const option = normalizeOption(item);
    if (!option) return;
    if (option.id === '' && option.name === ALL_OPTION_NAME) return;
    const mapKey = dedupeByName ? option.name : `${option.id}::${option.name}`;
    if (!optionMap.has(mapKey)) {
      optionMap.set(mapKey, option);
    }
  });
  return [{ id: '', name: ALL_OPTION_NAME }, ...Array.from(optionMap.values())];
};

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

const formatMetricValue = value => {
  if (value === null || value === undefined || value === '') return '--';
  const num = Number(value);
  return Number.isFinite(num) ? num.toFixed(2) : String(value);
};

const isNodeActive = value => {
  const num = Number(value);
  return Number.isFinite(num) ? num !== 0 : Boolean(value);
};

const mapNode = (item, index) => ({
  id: String(item?.id ?? `${item?.groupId ?? 'group'}-${index}`),
  name: item?.eqtName || item?.name || '--',
  value: formatMetricValue(item?.powerTagValue),
  active: isNodeActive(item?.onOffTagValue),
});

const buildSections = list => {
  const source = Array.isArray(list) ? list : [];
  const mainList = source.filter(item => item?.isMain);

  return mainList.map((mainItem, mainIndex) => {
    const rawGroupId = mainItem?.groupId ?? mainItem?.id ?? mainIndex;
    const groupId = String(rawGroupId);
    const children = source.filter(
      item => !item?.isMain && String(item?.groupId ?? '') === groupId
    );

    const rows = [{ type: 'nodes', nodes: [mapNode(mainItem, 0)] }];

    if (children.length > 0) {
      rows.push({ type: 'connector' });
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

const mergeTabOptionsByListData = list => {
  const source = Array.isArray(list) ? list : [];

  const workshopFromList = source
    .map(item => ({
      id: item?.belongWorkshopId ?? '',
      name: item?.belongWorkshopName ?? item?.workshopName ?? '',
    }))
    .filter(item => item.name);

  if (workshopFromList.length > 0) {
    workshopOptions.value = buildOptions(
      [...workshopOptions.value, ...workshopFromList],
      false
    );
  }

  const categoryFromList = source
    .map(item => ({
      id:
        item?.eqtAttributeCode ??
        item?.eqtAttributeOrName ??
        item?.eqtAttribute ??
        '',
      name:
        item?.eqtAttributeOrName ??
        item?.eqtAttribute ??
        item?.eqtAttributeName ??
        '',
    }))
    .filter(item => item.name);

  if (categoryFromList.length > 0) {
    categoryOptions.value = buildOptions(
      [...categoryOptions.value, ...categoryFromList],
      true
    );
  }

  syncActiveTabIndex();
};

const initOptionsFromDict = () => {
  const workshopDict = DictUtils.getDictsByCategoryKey('workshop');
  const categoryDict = DictUtils.getDictsByCategoryKey('equipmentAttributes');
  workshopOptions.value = buildOptions(workshopDict, false);
  categoryOptions.value = buildOptions(categoryDict, true);
  syncActiveTabIndex();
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
    mergeTabOptionsByListData(list);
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

const handleWorkshopChange = (payload, index) => {
  const nextIndex = resolveTabIndex(payload, index);
  activeWorkshop.value = nextIndex;
  search.belongWorkshopId = workshopOptions.value[nextIndex]?.id ?? '';
  searchData();
};

const handleCategoryChange = (payload, index) => {
  const nextIndex = resolveTabIndex(payload, index);
  activeCategory.value = nextIndex;
  search.eqtAttributeOrName =
    categoryOptions.value[nextIndex]?.name ?? ALL_OPTION_NAME;
  searchData();
};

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

  const endTime = Date.now();
  const startTime = endTime - 2 * 60 * 60 * 1000;

  try {
    const res = await uni.$API.lowEmission.getUnorganizedEquipmentTrendData({
      orgId: currentOrgId.value,
      groupId: section.groupId,
      startTime,
      endTime,
    });

    trendDataMap.value[section.groupId] = extractArrayData(res);
    uni.showToast({
      title: TREND_UPDATED_TEXT,
      icon: 'none',
    });
  } catch (error) {
    console.error('[unorganized] get trend data failed:', error);
    uni.showToast({
      title: TREND_ERROR_TEXT,
      icon: 'none',
    });
  }
};

const handleNavbarLeft = () => {
  uni.navigateBack({
    fail: () => {},
  });
};

const handleNavbarRight = () => {
  uni.showToast({
    title: MENU_TEXT,
    icon: 'none',
  });
};

onLoad(() => {
  initOptionsFromDict();
  searchData();
});
</script>

<style lang="scss" scoped>
.unorganized-page {
  min-height: 100vh;
  background: #0b4d63;
  box-sizing: border-box;
}

.page-navbar {
  :deep(.u-navbar__content) {
    height: 74rpx !important;
    border-bottom: 1rpx solid rgba(255, 255, 255, 0.35);
  }

  :deep(.u-navbar__content__left),
  :deep(.u-navbar__content__right) {
    padding: 0 22rpx;
  }

  :deep(.u-navbar__content__title) {
    font-size: 38rpx;
    font-weight: 600;
    letter-spacing: 1rpx;
  }
}

.workshop-tabs {
  background: #ffffff;
  height: 72rpx;
  display: flex;
  align-items: center;
}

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

.category-tabs {
  background: #ffffff;
  border-bottom: 1rpx solid rgba(11, 74, 96, 0.2);
}

.category-tabs :deep(.u-tabs__wrapper__nav) {
  height: 64rpx;
  align-items: center;
}

.category-tabs :deep(.u-tabs__wrapper__nav__line) {
  bottom: 8rpx;
  border-radius: 4rpx;
}

.sections-wrap {
  padding: 14rpx 12rpx 0;
}

.state-tip {
  padding: 32rpx 0;
  color: #ddf2ff;
  font-size: 26rpx;
  text-align: center;
}

.process-card {
  border: 1rpx solid #149ac2;
  border-radius: 6rpx;
  background: #0d4a60;
  box-shadow: none !important;
  min-height: 375rpx;
}

.process-head {
  height: 64rpx;
  padding: 0 16rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.process-title {
  color: #19d74d;
  font-size: 26rpx;
  font-weight: 600;
}

.trend-link-wrap {
  display: flex;
  align-items: baseline;
  flex-shrink: 0;
}

.trend-link-text {
  color: #90c860;
  font-size: 22rpx;
  margin-right: 4rpx;
}

.process-body {
  padding: 16rpx 14rpx 20rpx;
  border-top: 1rpx solid rgba(20, 154, 194, 0.35);
  display: flex;
  flex-direction: column;
  min-height: 300rpx;
}

/* 当只有一排 u-row 时，让其垂直居中 */
.process-body > .node-row:only-child {
  flex: 1;
  align-items: center;
  justify-content: center;
}

.node-row {
  width: 100%;
  gap: 10px;
}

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

.node-name {
  color: #ddf2ff;
  font-size: 20rpx;
  text-align: center;
  line-height: 1.35;
}

.node-metric {
  margin-top: 8rpx;
  display: flex;
  align-items: baseline;
}

.metric-value {
  color: #ffffff;
  font-size: 27rpx;
  font-weight: 500;
  line-height: 1;
  margin-left: 15rpx;
}

.metric-value-active {
  color: #18e75d;
}

.node-connector-wrap {
  width: 100%;
  display: flex;
  justify-content: center;
  margin: 10rpx auto;
}

.bottom-bar {
  :deep(.u-tabbar__content) {
    box-shadow: 0 -6rpx 20rpx rgba(0, 0, 0, 0.12);
  }

  :deep(.u-tabbar-item__text) {
    font-size: 22rpx;
    margin-top: 8rpx;
  }
}
</style>

