<template>
  <custom-bottom-popup
    :show="showDrawer"
    :title="$t('cockpit.drawerTitle')"
    :round="16"
    :z-index="12090"
    header-border
    body-padding="0 24rpx"
    :scroll="false"
    @close="onCancel"
  >
    <scroll-view class="cockpit-drawer-list" scroll-y>
      <view
        v-for="item in cockpitList"
        :key="item.id"
        class="cockpit-drawer-option"
        hover-class="cockpit-drawer-option--hover"
        :hover-stay-time="100"
        @tap.stop="onPendingChange(item)"
      >
        <text
          class="cockpit-drawer-option-name"
          :class="{
            'cockpit-drawer-option-name--active': pendingId === item.id,
          }"
        >
          {{ item.name }}
        </text>
        <view
          class="cockpit-drawer-option-check"
          :class="{
            'cockpit-drawer-option-check--active': pendingId === item.id,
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
      <view class="cockpit-drawer-footer">
        <button class="cockpit-drawer-btn cockpit-drawer-btn--cancel" @tap="onCancel">
          {{ $t('common.cancel') }}
        </button>
        <button class="cockpit-drawer-btn cockpit-drawer-btn--confirm" @tap="onConfirm">
          {{ $t('common.confirm') }}
        </button>
      </view>
    </template>
  </custom-bottom-popup>
</template>

<script setup>
import { inject, onUnmounted, ref, watch } from 'vue';
import {
  setNativeTabBarMasked,
  resetNativeTabBarMask,
} from '../utils/cockpit-tab-bar-mask.js';

const emit = defineEmits(['cockpit-change']);

const props = defineProps({
  cockpitList: {
    type: Array,
    default: () => [],
  },
  activeId: {
    type: String,
    default: '',
  },
});

const showDrawer = ref(false);
const pendingId = ref('');
const tabBarMasked = inject('cockpitTabBarMasked', null);

const syncTabBarMask = masked => {
  setNativeTabBarMasked(masked);
  if (tabBarMasked) {
    tabBarMasked.value = masked;
  }
};

watch(showDrawer, masked => {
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
  showDrawer.value = true;
};

const onPendingChange = item => {
  if (!item?.id) {
    return;
  }
  pendingId.value = item.id;
};

const onCancel = () => {
  pendingId.value = props.activeId;
  showDrawer.value = false;
};

/** 确认后再切换驾驶舱，与选择驾驶舱 UI 稿一致 */
const onConfirm = () => {
  const target = (props.cockpitList || []).find(item => item.id === pendingId.value);
  showDrawer.value = false;
  if (!target || target.id === props.activeId) {
    return;
  }
  emit('cockpit-change', target);
};

defineExpose({ open });
</script>

<style lang="scss" scoped>
.cockpit-drawer-list {
  max-height: 560rpx;
  box-sizing: border-box;
}

.cockpit-drawer-option {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  height: 88rpx;
  border-bottom: 1rpx solid #eceef1;
  box-sizing: border-box;
}

.cockpit-drawer-option--hover {
  opacity: 0.88;
}

.cockpit-drawer-option-name {
  flex: 1;
  min-width: 0;
  font-size: 32rpx;
  color: #3b3b3b;
  line-height: 44rpx;
}

.cockpit-drawer-option-name--active {
  color: $mainColor;
}

.cockpit-drawer-option-check {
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

.cockpit-drawer-option-check--active {
  border-color: $mainColor;
  background-color: $mainColor;
}

.cockpit-drawer-footer {
  padding-bottom: 8rpx;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 24rpx;
}

.cockpit-drawer-btn {
  flex: 1;
  height: 76rpx;
  border-radius: 10rpx;
  font-size: 30rpx;
  line-height: 76rpx;
  border: none;
  padding: 0;
  margin: 0;
}

.cockpit-drawer-btn::after {
  border: none;
}

.cockpit-drawer-btn--cancel {
  color: #444444;
  background: #ffffff;
  border: 1rpx solid #d2d6dc;
}

.cockpit-drawer-btn--confirm {
  color: #ffffff;
  background: $mainColor;
}
</style>
