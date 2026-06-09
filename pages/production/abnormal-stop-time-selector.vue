<template>
  <view class="selector-page">
    <custom-nav-bar :title="t('system.abnormalStopTimeTitle')" bg-color="#ffffff" tint-color="#111111" :blur="false" />

    <view class="info-card">
      <view class="info-row">
        <text class="info-label">{{ t('system.abnormalStopTimeArea') }}</text>
        <text class="info-value">{{ areaLabel }}</text>
      </view>
      <view class="info-row">
        <text class="info-label">{{ t('system.abnormalStopTimeEquipment') }}</text>
        <text class="info-value">{{ equipmentLabel }}</text>
      </view>
    </view>

    <scroll-view scroll-y class="selector-list" @scrolltolower="loadMore">
      <view v-if="loading && !list.length" class="empty-state">{{ t('common.loading') }}</view>
      <view v-else-if="!list.length" class="empty-state">{{ t('system.abnormalStopTimeEmpty') }}</view>

      <view v-for="item in list" :key="item.id" class="selector-row" @tap="selectItem(item)">
        <view class="selector-main">
          <text class="selector-title">{{ formatDateTime(item.start) }}</text>
          <text class="selector-subtitle">{{ t('system.abnormalStopTimeDuration', { duration: formatDuration(item.duration), status: item.status === 0 ? t('system.abnormalStopTimeRunning') : t('system.abnormalStopTimeFinished') }) }}</text>
        </view>
        <uni-icons type="checkbox-filled" size="18" color="#1778FD"></uni-icons>
      </view>

      <view v-if="loading && list.length" class="load-more">{{ t('common.loading') }}</view>
      <view v-else-if="!hasMore && list.length" class="load-more">{{ t('common.noMore') }}</view>
    </scroll-view>
  </view>
</template>

<script setup>
// Mose 开发
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
const { t } = useI18n();
// 存储与上下文常量
const SELECTION_KEY = 'abnormalReportSelection';

// 页面状态
const orgId = ref('');
const areaNode = ref(null);
const equipmentNode = ref(null);
const loading = ref(false);
const list = ref([]);
const pageNo = ref(0);
const pageSize = ref(10);
const hasMore = ref(true);

// 派生状态
const areaLabel = computed(() => areaNode.value?.name || t('system.abnormalStopTimeChooseArea'));
const equipmentLabel = computed(() => {
  if (!equipmentNode.value) return t('system.abnormalStopTimeChooseEquipment');
  return `${equipmentNode.value.code ? `【${equipmentNode.value.code}】` : ''}${equipmentNode.value.name || ''}`;
});

// 工具函数
const parseJsonOption = value => {
  if (!value) return null;
  try {
    return JSON.parse(value);
  } catch (rawError) {
    try {
      return JSON.parse(decodeURIComponent(value));
    } catch (decodeError) {
      console.error('[异常停机时刻选择] 解析页面参数失败:', decodeError);
      return null;
    }
  }
};

const formatDateTime = value => {
  if (!value && value !== 0) return t('common.notFilled');
  const date = new Date(Number(value));
  if (Number.isNaN(date.getTime())) return String(value);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hour = String(date.getHours()).padStart(2, '0');
  const minute = String(date.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day} ${hour}:${minute}`;
};

const formatDuration = value => {
  if (value === null || value === undefined || value === '') return t('common.notFilled');
  const num = Number(value);
  if (!Number.isFinite(num)) return String(value);
  const totalSeconds = num >= 1000 && num % 1000 === 0 ? Math.floor(num / 1000) : Math.floor(num);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) return `${hours}h${minutes}m${seconds}s`;
  if (minutes > 0) return `${minutes}m${seconds}s`;
  return `${seconds}s`;
};

const buildParams = () => ({
  areaId: areaNode.value?.id,
  id: equipmentNode.value?.id,
  dateType: 2,
  type: 'EQT',
  startDate: null,
  endDate: null,
  pageNo: pageNo.value,
  pageSize: pageSize.value,
});

// 业务函数
const loadData = async ({ reset = false } = {}) => {
  if (!orgId.value || !areaNode.value?.id || !equipmentNode.value?.id || loading.value) return;
  if (reset) {
    pageNo.value = 0;
    hasMore.value = true;
    list.value = [];
  }
  if (!hasMore.value) return;

  loading.value = true;
  try {
    const res = await uni.$API.shiftHandover.getStopDurationList(buildParams());
    const rows = Array.isArray(res?.data) ? res.data : [];
    list.value = reset ? rows : [...list.value, ...rows];
    const pageable = res?.pageable || {};
    pageNo.value = Number.isFinite(Number(pageable.number)) ? Number(pageable.number) + 1 : pageNo.value + 1;
    hasMore.value = pageable.last === undefined ? rows.length >= pageSize.value : !pageable.last;
  } catch (error) {
    console.error('[异常停机时刻选择] 加载停机记录失败:', error);
    if (reset) list.value = [];
    uni.showToast({ title: t('system.abnormalStopTimeLoadFail'), icon: 'none' });
  } finally {
    loading.value = false;
  }
};

const loadMore = async () => {
  if (loading.value || !hasMore.value) return;
  await loadData();
};

const selectItem = item => {
  uni.setStorageSync(SELECTION_KEY, {
    type: 'stopTime',
    item: JSON.parse(JSON.stringify(item)),
    time: Date.now(),
  });
  uni.navigateBack();
};

// 生命周期
onLoad(async options => {
  orgId.value = options?.orgId || '';
  areaNode.value = parseJsonOption(options?.area);
  equipmentNode.value = parseJsonOption(options?.equipment);
  await loadData({ reset: true });
});
</script>

<style lang="scss" scoped>
.selector-page {
  min-height: 100vh;
  background: #f6f7f9;
  color: #222222;
  font-family: "PingFang SC", sans-serif;
}

.info-card {
  margin: 20rpx 24rpx 0;
  padding: 20rpx 24rpx;
  border-radius: 14rpx;
  background: #ffffff;
  box-sizing: border-box;
}

.info-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20rpx;
}

.info-row+.info-row {
  margin-top: 12rpx;
}

.info-label {
  color: #667085;
  font-size: 24rpx;
  line-height: 34rpx;
}

.info-value {
  flex: 1;
  min-width: 0;
  color: #202631;
  font-size: 26rpx;
  line-height: 36rpx;
  text-align: right;
}

.selector-list {
  height: calc(100vh - 210rpx);
  margin-top: 16rpx;
  padding: 0 24rpx 32rpx;
  box-sizing: border-box;
}

.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 240rpx;
  color: #98a2b3;
  font-size: 28rpx;
}

.selector-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20rpx;
  min-height: 118rpx;
  padding: 20rpx 24rpx;
  border-bottom: 1rpx solid #eef1f5;
  background: #ffffff;
  box-sizing: border-box;
}

.selector-main {
  min-width: 0;
  flex: 1;
}

.selector-title {
  display: block;
  color: #202631;
  font-size: 30rpx;
  line-height: 42rpx;
}

.selector-subtitle {
  display: block;
  margin-top: 8rpx;
  color: #98a2b3;
  font-size: 24rpx;
  line-height: 34rpx;
}

.load-more {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 96rpx;
  color: #98a2b3;
  font-size: 24rpx;
}
</style>
