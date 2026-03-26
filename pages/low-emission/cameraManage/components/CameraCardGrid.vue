<template>
  <view class="camera-grid-wrap">
    <view class="toolbar">
      <u-button size="mini" type="primary" @click="emit('open-filter')">
        筛选
      </u-button>
    </view>

    <view v-if="tabs.length > 0" class="tabs-wrap">
      <u-tabs
        :list="tabList"
        :current="activeIndex"
        :scrollable="true"
        line-color="#0f56db"
        line-height="4rpx"
        :active-style="{ color: '#0f56db', fontSize: '30rpx' }"
        :inactive-style="{ color: '#37578d', fontSize: '30rpx' }"
        item-style="height:72rpx;padding:0 24rpx;"
        @change="handleTabChange"
      />
    </view>

    <view class="grid-content">
      <view v-if="loading" class="state-tip">{{ loadingText }}</view>
      <view v-else-if="cameras.length === 0" class="state-tip">{{
        emptyText
      }}</view>
      <view v-else class="camera-list">
        <view v-for="item in cameras" :key="item.id" class="camera-card">
          <view class="card-head">
            <text class="camera-name">{{ item.camera.name || '--' }}</text>
            <text
              class="camera-status"
              :class="{
                'camera-status-online': item.status === '1',
                'camera-status-offline': item.status !== '1',
              }"
            >
              {{ item.status === '1' ? '在线' : '离线' }}
            </text>
          </view>

          <view class="card-body">
            <view class="card-info">
              <view class="info-row">
                <text class="info-label">编号：</text>
                <text class="info-value">{{ item.camera.code || '--' }}</text>
              </view>
              <view class="info-row">
                <text class="info-label">通道：</text>
                <text class="info-value">{{ item.channelNumber || '--' }}</text>
              </view>
            </view>
            <image
              class="card-decor"
              src="/static/image/low-emission/camera.png"
              mode="aspectFit"
            />
          </view>

          <view class="card-actions">
            <u-button
              size="small"
              plain
              type="primary"
              @click="emit('play-history', item)"
            >
              查看历史
            </u-button>
            <u-button
              size="small"
              plain
              type="primary"
              @click="emit('play-live', item)"
            >
              实时监控
            </u-button>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  tabs: {
    type: Array,
    default: () => [],
  },
  activeTabCode: {
    type: String,
    default: '',
  },
  cameras: {
    type: Array,
    default: () => [],
  },
  loading: {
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

const emit = defineEmits([
  'open-filter',
  'change-tab',
  'play-history',
  'play-live',
]);

const tabList = computed(() =>
  props.tabs.map(tab => ({
    name: tab.video?.name || tab.video?.code || '--',
  }))
);

const activeIndex = computed(() => {
  const index = props.tabs.findIndex(
    tab =>
      String(tab.video?.code || tab.video?.id) === String(props.activeTabCode)
  );
  return index >= 0 ? index : 0;
});

const resolveTabIndex = (payload, index) => {
  if (typeof index === 'number') return index;
  if (typeof payload === 'number') return payload;
  if (payload && typeof payload.index === 'number') return payload.index;
  return 0;
};

const handleTabChange = (payload, index) => {
  const nextIndex = resolveTabIndex(payload, index);
  const tab = props.tabs[nextIndex];
  const code = String(tab?.video?.code || tab?.video?.id || '');
  emit('change-tab', code);
};
</script>

<style lang="scss" scoped>
.camera-grid-wrap {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.toolbar {
  height: 84rpx;
  padding: 0 18rpx;
  background: #ffffff;
  border-bottom: 1rpx solid #e7edf6;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-sizing: border-box;
}

.tabs-wrap {
  background: #ffffff;
  border-bottom: 1rpx solid #e7edf6;
}

.tabs-wrap :deep(.u-tabs__wrapper__nav) {
  height: 72rpx;
  align-items: center;
}

.tabs-wrap :deep(.u-tabs__wrapper__nav__line) {
  bottom: 10rpx;
  border-radius: 4rpx;
}

.grid-content {
  flex: 1;
  min-height: 0;
  padding: 14rpx 12rpx 0;
  box-sizing: border-box;
}

.state-tip {
  padding: 48rpx 0;
  color: #5e7088;
  font-size: 26rpx;
  text-align: center;
}

.camera-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.camera-card {
  background: #ffffff;
  border: 1rpx solid #e4ebf4;
  border-radius: 12rpx;
  box-shadow: 0 4rpx 14rpx rgba(16, 48, 90, 0.08);
  overflow: hidden;
}

.card-head {
  min-height: 74rpx;
  padding: 0 18rpx;
  background: #f7fbff;
  border-bottom: 1rpx solid #e9eff8;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.camera-name {
  color: #173152;
  font-size: 28rpx;
  font-weight: 600;
  flex: 1;
  min-width: 0;
}

.camera-status {
  flex-shrink: 0;
  font-size: 24rpx;
  font-weight: 600;
}

.camera-status-online {
  color: #25bf49;
}

.camera-status-offline {
  color: #8d9aad;
}

.card-body {
  padding: 16rpx 18rpx;
  display: flex;
  align-items: center;
  justify-content: space-around;
}

.card-info {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 30rpx;
}

.info-row {
  display: flex;
  align-items: center;
}

.card-decor {
  width: 250rpx;
  height: 200rpx;
  margin-left: 16rpx;
  flex-shrink: 0;
}

.info-label {
  color: #5f7592;
  font-size: 24rpx;
}

.info-value {
  color: #1f3552;
  font-size: 24rpx;
}

.card-actions {
  padding: 0 18rpx 18rpx;
  display: grid;
  grid-template-columns: 1fr 1fr 275rpx;
  gap: 24rpx;
}
</style>

