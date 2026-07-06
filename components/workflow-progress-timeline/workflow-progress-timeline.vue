<template>
  <view class="wpt">
    <view v-if="loading" class="wpt-state">
      <u-loading-icon mode="circle" size="40" />
    </view>
    <view v-else-if="!sections.length" class="wpt-state">
      <u-empty mode="list" :text="resolvedEmptyText" margin-top="80" />
    </view>
    <view v-else class="wpt-list">
      <view
        v-for="section in sections"
        :key="section.key"
        class="wpt-section"
      >
        <view
          class="wpt-head"
          hover-class="wpt-head--hover"
          :hover-stay-time="100"
          @click="toggleSection(section.key)"
        >
          <view class="wpt-head-icon">
            <u-icon name="clock-fill" size="32rpx" color="#ffffff" />
          </view>
          <text class="wpt-head-title">{{ section.title }}</text>
          <u-icon
            :name="isSectionExpanded(section.key) ? 'arrow-up' : 'arrow-down'"
            size="28rpx"
            color="#c8c9cc"
          />
        </view>

        <view v-if="isSectionExpanded(section.key)" class="wpt-body">
          <view
            v-for="(step, index) in section.steps"
            :key="`${section.key}-${index}`"
            class="wpt-item"
          >
            <view class="wpt-track">
              <view
                class="wpt-node"
                :class="step.done ? 'wpt-node--done' : 'wpt-node--pending'"
              >
                <u-icon
                  v-if="step.done"
                  name="checkmark"
                  size="24rpx"
                  color="#ffffff"
                />
                <text v-else class="wpt-node-dots">...</text>
              </view>
              <view
                v-if="index < section.steps.length - 1"
                class="wpt-line"
                :class="step.done ? 'wpt-line--done' : 'wpt-line--pending'"
              />
            </view>

            <view class="wpt-card">
              <view
                class="wpt-avatar"
                :class="{ 'wpt-avatar--muted': !step.done }"
              >
                <u-icon
                  name="account-fill"
                  size="40rpx"
                  :color="step.done ? '#ffffff' : '#c8c9cc'"
                />
              </view>
              <view class="wpt-card-main">
                <text class="wpt-card-title">{{ step.title }}</text>
                <text class="wpt-card-meta"
                  >{{ step.actionLabel }}{{ step.timeText }}</text
                >
                <text v-if="step.personName" class="wpt-card-person">{{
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
import { computed, reactive, watch } from 'vue';
import { useI18n } from 'vue-i18n';

/**
 * 工作流流程记录时间轴（纯展示）。
 * sections 每项：{ key, title, steps: [{ title, actionLabel, timeText, personName, done }] }
 */
const props = defineProps({
  sections: {
    type: Array,
    default: () => [],
  },
  loading: {
    type: Boolean,
    default: false,
  },
  emptyText: {
    type: String,
    default: '',
  },
});

const { t: $t } = useI18n();

const resolvedEmptyText = computed(
  () => props.emptyText || $t('common.noData')
);

const expandedMap = reactive({});

const isSectionExpanded = key => expandedMap[key] !== false;

const toggleSection = key => {
  expandedMap[key] = !isSectionExpanded(key);
};

const initExpanded = list => {
  (list || []).forEach(section => {
    const key = section?.key;
    if (key && expandedMap[key] === undefined) {
      expandedMap[key] = true;
    }
  });
};

watch(
  () => props.sections,
  list => {
    initExpanded(list);
  },
  { immediate: true, deep: true }
);
</script>

<style lang="scss" scoped>
.wpt {
  padding: 24rpx;
  box-sizing: border-box;
  min-height: 100%;
  background-color: $appBgColor;
}

.wpt-state {
  min-height: 50vh;
  display: flex;
  align-items: center;
  justify-content: center;
}

.wpt-list {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.wpt-section {
  background-color: $uni-bg-color-grey;
  border-radius: 12rpx;
  overflow: hidden;
}

.wpt-head {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 16rpx;
  padding: 20rpx 24rpx;
  background-color: $appLightBgColor;
  box-sizing: border-box;
}

.wpt-head--hover {
  opacity: 0.92;
}

.wpt-head-icon {
  width: 48rpx;
  height: 48rpx;
  border-radius: 50%;
  background-color: $uni-color-success;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.wpt-head-title {
  flex: 1;
  min-width: 0;
  font-size: 30rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 42rpx;
}

.wpt-body {
  padding: 8rpx 24rpx 24rpx;
  box-sizing: border-box;
}

.wpt-item {
  display: flex;
  flex-direction: row;
  align-items: stretch;
  gap: 16rpx;
}

.wpt-track {
  width: 40rpx;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.wpt-node {
  width: 36rpx;
  height: 36rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  z-index: 1;
}

.wpt-node--done {
  background-color: $uni-color-success;
}

.wpt-node--pending {
  background-color: $borderLightColor;
}

.wpt-node-dots {
  font-size: 20rpx;
  font-weight: 700;
  color: $textLighterColor;
  line-height: 1;
  letter-spacing: -2rpx;
}

.wpt-line {
  flex: 1;
  width: 4rpx;
  min-height: 48rpx;
  margin: 4rpx 0;
  border-radius: 2rpx;
}

.wpt-line--done {
  background-color: $uni-color-success;
}

.wpt-line--pending {
  background-color: $borderLightColor;
}

.wpt-card {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  gap: 20rpx;
  padding: 20rpx 24rpx;
  margin-bottom: 16rpx;
  background-color: $appLightBgColor;
  border-radius: 8rpx;
  box-sizing: border-box;
}

.wpt-avatar {
  width: 72rpx;
  height: 72rpx;
  border-radius: 50%;
  background-color: $mainColor;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.wpt-avatar--muted {
  background-color: rgba($mainColor, 0.12);
}

.wpt-card-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.wpt-card-title {
  font-size: 30rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 42rpx;
  word-break: break-all;
}

.wpt-card-meta {
  font-size: 24rpx;
  color: $textLighterColor;
  line-height: 34rpx;
}

.wpt-card-person {
  font-size: 24rpx;
  color: $textLighterColor;
  line-height: 34rpx;
}
</style>
