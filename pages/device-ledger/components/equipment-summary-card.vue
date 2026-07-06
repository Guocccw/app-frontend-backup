<template>
  <view
    class="eqt-summary eqt-summary--detail"
    :class="{ 'eqt-summary--clickable': clickable }"
    :style="summaryCardStyle"
    hover-class="eqt-summary--hover"
    :hover-stay-time="100"
    @click="onCardClick"
  >
    <!-- 详情页：卡片右上角收藏角标（高保真斜切标签） -->
    <view
      class="eqt-summary__fav-slot"
      :class="{ 'eqt-summary__fav-slot--disabled': collectionToggling }"
      hover-class="eqt-summary__fav-slot--hover"
      :hover-stay-time="100"
      @click.stop="onToggleCollection"
    >
      <!-- list-bg 已含右上角蓝标底图，此处仅叠星标 + 文案 -->
      <view class="eqt-summary__ribbon">
        <image class="eqt-summary__ribbon-icon" :src="collectionIcon" mode="aspectFit" />
        <text class="eqt-summary__ribbon-txt">{{ $t('device.detail.favoriteBadge') }}</text>
      </view>
    </view>

    <!-- 设备详情：左文案（标题 + 类型/状态）+ 右图；收藏 absolute 定位右上角 -->
    <view class="eqt-summary__body eqt-summary__body--detail">
      <view class="eqt-summary__detail-left">
        <text class="eqt-summary__title eqt-summary__title--detail">{{ title }}</text>
        <view class="eqt-summary__hline eqt-summary__hline--detail" />
        <view class="eqt-summary__meta eqt-summary__meta--detail">
          <view class="eqt-summary__meta-item">
            <text class="eqt-summary__meta-label">{{ $t('device.detail.equipmentType') }}</text>
            <text class="eqt-summary__meta-value eqt-summary__meta-value--strong">
              {{ categoryName }}
            </text>
          </view>
          <view class="eqt-summary__meta-item">
            <text class="eqt-summary__meta-label">{{ $t('device.detail.runStatus') }}</text>
            <text class="eqt-summary__meta-value eqt-summary__meta-value--status" :class="statusClass">
              {{ runStatusLabel }}
            </text>
          </view>
        </view>
      </view>
      <image class="eqt-summary__photo eqt-summary__photo--detail" :src="photoUrl" mode="aspectFill" />
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue';
import { COLLECTION_ICON, EQUIPMENT_LEDGER_SUMMARY_CARD_BG_STYLE } from '../utils/equipment-detail.js';

const props = defineProps({
  title: {
    type: String,
    default: '',
  },
  categoryName: {
    type: String,
    default: '',
  },
  runStatusLabel: {
    type: String,
    default: '',
  },
  runStatusTone: {
    type: String,
    default: 'unknown',
  },
  photoUrl: {
    type: String,
    default: '',
  },
  collectionFlag: {
    type: Boolean,
    default: false,
  },
  collectionToggling: {
    type: Boolean,
    default: false,
  },
  clickable: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['click', 'toggle-collection']);

const collectionIcon = computed(() =>
  props.collectionFlag ? COLLECTION_ICON.collected : COLLECTION_ICON.uncollected
);

const statusClass = computed(() => {
  if (props.runStatusTone === 'running') return 'eqt-summary__meta-value--running';
  if (props.runStatusTone === 'stop') return 'eqt-summary__meta-value--stop';
  if (props.runStatusTone === 'unknown') return 'eqt-summary__meta-value--unknown';
  return '';
});

/** 详情 summary：list-bg 铺满卡片（含收藏角标蓝底） */
const summaryCardStyle = EQUIPMENT_LEDGER_SUMMARY_CARD_BG_STYLE;

function onCardClick() {
  if (!props.clickable) return;
  emit('click');
}

function onToggleCollection() {
  if (props.collectionToggling) return;
  emit('toggle-collection');
}
</script>

<style lang="scss" scoped>
.eqt-summary {
  position: relative;
  background-color: #ffffff;
  height: 228rpx !important;
  border-radius: 24rpx;
  box-shadow: 0 8rpx 32rpx rgba(0, 0, 0, 0.06);
  overflow: hidden;
  box-sizing: border-box;
}

.eqt-summary--detail {
  margin: 15rpx 24rpx 24rpx;
  padding: 48rpx 28rpx 24rpx;
  background-color: transparent;
  box-shadow: none;
}

.eqt-summary--clickable.eqt-summary--hover {
  opacity: 0.92;
}

/* 标题与内容区分隔线（高保真灰色小横杠） */
.eqt-summary__hline {
  height: 1rpx;
  background: #e8e8e8;
  margin: 16rpx 0;
}

/* 详情页右上角收藏：叠在 list-bg 右上角蓝标区域 */
.eqt-summary__fav-slot {
  position: absolute;
  top: 0;
  right: 30rpx;
  z-index: 2;
  padding: 8rpx 16rpx 0 0;
}

.eqt-summary__fav-slot--hover {
  opacity: 0.82;
}

.eqt-summary__fav-slot--disabled {
  opacity: 0.55;
  pointer-events: none;
}

.eqt-summary__ribbon {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 6rpx;
  padding: 6rpx 8rpx 6rpx 12rpx;
}

.eqt-summary__ribbon-icon {
  width: 24rpx;
  height: 24rpx;
  flex-shrink: 0;
}

.eqt-summary__ribbon-txt {
  font-size: 22rpx;
  color: #ffffff;
  font-weight: 600;
  line-height: 30rpx;
}

/* 设备详情：左文案 + 右图（收藏角标 absolute 在卡片右上角） */
.eqt-summary__body--detail {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 110rpx;
}

.eqt-summary__detail-left {
  flex: 1;
  min-width: 0;
}

.eqt-summary__title--detail {
  display: block;
  font-size: 32rpx;
  font-weight: 500;
  color: #1f1f1f;
  line-height: 48rpx;
  word-break: break-all;
}

.eqt-summary__hline--detail {
  margin: 16rpx 0 30rpx;
}

.eqt-summary__photo--detail {
  flex-shrink: 0;
  width: 108rpx;
  height: 108rpx;
  margin-top: 40rpx;
  border-radius: 12rpx;
  background-color: #f5f5f5;
}

.eqt-summary__meta--detail {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.eqt-summary__meta-item {
  display: flex;
  flex-direction: row;
  align-items: center;
  flex-wrap: wrap;
  gap: 4rpx;
  min-width: 0;
}

.eqt-summary__meta--detail .eqt-summary__meta-item:last-child {
  flex-shrink: 0;
}

.eqt-summary__meta-label {
  font-size: 24rpx;
  color: #999999;
  line-height: 34rpx;
}

.eqt-summary__meta-value {
  font-size: 26rpx;
  color: #333333;
  line-height: 38rpx;
}

.eqt-summary__meta-value--strong {
  font-weight: 600;
  color: #1f1f1f;
}

.eqt-summary__meta-value--status {
  font-size: 26rpx;
  font-weight: 600;
}

/* 运行状态：仅文字色，无底色（高保真蓝=运行中，旧版红=停机） */
.eqt-summary__meta-value--running {
  color: #1778fd;
}

.eqt-summary__meta-value--stop {
  color: #999999;
}

.eqt-summary__meta-value--unknown {
  color: #bfbfbf;
}
</style>
