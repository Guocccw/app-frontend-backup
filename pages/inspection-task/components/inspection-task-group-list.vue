<template>
  <view class="it-card-list">
    <template v-for="group in groups" :key="`${group.planId}`">
      <!-- 与归档一致：先按计划分组展示计划名称，再列设备卡片 -->
      <view v-if="group.planName" class="it-plan-title">
        <text class="it-plan-title-txt">{{ group.planName }}</text>
      </view>
      <view
        v-for="(item, index) in group.eqtList"
        :key="`${group.planId}-${item.eqtId}-${index}`"
        class="it-card"
        :class="{ 'it-card--selectable': selectable }"
        hover-class="it-card--hover"
        :hover-stay-time="100"
        @click="handleItemClick(item, group)"
      >
        <view
          v-if="selectable"
          class="it-card-check"
          @click.stop="toggleItemChecked(item)"
        >
          <view
            class="it-card-check-box"
            :class="{ 'it-card-check-box--checked': item.checked }"
          >
            <text v-if="item.checked" class="it-card-check-mark">✓</text>
          </view>
        </view>

        <view class="it-card-content">
          <view class="it-card-head">
            <text class="it-card-title">{{ item.equipmentTitle }}</text>
            <view class="it-card-tag">
              <text class="it-card-tag-txt">
                {{ schemeLabel }}{{ formatTaskNum(item.taskNum) }}
              </text>
            </view>
          </view>

          <view class="it-card-body">
            <view class="it-card-rows">
              <view v-if="item.showEstimatedTime" class="it-card-row">
                <view class="it-card-row-icon">
                  <u-icon
                    name="clock"
                    size="24rpx"
                    :color="INSPECTION_TASK_THEME.iconSub"
                  />
                </view>
                <text class="it-card-row-label">{{ startLabel }}：</text>
                <text class="it-card-row-value">{{ item.startTimeText }}</text>
              </view>

              <view v-if="item.showEstimatedTime" class="it-card-row">
                <view class="it-card-row-icon">
                  <u-icon
                    name="clock"
                    size="24rpx"
                    :color="INSPECTION_TASK_THEME.iconSub"
                  />
                </view>
                <text class="it-card-row-label">{{ endLabel }}：</text>
                <text class="it-card-row-value">{{ item.endTimeText }}</text>
              </view>

              <view v-else class="it-card-row">
                <view class="it-card-row-icon">
                  <u-icon
                    name="clock"
                    size="24rpx"
                    :color="INSPECTION_TASK_THEME.iconSub"
                  />
                </view>
                <text class="it-card-row-label">{{ actualEndLabel }}：</text>
                <text class="it-card-row-value">{{ item.endTimeText }}</text>
              </view>
            </view>

            <view v-if="!selectable" class="it-card-arrow">
              <u-icon
                name="arrow-right"
                size="28rpx"
                :color="INSPECTION_TASK_THEME.iconMuted"
              />
            </view>
          </view>
        </view>
      </view>
    </template>
  </view>
</template>

<script setup>
import { INSPECTION_TASK_THEME } from '../utils/inspection-task-theme.js';
import { toRefs } from 'vue';
import { formatTaskNum } from '../utils/inspection-task-list.js';

const props = defineProps({
  groups: { type: Array, default: () => [] },
  schemeLabel: { type: String, default: '' },
  startLabel: { type: String, default: '' },
  endLabel: { type: String, default: '' },
  actualEndLabel: { type: String, default: '' },
  selectable: { type: Boolean, default: false },
});

const { selectable } = toRefs(props);

const emit = defineEmits(['item-click', 'item-check-change']);

function handleItemClick(item, group) {
  if (selectable.value) return;
  emit('item-click', item, group);
}

function toggleItemChecked(item) {
  item.checked = !item.checked;
  emit('item-check-change', item.checked);
}
</script>

<style lang="scss" scoped>
@import '../utils/inspection-task-list-shared.scss';
</style>

