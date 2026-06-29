<template>
  <view class="page">
    <custom-nav-bar
      :title="$t('learningCenter.pageTitle')"
      :show-back="true"
      bg-color="#ffffff"
      :blur="false"
    />

    <view class="page-head">
      <view class="hero">
        <view class="hero-blue">
          <text class="hero-name">{{
            userInfo.personName || userInfo.loginName || ''
          }}</text>
          <text class="hero-points">{{
            $t('learningCenter.totalPoints', { score: materials.score || 0 })
          }}</text>
        </view>
        <view class="stats-card">
          <view class="stat-cell">
            <text class="stat-num">{{ materials.finished || 0 }}</text>
            <text class="stat-label">{{
              $t('learningCenter.statFinishedTrain')
            }}</text>
          </view>
          <view class="stat-cell">
            <text class="stat-num">{{
              Number(materials.percent || 0).toFixed(0)
            }}</text>
            <text class="stat-label">{{
              $t('learningCenter.statTrainRate')
            }}</text>
          </view>
          <view class="stat-cell">
            <text class="stat-num">{{ materials.examComplete || 0 }}</text>
            <text class="stat-label">{{
              $t('learningCenter.statFinishedExam')
            }}</text>
          </view>
          <view class="stat-cell">
            <text class="stat-num">{{
              Number(materials.examQualifiedPercent || 0).toFixed(0)
            }}</text>
            <text class="stat-label">{{
              $t('learningCenter.statPassRate')
            }}</text>
          </view>
        </view>
      </view>

      <view class="toolbar">
        <view class="search-box">
          <uni-icons
            class="search-icon"
            type="search"
            size="18"
            color="#b8c1cc"
          />
          <input
            class="search-input"
            type="text"
            confirm-type="search"
            :placeholder="$t('common.search')"
            placeholder-class="search-placeholder"
            v-model="keyword"
            @confirm="onSearchConfirm"
          />
        </view>
        <view
          class="filter-btn"
          hover-class="filter-btn--active"
          @tap="openFilter"
        >
          <uni-icons type="tune" size="22" color="#3278EE" />
        </view>
      </view>

      <view class="tabs">
        <view
          class="tab-item"
          :class="{ 'tab-item--active': activeTab === 'train' }"
          @tap="activeTabClick('train')"
        >
          <text class="tab-text">{{ $t('learningCenter.tabTrain') }}</text>
          <view class="tab-badge" v-if="trainTabBadge">{{
            trainTabBadge > 99 ? '99+' : trainTabBadge
          }}</view>
        </view>
        <view
          class="tab-item"
          :class="{ 'tab-item--active': activeTab === 'exam' }"
          @tap="activeTabClick('exam')"
        >
          <text class="tab-text">{{ $t('learningCenter.tabExam') }}</text>
          <view class="tab-badge" v-if="examTabBadge">{{
            examTabBadge > 99 ? '99+' : examTabBadge
          }}</view>
        </view>
      </view>
    </view>

    <view class="list-body">
      <z-paging
        v-if="listReady && activeTab === 'train'"
        ref="trainPagingRef"
        v-model="trainList"
        class="list-paging"
        :fixed="false"
        :auto="true"
        :default-page-size="pageSize"
        :safe-area-inset-bottom="true"
        :empty-view-fixed="true"
        :empty-view-text="$t('learningCenter.emptyTrain')"
        :loading-more-default-text="$t('common.loadingMore')"
        :loading-more-no-more-text="$t('common.noMore')"
        @query="queryTrainList"
      >
        <view class="list-wrap">
          <view
            v-for="item in trainList"
            :key="item.id"
            class="course-card"
            hover-class="course-card--active"
            @tap="onTrainCardTap(item)"
          >
            <view class="thumb-wrap">
              <image class="thumb" :src="item.cover" mode="aspectFill" />
              <view
                class="status-badge"
                :class="'status-badge--' + item.status"
                >{{ item.statusLabel }}</view
              >
            </view>
            <view class="course-body">
              <text class="course-title">{{ item.title }}</text>
              <text class="course-meta">{{
                $t('learningCenter.startTimeLabel', { time: item.startTime })
              }}</text>
              <text class="course-meta">{{
                $t('learningCenter.endTimeLabel', { time: item.endTime })
              }}</text>
              <view class="course-actions">
                <text
                  v-if="item.actionText"
                  class="action-btn"
                  :class="'action-btn--' + item.actionKind"
                  >{{ item.actionText }}</text
                >
              </view>
            </view>
          </view>
        </view>
      </z-paging>

      <z-paging
        v-if="listReady && activeTab === 'exam'"
        ref="examPagingRef"
        v-model="examList"
        class="list-paging"
        :fixed="false"
        :auto="true"
        :default-page-size="pageSize"
        :safe-area-inset-bottom="true"
        :empty-view-fixed="true"
        :empty-view-text="$t('learningCenter.emptyExam')"
        :loading-more-default-text="$t('common.loadingMore')"
        :loading-more-no-more-text="$t('common.noMore')"
        @query="queryExamList"
      >
        <view class="list-wrap">
          <view
            v-for="item in examList"
            :key="item.id"
            class="course-card"
            hover-class="course-card--active"
            @tap="onExamCardTap(item)"
          >
            <view class="thumb-wrap">
              <image class="thumb" :src="item.cover" mode="aspectFill" />
              <view
                class="status-badge"
                :class="'status-badge--' + item.status"
                >{{ item.statusLabel }}</view
              >
            </view>
            <view class="course-body">
              <view class="course-title-row">
                <text class="course-title">{{ item.title }}</text>
                <text
                  v-if="item.myExamCount > 0"
                  class="exam-record-link"
                  @tap.stop="onExamRecordTap(item)"
                  >{{ $t('learningCenter.examRecord') }}</text
                >
              </view>
              <text v-if="item.durationMin" class="course-meta">{{
                $t('learningCenter.examDuration', { minutes: item.durationMin })
              }}</text>
              <text class="course-meta">{{
                $t('learningCenter.startTimeLabel', { time: item.startTime })
              }}</text>
              <text class="course-meta">{{
                $t('learningCenter.endTimeLabel', { time: item.endTime })
              }}</text>
              <view class="course-actions">
                <text
                  v-if="item.actionText"
                  class="action-btn"
                  :class="'action-btn--' + item.actionKind"
                  >{{ item.actionText }}</text
                >
              </view>
            </view>
          </view>
        </view>
      </z-paging>
    </view>

    <view v-if="filterVisible" class="filter-mask" @tap="closeFilter" />
    <view class="filter-sheet" :class="{ 'filter-sheet--open': filterVisible }">
      <view class="filter-sheet-inner">
        <view class="filter-sheet-head">
          <view />
          <view
            class="filter-close"
            hover-class="filter-close--active"
            @tap="closeFilter"
          >
            <uni-icons type="closeempty" size="22" color="#8c8c8c" />
          </view>
        </view>

        <template v-if="activeTab === 'train'">
          <view class="filter-section">
            <text class="filter-section-title">{{
              $t('learningCenter.filterPlanStatus')
            }}</text>
            <view class="filter-options filter-options--triple">
              <view
                v-for="opt in planStatusOptions"
                :key="opt.value"
                class="filter-chip"
                :class="{
                  'filter-chip--selected': isDraftSelected(
                    'planStatus',
                    opt.value
                  ),
                }"
                @tap="toggleMulti('planStatus', opt.value)"
              >
                <text class="filter-chip-text">{{ opt.label }}</text>
                <view
                  v-if="isDraftSelected('planStatus', opt.value)"
                  class="filter-chip-corner"
                  aria-hidden="true"
                >
                  <text class="filter-chip-corner-check">✓</text>
                </view>
              </view>
            </view>
          </view>

          <view class="filter-section">
            <text class="filter-section-title">{{
              $t('learningCenter.filterLearnStatus')
            }}</text>
            <view class="filter-options filter-options--triple">
              <view
                v-for="opt in learnStatusOptions"
                :key="opt.value"
                class="filter-chip"
                :class="{
                  'filter-chip--selected': isDraftSelected(
                    'traineeStatus',
                    opt.value
                  ),
                }"
                @tap="toggleMulti('traineeStatus', opt.value)"
              >
                <text class="filter-chip-text">{{ opt.label }}</text>
                <view
                  v-if="isDraftSelected('traineeStatus', opt.value)"
                  class="filter-chip-corner"
                  aria-hidden="true"
                >
                  <text class="filter-chip-corner-check">✓</text>
                </view>
              </view>
            </view>
          </view>
        </template>

        <template v-else>
          <view class="filter-section">
            <text class="filter-section-title">{{
              $t('learningCenter.filterExamStatus')
            }}</text>
            <view class="filter-options filter-options--triple">
              <view
                v-for="opt in examTaskStatusOptions"
                :key="opt.value"
                class="filter-chip"
                :class="{
                  'filter-chip--selected': isDraftSelected(
                    'examTaskStatus',
                    opt.value
                  ),
                }"
                @tap="toggleMulti('examTaskStatus', opt.value)"
              >
                <text class="filter-chip-text">{{ opt.label }}</text>
                <view
                  v-if="isDraftSelected('examTaskStatus', opt.value)"
                  class="filter-chip-corner"
                  aria-hidden="true"
                >
                  <text class="filter-chip-corner-check">✓</text>
                </view>
              </view>
            </view>
          </view>

          <view class="filter-section">
            <text class="filter-section-title">{{
              $t('learningCenter.filterExamResult')
            }}</text>
            <view class="filter-options filter-options--triple">
              <view
                v-for="opt in examResultStatusOptions"
                :key="opt.value"
                class="filter-chip"
                :class="{
                  'filter-chip--selected': isDraftSelected(
                    'examStatus',
                    opt.value
                  ),
                }"
                @tap="toggleMulti('examStatus', opt.value)"
              >
                <text class="filter-chip-text">{{ opt.label }}</text>
                <view
                  v-if="isDraftSelected('examStatus', opt.value)"
                  class="filter-chip-corner"
                  aria-hidden="true"
                >
                  <text class="filter-chip-corner-check">✓</text>
                </view>
              </view>
            </view>
          </view>
        </template>

        <view class="filter-footer">
          <button
            class="filter-btn-reset"
            hover-class="filter-btn-reset--active"
            @tap="resetDraft"
          >
            {{ $t('learningCenter.filterReset') }}
          </button>
          <button
            class="filter-btn-ok"
            hover-class="filter-btn-ok--active"
            @tap="confirmFilter"
          >
            {{ $t('learningCenter.filterConfirm') }}
          </button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, reactive, onMounted, nextTick } from 'vue';
import { $t } from '@/locale';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user';
import {
  LEARNING_PAGE_SIZE,
  buildTrainListCondition,
  buildExamListCondition,
  mapTrainListItem,
  mapExamListItem,
} from '@/utils/learning-center.js';

const userStore = userInfoStore();
const userInfo = userStore.userInfo;
const orgId = computed(
  () => userInfo?.currentOrgId || userInfo?.orgUnit?.id || ''
);

const keyword = ref('');
const activeTab = ref('train');
const filterVisible = ref(false);
const listReady = ref(false);
const trainPagingRef = ref(null);
const examPagingRef = ref(null);
const pageSize = LEARNING_PAGE_SIZE;

const trainList = ref([]);
const examList = ref([]);

const materials = ref({
  examComplete: '0',
  examQualifiedPercent: '0',
  finished: '0',
  incompleteExam: '0',
  percent: '0',
  record: '0',
  score: '0',
});

const trainTabBadge = computed(() => Number(materials.value.record) || 0);
const examTabBadge = computed(
  () => Number(materials.value.incompleteExam) || 0
);

const activeTabClick = tab => {
  if (activeTab.value === tab) return;
  activeTab.value = tab;
};

function getActivePagingRef() {
  return activeTab.value === 'train'
    ? trainPagingRef.value
    : examPagingRef.value;
}

function reloadPaging() {
  nextTick(() => {
    const paging = getActivePagingRef();
    if (paging && typeof paging.reload === 'function') {
      paging.reload().catch(() => {});
    }
  });
}

async function queryTrainList(pageNo, pageSizeParam) {
  if (!orgId.value) {
    trainPagingRef.value?.complete([]);
    return;
  }
  try {
    if (pageNo === 1) {
      fetchTrainCourseTasksMaterials();
    }
    const res = await API.learningCenter.searchMyTrain({
      page: {
        orders: [{ direction: 'DESC', property: 'id' }],
        page: pageNo - 1,
        size: pageSizeParam || pageSize,
      },
      condition: buildTrainListCondition(orgId.value, applied, keyword.value),
      addition: null,
    });
    if (res.status !== 'success') throw new Error('request failed');
    const rows = (res.data || []).map(mapTrainListItem);
    trainPagingRef.value?.complete(rows);
  } catch (e) {
    uni.showToast({
      title: $t('learningCenter.trainListLoadFail'),
      icon: 'none',
    });
    trainPagingRef.value?.complete(false);
  }
}

async function queryExamList(pageNo, pageSizeParam) {
  if (!orgId.value) {
    examPagingRef.value?.complete([]);
    return;
  }
  try {
    if (pageNo === 1) {
      fetchTrainCourseTasksMaterials();
    }
    const res = await API.learningCenter.getMyExamList({
      page: {
        orders: [{ direction: 'DESC', property: 'id' }],
        page: pageNo - 1,
        size: pageSizeParam || pageSize,
      },
      condition: buildExamListCondition(orgId.value, applied, keyword.value),
      addition: null,
    });
    if (res.status !== 'success') throw new Error('request failed');
    const rows = (res.data || []).map(mapExamListItem);
    examPagingRef.value?.complete(rows);
  } catch (e) {
    uni.showToast({
      title: $t('learningCenter.examListLoadFail'),
      icon: 'none',
    });
    examPagingRef.value?.complete(false);
  }
}

// 与后端 train_exam_task_status 字典值一致
const examTaskStatusOptions = computed(() => [
  { label: $t('learningCenter.planNotStarted'), value: 'not_started' },
  { label: $t('learningCenter.planInProgress'), value: 'in_progress' },
  { label: $t('learningCenter.planEnded'), value: 'complete' },
]);

// 与后端 train_task_examinee_status 字典值一致
const examResultStatusOptions = computed(() => [
  { label: $t('learningCenter.examUncommitted'), value: 'uncommitted' },
  { label: $t('learningCenter.planInProgress'), value: 'in_progress' },
  { label: $t('learningCenter.examQualified'), value: 'qualified' },
  { label: $t('learningCenter.examUnqualified'), value: 'unqualified' },
  { label: $t('learningCenter.examToBeMarked'), value: 'to_be_marked' },
]);

// 与后端 taskStatusTemp / traineeStatus 字典值一致
const planStatusOptions = computed(() => [
  { label: $t('learningCenter.planNotStarted'), value: 'not_started' },
  { label: $t('learningCenter.planInProgress'), value: 'under_way' },
  { label: $t('learningCenter.planEnded'), value: 'ended' },
]);

const learnStatusOptions = computed(() => [
  { label: $t('learningCenter.statusUnlearned'), value: 'unlearned' },
  { label: $t('learningCenter.statusLearning'), value: 'learning' },
  { label: $t('learningCenter.statusCompleted'), value: 'completed' },
]);

const applied = reactive({
  planStatus: [],
  traineeStatus: [],
  examTaskStatus: [],
  examStatus: [],
});

const draft = reactive({
  planStatus: [],
  traineeStatus: [],
  examTaskStatus: [],
  examStatus: [],
});

const fetchTrainCourseTasksMaterials = async () => {
  try {
    const res = await API.learningCenter.getTrainCourseTasksMaterials({
      page: {
        orders: [{ direction: 'DESC', property: 'id' }],
        page: 0,
        size: 15,
      },
      condition: buildTrainListCondition(
        orgId.value,
        {
          planStatus: [],
          traineeStatus: [],
          examTaskStatus: [],
          examStatus: [],
        },
        ''
      ),
      addition: null,
    });
    if (res.status === 'success' && res.data) {
      materials.value = res.data;
    }
  } catch (e) {
    /* 统计失败不阻断列表 */
  }
};

onMounted(() => {
  fetchTrainCourseTasksMaterials();
  listReady.value = true;
});

const cloneDraftFromApplied = () => {
  draft.planStatus = [...applied.planStatus];
  draft.traineeStatus = [...applied.traineeStatus];
  draft.examTaskStatus = [...applied.examTaskStatus];
  draft.examStatus = [...applied.examStatus];
};

const openFilter = () => {
  cloneDraftFromApplied();
  filterVisible.value = true;
};

const closeFilter = () => {
  filterVisible.value = false;
};

const isDraftSelected = (key, value) =>
  Array.isArray(draft[key]) && draft[key].includes(value);

const toggleMulti = (key, value) => {
  if (!Array.isArray(draft[key])) {
    draft[key] = [];
  }
  const idx = draft[key].indexOf(value);
  if (idx >= 0) {
    draft[key].splice(idx, 1);
  } else {
    draft[key].push(value);
  }
};

const resetDraft = () => {
  if (activeTab.value === 'train') {
    draft.planStatus = [];
    draft.traineeStatus = [];
  } else {
    draft.examTaskStatus = [];
    draft.examStatus = [];
  }
};

const confirmFilter = () => {
  if (activeTab.value === 'train') {
    applied.planStatus = [...draft.planStatus];
    applied.traineeStatus = [...draft.traineeStatus];
  } else {
    applied.examTaskStatus = [...draft.examTaskStatus];
    applied.examStatus = [...draft.examStatus];
  }
  filterVisible.value = false;
  reloadPaging();
};

const onSearchConfirm = () => reloadPaging();

const onTrainCardTap = item => {
  const raw = item.raw || {};
  const now = Date.now();
  if (raw.courseStartDate > now) {
    uni.showToast({
      title: $t('learningCenter.trainNotStarted'),
      icon: 'none',
    });
    return;
  }
  if (raw.courseEndDate < now) return;
  uni.navigateTo({
    url: `/pages/mine/online-course/start-learn?from=study&id=${item.id}`,
  });
};

const onExamCardTap = item => {
  if (item.ended || !item.canEnter) return;
  const q = [
    `examAccountId=${encodeURIComponent(item.examAccountId || item.id)}`,
    `taskId=${encodeURIComponent(item.taskId || '')}`,
    `title=${encodeURIComponent(item.title)}`,
  ].join('&');
  uni.navigateTo({
    url: `/pages/mine/learning-center/start-exam/start-exam?${q}`,
  });
};

const onExamRecordTap = item => {
  const q = [
    `examAccountId=${encodeURIComponent(item.examAccountId || item.id)}`,
    `examName=${encodeURIComponent(item.title)}`,
  ].join('&');
  uni.navigateTo({
    url: `/pages/mine/learning-center/exam-record/exam-record?${q}`,
  });
};
</script>

<style lang="scss" scoped>
.page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: $appBgColor;
  box-sizing: border-box;
}

.page-head {
  flex-shrink: 0;
}

.list-body {
  flex: 1;
  min-height: 0;
  height: 0;
  display: flex;
  flex-direction: column;
}

.list-paging {
  flex: 1;
  width: 100%;
  height: 100%;
  min-height: 0;
}

.hero {
  position: relative;
  padding-bottom: 8rpx;
}

.hero-blue {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  padding: 28rpx 32rpx 56rpx;
  background: linear-gradient(180deg, #3278ee 0%, #2b6fd8 100%);
}

.hero-name,
.hero-points {
  font-size: 28rpx;
  color: #ffffff;
}

.stats-card {
  margin: -40rpx 24rpx 0;
  padding: 28rpx 16rpx;
  background: #ffffff;
  border-radius: 16rpx;
  box-shadow: 0 8rpx 32rpx rgba(50, 120, 238, 0.12);
  display: flex;
  flex-direction: row;
  position: relative;
  z-index: 1;
}

.stat-cell {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stat-num {
  font-size: 36rpx;
  font-weight: 600;
  color: #1a1a1a;
  line-height: 1.2;
}

.stat-label {
  margin-top: 12rpx;
  font-size: 22rpx;
  color: #8c8c8c;
}

.toolbar {
  display: flex;
  flex-direction: row;
  align-items: center;
  padding: 24rpx 24rpx 16rpx;
  background: #fff;
}

.search-box {
  flex: 1;
  display: flex;
  align-items: center;
  height: 72rpx;
  padding: 0 24rpx;
  background: #f2f4f7;
  border-radius: 36rpx;
}

.search-icon {
  margin-right: 12rpx;
  flex-shrink: 0;
}

.search-input {
  flex: 1;
  height: 72rpx;
  font-size: 28rpx;
  color: #1a1a1a;
}

.search-placeholder {
  color: #b8c1cc;
}

.filter-btn {
  margin-left: 20rpx;
  width: 72rpx;
  height: 72rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #ffffff;
  border-radius: 36rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.06);
}

.filter-btn--active {
  opacity: 0.85;
}

.tabs {
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  padding: 8rpx 24rpx 20rpx;
  gap: 80rpx;
  background: #ffffff;
  margin-bottom: 20rpx;
}

.tab-item {
  position: relative;
  display: flex;
  flex-direction: row;
  align-items: center;
  padding-bottom: 12rpx;
}

.tab-text {
  font-size: 30rpx;
  color: #8c8c8c;
}

.tab-item--active .tab-text {
  color: #3278ee;
  font-weight: 600;
}

.tab-item--active::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 0;
  transform: translateX(-50%);
  width: 48rpx;
  height: 6rpx;
  background: #3278ee;
  border-radius: 3rpx;
}

.tab-badge {
  margin-left: 8rpx;
  min-width: 32rpx;
  height: 32rpx;
  padding: 0 8rpx;
  background: #ff4d4f;
  border-radius: 16rpx;
  font-size: 20rpx;
  color: #ffffff;
  line-height: 32rpx;
  text-align: center;
}

.list-wrap {
  padding: 0 24rpx calc(24rpx + env(safe-area-inset-bottom));
}

.list-wrap--placeholder {
  padding-top: 80rpx;
}

.course-card {
  display: flex;
  flex-direction: row;
  background: #ffffff;
  border-radius: 16rpx;
  padding: 24rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 4rpx 24rpx rgba(0, 0, 0, 0.06);
}

.course-card--active {
  opacity: 0.96;
}

.thumb-wrap {
  position: relative;
  width: 176rpx;
  height: 176rpx;
  flex-shrink: 0;
  border-radius: 12rpx;
  overflow: hidden;
}

.thumb {
  width: 100%;
  height: 100%;
}

.status-badge {
  position: absolute;
  top: 0;
  left: 0;
  padding: 6rpx 14rpx;
  font-size: 20rpx;
  color: #ffffff;
  border-radius: 0 0 12rpx 0;
  line-height: 1.2;
}

.status-badge--not_started {
  background: #ff4d4f;
}

.status-badge--in_progress {
  background: #fa8c16;
}

.status-badge--completed {
  background: #8c8c8c;
}

.course-body {
  flex: 1;
  margin-left: 20rpx;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.course-title-row {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12rpx;
}

.course-title {
  flex: 1;
  min-width: 0;
  font-size: 30rpx;
  font-weight: 600;
  color: #1a1a1a;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  line-clamp: 2;
  -webkit-line-clamp: 2;
}

.exam-record-link {
  flex-shrink: 0;
  font-size: 24rpx;
  color: #3278ee;
}

.course-meta {
  margin-top: 12rpx;
  font-size: 24rpx;
  color: #8c8c8c;
}

.course-actions {
  margin-top: auto;
  padding-top: 16rpx;
  display: flex;
  flex-direction: row;
  justify-content: flex-end;
}

.action-btn {
  font-size: 26rpx;
}

.action-btn--start,
.action-btn--retry {
  color: #3278ee;
}

.action-btn--continue {
  color: #52c41a;
}

.action-btn--ended {
  color: #bfbfbf;
}

.filter-mask {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.45);
  z-index: 998;
}

.filter-sheet {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 999;
  transform: translateY(100%);
  transition: transform 0.28s ease;
  pointer-events: none;
}

.filter-sheet--open {
  transform: translateY(0);
  pointer-events: auto;
}

.filter-sheet-inner {
  background: #ffffff;
  border-radius: 24rpx 24rpx 0 0;
  padding: 0 32rpx calc(24rpx + env(safe-area-inset-bottom));
  max-height: 85vh;
  overflow-y: auto;
  box-sizing: border-box;
}

.filter-sheet-head {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  height: 88rpx;
}

.filter-close {
  width: 64rpx;
  height: 64rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.filter-close--active {
  opacity: 0.7;
}

.filter-section {
  margin-bottom: 36rpx;
}

.filter-section-title {
  display: block;
  font-size: 28rpx;
  font-weight: 600;
  color: #1a1a1a;
  margin-bottom: 20rpx;
}

.filter-options {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: 20rpx;
}

/* 每行最多 3 个选项，超出自动换行（如考试结果 5 项：3+2） */
.filter-options--triple {
  flex-wrap: wrap;
}

.filter-options--triple .filter-chip {
  flex: 0 0 calc((100% - 40rpx) / 3);
  width: calc((100% - 40rpx) / 3);
  max-width: calc((100% - 40rpx) / 3);
  min-width: 0;
}

.filter-chip {
  position: relative;
  min-width: 0;
  padding: 24rpx 20rpx;
  background: #f0f2f5;
  border-radius: 8rpx;
  border: 2rpx solid transparent;
  box-sizing: border-box;
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.filter-options:not(.filter-options--triple) .filter-chip {
  flex: 1;
}

.filter-chip--selected {
  background: #ffffff;
  border-color: #3278ee;
}

.filter-chip-text {
  font-size: 28rpx;
  color: #595959;
}

.filter-chip--selected .filter-chip-text {
  color: #3278ee;
  font-weight: 500;
}

/* 选中态：右下角蓝色三角 + 白色对勾，与设计稿一致 */
.filter-chip-corner {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 36rpx;
  height: 36rpx;
  pointer-events: none;
}

.filter-chip-corner::after {
  content: '';
  position: absolute;
  right: 0;
  bottom: 0;
  width: 0;
  height: 0;
  border-style: solid;
  border-width: 0 0 36rpx 36rpx;
  border-color: transparent transparent #3278ee transparent;
}

.filter-chip-corner-check {
  position: absolute;
  right: 4rpx;
  bottom: 2rpx;
  z-index: 1;
  font-size: 16rpx;
  line-height: 1;
  color: #ffffff;
  font-weight: 700;
}

.filter-footer {
  display: flex;
  flex-direction: row;
  gap: 24rpx;
  margin-top: 8rpx;
  padding-top: 24rpx;
  padding-bottom: 8rpx;
  border-top: 1rpx solid #f0f0f0;
}

.filter-btn-reset,
.filter-btn-ok {
  flex: 1;
  height: 88rpx;
  line-height: 88rpx;
  font-size: 30rpx;
  border-radius: 12rpx;
  margin: 0;
  padding: 0;
  font-weight: 500;
}

.filter-btn-reset {
  background: #ffffff;
  color: #8c8c8c;
  border: 2rpx solid #e0e0e0;
}

.filter-btn-reset--active {
  opacity: 0.92;
}

.filter-btn-ok {
  background: #3278ee;
  color: #ffffff;
  border: none;
}

.filter-btn-ok--active {
  opacity: 0.9;
}

.filter-btn-reset::after,
.filter-btn-ok::after {
  border: none;
}
</style>
