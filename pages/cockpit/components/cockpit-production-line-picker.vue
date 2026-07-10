<template>
  <custom-bottom-popup
    :show="showPicker"
    :title="$t('cockpit.productionLineDrawerTitle')"
    :round="16"
    :z-index="12090"
    header-border
    body-padding="0 24rpx"
    :scroll="false"
    @close="onCancel"
  >
    <scroll-view class="cockpit-line-picker-list" scroll-y>
      <view
        v-for="item in lineList"
        :key="item.id"
        class="cockpit-line-picker-option"
        hover-class="cockpit-line-picker-option--hover"
        :hover-stay-time="100"
        @tap.stop="onPendingChange(item)"
      >
        <text
          class="cockpit-line-picker-option-name"
          :class="{
            'cockpit-line-picker-option-name--active': pendingId === item.id,
          }"
        >
          {{ $t(item.nameKey) }}
        </text>
        <view
          class="cockpit-line-picker-option-check"
          :class="{
            'cockpit-line-picker-option-check--active': pendingId === item.id,
          }"
        >
          <u-icon
            v-if="pendingId === item.id"
            name="checkmark"
            color="#ffffff"
            size="14"
          />
        </view>
      </view>
    </scroll-view>

    <template #footer>
      <view class="cockpit-line-picker-footer">
        <button
          class="cockpit-line-picker-btn cockpit-line-picker-btn--cancel"
          @tap="onCancel"
        >
          {{ $t('common.cancel') }}
        </button>
        <button
          class="cockpit-line-picker-btn cockpit-line-picker-btn--confirm"
          @tap="onConfirm"
        >
          {{ $t('common.confirm') }}
        </button>
      </view>
    </template>
  </custom-bottom-popup>
</template>

<script setup>
import { inject, onUnmounted, ref, watch } from 'vue';
import {
  resetNativeTabBarMask,
  setNativeTabBarMasked,
} from '../utils/cockpit-tab-bar-mask.js';

const emit = defineEmits(['line-change']);

const props = defineProps({
  lineList: {
    type: Array,
    default: () => [],
  },
  activeId: {
    type: String,
    default: '',
  },
});

const showPicker = ref(false);
const pendingId = ref('');
const tabBarMasked = inject('cockpitTabBarMasked', null);

const syncTabBarMask = masked => {
  setNativeTabBarMasked(masked);
  if (tabBarMasked) {
    tabBarMasked.value = masked;
  }
};

watch(showPicker, masked => {
  syncTabBarMask(!!masked);
  if (!masked) {
    resetNativeTabBarMask();
  }
});

onUnmounted(() => {
  syncTabBarMask(false);
});

const open = () => {
  pendingId.value = props.activeId;
  showPicker.value = true;
};

const onPendingChange = item => {
  if (!item?.id) {
    return;
  }
  pendingId.value = item.id;
};

const onCancel = () => {
  pendingId.value = props.activeId;
  showPicker.value = false;
};

/** 确认后再切换产线，交互与选择驾驶舱一致 */
const onConfirm = () => {
  const target = (props.lineList || []).find(item => item.id === pendingId.value);
  showPicker.value = false;
  if (!target || target.id === props.activeId) {
    return;
  }
  emit('line-change', target);
};

defineExpose({ open });
</script>

<style lang="scss" scoped>
.cockpit-line-picker-list {
  max-height: 560rpx;
  box-sizing: border-box;
}

.cockpit-line-picker-option {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  height: 88rpx;
  border-bottom: 1rpx solid #eceef1;
  box-sizing: border-box;
}

.cockpit-line-picker-option--hover {
  opacity: 0.88;
}

.cockpit-line-picker-option-name {
  flex: 1;
  min-width: 0;
  font-size: 32rpx;
  color: #3b3b3b;
  line-height: 44rpx;
}

.cockpit-line-picker-option-name--active {
  color: $mainColor;
}

.cockpit-line-picker-option-check {
  flex: 0 0 34rpx;
  width: 34rpx;
  height: 34rpx;
  border-radius: 8rpx;
  border: 2rpx solid #d2d6dc;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.cockpit-line-picker-option-check--active {
  border-color: $mainColor;
  background-color: $mainColor;
}

.cockpit-line-picker-footer {
  padding-bottom: 8rpx;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 24rpx;
}

.cockpit-line-picker-btn {
  flex: 1;
  height: 76rpx;
  border-radius: 10rpx;
  font-size: 30rpx;
  line-height: 76rpx;
  border: none;
  padding: 0;
  margin: 0;
}

.cockpit-line-picker-btn::after {
  border: none;
}

.cockpit-line-picker-btn--cancel {
  color: #444444;
  background: #ffffff;
  border: 1rpx solid #d2d6dc;
}

.cockpit-line-picker-btn--confirm {
  color: #ffffff;
  background: $mainColor;
}
</style>
