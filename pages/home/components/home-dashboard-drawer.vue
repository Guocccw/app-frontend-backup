<template>
  <u-popup
    :show="showDrawer"
    mode="bottom"
    :round="16"
    :z-index="12090"
    :closeable="false"
    @close="onCancel"
  >
    <view class="dashboard-drawer">
      <view class="dashboard-drawer-header">
        <text class="dashboard-drawer-title">
          {{ $t('system.homeDashboardDrawerTitle') }}
        </text>
        <u-icon
          name="close"
          size="20"
          color="#333333"
          @click="onCancel"
        ></u-icon>
      </view>
      <scroll-view class="dashboard-drawer-list" scroll-y>
        <view
          v-for="item in dashboardOptions"
          :key="item.id"
          class="dashboard-option"
          @click="onPendingChange(item.id)"
        >
          <text
            class="dashboard-option-name"
            :class="{ 'dashboard-option-name--active': pendingDashboardId === item.id }"
          >
            {{ item.name }}
          </text>
          <view
            class="dashboard-option-check"
            :class="{ 'dashboard-option-check--active': pendingDashboardId === item.id }"
          >
            <u-icon
              v-if="pendingDashboardId === item.id"
              name="checkmark"
              color="#ffffff"
              size="14"
            ></u-icon>
          </view>
        </view>
      </scroll-view>
      <view class="dashboard-drawer-footer">
        <button class="drawer-btn drawer-btn--cancel" @click="onCancel">
          {{ $t('common.cancel') }}
        </button>
        <button
          class="drawer-btn drawer-btn--confirm"
          :disabled="isSubmitting"
          @click="onConfirm"
        >
          {{
            isSubmitting
              ? $t('system.homeDashboardDrawerSwitching')
              : $t('common.confirm')
          }}
        </button>
      </view>
    </view>
  </u-popup>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import { $t } from '@/locale';

const emit = defineEmits(['dashboard-change']);

const props = defineProps({
  activeDashboardId: {
    type: String,
    default: '',
  },
});

const showDrawer = ref(false);
const dashboardOptions = ref([]);
const pendingDashboardId = ref('');
const currentDashboardId = ref('');
const isSubmitting = ref(false);

const mapDetailPayload = (dashboardId, dashboardName, detail) => {
  return {
    dashboardId,
    dashboardName,
    mainMetrics: Array.isArray(detail?.mainMetrics)
      ? detail.mainMetrics.map(item => ({ ...item }))
      : [],
    extraMetrics: Array.isArray(detail?.extraMetrics)
      ? detail.extraMetrics.map(item => ({ ...item }))
      : [],
  };
};

const loadDashboardOptions = async () => {
  const res = await uni.$API.home.getDashboardListDemo();
  const rows = Array.isArray(res?.data) ? res.data : [];
  dashboardOptions.value = rows.map(item => ({ ...item }));
  return dashboardOptions.value;
};

/**
 * 抽屉内部统一完成列表+详情接口串联：
 * - 初始化时先拿列表，再按默认项拉详情并回传首页；
 * - 确认切换时只回传最终成功的数据，避免页面出现“标题已变但数据未变”。
 */
const initDashboard = async () => {
  try {
    const list = await loadDashboardOptions();
    if (list.length === 0) {
      throw new Error($t('system.homeDashboardListEmpty'));
    }
    const defaultId = props.activeDashboardId || list[0].id;
    const selected =
      list.find(item => item.id === defaultId) || list[0];
    currentDashboardId.value = selected.id;
    pendingDashboardId.value = selected.id;
    const detailRes = await uni.$API.home.getDashboardDetailDemo({
      dashboardId: selected.id,
    });
    emit('dashboard-change', mapDetailPayload(selected.id, selected.name, detailRes?.data));
  } catch (e) {
    const msg = e?.message || e?.msg || $t('system.homeDashboardDataLoadFail');
    uni.$toast(msg, 3000);
  }
};

const open = async () => {
  if ((dashboardOptions.value || []).length === 0) {
    await initDashboard();
  }
  pendingDashboardId.value = currentDashboardId.value;
  showDrawer.value = true;
};

const onPendingChange = dashboardId => {
  pendingDashboardId.value = dashboardId;
};

const onCancel = () => {
  pendingDashboardId.value = currentDashboardId.value;
  showDrawer.value = false;
};

const onConfirm = async () => {
  const nextId = pendingDashboardId.value;
  if (!nextId || isSubmitting.value) return;
  if (nextId === currentDashboardId.value) {
    showDrawer.value = false;
    return;
  }
  try {
    isSubmitting.value = true;
    const target = (dashboardOptions.value || []).find(item => item.id === nextId);
    const detailRes = await uni.$API.home.getDashboardDetailDemo({
      dashboardId: nextId,
    });
    currentDashboardId.value = nextId;
    emit('dashboard-change', mapDetailPayload(nextId, target?.name || '', detailRes?.data));
    showDrawer.value = false;
  } catch (e) {
    const msg = e?.message || e?.msg || $t('system.homeDashboardSwitchFail');
    uni.$toast(msg, 3000);
  } finally {
    isSubmitting.value = false;
  }
};

defineExpose({
  open,
  initDashboard,
});

onMounted(() => {
  initDashboard();
});
</script>

<style lang="scss" scoped>
.dashboard-drawer {
  background: #ffffff;
  border-radius: 32rpx 32rpx 0 0;
  padding: 16rpx 24rpx calc(24rpx + env(safe-area-inset-bottom));
}
.dashboard-drawer-header {
  height: 96rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  border-bottom: 1rpx solid #eceef1;
}
.dashboard-drawer-title {
  font-size: 36rpx;
  color: #333333;
  font-weight: 600;
}
.dashboard-drawer-header :deep(.u-icon) {
  position: absolute;
  right: 8rpx;
  top: 50%;
  transform: translateY(-50%);
}
.dashboard-drawer-list {
  max-height: 560rpx;
}
.dashboard-option {
  height: 88rpx;
  border-bottom: 1rpx solid #eceef1;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.dashboard-option-name {
  color: #3b3b3b;
  font-size: 32rpx;
}
.dashboard-option-name--active {
  color: #1d74ff;
}
.dashboard-option-check {
  width: 34rpx;
  height: 34rpx;
  border: 2rpx solid #d2d6dc;
  border-radius: 8rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}
.dashboard-option-check--active {
  background: #1d74ff;
  border-color: #1d74ff;
}
.dashboard-drawer-footer {
  margin-top: 28rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24rpx;
}
.drawer-btn {
  flex: 1;
  height: 76rpx;
  border-radius: 10rpx;
  font-size: 30rpx;
  line-height: 76rpx;
  border: none;
}
.drawer-btn--cancel {
  color: #444444;
  background: #ffffff;
  border: 1rpx solid #d2d6dc;
}
.drawer-btn--confirm {
  color: #ffffff;
  background: #1d74ff;
}
.drawer-btn--confirm[disabled] {
  opacity: 0.65;
}
</style>
