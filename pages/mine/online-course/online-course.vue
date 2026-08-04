<template>
  <view class="page">
    <custom-nav-bar :title="$t('onlineCourse.pageTitle')" :show-back="true" bg-color="#ffffff" :blur="false" />

    <view class="toolbar">
      <view class="search-box">
        <uni-icons class="search-icon" type="search" size="18" color="#b8c1cc" />
        <input class="search-input" type="text" confirm-type="search" :placeholder="$t('common.search')"
          placeholder-class="search-placeholder" v-model="keyword" @confirm="onSearchConfirm" />
      </view>
      <view class="filter-btn" hover-class="filter-btn--active" @tap="onFilterTap">
        <uni-icons type="tune" size="22" color="#3278EE" />
      </view>
    </view>

    <view class="list-body">
      <z-paging
        v-if="listReady"
        ref="pagingRef"
        v-model="courseList"
        class="course-paging"
        :fixed="false"
        :auto="true"
        :default-page-size="pageSize"
        :safe-area-inset-bottom="true"
        :empty-view-fixed="true"
        :empty-view-text="$t('onlineCourse.emptyCourse')"
        :loading-more-default-text="$t('common.loadingMore')"
        :loading-more-no-more-text="$t('common.noMore')"
        @query="queryCourseList"
      >
        <view class="list-pad">
          <view v-for="item in courseList" :key="item.id" class="course-card" hover-class="course-card--active"
            @tap="onCardTap(item)">
            <view class="thumb-wrap">
              <image class="thumb" :src="getCourseCover(item)" mode="aspectFill" @error="onCoverError(item)" />
              <view class="status-badge" :class="'status-badge--' + statusBadgeKind(item.traineeStatus)">
                {{ statusLabel(item.traineeStatus) }}
              </view>
            </view>

            <view class="course-main">
              <text class="course-title">{{ item.courseName }}</text>
              <view class="meta-row">
                <uni-icons type="medal" size="16" color="#FFB800" />
                <text class="meta-text">{{ $t('onlineCourse.coursePoints', { points: item.coursePoints }) }}</text>
              </view>
              <view class="meta-row">
                <uni-icons type="fire-filled" size="16" color="#FF4D4F" />
                <text class="meta-text">{{ $t('onlineCourse.recentLearners', { count: item.studyCount }) }}</text>
              </view>
            </view>

            <view class="fav-col" hover-stop-propagation @tap.stop="toggleFavorite(item)">
              <uni-icons :type="item.isFavor ? 'star-filled' : 'star'" size="26"
                :color="item.isFavor ? '#FFCC00' : '#c0c4cc'" />
              <text class="fav-text">{{ item.isFavor ? $t('onlineCourse.unfavorite') : $t('onlineCourse.favorite') }}</text>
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
          <view class="filter-close" hover-class="filter-close--active" @tap="closeFilter">
            <uni-icons type="closeempty" size="22" color="#8c8c8c" />
          </view>
        </view>

        <view v-if="categoryOptions.length" class="filter-section">
          <text class="filter-section-title">{{ $t('onlineCourse.filterCategory') }}</text>
          <view class="filter-options filter-options--category">
            <view v-for="opt in categoryOptions" :key="opt.value" class="filter-chip"
              :class="{ 'filter-chip--selected': isDraftSelected('category', opt.value) }"
              @tap="toggleMulti('category', opt.value)">
              <text class="filter-chip-text">{{ opt.label }}</text>
              <view v-if="isDraftSelected('category', opt.value)" class="filter-chip-corner" aria-hidden="true">
                <text class="filter-chip-corner-check">✓</text>
              </view>
            </view>
          </view>
        </view>

        <view class="filter-section">
          <text class="filter-section-title">{{ $t('onlineCourse.filterFavorite') }}</text>
          <view class="filter-options">
            <view v-for="opt in favoriteOptions" :key="opt.value" class="filter-chip"
              :class="{ 'filter-chip--selected': isDraftSelected('favorite', opt.value) }"
              @tap="toggleMulti('favorite', opt.value)">
              <text class="filter-chip-text">{{ opt.label }}</text>
              <view v-if="isDraftSelected('favorite', opt.value)" class="filter-chip-corner" aria-hidden="true">
                <text class="filter-chip-corner-check">✓</text>
              </view>
            </view>
          </view>
        </view>

        <view class="filter-section">
          <text class="filter-section-title">{{ $t('onlineCourse.filterLearnStatus') }}</text>
          <view class="filter-options filter-options--triple">
            <view v-for="opt in statusOptions" :key="opt.value" class="filter-chip"
              :class="{ 'filter-chip--selected': isDraftSelected('learnStatus', opt.value) }"
              @tap="toggleMulti('learnStatus', opt.value)">
              <text class="filter-chip-text">{{ opt.label }}</text>
              <view v-if="isDraftSelected('learnStatus', opt.value)" class="filter-chip-corner" aria-hidden="true">
                <text class="filter-chip-corner-check">✓</text>
              </view>
            </view>
          </view>
        </view>

        <view class="filter-footer">
          <button class="filter-btn-reset" hover-class="filter-btn-reset--active" @tap="resetDraft">{{ $t('common.reset') }}</button>
          <button class="filter-btn-ok" hover-class="filter-btn-ok--active" @tap="confirmFilter">{{ $t('common.ok') }}</button>
        </view>
      </view>
    </view>
  </view>
  <custom-global-modal />
</template>

<script setup>

import { ref, reactive, onMounted, computed, nextTick } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user';
import {
	DEFAULT_COURSE_COVER,
	ONLINE_COURSE_PAGE_SIZE,
	resolveCourseCover,
	buildListQuery,
	statusBadgeKind,
	statusLabel,
	withAttachmentUrls,
} from '@/utils/online-course.js';

const { t } = useI18n();

const keyword = ref('');
const filterVisible = ref(false);

const categoryOptions = ref([]);
const userStore = userInfoStore();
const orgId = computed(() => userStore.userInfo?.currentOrgId || userStore.userInfo?.orgUnit?.id || '');

const favoriteOptions = computed(() => [
  { label: t('onlineCourse.favoriteMy'), value: 'fav' },
  { label: t('onlineCourse.favoriteNot'), value: 'unfav' },
]);

// 与 findOnlineCourse 入参 traineeStatus 一致：unlearned / learning / completed
const statusOptions = computed(() => [
  { label: t('onlineCourse.statusUnlearned'), value: 'unlearned' },
  { label: t('onlineCourse.statusLearning'), value: 'learning' },
  { label: t('common.completed'), value: 'completed' },
]);


const applied = reactive({
  category: [],
  favorite: [],
  learnStatus: [],
});

const draft = reactive({
  category: [],
  favorite: [],
  learnStatus: [],
});

const cloneDraftFromApplied = () => {
  draft.category = [...applied.category];
  draft.favorite = [...applied.favorite];
  draft.learnStatus = [...applied.learnStatus];
};

const openFilter = () => {
  cloneDraftFromApplied();
  filterVisible.value = true;
};

const closeFilter = () => {
  filterVisible.value = false;
};

const isDraftSelected = (key, value) => Array.isArray(draft[key]) && draft[key].includes(value);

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
  draft.category = [];
  draft.favorite = [];
  draft.learnStatus = [];
};

const confirmFilter = () => {
  applied.category = [...draft.category];
  applied.favorite = [...draft.favorite];
  applied.learnStatus = [...draft.learnStatus];
  filterVisible.value = false;
  reloadPaging();
};

const loadCourseClasses = async () => {
  if (!orgId.value) {
    categoryOptions.value = [];
    return;
  }
  try {
    const res = await API.onlineCourse.getOnlineCourseClassList({
      page: { page: 0, size: 99 },
      condition: {
        connect: 'AND',
        children: [
          { property: 'orgId', value: [orgId.value], operator: 'EQ', connect: 'SINGLE', children: null },
          { property: 'parent', value: [], operator: 'IS_NULL', connect: 'SINGLE', children: null },
        ],
      },
    });
    if (res.status === 'success') {
      categoryOptions.value = (res.data || []).map((row) => ({
        label: row.className || row.name || '—',
        value: String(row.id),
      }));
    }
  } catch {
    categoryOptions.value = [];
  }
};

const listReady = ref(false);
const pagingRef = ref(null);
const pageSize = ONLINE_COURSE_PAGE_SIZE;
const courseList = ref([]);

const listQuery = () => buildListQuery(keyword.value, applied);

function reloadPaging() {
  nextTick(() => {
    const paging = pagingRef.value;
    if (paging && typeof paging.reload === 'function') {
      paging.reload().catch(() => {});
    }
  });
}

function completePaging(rows, total) {
  const paging = pagingRef.value;
  if (!paging) return;
  if (total >= 0 && typeof paging.completeByTotal === 'function') {
    paging.completeByTotal(rows, total);
    return;
  }
  if (typeof paging.complete === 'function') {
    paging.complete(rows);
  }
}

async function queryCourseList(pageNo, pageSizeParam) {
  if (!orgId.value) {
    pagingRef.value?.complete([]);
    return;
  }
  try {
    const res = await API.onlineCourse.getOnlineCourseList({
      ...listQuery(),
      page: {
        orders: [{ direction: 'DESC', property: 'createdDate' }],
        page: pageNo - 1,
        size: pageSizeParam || pageSize,
      },
    });
    if (res.status !== 'success') throw new Error('request failed');
    const rows = withAttachmentUrls(res.data || []);
    const total = res.pageable?.totalElements ?? -1;
    completePaging(rows, total);
  } catch {
    showNoticeModal({ title: t('common.loadFailed'), icon: 'none' });
    pagingRef.value?.complete(false);
  }
}

const getCourseCover = (item) => resolveCourseCover(item);

const onCoverError = (item) => {
  if (item.cover !== DEFAULT_COURSE_COVER) item.cover = DEFAULT_COURSE_COVER;
};

onMounted(() => {
  loadCourseClasses();
  listReady.value = true;
});

const toggleFavorite = async (item) => {
  // 与 start-learn / 归档 userId 对齐，避免仅有 id 时静默失败
  const accountId =
    userStore.userInfo?.accountId ||
    userStore.userInfo?.userId ||
    userStore.userInfo?.id ||
    '';
  if (!accountId) {
    showNoticeModal({ title: t('onlineCourse.operationFail'), icon: 'none' });
    return;
  }
  try {
    if (item.isFavor) {
      const res = await API.onlineCourse.deleteTrainCourseFavors({
        courseId: item.id,
        accountId,
      });
      if (res.status !== 'success') throw new Error('deFavor failed');
      item.isFavor = false;
    } else {
      const res = await API.onlineCourse.createTrainCourseFavors({
        courseId: item.id,
        orgId: item.orgId || orgId.value,
        accountId,
      });
      if (res.status !== 'success') throw new Error('create favor failed');
      item.isFavor = true;
    }
  } catch {
    showNoticeModal({ title: t('onlineCourse.operationFail'), icon: 'none' });
  }
};

const onFilterTap = () => openFilter();

const onSearchConfirm = () => reloadPaging();

const onCardTap = (item) => {
  uni.navigateTo({ url: `/pages/mine/online-course/start-learn?id=${item.id}` });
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

.toolbar {
  display: flex;
  align-items: center;
  padding: 16rpx 24rpx 20rpx;
  background: #ffffff;
  flex-shrink: 0;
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
  opacity: 0.75;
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

.filter-options--triple {
  flex-wrap: nowrap;
}

/* 课程分类：每行最多 3 个，超出自动换行 */
.filter-options--category .filter-chip {
  flex: 0 0 calc((100% - 40rpx) / 3);
  width: calc((100% - 40rpx) / 3);
  max-width: calc((100% - 40rpx) / 3);
}

.filter-options--triple .filter-chip {
  // flex: 1 1 0;
  // min-width: 0;
  // height: 36px;
}

.filter-chip {
  position: relative;
  min-width: 0;
  // padding: 24rpx 20rpx;
  // calc(33.33333% - 6.66667px)
  width: calc(33.3% - 6.6px);
  height: 36px;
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

.filter-options:not(.filter-options--triple):not(.filter-options--category) .filter-chip {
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

/* 与学习中心筛选一致：右下角蓝色三角 + 白色对勾 */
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

.list-body {
  flex: 1;
  min-height: 0;
  height: 0;
  display: flex;
  flex-direction: column;
}

.course-paging {
  flex: 1;
  width: 100%;
  height: 100%;
  min-height: 0;
}

.list-pad {
  padding: 8rpx 24rpx;
  box-sizing: border-box;
}

.course-card {
  display: flex;
  flex-direction: row;
  align-items: stretch;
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
  // background-color: red;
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

.course-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  margin-left: 20rpx;
  margin-right: 12rpx;
  min-width: 0;
  padding: 4rpx 0;
}

.course-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #1a1a1a;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.meta-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  margin-top: 12rpx;
}

.meta-text {
  margin-left: 8rpx;
  font-size: 24rpx;
  color: #8c8c8c;
}

.fav-col {
  width: 120rpx;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  align-self: center;
}

.fav-text {
  margin-top: 8rpx;
  font-size: 22rpx;
  color: #8c8c8c;
  text-align: center;
}
</style>
