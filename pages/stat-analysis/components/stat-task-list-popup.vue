<template>
  <CustomBottomPopup
    :show="show"
    :title="title"
    max-height="72vh"
    body-padding="0"
    @close="emit('close')"
  >
    <view class="task-popup">
      <z-paging
        ref="pagingRef"
        v-model="taskList"
        class="task-popup__paging"
        :fixed="false"
        :auto="false"
        :default-page-size="PAGE_SIZE"
        :loading-more-default-text="$t('statAnalysis.repairLoadingMore')"
        :loading-more-no-more-text="$t('statAnalysis.taskStatNoMore')"
        @query="queryList"
      >
        <view v-for="item in taskList" :key="item.id" class="task-item">
          <text class="task-item__title">{{ item.title }}</text>
          <view class="task-item__row">
            <text class="task-item__label">{{
              $t('statAnalysis.taskStatLeader')
            }}</text>
            <text class="task-item__value">{{
              item.leaderName || '--'
            }}</text>
          </view>
          <view class="task-item__row">
            <text class="task-item__label">{{
              $t('statAnalysis.taskStatExecutor')
            }}</text>
            <text class="task-item__value">{{
              item.executorName || '--'
            }}</text>
          </view>
          <view class="task-item__row">
            <text class="task-item__label">{{
              $t('statAnalysis.repairOrderDate')
            }}</text>
            <text class="task-item__value">{{ item.scheduleTimeText }}</text>
          </view>
        </view>

        <template #empty>
          <view class="task-popup__empty">
            <u-empty
              mode="list"
              :text="$t('statAnalysis.taskStatNoData')"
              margin-top="40"
            />
          </view>
        </template>
      </z-paging>
    </view>
  </CustomBottomPopup>
</template>

<script setup>
import { nextTick, ref, watch } from 'vue';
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

const pagingRef = ref(null);
const taskList = ref([]);

function reloadList() {
  pagingRef.value?.reload()?.catch(() => {});
}

async function queryList(pageNo, pageSizeParam) {
  if (!props.queryContext) {
    pagingRef.value?.complete([]);
    return;
  }

  try {
    const request = buildStatTaskSearchRequest(
      props.queryContext,
      pageNo - 1,
      pageSizeParam || PAGE_SIZE
    );
    if (!request) {
      pagingRef.value?.complete([]);
      return;
    }

    const res = await API.statAnalysis.searchTasks(request);
    const rows = parseStatTaskRows(res).map(normalizeStatTaskItem);
    pagingRef.value?.complete(rows);
  } catch (error) {
    console.error('[统计分析] 工单列表加载失败:', error);
    uni.showToast({ title: t('statAnalysis.taskStatLoadListFailed'), icon: 'none' });
    pagingRef.value?.complete(false);
  }
}

watch(
  () => [props.show, props.queryContext],
  ([visible, context]) => {
    if (visible && context) {
      nextTick(() => {
        reloadList();
      });
      return;
    }
    if (!visible) {
      taskList.value = [];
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

.task-popup__paging {
  height: 100%;
}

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
</style>
