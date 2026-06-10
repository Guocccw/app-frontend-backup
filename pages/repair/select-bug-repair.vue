<template>
  <view class="sbr-page">
    <custom-nav-bar
      :title="$t('device.repairTaskBugNo')"
      :show-back="true"
      bg-color="#ffffff"
      :blur="false"
    />

    <view class="sbr-search-wrap">
      <view class="sbr-search">
        <u-icon name="search" size="32rpx" color="#999999" />
        <input
          v-model="keyword"
          class="sbr-search-input"
          type="text"
          :placeholder="$t('device.repairTaskBugNoSearchPh')"
          placeholder-class="sbr-search-ph"
          confirm-type="search"
          @confirm="loadList"
          @input="onSearchInput"
        />
      </view>
    </view>

    <scroll-view
      class="sbr-list"
      scroll-y
      :show-scrollbar="false"
      :lower-threshold="120"
      refresher-enabled
      :refresher-triggered="isRefreshing"
      @refresherrefresh="onRefresh"
      @refresherrestore="onRefreshRestore"
      @scrolltolower="loadMore"
    >
      <view v-if="listLoading && !list.length" class="sbr-empty">{{
        $t('common.loading')
      }}</view>
      <view v-else-if="!list.length" class="sbr-empty">{{
        $t('device.repairTaskBugNoEmpty')
      }}</view>

      <template v-else>
        <view
          class="sbr-card"
          v-for="item in list"
          :key="item.id"
          hover-class="sbr-card--hover"
          :hover-stay-time="100"
          @click="onSelectItem(item)"
        >
          <view class="sbr-card-head">
            <text class="sbr-card-code">{{ item.displayCode }}</text>
            <view v-if="item.statusLabel" class="sbr-tag">
              <text class="sbr-tag-txt">{{ item.statusLabel }}</text>
            </view>
          </view>
          <view class="sbr-card-row">
            <text class="sbr-row-label">{{
              $t('device.repairTaskBugNoFieldDevice')
            }}</text>
            <text class="sbr-row-value">{{ item.equipmentLabel }}</text>
          </view>
          <view class="sbr-card-row">
            <text class="sbr-row-label">{{
              $t('device.repairTaskBugNoFieldFindTime')
            }}</text>
            <text class="sbr-row-value">{{ item.findDateLabel }}</text>
          </view>
          <view class="sbr-card-row">
            <text class="sbr-row-label">{{
              $t('device.repairTaskBugNoFieldFinder')
            }}</text>
            <text class="sbr-row-value">{{ item.finderName }}</text>
          </view>
          <view class="sbr-card-row">
            <text class="sbr-row-label">{{
              $t('device.repairTaskBugNoFieldSymptom')
            }}</text>
            <text class="sbr-row-value sbr-row-value--desc">{{
              item.symptom
            }}</text>
          </view>
        </view>

        <view v-if="list.length" class="sbr-load-more">
          <text v-if="noMore" class="sbr-load-more-txt">{{
            $t('device.repairTaskBugNoNoMore')
          }}</text>
          <text v-else-if="loadMoreLoading" class="sbr-load-more-txt">{{
            $t('common.loading')
          }}</text>
        </view>
      </template>

      <view class="sbr-list-bottom" />
    </scroll-view>
  </view>
</template>

<script setup>
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user';

const { t: $t } = useI18n();

// 与维修任务新增页约定：选择结果写入本地缓存后 navigateBack
const SELECTION_KEY = 'repairTaskBugReportSelection';

const userStore = userInfoStore();
const pageSize = 10;

const keyword = ref('');
const list = ref([]);
const currentPage = ref(0);
const noMore = ref(false);
const listLoading = ref(false);
const loadMoreLoading = ref(false);
const isRefreshing = ref(false);
const selectedId = ref('');
const orgId = ref('');

let searchTimer = null;

/** 隐患单状态码 -> 展示文案（与隐患列表页一致） */
const BUG_REPORT_STATUS_LABEL = {
  DAISHENHE: $t('device.hazardStatusPendingAudit'),
  XINJIAN: $t('device.hazardStatusNew'),
  TUIHUI: $t('device.hazardStatusReturned'),
  YICHULI: $t('device.taskStatProcessed'),
  YIYANSHOU: $t('device.repairStatusAccepted'),
  YISHENHE: $t('device.hazardStatusInProgress'),
};

const resolveOrgId = () => {
  const info = userStore.userInfo || {};
  return (
    info.currentOrgId ||
    info.orgId ||
    info.orgUnit?.id ||
    info.orgUnit?.orgId ||
    ''
  );
};

const normalizeStatusCode = status =>
  status ? String(status).toUpperCase() : '';

const getStatusLabel = item => {
  const processLabel = item?.bugProcess?.businessStatus;
  if (processLabel) {
    return processLabel;
  }
  const code = normalizeStatusCode(item?.status);
  return BUG_REPORT_STATUS_LABEL[code] || item?.status || '';
};

const formatFindDate = value => {
  if (!value) {
    return '--';
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return `${value}`;
  }
  const pad = num => String(num).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

const formatEquipmentLabel = equipment => {
  const code = equipment?.code || '';
  const name = equipment?.name || '';
  if (code && name) {
    return `[${code}] ${name}`;
  }
  return code || name || '--';
};

const formatBugReportCode = item => {
  return item?.code || item?.exceptionFaultCode || item?.id || '--';
};

const normalizeItem = row => {
  const equipment = row?.equipment || {};
  const finderName =
    row?.finderAccount?.personName ||
    row?.submitAccount?.personName ||
    row?.finderName ||
    '--';
  return {
    ...row,
    displayCode: formatBugReportCode(row),
    statusLabel: getStatusLabel(row),
    equipmentLabel: formatEquipmentLabel(equipment),
    findDateLabel: formatFindDate(
      row?.findDate || row?.reportTime || row?.createdDate
    ),
    finderName,
    symptom: row?.description || row?.bugDesc || row?.remark || '--',
  };
};

const parseBugReportRows = res => {
  if (Array.isArray(res?.data)) {
    return res.data;
  }
  if (Array.isArray(res?.data?.content)) {
    return res.data.content;
  }
  return [];
};

const buildListParams = () => {
  const children = [
    {
      property: 'orgId',
      value: [orgId.value],
      operator: 'EQ',
      connect: 'SINGLE',
      children: null,
    },
    {
      property: 'isDelete',
      value: [false],
      operator: 'EQ',
      connect: 'SINGLE',
      children: null,
    },
    {
      property: 'status',
      value: ['YISHENHE'],
      operator: 'EQ',
      connect: 'SINGLE',
      children: null,
    },
    {
      property: 'processMode',
      value: ['LIERUJIHUA'],
      operator: 'EQ',
      connect: 'SINGLE',
      children: null,
    },
    {
      property: 'inspectPlan',
      value: [],
      operator: 'IS_NULL',
      connect: 'SINGLE',
      children: null,
    },
  ];
  const kw = keyword.value.trim();
  if (kw) {
    children.push({
      property: null,
      value: null,
      type: null,
      operator: null,
      connect: 'OR',
      children: [
        {
          property: 'equipment.code',
          value: [kw],
          operator: 'LIKE',
          connect: 'SINGLE',
          children: null,
        },
        {
          property: 'equipment.name',
          value: [kw],
          operator: 'LIKE',
          connect: 'SINGLE',
          children: null,
        },
        {
          property: 'code',
          value: [kw],
          operator: 'LIKE',
          connect: 'SINGLE',
          children: null,
        },
      ],
    });
  }
  return {
    page: {
      orders: [{ property: 'code', direction: 'DESC' }],
      page: currentPage.value,
      size: pageSize,
    },
    condition: {
      property: null,
      value: null,
      type: null,
      operator: null,
      connect: 'AND',
      children,
    },
    addition: {},
  };
};

const fetchList = async (isRefresh = false) => {
  if (!orgId.value) {
    uni.showToast({ title: $t('device.repairTaskOrgMissing'), icon: 'none' });
    return;
  }
  if (isRefresh) {
    currentPage.value = 0;
    noMore.value = false;
  } else if (noMore.value || loadMoreLoading.value || listLoading.value) {
    return;
  }

  if (isRefresh) {
    listLoading.value = !isRefreshing.value;
  } else {
    loadMoreLoading.value = true;
  }

  try {
    const res = await API.shiftHandover.getBugReports(buildListParams());
    const rows = parseBugReportRows(res).map(normalizeItem);
    if (isRefresh || currentPage.value === 0) {
      list.value = rows;
    } else {
      list.value = [...list.value, ...rows];
    }
    const pageable = res.pageable || {};
    const totalPages = pageable.totalPages ?? 0;
    noMore.value =
      pageable.last === true ||
      rows.length < pageSize ||
      (totalPages > 0 && currentPage.value >= totalPages - 1);
    if (Number.isFinite(Number(pageable.number))) {
      currentPage.value = Number(pageable.number) + 1;
    } else if (rows.length >= pageSize) {
      currentPage.value += 1;
    }
  } catch (error) {
    console.error('[选择隐患单号] 加载失败:', error);
    if (isRefresh) {
      list.value = [];
      noMore.value = true;
    }
    uni.showToast({
      title: $t('device.repairTaskBugNoLoadFail'),
      icon: 'none',
    });
  } finally {
    listLoading.value = false;
    loadMoreLoading.value = false;
  }
};

const loadList = () => fetchList(true);

const onRefresh = async () => {
  isRefreshing.value = true;
  try {
    await fetchList(true);
  } finally {
    isRefreshing.value = false;
  }
};

const onRefreshRestore = () => {
  isRefreshing.value = false;
};

const loadMore = async () => {
  if (noMore.value || loadMoreLoading.value || listLoading.value) {
    return;
  }
  await fetchList(false);
};

const onSearchInput = () => {
  if (searchTimer) {
    clearTimeout(searchTimer);
  }
  searchTimer = setTimeout(() => {
    loadList();
  }, 300);
};

const onSelectItem = item => {
  selectedId.value = item.id;
  uni.setStorageSync(SELECTION_KEY, {
    item,
    label: item.displayCode,
    time: Date.now(),
  });
  uni.navigateBack();
};

function initSelectBugRepairPage(options) {
  orgId.value = options?.orgId || resolveOrgId();
  selectedId.value = options?.selectedId || '';
  if (!orgId.value) {
    uni.showToast({ title: $t('device.repairTaskOrgMissing'), icon: 'none' });
    return;
  }
  fetchList(true);
}

selectBugRepairPageApi.initSelectBugRepairPage = initSelectBugRepairPage;
</script>

<script>
/** script setup 与选项式生命周期作用域隔离，通过桥接对象注册页面回调 */
const selectBugRepairPageApi = {};

export default {
  onLoad(options) {
    selectBugRepairPageApi.initSelectBugRepairPage?.(options);
  },
};
</script>

<style lang="scss" scoped>
.sbr-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  background-color: #f5f5f5;
  box-sizing: border-box;
}

.sbr-search-wrap {
  flex-shrink: 0;
  padding: 24rpx;
  box-sizing: border-box;
}

.sbr-search {
  display: flex;
  align-items: center;
  gap: 16rpx;
  height: 72rpx;
  padding: 0 24rpx;
  border-radius: 12rpx;
  background-color: #ffffff;
  box-sizing: border-box;
}

.sbr-search-input {
  flex: 1;
  min-width: 0;
  height: 72rpx;
  color: #333333;
  font-size: 28rpx;
}

.sbr-search-ph {
  color: #999999;
  font-size: 28rpx;
}

.sbr-list {
  flex: 1;
  height: 0;
  min-height: 0;
  padding: 0 24rpx;
  box-sizing: border-box;
}

.sbr-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 320rpx;
  color: #999999;
  font-size: 28rpx;
}

.sbr-card {
  margin-bottom: 16rpx;
  padding: 28rpx 24rpx;
  border-radius: 12rpx;
  background-color: #ffffff;
  box-sizing: border-box;

  box-shadow: 0 4px 10px 0 #00000008;

  background-image: url(/static/image/todo/item_bg.png);
  background-repeat: no-repeat;
  background-size: 100% 100%;
  background-position: center 1px;
}

.sbr-card--hover {
  opacity: 0.92;
}

.sbr-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin-bottom: 20rpx;
}

.sbr-card-code {
  flex: 1;
  min-width: 0;
  color: #006fff;
  font-size: 32rpx;
  font-weight: 600;
  line-height: 44rpx;
  word-break: break-all;
}

.sbr-tag {
  flex-shrink: 0;
  padding: 4rpx 16rpx;
  border-radius: 8rpx;
  background-color: #e8f3ff;
}

.sbr-tag-txt {
  color: #1677ff;
  font-size: 24rpx;
  line-height: 34rpx;
}

.sbr-card-row {
  display: flex;
  align-items: flex-start;
  gap: 16rpx;
  margin-top: 12rpx;
}

.sbr-row-label {
  flex-shrink: 0;
  width: 120rpx;
  color: #999999;
  font-size: 26rpx;
  line-height: 38rpx;
}

.sbr-row-value {
  flex: 1;
  min-width: 0;
  color: #333333;
  font-size: 26rpx;
  line-height: 38rpx;
  word-break: break-all;
}

.sbr-row-value--desc {
  display: -webkit-box;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.sbr-load-more {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24rpx 0 8rpx;
}

.sbr-load-more-txt {
  color: #999999;
  font-size: 24rpx;
}

.sbr-list-bottom {
  height: calc(24rpx + env(safe-area-inset-bottom));
}
</style>
