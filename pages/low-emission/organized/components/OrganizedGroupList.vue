<template>
  <view class="groups-wrap">
    <view v-if="isLoading" class="state-tip">{{ loadingText }}</view>
    <view v-else-if="groupedPoints.length === 0" class="state-tip">{{
      emptyText
    }}</view>
    <view v-else class="group-list">
      <view v-for="group in groupedPoints" :key="group.key" class="group-card">
        <view class="group-head">
          <text class="group-title">{{ group.eqtName }}</text>
        </view>

        <view class="point-list">
          <view
            v-for="point in group.points"
            :key="point.id"
            class="point-row"
            :class="{ 'point-row-selected': isSelected(point.id) }"
            @click="handleTogglePoint(point)"
          >
            <view class="point-text">
              <text class="point-name">{{ point.pointName }}</text>
            </view>
            <view class="point-metric">
              <text
                class="point-value"
                :class="{ 'point-value-on': !isNaN(point.powerTagValue) }"
              >
                {{ point.powerTagValue }}
              </text>
              <u-badge
                :is-dot="true"
                :bg-color="point.active ? '#1ec842' : '#d6d8dc'"
                custom-style="box-shadow: 0 0 4rpx rgba(0, 0, 0, 0.18);"
              />
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue';

// Props / Emits：对外契约保持不变
const props = defineProps({
  points: {
    type: Array,
    default: () => [],
  },
  selectedIds: {
    type: Array,
    default: () => [],
  },
  isLoading: {
    type: Boolean,
    default: false,
  },
  loadingText: {
    type: String,
    default: '加载中...',
  },
  emptyText: {
    type: String,
    default: '暂无数据',
  },
});

const emit = defineEmits(['toggle-point']);

// 工具函数：统一字符串化，避免空值和空白字符造成分组异常
const normalizeString = value => {
  if (value === null || value === undefined) return '';
  return String(value).trim();
};

// 派生数据：按设备名聚合点位，保持首次出现顺序
const groupedPoints = computed(() => {
  const source = Array.isArray(props.points) ? props.points : [];
  const groupsByName = new Map();

  for (const point of source) {
    const eqtName = normalizeString(point?.eqtName) || '--';

    if (!groupsByName.has(eqtName)) {
      groupsByName.set(eqtName, {
        key: eqtName,
        eqtName,
        points: [],
      });
    }

    groupsByName.get(eqtName).points.push(point);
  }

  return [...groupsByName.values()];
});

// 派生数据：选中 id 统一转为字符串集合，减少模板渲染时重复遍历
const selectedIdSet = computed(() => {
  const source = Array.isArray(props.selectedIds) ? props.selectedIds : [];
  return new Set(source.map(id => String(id)));
});

// 事件处理
const isSelected = pointId => selectedIdSet.value.has(String(pointId));

const handleTogglePoint = point => {
  emit('toggle-point', point);
};
</script>

<style lang="scss" scoped>
.groups-wrap {
  flex: 1;
  padding: 14rpx 12rpx 0;
  box-sizing: border-box;
}

.state-tip {
  padding: 44rpx 0;
  text-align: center;
  color: #5e7088;
  font-size: 26rpx;
}

.group-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.group-card {
  background: #ffffff;
  border: 1rpx solid #e5ebf2;
  border-radius: 10rpx;
  overflow: hidden;
}

.group-head {
  min-height: 64rpx;
  display: flex;
  align-items: center;
  padding: 0 20rpx;
  background: #f7fafc;
  border-bottom: 1rpx solid #edf2f7;
}

.group-title {
  color: #1e3250;
  font-size: 28rpx;
  font-weight: 600;
  line-height: 1.35;
}

.point-list {
  display: flex;
  flex-direction: column;
}

.point-row {
  min-height: 92rpx;
  padding: 14rpx 20rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1rpx solid #eef3f7;
  box-sizing: border-box;
}

.point-row:last-child {
  border-bottom: none;
}

.point-row-selected {
  background: #edf5ff;
}

.point-text {
  flex: 1;
  min-width: 0;
  margin-right: 20rpx;
}

.point-name {
  display: block;
  color: #1f2f45;
  font-size: 29rpx;
  line-height: 1.35;
  word-break: break-all;
}

.point-metric {
  display: flex;
  align-items: center;
  gap: 12rpx;
  flex-shrink: 0;
}

.point-value {
  min-width: 94rpx;
  text-align: right;
  color: #1f2f45;
  font-size: 34rpx;
  font-weight: 600;
  line-height: 1;
}

.point-value-on {
  color: #1ec842;
}
</style>
