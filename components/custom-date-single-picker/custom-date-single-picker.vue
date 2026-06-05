<template>
  <view v-if="show" class="single-mask" @tap="cancel">
    <view class="single-panel" @tap.stop>
      <view class="single-header">
        <text class="single-action cancel" @tap="cancel">取消</text>
        <text class="single-title">{{ title }}</text>
        <text class="single-action confirm" @tap="confirm">确定</text>
      </view>

      <view class="quick-grid">
        <view
          v-for="option in typeOptions"
          :key="option.key"
          class="quick-item"
          :class="{ active: pendingType === option.key }"
          @tap="selectType(option.key)"
        >
          <text>{{ option.label }}</text>
        </view>
      </view>

      <view class="date-fields">
        <view class="date-row" @tap="openDatePicker">
          <text class="date-label">{{ currentLabel }}</text>
          <text class="date-value">{{ pendingDisplay }}</text>
        </view>
      </view>
    </view>

    <u-picker
      :show="showColumnPicker"
      :columns="dateColumns"
      :default-index="dateDefaultIndex"
      @confirm="confirmColumnDate"
      @cancel="showColumnPicker = false"
    />
  </view>
</template>

<script setup>
import { computed, ref, watch } from 'vue';

const props = defineProps({
  show: {
    type: Boolean,
    default: false,
  },
  title: {
    type: String,
    default: '选择日期',
  },
  type: {
    type: String,
    default: 'month',
  },
  date: {
    type: String,
    default: '',
  },
  minDate: {
    type: String,
    default: '2020-01-01',
  },
  maxDate: {
    type: String,
    default: '2030-12-31',
  },
});

const emit = defineEmits(['update:show', 'confirm']);

const typeOptions = [
  { key: 'year', label: '按年' },
  { key: 'month', label: '按月' },
  { key: 'day', label: '按日' },
];

const pendingType = ref('month');
const pendingDate = ref('');
const showColumnPicker = ref(false);

const pad = value => String(value).padStart(2, '0');

const formatDate = date => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const formatDisplay = (dateText, type) => {
  const [year, month, day] = String(dateText || '').split('-').map(item => Number(item));
  if (!year) return '';
  if (type === 'year') return `${year}年`;
  if (type === 'month') return `${year}-${pad(month || 1)}`;
  return `${year}-${pad(month || 1)}-${pad(day || 1)}`;
};

const currentLabel = computed(() => {
  if (pendingType.value === 'year') return '年份';
  if (pendingType.value === 'month') return '月份';
  return '日期';
});

const pendingDisplay = computed(() => formatDisplay(pendingDate.value, pendingType.value));

const getYearRange = () => {
  const minYear = new Date(`${props.minDate}T00:00:00`).getFullYear();
  const maxYear = new Date(`${props.maxDate}T00:00:00`).getFullYear();
  return {
    minYear: Number.isFinite(minYear) ? minYear : 2020,
    maxYear: Number.isFinite(maxYear) ? maxYear : 2030,
  };
};

const years = computed(() => {
  const { minYear, maxYear } = getYearRange();
  return Array.from({ length: maxYear - minYear + 1 }, (_, index) => `${minYear + index}年`);
});

const months = Array.from({ length: 12 }, (_, index) => `${pad(index + 1)}月`);
const days = Array.from({ length: 31 }, (_, index) => `${pad(index + 1)}日`);

const dateColumns = computed(() => {
  if (pendingType.value === 'year') return [years.value];
  if (pendingType.value === 'month') return [years.value, months];
  return [years.value, months, days];
});

const dateDefaultIndex = computed(() => {
  const [year, month, day] = String(pendingDate.value).split('-').map(item => Number(item));
  const { minYear } = getYearRange();
  if (pendingType.value === 'year') {
    return [Math.max(0, year - minYear)];
  }
  if (pendingType.value === 'month') {
    return [Math.max(0, year - minYear), Math.max(0, (month || 1) - 1)];
  }
  return [
    Math.max(0, year - minYear),
    Math.max(0, (month || 1) - 1),
    Math.max(0, (day || 1) - 1),
  ];
});

const getRangeTimeByType = (dateText, type) => {
  const [year, month, day] = String(dateText).split('-').map(item => Number(item));
  if (!year) return { start: NaN, end: NaN };
  if (type === 'year') {
    return {
      start: new Date(year, 0, 1, 0, 0, 0, 0).getTime(),
      end: new Date(year, 11, 31, 23, 59, 59, 999).getTime(),
    };
  }
  if (type === 'month') {
    return {
      start: new Date(year, (month || 1) - 1, 1, 0, 0, 0, 0).getTime(),
      end: new Date(year, (month || 1), 0, 23, 59, 59, 999).getTime(),
    };
  }
  return {
    start: new Date(year, (month || 1) - 1, day || 1, 0, 0, 0, 0).getTime(),
    end: new Date(year, (month || 1) - 1, day || 1, 23, 59, 59, 999).getTime(),
  };
};

const isInDateLimit = (dateText, type) => {
  const selected = getRangeTimeByType(dateText, type);
  const minTime = new Date(`${props.minDate}T00:00:00`).getTime();
  const maxTime = new Date(`${props.maxDate}T23:59:59`).getTime();
  if (!Number.isFinite(selected.start) || !Number.isFinite(selected.end)) return false;
  return selected.end >= minTime && selected.start <= maxTime;
};

const normalizeDateByType = (dateText, type) => {
  const [year, month, day] = String(dateText).split('-').map(item => Number(item));
  if (!year) return '';
  if (type === 'year') return `${year}-01-01`;
  if (type === 'month') return `${year}-${pad(month || 1)}-01`;
  return `${year}-${pad(month || 1)}-${pad(day || 1)}`;
};

const syncPending = () => {
  const fallbackDate = props.maxDate || formatDate(new Date());
  pendingType.value = typeOptions.some(item => item.key === props.type) ? props.type : 'month';
  pendingDate.value = normalizeDateByType(props.date || fallbackDate, pendingType.value);
};

watch(
  () => props.show,
  value => {
    if (value) syncPending();
  }
);

const selectType = type => {
  pendingType.value = type;
  pendingDate.value = normalizeDateByType(pendingDate.value, pendingType.value);
};

const openDatePicker = () => {
  showColumnPicker.value = true;
};

const parsePickerColumn = value => {
  if (!Array.isArray(value)) return '';
  const read = index => {
    const item = value[index];
    return Array.isArray(item) ? item[0] : item;
  };
  const year = Number(String(read(0) || '').replace('年', ''));
  const month = Number(String(read(1) || '').replace('月', ''));
  const day = Number(String(read(2) || '').replace('日', ''));
  if (!year) return '';
  if (pendingType.value === 'year') return `${year}-01-01`;
  if (pendingType.value === 'month') return `${year}-${pad(month || 1)}-01`;
  const safeDay = Math.min(day || 1, new Date(year, month || 1, 0).getDate());
  return `${year}-${pad(month || 1)}-${pad(safeDay)}`;
};

const confirmColumnDate = event => {
  const value = parsePickerColumn(event.value);
  if (!value) {
    showColumnPicker.value = false;
    return;
  }
  if (!isInDateLimit(value, pendingType.value)) {
    uni.showToast({ title: '所选时间超出范围', icon: 'none' });
    showColumnPicker.value = false;
    return;
  }
  pendingDate.value = value;
  showColumnPicker.value = false;
};

const cancel = () => {
  emit('update:show', false);
};

const confirm = () => {
  if (!isInDateLimit(pendingDate.value, pendingType.value)) {
    uni.showToast({ title: '所选时间超出范围', icon: 'none' });
    return;
  }
  // 中文说明：页面展示“单值时间”，但接口仍需时间戳，因此这里统一回传标准日期与时间戳，页面按粒度换算查询区间。
  const normalizedDate = normalizeDateByType(pendingDate.value, pendingType.value);
  const timestamp = new Date(`${normalizedDate}T00:00:00`).getTime();
  emit('confirm', {
    type: pendingType.value,
    date: normalizedDate,
    timestamp,
    text: formatDisplay(normalizedDate, pendingType.value),
  });
  emit('update:show', false);
};
</script>

<style lang="scss" scoped>
.single-mask {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 1001;
  display: flex;
  align-items: flex-end;
  background: rgba(16, 24, 40, 0.45);
}

.single-panel {
  width: 100%;
  padding: 28rpx 28rpx calc(30rpx + env(safe-area-inset-bottom));
  box-sizing: border-box;
  border-radius: 28rpx 28rpx 0 0;
  background: #ffffff;
}

.single-header {
  display: grid;
  grid-template-columns: 100rpx minmax(0, 1fr) 100rpx;
  align-items: center;
  min-height: 48rpx;
}

.single-title {
  color: #1f2937;
  font-size: 30rpx;
  font-weight: 600;
  line-height: 42rpx;
  text-align: center;
}

.single-action {
  font-size: 28rpx;
  line-height: 40rpx;
}

.single-action.cancel {
  color: #7a8494;
}

.single-action.confirm {
  color: #1778fd;
  text-align: right;
}

.quick-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16rpx;
  margin-top: 28rpx;
}

.quick-item {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 64rpx;
  border-radius: 12rpx;
  background: #f4f6fa;
  color: #4a4f57;
  font-size: 26rpx;
}

.quick-item.active {
  background: #e5f1ff;
  color: #1778fd;
}

.date-fields {
  margin-top: 28rpx;
  overflow: hidden;
  border-radius: 14rpx;
  background: #f7f9fc;
}

.date-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 88rpx;
  padding: 0 24rpx;
}

.date-label {
  color: #4f5661;
  font-size: 28rpx;
  line-height: 40rpx;
}

.date-value {
  color: #1778fd;
  font-size: 28rpx;
  line-height: 40rpx;
}
</style>
