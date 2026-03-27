<template>
  <u-popup
    v-model:show="popupVisible"
    mode="bottom"
    :round="20"
    bg-color="#ffffff"
    @close="handleClose"
  >
    <view class="filter-popup">
      <view class="popup-title">筛选条件</view>

      <view class="form-item">
        <text class="form-label">摄像头编号</text>
        <u-input
          v-model="localFilters.code"
          placeholder="请输入摄像头编号"
          clearable
          border="surround"
        />
      </view>

      <view class="form-item">
        <text class="form-label">摄像头名称</text>
        <u-input
          v-model="localFilters.name"
          placeholder="请输入摄像头名称"
          clearable
          border="surround"
        />
      </view>

      <view class="form-item">
        <text class="form-label">状态</text>
        <view class="status-options">
          <view
            v-for="option in statusOptionItems"
            :key="option.id"
            class="status-item"
            :class="{ 'status-item-active': option.isActive }"
            @click="handleStatusSelect(option.id)"
          >
            {{ option.name }}
          </view>
        </view>
      </view>

      <view class="actions">
        <u-button plain @click="handleReset">重置</u-button>
        <u-button type="primary" @click="handleApply">查询</u-button>
      </view>
    </view>
  </u-popup>
</template>

<script setup>
import { computed, reactive, watch } from 'vue';

/**
 * @typedef {Object} FilterState
 * @property {string} code
 * @property {string} name
 * @property {string | number} status
 */

/**
 * @typedef {Object} StatusOption
 * @property {string | number} id
 * @property {string} name
 */

/** @type {FilterState} */
const DEFAULT_FILTERS = {
  code: '',
  name: '',
  status: '2',
};

const props = defineProps({
  show: {
    type: Boolean,
    default: false,
  },
  filters: {
    type: Object,
    default: () => ({ code: '', name: '', status: '2' }),
  },
  statusOptions: {
    type: Array,
    default: () => [],
  },
});

const emit = defineEmits(['update:show', 'close', 'apply', 'reset']);

/** @returns {FilterState} */
const cloneFilters = source => ({
  code: source.code,
  name: source.name,
  status: source.status,
});

// 统一输入归一化，确保筛选参数格式稳定。
const normalizeFilters = source => ({
  code: String(source?.code || '').trim(),
  name: String(source?.name || '').trim(),
  status: String(source?.status || '2'),
});

const localFilters = reactive(cloneFilters(DEFAULT_FILTERS));

const syncLocalFilters = source => {
  const normalized = normalizeFilters(source);
  localFilters.code = normalized.code;
  localFilters.name = normalized.name;
  localFilters.status = normalized.status;
};

const popupVisible = computed({
  get: () => props.show,
  set: value => emit('update:show', value),
});

const statusOptionItems = computed(() =>
  props.statusOptions.map(/** @param {StatusOption} option */ option => ({
    id: option?.id,
    name: option?.name,
    isActive: localFilters.status === option?.id,
  }))
);

// 打开弹窗时再同步父级筛选，避免编辑过程实时污染父组件状态。
watch(
  () => props.show,
  visible => {
    if (visible) {
      syncLocalFilters(props.filters);
    }
  }
);

const handleClose = () => {
  emit('close');
};

const closePopup = () => {
  emit('update:show', false);
};

const handleStatusSelect = statusId => {
  localFilters.status = statusId;
};

// apply/reset 仅负责上抛结果并关闭弹窗，不处理父组件查询逻辑。
const handleApply = () => {
  emit('apply', cloneFilters(localFilters));
  closePopup();
};

const handleReset = () => {
  syncLocalFilters(DEFAULT_FILTERS);
  emit('reset', cloneFilters(DEFAULT_FILTERS));
  closePopup();
};
</script>

<style lang="scss" scoped>
.filter-popup {
  padding: 28rpx 26rpx 34rpx;
  box-sizing: border-box;
}

.popup-title {
  color: #16345a;
  font-size: 32rpx;
  font-weight: 600;
}

.form-item {
  margin-top: 22rpx;
}

.form-label {
  display: block;
  margin-bottom: 10rpx;
  color: #3a506f;
  font-size: 26rpx;
}

.status-options {
  display: flex;
  gap: 14rpx;
}

.status-item {
  min-width: 140rpx;
  height: 58rpx;
  padding: 0 20rpx;
  border-radius: 8rpx;
  border: 1rpx solid #d8e2ef;
  color: #355170;
  font-size: 24rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.status-item-active {
  border-color: #0f56db;
  background: #eaf1ff;
  color: #0f56db;
}

.actions {
  margin-top: 30rpx;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16rpx;
}
</style>
