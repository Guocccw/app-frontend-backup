<template>
  <view class="dd-page app-energy-page">
    <!-- 自定义导航栏 -->
    <view class="dd-header">
      <custom-nav-bar :title="$t('device.detail.pageTitle')" :show-back="true" bg-color="transparent"
        tint-color="#2F2F2F" :blur="false" @back="goBack" />
    </view>
    <!-- 自定义导航栏 -->

    <!-- 加载中  -->
    <view v-if="pageLoading" class="dd-loading">
      <u-loading-icon mode="circle" size="40" />
    </view>
    <!-- 加载中  -->

    <!-- 加载失败 -->
    <view v-else-if="loadFailed" class="dd-loading">
      <u-empty mode="data" :text="$t('device.detail.loadFail')" margin-top="120" />
    </view>
    <!-- 加载失败 -->

    <!-- 内容区域 -->
    <template v-else>
      <!-- 详情卡片 -->
      <equipment-summary-card :title="summary.title" :category-name="summary.categoryName"
        :run-status-label="summary.runStatusLabel" :run-status-tone="summary.runStatusTone"
        :photo-url="summary.photoUrl" :collection-flag="summary.collectionFlag"
        :collection-toggling="collectionToggling" :clickable="true" @click="openDeviceInfo"
        @toggle-collection="onToggleCollection" />

      <!-- tabs标题滚动 -->


      <view class="content">
        <view class="dd-tabs">
          <scroll-view scroll-x class="dd-tabs-scroll" :show-scrollbar="false">
            <view class="dd-tabs-inner">
              <view v-for="tab in tabs" :key="tab.key" class="dd-tab"
                :class="{ 'dd-tab--active': activeTabKey === tab.key }" hover-class="dd-tab--hover"
                :hover-stay-time="100" @click="onMainTabChange(tab.key)">
                <text class="dd-tab-txt">{{ tab.label }}</text>
              </view>
            </view>
          </scroll-view>
        </view>

        <!-- tabs内容滚动 -->
        <scroll-view class="dd-scroll" scroll-y :show-scrollbar="false" @scrolltolower="onScrollToLower">
          <view class="dd-scroll-pad">
            <!-- tab-属性 -->
            <view v-if="activeTabKey === 'att'">
              <equipment-attribute-card v-for="item in attributeList" :key="item.id" :item="item" />
              <view v-if="!attributeList.length" class="dd-empty-wrap">
                <u-empty mode="list" :text="$t('device.detail.emptyAttributes')" margin-top="60" />
              </view>
            </view>
            <!-- tab-清单 -->
            <view v-else-if="activeTabKey === 'spare'">
              <view v-for="item in spareList" :key="item.id" class="dd-spare-card" :style="itemCardStyle">
                <view class="dd-spare-row">
                  <text class="dd-spare-label">{{ $t('device.detail.spareName') }}</text>
                  <text class="dd-spare-value">{{ item.name }}</text>
                </view>
                <view class="dd-spare-row">
                  <text class="dd-spare-label">{{ $t('device.detail.spareSpec') }}</text>
                  <text class="dd-spare-value">{{ item.spec }}</text>
                  <text class="dd-spare-count">{{ item.count }}</text>
                </view>
                <view class="dd-spare-row">
                  <text class="dd-spare-label">{{ $t('device.detail.sparePos') }}</text>
                  <text class="dd-spare-value">{{ item.pos }}</text>
                </view>
              </view>
              <view v-if="!spareList.length" class="dd-empty-wrap">
                <u-empty mode="list" :text="$t('device.detail.emptySpares')" margin-top="60" />
              </view>
            </view>

            <!-- tab-技术文档 -->
            <view v-else-if="activeTabKey === 'doc'">
              <view v-for="item in techDocList" :key="item.id" class="dd-doc-row" :style="itemCardStyle"
                hover-class="dd-doc-row--hover" :hover-stay-time="100" @click="openTechDoc(item)">
                <text class="dd-doc-name">{{ item.name }}</text>
                <view class="dd-doc-download" hover-class="dd-doc-download--hover" :hover-stay-time="100"
                  @click.stop="downloadTechDoc(item)">
                  <u-icon name="download" size="36rpx" color="#999999" />
                </view>
              </view>
              <view v-if="!techDocList.length" class="dd-empty-wrap">
                <u-empty mode="list" :text="$t('device.detail.emptyDocs')" margin-top="60" />
              </view>
            </view>

            <!-- tab-sop -->
            <equipment-sop-panel v-else-if="activeTabKey === 'sop'" ref="sopPanelRef" :base-info="baseInfo"
              :org-id="orgId" />

            <!-- tab-运维 -->
            <equipment-op-panel v-else-if="activeTabKey === 'op'" ref="opPanelRef" :base-info="baseInfo"
              :org-id="orgId" />
          </view>
        </scroll-view>

      </view>

    </template>
    <!-- 内容区域 -->
  </view>
  <custom-global-modal />
</template>

<script setup>

import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user.js';
import { previewOssAttachment, downloadOssAttachment } from '@/utils/attachment.js';
import EquipmentSummaryCard from './components/equipment-summary-card.vue'; // 详情 summary 卡
import EquipmentAttributeCard from './components/equipment-attribute-card.vue'; // tab-属性
import EquipmentSopPanel from './components/equipment-sop-panel.vue'; // tab-sop
import EquipmentOpPanel from './components/equipment-op-panel.vue'; // tab-运维工
import {
  buildRunStatusView,
  EQUIPMENT_COLLECTION_EVENT,
  EQUIPMENT_LEDGER_ITEM_CARD_BG_STYLE,
  loadEquipmentCoreData,
  mapEquipmentAttributes,
  mapEquipmentSpares,
  mapTechnologyDocs,
  requestEquipmentCollectionToggle,
  resolveEquipmentPhotoUrl,
} from './utils/equipment-detail.js';

const itemCardStyle = EQUIPMENT_LEDGER_ITEM_CARD_BG_STYLE;

const { t } = useI18n();
const userStore = userInfoStore();

const equipmentId = ref('');
const pageLoading = ref(true);
const loadFailed = ref(false);
const baseInfo = ref(null);
const runStatus = ref('');
const activeTabKey = ref('att');
const collectionToggling = ref(false);
const sopPanelRef = ref(null);
const opPanelRef = ref(null);

const orgId = computed(
  () => userStore.userInfo?.currentOrgId || userStore.userInfo?.orgUnit?.id || userStore.userInfo?.orgId || ''
);

const tabs = computed(() => [
  { key: 'att', label: t('device.detail.tabAttributes') },
  { key: 'spare', label: t('device.detail.tabSpareList') },
  { key: 'doc', label: t('device.detail.tabTechDocs') },
  { key: 'sop', label: t('device.detail.tabSop') },
  { key: 'op', label: t('device.detail.tabOps') },
]);

// 基础信息卡片
const summary = computed(() => {
  const info = baseInfo.value;
  const statusView = buildRunStatusView(runStatus.value, t);
  const code = info?.code || '';
  const name = info?.name || '';
  return {
    title: code ? `${code} ${name}`.trim() : name,
    categoryName: info?.equipmentCategory?.name || '',
    runStatusLabel: statusView.label,
    runStatusTone: statusView.tone,
    photoUrl: resolveEquipmentPhotoUrl(info),
    collectionFlag: !!info?.collectionFlag,
  };
});

// 属性
const attributeList = computed(() => mapEquipmentAttributes(baseInfo.value));
// 备件
const spareList = computed(() => mapEquipmentSpares(baseInfo.value));
// 技术文档
const techDocList = computed(() => mapTechnologyDocs(baseInfo.value));

function goBack() {
  uni.navigateBack({
    fail: () => uni.redirectTo({ url: '/pages/device-ledger/device-ledger' }),
  });
}

// 打开设备信息
function openDeviceInfo() {
  if (!equipmentId.value) return;
  uni.navigateTo({
    url: `/pages/device-ledger/device-info?id=${equipmentId.value}`,
  });
}

/** 主 Tab 切换（对齐旧版 tabChanged） */
function onMainTabChange(key) {
  activeTabKey.value = key;
}

/** 列表触底加载更多（SOP / 运维工分页） */
function onScrollToLower() {
  if (activeTabKey.value === 'sop') {
    sopPanelRef.value?.loadMore();
  } else if (activeTabKey.value === 'op') {
    opPanelRef.value?.loadMore();
  }
}

/** 技术文档预览（旧版 clickDocItem → Util.preViewFile） */
function openTechDoc(item) {
  previewOssAttachment({
    no: item?.url,
    type: item?.type,
    name: item?.name,
  });
}

/** 技术文档下载（旧版 downloadAtt → getAppFunction download_file） */
function downloadTechDoc(item) {
  if (!item?.url) return;
  downloadOssAttachment({
    no: item.url,
    name: item.name,
  });
}

/** 收藏/取消收藏（addOrDelCollection） */
async function onToggleCollection() {
  if (collectionToggling.value || !equipmentId.value || !baseInfo.value) return;

  const nextFlag = !baseInfo.value.collectionFlag;
  collectionToggling.value = true;

  try {
    await requestEquipmentCollectionToggle(API, equipmentId.value, nextFlag);
    baseInfo.value.collectionFlag = nextFlag;
    uni.$emit(EQUIPMENT_COLLECTION_EVENT, {
      equipmentId: String(equipmentId.value),
      collectionFlag: nextFlag,
    });
    showNoticeModal({
      title: t(nextFlag ? 'device.detail.collectSuccess' : 'device.detail.uncollectSuccess'),
      icon: 'success',
    });
  } catch (error) {
    console.error('[设备详情] 收藏操作失败:', error);
    showNoticeModal({ title: t('device.detail.collectFail'), icon: 'none' });
  } finally {
    collectionToggling.value = false;
  }
}

/** 信息页改收藏后回同步到详情页 */
function onCollectionChanged(payload) {
  if (!payload || String(payload.equipmentId) !== String(equipmentId.value) || !baseInfo.value) {
    return;
  }
  baseInfo.value.collectionFlag = !!payload.collectionFlag;
}

/** 对齐旧版 eqtdetail mounted：按 id 拉取详情、运行状态、运行时长 */
async function loadPageData() {
  if (!equipmentId.value) {
    loadFailed.value = true;
    pageLoading.value = false;
    return;
  }

  pageLoading.value = true;
  loadFailed.value = false;

  try {
    // 加载详情相关接口
    const result = await loadEquipmentCoreData(equipmentId.value, API);
    baseInfo.value = result.baseInfo; // 基础信息
    runStatus.value = result.runStatus; // 设备运行状态
    loadFailed.value = result.loadFailed; // 详情是否加载失败flag
    if (result.loadFailed) {
      showNoticeModal({ title: t('device.detail.loadFail'), icon: 'none' });
    }
  } catch (error) {
    console.error('[设备详情] 加载失败:', error);
    loadFailed.value = true;
    showNoticeModal({ title: t('device.detail.loadFail'), icon: 'none' });
  } finally {
    pageLoading.value = false;
  }
}

onLoad(options => {
  equipmentId.value = options?.id || '';
  // 全局箭头收藏事件，同步状态
  uni.$on(EQUIPMENT_COLLECTION_EVENT, onCollectionChanged);
  loadPageData();
});

onUnload(() => {
  uni.$off(EQUIPMENT_COLLECTION_EVENT, onCollectionChanged);
});
</script>

<style lang="scss" scoped>
.dd-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  box-sizing: border-box;
}


.content {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  background-color: #ffffff;
  border-radius: 32rpx;
  /* 高保顶部圆角，按你稿图微调 */
  overflow: hidden;
  padding: 28rpx 25rpx 42rpx;
  margin: 0 24rpx calc(32rpx + env(safe-area-inset-bottom));
}

.dd-header {
  flex-shrink: 0;
}

.dd-loading {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.dd-tabs {
  flex-shrink: 0;
  margin-bottom: 16rpx;
}

.dd-tabs-scroll {
  width: 100%;
  white-space: nowrap;
}

.dd-tabs-inner {
  display: flex;
  flex-direction: row;
  align-items: center;
}

.dd-tab {
  flex: 1;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 120rpx;
  padding: 16rpx 4rpx 20rpx;
}

.dd-tab-txt {
  font-size: 28rpx;
  color: #666666;
  font-weight: 600;
  line-height: 40rpx;
  white-space: nowrap;
}

.dd-tab--active .dd-tab-txt {
  color: #1677ff;
}

.dd-tab--active::after {
  content: '';
  position: absolute;
  left: 20rpx;
  right: 20rpx;
  bottom: 8rpx;
  height: 4rpx;
  border-radius: 4rpx;
  background: #1677ff;
}

.dd-tab--hover {
  opacity: 0.88;
}

.dd-scroll {
  flex: 1;
  min-height: 0;
  height: 0;
}

.dd-scroll-pad {
  box-sizing: border-box;
}

.dd-empty-wrap {
  min-height: 360rpx;
}

.dd-spare-card,
.dd-doc-row {
  margin-bottom: 20rpx;
  padding: 28rpx;
  background-color: transparent;
  box-shadow: none;
}

.dd-doc-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 16rpx;
}

.dd-spare-row {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  gap: 12rpx;
  margin-top: 12rpx;

  &:first-child {
    margin-top: 0;
  }
}

.dd-spare-label {
  flex-shrink: 0;
  font-size: 28rpx;
  color: #666666;
  line-height: 40rpx;
}

.dd-spare-value {
  flex: 1;
  min-width: 0;
  font-size: 28rpx;
  color: #333333;
  line-height: 40rpx;
  word-break: break-all;
}

.dd-spare-count {
  flex-shrink: 0;
  font-size: 28rpx;
  color: #333333;
  font-weight: 700;
  line-height: 40rpx;
}

.dd-doc-row--hover {
  opacity: 0.92;
}

.dd-doc-name {
  flex: 1;
  min-width: 0;
  font-size: 28rpx;
  color: #333333;
  line-height: 40rpx;
  word-break: break-all;
}

.dd-doc-download {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56rpx;
  height: 56rpx;
}

.dd-doc-download--hover {
  opacity: 0.72;
}
</style>
