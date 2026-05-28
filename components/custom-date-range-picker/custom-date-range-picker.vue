<template>
  <view v-if="show" class="range-mask" @tap="cancel">
    <view class="range-panel" @tap.stop>
      <view class="range-header">
        <text class="range-action cancel" @tap="cancel">取消</text>
        <text class="range-title">{{ title }}</text>
        <text class="range-action confirm" @tap="confirm">确定</text>
      </view>

      <view class="quick-grid">
        <view
          v-for="option in quickOptions"
          :key="option.key"
          class="quick-item"
          :class="{ active: pendingQuickKey === option.key }"
          @tap="selectQuick(option)"
        >
          <text>{{ option.label }}</text>
        </view>
      </view>

      <view class="date-fields">
        <view class="date-row" @tap="openDatePicker('start')">
          <text class="date-label">开始日期</text>
          <text class="date-value">{{ pendingStart }}</text>
        </view>

        <view class="date-row" @tap="openDatePicker('end')">
          <text class="date-label">结束日期</text>
          <text class="date-value">{{ pendingEnd }}</text>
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
    default: '日期范围',
  },
  start: {
    type: String,
    default: '',
  },
  end: {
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

const pendingStart = ref('');
const pendingEnd = ref('');
const pendingQuickKey = ref('');
const showColumnPicker = ref(false);
const pickingField = ref('start');

const pad = value => String(value).padStart(2, '0');

const formatDate = date => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const addDays = (date, days) => {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
};

const createRange = days => {
  const end = new Date();
  return {
    start: formatDate(addDays(end, -days + 1)),
    end: formatDate(end),
  };
};

const quickOptions = [
  { key: '7d', label: '近7天', range: () => createRange(7) },
  { key: '30d', label: '近30天', range: () => createRange(30) },
  { key: '90d', label: '近90天', range: () => createRange(90) },
  {
    key: 'month',
    label: '本月',
    range: () => {
      const now = new Date();
      return {
        start: formatDate(new Date(now.getFullYear(), now.getMonth(), 1)),
        end: formatDate(now),
      };
    },
  },
  {
    key: 'year',
    label: '本年',
    range: () => {
      const now = new Date();
      return {
        start: formatDate(new Date(now.getFullYear(), 0, 1)),
        end: formatDate(now),
      };
    },
  },
  { key: 'custom', label: '自定义', range: null },
];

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

const dateColumns = computed(() => [years.value, months, days]);
const dateDefaultIndex = computed(() => {
  const current = pickingField.value === 'start' ? pendingStart.value : pendingEnd.value;
  const [year, month, day] = current.split('-').map(item => Number(item));
  const { minYear } = getYearRange();
  return [
    Math.max(0, year - minYear),
    Math.max(0, (month || 1) - 1),
    Math.max(0, (day || 1) - 1),
  ];
});

const syncPending = () => {
  pendingStart.value = props.start || formatDate(new Date());
  pendingEnd.value = props.end || formatDate(new Date());
  pendingQuickKey.value = '';
};

watch(
  () => props.show,
  value => {
    if (value) syncPending();
  }
);

const selectQuick = option => {
  pendingQuickKey.value = option.key;
  if (!option.range) return;
  const range = option.range();
  pendingStart.value = range.start;
  pendingEnd.value = range.end;
};

const openDatePicker = field => {
  pickingField.value = field;
  pendingQuickKey.value = 'custom';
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
  if (!year || !month || !day) return '';
  const lastDay = new Date(year, month, 0).getDate();
  return `${year}-${pad(month)}-${pad(Math.min(day, lastDay))}`;
};

const confirmColumnDate = event => {
  const value = parsePickerColumn(event.value);
  if (!value) {
    showColumnPicker.value = false;
    return;
  }

  if (pickingField.value === 'start') {
    pendingStart.value = value;
  } else {
    pendingEnd.value = value;
  }
  pendingQuickKey.value = 'custom';
  showColumnPicker.value = false;
};

const cancel = () => {
  emit('update:show', false);
};

const confirm = () => {
  const startTime = new Date(`${pendingStart.value}T00:00:00`).getTime();
  const endTime = new Date(`${pendingEnd.value}T00:00:00`).getTime();
  if (startTime > endTime) {
    uni.showToast({ title: '开始日期不能晚于结束日期', icon: 'none' });
    return;
  }

  emit('confirm', {
    start: pendingStart.value,
    end: pendingEnd.value,
  });
  emit('update:show', false);
};
</script>

<style lang="scss" scoped>
.range-mask {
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

.range-panel {
  width: 100%;
  padding: 28rpx 28rpx calc(30rpx + env(safe-area-inset-bottom));
  box-sizing: border-box;
  border-radius: 28rpx 28rpx 0 0;
  background: #ffffff;
}

.range-header {
  display: grid;
  grid-template-columns: 100rpx minmax(0, 1fr) 100rpx;
  align-items: center;
  min-height: 48rpx;
}

.range-title {
  color: #1f2937;
  font-size: 30rpx;
  font-weight: 600;
  line-height: 42rpx;
  text-align: center;
}

.range-action {
  font-size: 28rpx;
  line-height: 40rpx;
}

.range-action.cancel {
  color: #7a8494;
}

.range-action.confirm {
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
  border-bottom: 1rpx solid #e7ecf3;
}

.date-row:last-child {
  border-bottom: 0;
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
