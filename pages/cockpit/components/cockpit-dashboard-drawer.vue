<template>
  <custom-bottom-popup
    :show="showDrawer"
    :title="$t('cockpit.drawerTitle')"
    :round="16"
    :z-index="12090"
    header-border
    body-padding="0 24rpx"
    :scroll="false"
    @close="onClose"
  >
    <scroll-view class="cockpit-drawer-list" scroll-y>
      <view
        v-for="item in cockpitList"
        :key="item.id"
        class="cockpit-drawer-option"
        hover-class="cockpit-drawer-option--hover"
        :hover-stay-time="100"
        @tap.stop="onSelect(item)"
      >
        <text
          class="cockpit-drawer-option-name"
          :class="{
            'cockpit-drawer-option-name--active': activeId === item.id,
          }"
        >
          {{ item.name }}
        </text>
        <view
          class="cockpit-drawer-option-check"
          :class="{
            'cockpit-drawer-option-check--active': activeId === item.id,
          }"
        >
          <u-icon
            v-if="activeId === item.id"
            name="checkmark"
            color="#ffffff"
            size="14"
          />
        </view>
      </view>
    </scroll-view>
  </custom-bottom-popup>
</template>

<script setup>
import { ref } from 'vue';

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

const open = () => {
  showDrawer.value = true;
};

const onClose = () => {
  showDrawer.value = false;
};

/** 点击选项即切换驾驶舱，与 UI 稿交互一致 */
const onSelect = item => {
  if (!item) return;
  showDrawer.value = false;
  if (item.id === props.activeId) return;
  emit('cockpit-change', item);
};

defineExpose({ open });
</script>

<style lang="scss" scoped>
.cockpit-drawer-list {
  max-height: 62vh;
  box-sizing: border-box;
}

.cockpit-drawer-option {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  min-height: 96rpx;
  padding: 16rpx 0;
  border-bottom: 1rpx solid #edf0f5;
  box-sizing: border-box;
}

.cockpit-drawer-option--hover {
  opacity: 0.88;
}

.cockpit-drawer-option-name {
  flex: 1;
  min-width: 0;
  font-size: 30rpx;
  color: $textColor;
  line-height: 42rpx;
}

.cockpit-drawer-option-name--active {
  color: $mainColor;
  font-weight: 600;
}

.cockpit-drawer-option-check {
  flex: 0 0 36rpx;
  width: 36rpx;
  height: 36rpx;
  border-radius: 50%;
  border: 2rpx solid #d9d9d9;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.cockpit-drawer-option-check--active {
  border-color: $mainColor;
  background-color: $mainColor;
}
</style>
