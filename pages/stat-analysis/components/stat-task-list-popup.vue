<template>
  <CustomBottomPopup
    :show="show"
    :title="title"
    max-height="72vh"
    body-padding="0"
    @close="emit('close')"
  >
    <view class="task-popup">
      <scroll-view
        scroll-y
        class="task-popup__scroll"
        lower-threshold="80"
        @scrolltolower="loadMore"
      >
        <view v-if="loading && !taskList.length" class="task-popup__loading">
          <u-loading-icon mode="circle" size="42" />
        </view>

        <view v-else-if="!taskList.length" class="task-popup__empty">
          <u-empty
            mode="list"
            :text="$t('device.taskStatNoData')"
            margin-top="40"
          />
        </view>

        <template v-else>
          <view v-for="item in taskList" :key="item.id" class="task-item">
            <text class="task-item__title">{{ item.title }}</text>
            <view class="task-item__row">
              <text class="task-item__label">{{
                $t('device.taskStatLeader')
              }}</text>
              <text class="task-item__value">{{
                item.leaderName || '--'
              }}</text>
            </view>
            <view class="task-item__row">
              <text class="task-item__label">{{
                $t('device.taskStatExecutor')
              }}</text>
              <text class="task-item__value">{{
                item.executorName || '--'
              }}</text>
            </view>
            <view class="task-item__row">
              <text class="task-item__label">{{
                $t('device.repairOrderDate')
              }}</text>
              <text class="task-item__value">{{ item.scheduleTimeText }}</text>
            </view>
          </view>

          <view class="task-popup__footer">
            <text v-if="loadingMore">{{ $t('device.repairLoadingMore') }}</text>
            <text v-else-if="noMore">{{ $t('device.taskStatNoMore') }}</text>
          </view>
        </template>
      </scroll-view>
    </view>
  </CustomBottomPopup>
</template>

<script setup>
import { ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import CustomBottomPopup from '@/components/custom-bottom-popup/custom-bottom-popup.vue';
import {
  buildStatTaskSearchRequest,
  normalizeStatTaskItem,
  parseStatTaskRows,
} from '../utils/task-search.js';

const PAGE_SIZE = 10;

const props = defineProps({
  show: {
    type: Boolean,
    default: false,
  },
  title: {
    type: String,
    default: '',
  },
  queryContext: {
    type: Object,
    default: null,
  },
});

const emit = defineEmits(['close']);

const { t } = useI18n();

const taskList = ref([]);
const loading = ref(false);
const loadingMore = ref(false);
const noMore = ref(false);
const currentPage = ref(0);

async function fetchTasks(reset = false) {
  if (!props.queryContext) return;

  if (reset) {
    currentPage.value = 0;
    noMore.value = false;
    loading.value = true;
  } else {
    if (loadingMore.value || noMore.value) return;
    loadingMore.value = true;
  }

  try {
    const request = buildStatTaskSearchRequest(
      props.queryContext,
      currentPage.value,
      PAGE_SIZE
    );
    if (!request) return;

    const res = await API.statAnalysis.searchTasks(request);
    const rows = parseStatTaskRows(res).map(normalizeStatTaskItem);
    taskList.value = reset ? rows : [...taskList.value, ...rows];
    noMore.value = rows.length < PAGE_SIZE;
    if (!noMore.value) {
      currentPage.value += 1;
    }
  } catch (error) {
    console.error('[统计分析] 工单列表加载失败:', error);
    if (reset) {
      taskList.value = [];
    }
    uni.showToast({ title: t('device.taskStatLoadListFailed'), icon: 'none' });
  } finally {
    loading.value = false;
    loadingMore.value = false;
  }
}

function loadMore() {
  if (!props.show || loading.value || loadingMore.value || noMore.value) return;
  fetchTasks(false);
}

watch(
  () => [props.show, props.queryContext],
  ([visible, context]) => {
    if (visible && context) {
      fetchTasks(true);
    }
    if (!visible) {
      taskList.value = [];
      currentPage.value = 0;
      noMore.value = false;
    }
  },
  { deep: true }
);
</script>

<style lang="scss" scoped>
.task-popup {
  height: 56vh;
  min-height: 320rpx;
}

.task-popup__scroll {
  height: 100%;
}

.task-popup__loading,
.task-popup__empty {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 320rpx;
}

.task-item {
  padding: 24rpx 32rpx;
  border-bottom: 1rpx solid #eef1f6;
}

.task-item__title {
  display: block;
  margin-bottom: 12rpx;
  font-size: 28rpx;
  font-weight: 600;
  color: #333333;
  line-height: 40rpx;
}

.task-item__row {
  display: flex;
  align-items: flex-start;
  gap: 16rpx;
  margin-top: 8rpx;
}

.task-item__label {
  flex-shrink: 0;
  width: 120rpx;
  font-size: 24rpx;
  color: #999999;
  line-height: 34rpx;
}

.task-item__value {
  flex: 1;
  min-width: 0;
  font-size: 24rpx;
  color: #666666;
  line-height: 34rpx;
  word-break: break-all;
}

.task-popup__footer {
  padding: 24rpx 0 32rpx;
  text-align: center;
  font-size: 24rpx;
  color: #999999;
}
</style>
