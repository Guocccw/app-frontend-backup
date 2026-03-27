<template>
  <view class="camera-grid-wrap">
    <view class="toolbar">
      <u-button size="mini" type="primary" @click="handleOpenFilter">
        筛选
      </u-button>
    </view>

    <view v-if="hasTabs" class="tabs-wrap">
      <u-tabs
        :list="tabList"
        :current="activeIndex"
        :scrollable="true"
        line-color="#0f56db"
        line-height="4rpx"
        :active-style="TAB_ACTIVE_STYLE"
        :inactive-style="TAB_INACTIVE_STYLE"
        :item-style="TAB_ITEM_STYLE"
        @change="handleTabChange"
      />
    </view>

    <view class="grid-content">
      <view v-if="loading" class="state-tip">{{ loadingText }}</view>
      <view v-else-if="cameraCards.length === 0" class="state-tip">{{
        emptyText
      }}</view>
      <view v-else class="camera-list">
        <view v-for="item in cameraCards" :key="item.raw?.id" class="camera-card">
          <view class="card-head">
            <text class="camera-name">{{ item.cameraName }}</text>
            <text
              class="camera-status"
              :class="item.statusClass"
            >
              {{ item.statusText }}
            </text>
          </view>

          <view class="card-body">
            <view class="card-info">
              <view class="info-row">
                <text class="info-label">编号：</text>
                <text class="info-value">{{ item.cameraCode }}</text>
              </view>
              <view class="info-row">
                <text class="info-label">通道：</text>
                <text class="info-value">{{ item.channelNumber }}</text>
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
              @click="handlePlayHistory(item.raw)"
            >
              查看历史
            </u-button>
            <u-button
              size="small"
              plain
              type="primary"
              @click="handlePlayLive(item.raw)"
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

const TAB_ACTIVE_STYLE = Object.freeze({ color: '#0f56db', fontSize: '30rpx' });
const TAB_INACTIVE_STYLE = Object.freeze({
  color: '#37578d',
  fontSize: '30rpx',
});
const TAB_ITEM_STYLE = 'height:72rpx;padding:0 24rpx;';
const FALLBACK_TEXT = '--';
const ONLINE_STATUS = '1';
const ONLINE_TEXT = '在线';
const OFFLINE_TEXT = '离线';

/**
 * @typedef {Object} TabVideoInfo
 * @property {string | number=} code
 * @property {string | number=} id
 * @property {string=} name
 */

/**
 * @typedef {Object} CameraTab
 * @property {TabVideoInfo=} video
 */

/**
 * @typedef {Object} CameraItem
 * @property {string | number=} id
 * @property {{ name?: string, code?: string }=} camera
 * @property {string | number=} channelNumber
 * @property {string | number=} status
 */

/**
 * @typedef {Object} TabChangePayload
 * @property {number=} index
 */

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

const normalizeDisplayText = value => {
  if (value === undefined || value === null || value === '') return FALLBACK_TEXT;
  return String(value);
};

const resolveTabCode = tab => String(tab?.video?.code || tab?.video?.id || '');
const resolveTabName = tab =>
  normalizeDisplayText(tab?.video?.name || tab?.video?.code);

// 兼容 u-tabs change 事件在不同端的入参形态，统一解析为索引。
const resolveTabChangeIndex = (payload, index) => {
  if (typeof index === 'number') return index;
  if (typeof payload === 'number') return payload;
  if (payload && typeof payload.index === 'number') return payload.index;
  return 0;
};

const hasTabs = computed(() => props.tabs.length > 0);

// 分组名称与激活项只由 props 派生，不维护本地副本状态。
const tabList = computed(() =>
  props.tabs.map(/** @param {CameraTab} tab */ tab => ({
    name: resolveTabName(tab),
  }))
);

const activeIndex = computed(() => {
  const index = props.tabs.findIndex(
    /** @param {CameraTab} tab */ tab =>
      resolveTabCode(tab) === String(props.activeTabCode)
  );
  return index >= 0 ? index : 0;
});

// 卡片展示字段在脚本层统一兜底，减少模板重复判断。
const cameraCards = computed(() =>
  props.cameras.map(/** @param {CameraItem} cameraItem */ cameraItem => {
    const isOnline = String(cameraItem?.status) === ONLINE_STATUS;
    return {
      raw: cameraItem,
      cameraName: normalizeDisplayText(cameraItem?.camera?.name),
      cameraCode: normalizeDisplayText(cameraItem?.camera?.code),
      channelNumber: normalizeDisplayText(cameraItem?.channelNumber),
      statusClass: isOnline ? 'camera-status-online' : 'camera-status-offline',
      statusText: isOnline ? ONLINE_TEXT : OFFLINE_TEXT,
    };
  })
);

// 本组件只负责事件上抛，不处理业务逻辑。
const handleOpenFilter = () => {
  emit('open-filter');
};

const handlePlayHistory = cameraItem => {
  emit('play-history', cameraItem);
};

const handlePlayLive = cameraItem => {
  emit('play-live', cameraItem);
};

const handleTabChange = (payload, index) => {
  const nextIndex = resolveTabChangeIndex(
    /** @type {number | TabChangePayload | undefined} */ (payload),
    index
  );
  const tab = props.tabs[nextIndex];
  const code = resolveTabCode(tab);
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

