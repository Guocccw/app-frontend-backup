<template>
  <view class="rwp">
    <view v-if="loading" class="rwp-state">
      <u-loading-icon mode="circle" size="40" />
    </view>
    <view v-else-if="!sections.length" class="rwp-state">
      <u-empty
        mode="list"
        :text="$t('device.repairPendingExecFlowEmpty')"
        margin-top="80"
      />
    </view>
    <view v-else class="rwp-list">
      <view
        v-for="section in sections"
        :key="section.source"
        class="rwp-section"
      >
        <view
          class="rwp-head"
          hover-class="rwp-head--hover"
          :hover-stay-time="100"
          @click="toggleSection(section.source)"
        >
          <view class="rwp-head-icon">
            <u-icon name="clock-fill" size="32rpx" color="#ffffff" />
          </view>
          <text class="rwp-head-title">{{ section.title }}</text>
          <u-icon
            :name="
              isSectionExpanded(section.source) ? 'arrow-up' : 'arrow-down'
            "
            size="28rpx"
            color="#cccccc"
          />
        </view>

        <view v-if="isSectionExpanded(section.source)" class="rwp-body">
          <view
            v-for="(step, index) in section.steps"
            :key="`${section.source}-${index}`"
            class="rwp-item"
          >
            <view class="rwp-track">
              <view
                class="rwp-node"
                :class="step.done ? 'rwp-node--done' : 'rwp-node--pending'"
              >
                <u-icon
                  v-if="step.done"
                  name="checkmark"
                  size="24rpx"
                  color="#ffffff"
                />
                <text v-else class="rwp-node-dots">...</text>
              </view>
              <view
                v-if="index < section.steps.length - 1"
                class="rwp-line"
                :class="step.done ? 'rwp-line--done' : 'rwp-line--pending'"
              />
            </view>

            <view class="rwp-card">
              <view
                class="rwp-avatar"
                :class="{ 'rwp-avatar--muted': !step.done }"
              >
                <u-icon
                  name="account-fill"
                  size="40rpx"
                  :color="step.done ? '#ffffff' : '#b8c4d6'"
                />
              </view>
              <view class="rwp-card-main">
                <text class="rwp-card-title">{{ step.title }}</text>
                <text class="rwp-card-meta"
                  >{{ step.actionLabel }}{{ step.timeText }}</text
                >
                <text v-if="step.personName" class="rwp-card-person">{{
                  step.personName
                }}</text>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import {
  mapRepairWorkFlowProgressSections,
  REPAIR_WORKFLOW_PROGRESS_API_SOURCE,
} from '../utils/repair-workflow-progress.js';

const props = defineProps({
  taskId: {
    type: [String, Number],
    default: '',
  },
});

const { t: $t } = useI18n();

const loading = ref(false);
const sections = ref([]);
const expandedMap = reactive({});

const sectionTitleMap = computed(() => ({
  PATROL: $t('device.repairFlowSourcePatrol'),
  BUGREPORT: $t('device.repairFlowSourceBugReport'),
  INSPECTPLAN: $t('device.repairFlowSourceInspectPlan'),
  INSPECTWORK: $t('device.repairFlowSourceInspectWork'),
}));

const isSectionExpanded = source => expandedMap[source] !== false;

const toggleSection = source => {
  expandedMap[source] = !isSectionExpanded(source);
};

const initExpanded = list => {
  list.forEach(section => {
    if (expandedMap[section.source] === undefined) {
      expandedMap[section.source] = true;
    }
  });
};

const loadProgress = async () => {
  const id = props.taskId;
  if (!id) {
    sections.value = [];
    return;
  }
  loading.value = true;
  try {
    const res = await API.repair.getAllWorkFlowInfo({
      id,
      source: REPAIR_WORKFLOW_PROGRESS_API_SOURCE,
    });
    if (res?.status === 'success' && Array.isArray(res.data)) {
      const mapped = mapRepairWorkFlowProgressSections(
        res.data,
        sectionTitleMap.value
      );
      sections.value = mapped;
      initExpanded(mapped);
    } else {
      sections.value = [];
    }
  } catch (err) {
    console.error('[repair-workflow-progress] load failed', err);
    sections.value = [];
    uni.showToast({ title: $t('device.repairFlowLoadFail'), icon: 'none' });
  } finally {
    loading.value = false;
  }
};

watch(
  () => props.taskId,
  () => {
    loadProgress();
  },
  { immediate: true }
);
</script>

<style lang="scss" scoped>
.rwp {
  padding: 24rpx;
  box-sizing: border-box;
  min-height: 100%;
  background-color: $appBgColor;
}

.rwp-state {
  min-height: 50vh;
  display: flex;
  align-items: center;
  justify-content: center;
}

.rwp-list {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.rwp-section {
  background-color: #f5f5f5;
  border-radius: 12rpx;
  overflow: hidden;
}

.rwp-head {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 16rpx;
  padding: 20rpx 24rpx;
  background-color: #ffffff;
  box-sizing: border-box;
}

.rwp-head--hover {
  opacity: 0.92;
}

.rwp-head-icon {
  width: 48rpx;
  height: 48rpx;
  border-radius: 50%;
  background-color: #3dc99c;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.rwp-head-title {
  flex: 1;
  min-width: 0;
  font-size: 30rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 42rpx;
}

.rwp-body {
  padding: 8rpx 24rpx 24rpx;
  box-sizing: border-box;
}

.rwp-item {
  display: flex;
  flex-direction: row;
  align-items: stretch;
  gap: 16rpx;
}

.rwp-track {
  width: 40rpx;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.rwp-node {
  width: 36rpx;
  height: 36rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  z-index: 1;
}

.rwp-node--done {
  background-color: #3dc99c;
}

.rwp-node--pending {
  background-color: #e8e8e8;
}

.rwp-node-dots {
  font-size: 20rpx;
  font-weight: 700;
  color: #999999;
  line-height: 1;
  letter-spacing: -2rpx;
}

.rwp-line {
  flex: 1;
  width: 4rpx;
  min-height: 48rpx;
  margin: 4rpx 0;
  border-radius: 2rpx;
}

.rwp-line--done {
  background-color: #3dc99c;
}

.rwp-line--pending {
  background-color: #e0e0e0;
}

.rwp-card {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  gap: 20rpx;
  padding: 20rpx 24rpx;
  margin-bottom: 16rpx;
  background-color: #ffffff;
  border-radius: 8rpx;
  box-sizing: border-box;
}

.rwp-avatar {
  width: 72rpx;
  height: 72rpx;
  border-radius: 50%;
  background-color: #006fff;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.rwp-avatar--muted {
  background-color: #d9e6f5;
}

.rwp-card-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.rwp-card-title {
  font-size: 30rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 42rpx;
  word-break: break-all;
}

.rwp-card-meta {
  font-size: 24rpx;
  color: $textLighterColor;
  line-height: 34rpx;
}

.rwp-card-person {
  font-size: 24rpx;
  color: $textLighterColor;
  line-height: 34rpx;
}
</style>
