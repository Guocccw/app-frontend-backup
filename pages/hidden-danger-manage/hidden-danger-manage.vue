<template>
  <view class="hd-page">
    <view
      class="hd-header app-gradient-header"
      :class="{ 'hd-header--gap': !filterVisible }"
    >
      <custom-nav-bar
        :title="$t('device.hazardManage.pageTitle')"
        :showBack="true"
        bgColor="transparent"
        :tint-color="'#ffffff'"
        :blur="false"
      />

      <view class="hd-search-row">
        <view class="hd-search-box">
          <u-icon
            class="hd-search-icon"
            name="search"
            size="32rpx"
            color="#999999"
          />
          <input
            v-model="searchKeyword"
            class="hd-search-input"
            type="text"
            confirm-type="search"
            :placeholder="$t('device.inspectionSearchPlaceholder')"
            placeholder-class="hd-search-ph"
            @confirm="onSearchConfirm"
          />
          <view
            class="hd-search-btn"
            hover-class="hd-search-btn--active"
            :hover-stay-time="100"
            @click="onSearchConfirm"
          >
            <text class="hd-search-btn-txt">{{
              $t('device.repairSearch')
            }}</text>
          </view>
        </view>
        <view
          class="hd-scan-wrap"
          hover-class="hd-scan-wrap--active"
          :hover-stay-time="100"
          @click="onScanTap"
        >
          <image
            class="scan-icon"
            src="/static/image/topbar/scan.svg"
            mode="aspectFit"
          ></image>
        </view>
      </view>
      <view class="hd-tabs-bar">
        <scroll-view class="hd-tabs-scroll" scroll-x :show-scrollbar="false">
          <view class="hd-tabs-inner">
            <view
              v-for="(tab, index) in tabs"
              :key="tab.key"
              class="hd-tab"
              :class="{ 'hd-tab--active': activeTabIndex === index }"
              hover-class="hd-tab--hover"
              :hover-stay-time="100"
              @click="onTabChange(tab, index)"
            >
              <text class="hd-tab-txt">{{ tab.label }}</text>
              <view v-if="tab.badge" class="hd-tab-badge">{{ tab.badge }}</view>
            </view>
          </view>
        </scroll-view>
        <view
          class="hd-filter-btn"
          :class="{ 'hd-filter-btn--open': filterVisible }"
          hover-class="hd-filter-btn--active"
          :hover-stay-time="100"
          @click="onFilterTap"
        >
          <image
            class="filter-icon"
            src="/static/image/hidden-danger-manage/filter-box.png"
            mode="aspectFit"
          ></image>
        </view>
      </view>

      <view v-if="filterVisible" class="hd-filter-panel">
        <view class="hd-filter-section">
          <text class="hd-filter-section-title">{{
            $t('device.repairFilterStatus')
          }}</text>
          <view class="hd-filter-tags">
            <view
              v-for="opt in statusOptions"
              :key="opt.value"
              class="hd-filter-tag"
              :class="{
                'hd-filter-tag--active': isDraftStatusActive(opt.value),
              }"
              hover-class="hd-filter-tag--hover"
              :hover-stay-time="100"
              @click="onSelectStatus(opt.value)"
            >
              <text class="hd-filter-tag-txt">{{ opt.label }}</text>
            </view>
          </view>
        </view>
        <view class="hd-filter-actions">
          <view
            class="hd-filter-btn-reset"
            hover-class="hd-filter-btn-reset--active"
            :hover-stay-time="100"
            @click="onFilterReset"
          >
            <text class="hd-filter-btn-reset-txt">{{
              $t('device.repairReset')
            }}</text>
          </view>
          <view
            class="hd-filter-btn-confirm"
            hover-class="hd-filter-btn-confirm--active"
            :hover-stay-time="100"
            @click="onFilterConfirm"
          >
            <text class="hd-filter-btn-confirm-txt">{{
              $t('common.confirm')
            }}</text>
          </view>
        </view>
      </view>
    </view>

    <view class="hd-body">
      <scroll-view
        class="hd-list-scroll"
        scroll-y
        :show-scrollbar="false"
        :lower-threshold="120"
        refresher-enabled
        :refresher-triggered="refresherTriggered"
        @scroll="onListScroll"
        @scrolltolower="loadMore"
        @refresherrefresh="onPullRefresh"
        @refresherrestore="onRefreshRestore"
      >
        <view class="hd-list-pad">
          <view v-if="loading" class="loading-wrap">
            <u-loading-icon mode="circle" size="40"></u-loading-icon>
          </view>
          <view v-else-if="recordList.length === 0" class="hd-empty">
            <u-empty
              mode="list"
              :text="$t('device.hazardEmptyList')"
              margin-top="80"
            />
          </view>

          <template v-else>
            <view
              v-for="item in recordList"
              :key="item.id"
              class="hd-card"
              hover-class="hd-card--hover"
              :hover-stay-time="100"
              @click="onCardClick(item)"
            >
              <view class="hd-card-head">
                <text class="hd-card-title">{{ item.equipmentTitle }}</text>
                <view class="hd-tag" :class="item.tagClass">
                  <text class="hd-tag-txt">{{
                    getStatusLabel(item.status)
                  }}</text>
                </view>
              </view>
              <view class="hd-card-meta">
                <text class="hd-meta-item"
                  >{{ $t('device.hazardManage.currentNode') }}
                  {{ item.nodeName }}</text
                >
                <text class="hd-meta-item"
                  >{{ $t('device.hazardManage.initiator') }}
                  {{ item.initiatorName }}</text
                >
              </view>
              <view class="hd-card-divider" />
              <view class="hd-card-foot">
                <view class="hd-time-wrap">
                  <u-icon name="clock" size="24rpx" color="#999999" />
                  <text class="hd-time-txt">{{
                    formatFindDate(item.findDate)
                  }}</text>
                </view>
                <u-icon
                  v-if="item.showArrow"
                  name="arrow-right"
                  size="28rpx"
                  color="#cccccc"
                />
              </view>
            </view>
            <view v-if="recordList.length" class="hd-load-more">
              <text v-if="noMore" class="hd-load-more-txt">{{
                $t('device.repairNoMore')
              }}</text>
              <text v-else-if="loadMoreLoading" class="hd-load-more-txt">{{
                $t('device.loading')
              }}</text>
            </view>
          </template>

          <view
            v-if="!loading && recordList.length > 0"
            class="hd-list-footer-space"
          />
        </view>
      </scroll-view>
      <view v-if="filterVisible" class="hd-filter-mask" @click="closeFilter" />
    </view>

    <view
      class="hd-fab"
      v-if="activeProcessTodo === '1'"
      hover-class="hd-fab--active"
      :hover-stay-time="100"
      @click="onCreateTap"
    >
      <u-icon name="plus" color="#ffffff" size="48rpx" />
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user';
import { $t } from '@/locale';
import { getHazardStatusLabelMap } from './utils/bug-report-enum.js';
const userStore = userInfoStore();
const orgId = computed(
  () =>
    userStore.userInfo?.currentOrgId || userStore.userInfo?.orgUnit?.id || ''
);

/** 搜索关键词：后续对接列表接口时作为 query 参数 */
const searchKeyword = ref('');
const activeTabIndex = ref(0);
const refresherTriggered = ref(false);

/** 列表上拉超过阈值：导航栏白底黑字并收起标题 */
const NAV_ELEVATE_SCROLL_TOP = 20;
const isPageTitleHidden = ref(false);

/** tab.key -> processTodo：0 待我处理 / 1 已发起 / 2 已处理 / 3 抄送 */
const TAB_PROCESS_TODO_MAP = {
  waitForMeNum: '0',
  inewlyCreatedNum: '1',
  ihaveDealtWithNum: '2',
  makeACopyForMeNum: '3',
};

const tabs = ref([
  {
    key: 'inewlyCreatedNum',
    label: $t('device.hazardManage.tabInitiated'),
    badge: '',
  },
  { key: 'waitForMeNum', label: $t('device.repairTabWaitForMe'), badge: '' },
  {
    key: 'ihaveDealtWithNum',
    label: $t('device.repairTabProcessed'),
    badge: '',
  },
  { key: 'makeACopyForMeNum', label: $t('device.hazardManage.tabCc'), badge: '' },
]);

/** 当前列表对应的 processTodo，与 activeTabIndex 同步 */
const activeProcessTodo = ref('1');

const recordList = ref([]);

/** 状态筛选项：综合表示不过滤 */
const HAZARD_STATUS_LABEL = getHazardStatusLabelMap();
const statusOptions = [
  { value: 'all', label: $t('device.repairFilterAll') },
  { value: 'XINJIAN', label: HAZARD_STATUS_LABEL.XINJIAN },
  { value: 'TUIHUI', label: HAZARD_STATUS_LABEL.TUIHUI },
  { value: 'DAISHENHE', label: HAZARD_STATUS_LABEL.DAISHENHE },
  { value: 'YICHULI', label: HAZARD_STATUS_LABEL.YICHULI },
  { value: 'YIYANSHOU', label: HAZARD_STATUS_LABEL.YIYANSHOU },
];

/** 隐患单状态码 -> 列表角标样式类 */
const BUG_REPORT_STATUS_TAG_CLASS = {
  XINJIAN: 'hd-tag--new',
  TUIHUI: 'hd-tag--returned',
  DAISHENHE: 'hd-tag--audit',
  YICHULI: 'hd-tag--accepted',
  YIYANSHOU: 'hd-tag--accepted',
  YISHENHE: 'hd-tag--processing',
};

/** 接口 status 转页面路由用的 statusKey */
const BUG_REPORT_STATUS_KEY = {
  XINJIAN: 'new',
  TUIHUI: 'returned',
  DAISHENHE: 'audit',
  YICHULI: 'processing',
  YIYANSHOU: 'accepted',
};

const normalizeStatusCode = status =>
  status ? String(status).toUpperCase() : '';

const getStatusLabel = status => {
  const code = normalizeStatusCode(status);
  return HAZARD_STATUS_LABEL[code] || status || '';
};

const getStatusTagClass = status => {
  const code = normalizeStatusCode(status);
  return BUG_REPORT_STATUS_TAG_CLASS[code] || '';
};

/** 列表项补充展示字段，避免模板内重复查找 */
const normalizeBugReportItem = item => {
  const code = normalizeStatusCode(item?.status);
  const equipment = item?.equipment || {};
  const equipmentCode = equipment.code || '';
  const equipmentName = equipment.name || '';
  const equipmentTitle =
    [equipmentCode, equipmentName].filter(Boolean).join(' ') || '--';
  const finderName =
    item?.finderAccount?.personName || item?.submitAccount?.personName || '--';
  const nodeName = item?.bugProcess?.businessStatus || item?.nodeName || '--';
  return {
    ...item,
    equipmentTitle,
    initiatorName: finderName,
    nodeName,
    showArrow: true,
    tagClass: getStatusTagClass(item?.status),
    statusLabel: getStatusLabel(item?.status),
    statusKey: BUG_REPORT_STATUS_KEY[code] || '',
  };
};

/** 发现时间：接口为时间戳或 ISO 字符串，展示为 yyyy.MM.dd HH:mm:ss */
const formatFindDate = value => {
  if (!value) {
    return '';
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return `${value}`;
  }
  const pad = num => String(num).padStart(2, '0');
  return `${date.getFullYear()}.${pad(date.getMonth() + 1)}.${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
};

const filterVisible = ref(false);

const draftStatuses = ref([]);
const appliedStatuses = ref([]);

const isDraftStatusActive = value => {
  if (value === 'all') {
    return draftStatuses.value.length === 0;
  }
  return draftStatuses.value.includes(value);
};

// 加载状态
const loading = ref(false);
const loadMoreLoading = ref(false);
const noMore = ref(false);
const isRefreshing = ref(false);

// 分页参数
const currentPage = ref(0);
const pageSize = 15;
const totalElements = ref(0);

const onTabChange = (tab, index) => {
  if (activeTabIndex.value === index) {
    return;
  }
  activeTabIndex.value = index;
  activeProcessTodo.value = TAB_PROCESS_TODO_MAP[tab.key] || '0';
  getHiddenDangerList(true);
};

const onSearchConfirm = () => {
  getHiddenDangerList(true);
};

const onScanTap = () => {
  uni.scanCode({
    scanType: ['qrCode'],
    success: res => {
      console.log(res.result);
      searchKeyword.value = res.result;
      getHiddenDangerList(true);
    },
    fail: error => {
      uni.showToast({ title: error.errMsg, icon: 'none' });
    },
  });
};

const onFilterTap = () => {
  if (filterVisible.value) {
    closeFilter();
    return;
  }
  draftStatuses.value = [...appliedStatuses.value];
  filterVisible.value = true;
};

const closeFilter = () => {
  filterVisible.value = false;
};

const onSelectStatus = value => {
  if (value === 'all') {
    draftStatuses.value = [];
    return;
  }
  const list = [...draftStatuses.value];
  const index = list.indexOf(value);
  if (index >= 0) {
    list.splice(index, 1);
  } else {
    list.push(value);
  }
  draftStatuses.value = list;
};

const onFilterReset = () => {
  draftStatuses.value = [];
};

const onFilterConfirm = () => {
  appliedStatuses.value = [...draftStatuses.value];
  filterVisible.value = false;
  getHiddenDangerList(true);
};

/** 进入隐患审核页（可编辑 + 工作流确认）的状态 */
const REVIEW_NAV_STATUS_KEYS = [];

/** 进入隐患信息页：待审核可撤回，已验收为只读详情 */
const INFO_NAV_STATUS_KEYS = ['accepted'];

const onCardClick = item => {
  const statusCode = normalizeStatusCode(item.status);
  const isWaitForMe = activeProcessTodo.value === '0';
  const isCreatedByMe = activeProcessTodo.value === '1';

  if (statusCode === 'XINJIAN' || statusCode === 'TUIHUI') {
    uni.navigateTo({
      url: `/pages/hidden-danger-manage/add-hidden-danger?id=${item.id}`,
    });
    return;
  }

  // 待审核：待我处理进审核页（工作流按钮）；已发起进详情（可撤回）
  if (statusCode === 'DAISHENHE') {
    if (isCreatedByMe) {
      uni.navigateTo({
        url: `/pages/hidden-danger-manage/hidden-danger-information?id=${item.id}&status=audit`,
      });
      return;
    }
    uni.navigateTo({
      url: `/pages/hidden-danger-manage/hidden-danger-review?id=${item.id}&needWf=${isWaitForMe ? '1' : '0'}`,
    });
    return;
  }

  if (statusCode === 'YISHENHE') {
    uni.navigateTo({
      url: `/pages/hidden-danger-manage/hidden-danger-processing?id=${item.id}&needWf=${isWaitForMe ? '1' : '0'}`,
    });
    return;
  }

  const statusKey = item?.statusKey;
  if (!statusKey) {
    uni.showToast({
      title: $t('device.hazardManage.statusViewUnsupported'),
      icon: 'none',
    });
    return;
  }

  if (INFO_NAV_STATUS_KEYS.includes(statusKey) || statusCode === 'YICHULI') {
    uni.navigateTo({
      url: `/pages/hidden-danger-manage/hidden-danger-information?id=${item.id}&status=${statusKey || 'accepted'}`,
    });
    return;
  }

  uni.navigateTo({
    url: `/pages/hidden-danger-manage/hidden-danger-information?id=${item.id}&status=${statusKey}`,
  });
};

const onCreateTap = () => {
  uni.navigateTo({
    url: '/pages/hidden-danger-manage/add-hidden-danger',
  });
  // uni.showToast({ title: '新建隐患（待接入）', icon: 'none' });
};

const onPullRefresh = async () => {
  refresherTriggered.value = true;
  try {
    await Promise.all([
      fetchBugReportWorkFlowCountStateNum(),
      getHiddenDangerList(true),
    ]);
  } finally {
    refresherTriggered.value = false;
  }
};

const onRefreshRestore = () => {
  refresherTriggered.value = false;
};

/** 列表触底：加载下一页（与选择设备页一致，由 fetch 成功后推进 currentPage） */
const loadMore = async () => {
  if (noMore.value || loadMoreLoading.value || loading.value) {
    return;
  }
  await getHiddenDangerList(false);
};

const onListScroll = event => {
  const top = event?.detail?.scrollTop || 0;
  isPageTitleHidden.value = top > NAV_ELEVATE_SCROLL_TOP;
};
/** 解析分页列表：兼容 data 为数组或 Page.content */
const parseBugReportRows = res => {
  if (Array.isArray(res?.data)) {
    return res.data;
  }
  if (Array.isArray(res?.data?.content)) {
    return res.data.content;
  }
  return [];
};

/** 组装列表/统计查询条件（与旧版 bugmain 一致：processTodo + 可选状态/搜索） */
const buildListConditionChildren = () => {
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
      property: 'processTodo',
      value: [activeProcessTodo.value],
      operator: 'IN',
      connect: 'SINGLE',
      children: null,
    },
  ];
  if (appliedStatuses.value.length > 0) {
    children.push({
      property: 'status',
      value: [...appliedStatuses.value],
      operator: 'IN',
      connect: 'SINGLE',
      children: null,
    });
  }
  const kw = (searchKeyword.value || '').trim();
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
      ],
    });
  }
  return children;
};

const fetchBugReportWorkFlowCountStateNum = async () => {
  if (!orgId.value) {
    return;
  }
  try {
    const params = {
      page: {
        orders: [{ property: 'code', direction: 'DESC' }],
        page: 0,
        size: 15,
      },
      condition: {
        property: null,
        value: null,
        type: null,
        operator: null,
        connect: 'AND',
        children: buildListConditionChildren().filter(
          node => node.property !== 'processTodo'
        ),
      },
      addition: {},
    };
    const res =
      await API.hiddenDanger.getBugReportWorkFlowCountStateNum(params);
    if (res.status === 'success' && res.data) {
      tabs.value.forEach(tab => {
        const num = res.data[tab.key];
        tab.badge = num > 0 ? String(num) : '';
      });
    }
  } catch (error) {
    console.error('[隐患记录] 统计数量失败:', error);
  }
};

const getHiddenDangerList = async (isRefresh = false) => {
  if (!orgId.value) {
    recordList.value = [];
    return;
  }
  if (isRefresh) {
    currentPage.value = 0;
    noMore.value = false;
  } else if (loading.value || loadMoreLoading.value || noMore.value) {
    return;
  }
  if (currentPage.value === 0) {
    loading.value = true;
  } else {
    loadMoreLoading.value = true;
  }
  try {
    const params = {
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
        children: buildListConditionChildren(),
      },
      addition: {},
    };
    const res = await API.shiftHandover.getBugReports(params);
    const rawList = parseBugReportRows(res);
    const list = rawList.map(normalizeBugReportItem);
    if (isRefresh || currentPage.value === 0) {
      recordList.value = list;
    } else {
      recordList.value = [...recordList.value, ...list];
    }
    const pageable = res.pageable || {};
    totalElements.value = pageable.totalElements ?? 0;
    const totalPages = pageable.totalPages ?? 0;
    noMore.value =
      pageable.last === true ||
      list.length < pageSize ||
      (totalPages > 0 && currentPage.value >= totalPages - 1);
    // 用接口返回的当前页同步下一页，避免触底重复请求同一页
    if (Number.isFinite(Number(pageable.number))) {
      currentPage.value = Number(pageable.number) + 1;
    } else if (list.length >= pageSize) {
      currentPage.value += 1;
    }
  } catch (error) {
    console.error('[隐患记录] 列表加载失败:', error);
    uni.showToast({ title: $t('device.hazardLoadListFailed'), icon: 'none' });
    if (currentPage.value === 0) {
      recordList.value = [];
    }
    if (isRefresh) {
      noMore.value = true;
    }
  } finally {
    loading.value = false;
    loadMoreLoading.value = false;
  }
};

/** 详情撤回等操作成功后回列表：子页写入该标记，onShow 读取后刷新 */
const HIDDEN_DANGER_LIST_REFRESH_KEY = 'hiddenDangerListNeedRefresh';

function initHiddenDangerListPage() {
  fetchBugReportWorkFlowCountStateNum();
  getHiddenDangerList(true);
}

function refreshHiddenDangerListIfNeeded() {
  const needRefresh = uni.getStorageSync(HIDDEN_DANGER_LIST_REFRESH_KEY);
  if (!needRefresh) {
    return;
  }
  uni.removeStorageSync(HIDDEN_DANGER_LIST_REFRESH_KEY);
  fetchBugReportWorkFlowCountStateNum();
  getHiddenDangerList(true);
}

hiddenDangerManagePageApi.initHiddenDangerListPage = initHiddenDangerListPage;
hiddenDangerManagePageApi.refreshHiddenDangerListIfNeeded =
  refreshHiddenDangerListIfNeeded;
</script>

<script>
/** script setup 与选项式生命周期作用域隔离，通过桥接对象注册页面回调 */
const hiddenDangerManagePageApi = {};

export default {
  onLoad() {
    hiddenDangerManagePageApi.initHiddenDangerListPage?.();
  },
  onShow() {
    hiddenDangerManagePageApi.refreshHiddenDangerListIfNeeded?.();
  },
};
</script>

<style lang="scss" scoped>
.hd-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  background-color: $appBgColor;
  box-sizing: border-box;
}

.hd-header {
  flex-shrink: 0;
  padding-bottom: 0;

  &--gap {
    padding-bottom: 32rpx;
  }

  /* 稿图：顶栏蓝色略深于渐变末端，覆盖 design-system 默认值以贴近设计 */
  // background: linear-gradient(180deg, #2d7be8 0%, #4f9dff 48%, #6db0ff 100%) !important;
}

.hd-body {
  flex: 1;
  min-height: 0;
  position: relative;
  display: flex;
  flex-direction: column;
}

.hd-filter-mask {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: 80;
  background-color: rgba(0, 0, 0, 0.45);
}

.hd-filter-panel {
  background-color: #ffffff;
  padding: 28rpx 24rpx 32rpx;
  box-sizing: border-box;
  border-radius: 0 0 24rpx 24rpx;
  box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.08);
}

.hd-filter-section-title {
  display: block;
  font-size: 30rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 42rpx;
  margin-bottom: 24rpx;
}

.hd-filter-tags {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  column-gap: 20rpx;
  row-gap: 20rpx;
}

.hd-filter-tag {
  width: 100%;
  height: 64rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 12rpx;
  background-color: #f5f5f5;
  box-sizing: border-box;
}

.hd-filter-tag--active {
  background-color: #e8f3ff;

  .hd-filter-tag-txt {
    color: #1677ff;
    font-weight: 500;
  }
}

.hd-filter-tag--hover {
  opacity: 0.88;
}

.hd-filter-tag-txt {
  font-size: 26rpx;
  color: #666666;
  line-height: 36rpx;
}

.hd-filter-actions {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 24rpx;
  margin-top: 12rpx;
}

.hd-filter-btn-reset,
.hd-filter-btn-confirm {
  flex: 1;
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 16rpx;
  box-sizing: border-box;
}

.hd-filter-btn-reset {
  background-color: #f5f5f5;
}

.hd-filter-btn-reset--active {
  opacity: 0.88;
}

.hd-filter-btn-reset-txt {
  font-size: 30rpx;
  color: #666666;
  font-weight: 500;
}

.hd-filter-btn-confirm {
  background: linear-gradient(280deg, #185bff 1.47%, #179eff 89.84%);
}

.hd-filter-btn-confirm--active {
  opacity: 0.9;
}

.hd-filter-btn-confirm-txt {
  font-size: 30rpx;
  color: #ffffff;
  font-weight: 500;
}

.hd-search-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  padding: 8rpx 24rpx 20rpx;
  box-sizing: border-box;
  gap: 16rpx;
}

.hd-search-box {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: row;
  align-items: center;
  background-color: #ffffff;
  border-radius: 100rpx;
  padding: 4rpx 4rpx 4rpx 20rpx;
  box-sizing: border-box;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.06);
}

.hd-search-icon {
  flex-shrink: 0;
  margin-right: 12rpx;
}

.hd-search-input {
  flex: 1;
  min-width: 0;
  height: 50rpx;
  font-size: 28rpx;
  color: $textColor;
}

.hd-search-ph {
  color: #bbbbbb;
}

.hd-search-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 56rpx;
  padding: 0 28rpx;
  flex-shrink: 0;
  border-radius: 56rpx;
  background: linear-gradient(280deg, #185bff 1.47%, #179eff 89.84%);
}

.hd-search-btn--active {
  opacity: 0.88;
}

.hd-search-btn-txt {
  font-size: 26rpx;
  color: #ffffff;
  font-weight: 500;
}

.hd-scan-wrap {
  width: 72rpx;
  height: 72rpx;
  border-radius: 16rpx;
  // background-color: rgba(255, 255, 255, 0.22);
  display: flex;
  align-items: center;
  justify-content: center;

  .scan-icon {
    width: 48rpx;
    height: 48rpx;
    object-fit: contain;
    object-position: center;
  }
}

.filter-icon {
  width: 20px;
  height: 20px;
  object-fit: contain;
  object-position: center;
}

.hd-scan-wrap--active {
  opacity: 0.85;
}

.hd-tabs-bar {
  display: flex;
  flex-direction: row;
  align-items: stretch;
  padding: 0 8rpx 0 0;
  box-sizing: border-box;
}

.hd-tabs-scroll {
  flex: 1;
  min-width: 0;
  height: 88rpx;
}

.hd-tabs-inner {
  display: inline-flex;
  flex-direction: row;
  align-items: center;
  height: 88rpx;
  padding-left: 16rpx;
  padding-right: 8rpx;
  box-sizing: border-box;
}

.hd-tab {
  position: relative;
  flex-shrink: 0;
  padding: 0 22rpx;
  height: 88rpx;
  display: inline-flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
}

.hd-tab-txt {
  font-size: 28rpx;
  color: rgba(255, 255, 255, 0.75);
  white-space: nowrap;
  line-height: 40rpx;
}

.hd-tab--active .hd-tab-txt {
  color: #ffffff;
  font-weight: 600;
}

.hd-tab--active::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 8rpx;
  transform: translateX(-50%);
  width: 48rpx;
  height: 6rpx;
  background-color: #ffffff;
  border-radius: 6rpx;
}

.hd-tab--hover {
  opacity: 0.88;
}

.hd-tab-badge {
  position: absolute;
  top: 8rpx;
  right: 2rpx;
  min-width: 36rpx;
  height: 32rpx;
  padding: 0 8rpx;
  border-radius: 20rpx;
  background: linear-gradient(135deg, #ff4d4f 0%, #ff7875 100%);
  color: #ffffff;
  font-size: 20rpx;
  line-height: 32rpx;
  text-align: center;
  box-shadow: 0 2rpx 8rpx rgba(255, 77, 79, 0.35);
}

.hd-filter-btn {
  width: 88rpx;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.hd-filter-btn--active {
  opacity: 0.8;
}

.hd-filter-btn--open {
  opacity: 1;
}

.hd-list-scroll {
  flex: 1;
  height: 0;
  min-height: 0;
  overflow: hidden;
  box-sizing: border-box;
}

.hd-list-pad {
  padding: 20rpx 24rpx 200rpx;
  box-sizing: border-box;
}

.hd-card {
  background-color: #ffffff;
  border-radius: 24rpx;
  padding: 28rpx 28rpx 24rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 4rpx 24rpx rgba(0, 0, 0, 0.06);
  box-sizing: border-box;

  background-image: url(/static/image/todo/item_bg.png);
  background-repeat: no-repeat;
  background-size: 100% 100%;
  background-position: center 2px;
}

.hd-card--hover {
  opacity: 0.96;
}

.hd-card-head {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16rpx;
  margin-bottom: 20rpx;
}

.hd-card-title {
  flex: 1;
  min-width: 0;
  font-size: 30rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 44rpx;
}

.hd-tag {
  flex-shrink: 0;
  padding: 6rpx 16rpx;
  border-radius: 8rpx;
}

.hd-tag-txt {
  font-size: 24rpx;
  font-weight: 500;
  line-height: 32rpx;
}

.hd-tag--new {
  background-color: #e8f3ff;

  .hd-tag-txt {
    color: #1677ff;
  }
}

.hd-tag--returned {
  background-color: #fff3e6;

  .hd-tag-txt {
    color: #fa8c16;
  }
}

.hd-tag--audit {
  background-color: #e6fffb;

  .hd-tag-txt {
    color: #13c2c2;
  }
}

.hd-tag--processing {
  background-color: #f9f0ff;

  .hd-tag-txt {
    color: #722ed1;
  }
}

.hd-tag--accepted {
  background-color: #f5f5f5;

  .hd-tag-txt {
    color: #8c8c8c;
  }
}

.hd-card-meta {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: 12rpx 40rpx;
}

.hd-meta-item {
  font-size: 26rpx;
  color: $selectColor;
  line-height: 40rpx;
}

.hd-card-divider {
  height: 1rpx;
  background-color: $borderLightColor;
  margin: 24rpx 0 20rpx;
}

.hd-card-foot {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
}

.hd-time-wrap {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 10rpx;
}

.hd-time-txt {
  font-size: 24rpx;
  color: $textLighterColor;
  line-height: 36rpx;
}

.hd-empty {
  padding-top: 40rpx;
}

.hd-load-more {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24rpx 0 8rpx;
}

.hd-load-more-txt {
  font-size: 24rpx;
  color: #999999;
  line-height: 36rpx;
}

.hd-list-footer-space {
  height: 40rpx;
}

.hd-fab {
  position: fixed;
  right: 32rpx;
  bottom: calc(48rpx + env(safe-area-inset-bottom));
  width: 112rpx;
  height: 112rpx;
  border-radius: 56rpx;
  z-index: 200;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(180deg, #4a9dff 0%, #1677ff 100%);
  box-shadow: 0 12rpx 32rpx rgba(22, 119, 255, 0.45);
}

.hd-fab--active {
  transform: scale(0.96);
  opacity: 0.95;
}
</style>
