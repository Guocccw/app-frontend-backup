<!--
  筛选弹窗内：标签 + 下拉选择（options 由页面传入）
  层级：u-picker 默认 10076 > 筛选 u-popup 默认 10075，无需再协调
-->
<template>
  <view class="report-filter-select" @click="openPicker">
    <text class="report-filter-select-label">{{ label }}</text>
    <view class="report-filter-select-value">
      <text class="report-filter-select-text">{{ displayText }}</text>
      <u-icon name="arrow-right" size="28rpx" color="#999999" />
    </view>

    <u-picker
      :show="pickerShow"
      :columns="pickerColumns"
      :default-index="defaultIndex"
      close-on-click-overlay
      @confirm="onConfirm"
      @cancel="closePicker"
      @close="closePicker"
    />
  </view>
</template>

<script setup>
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';

const props = defineProps({
  label: {
    type: String,
    default: '',
  },
  modelValue: {
    type: [String, Number],
    default: '',
  },
  /** [{ label, value }] */
  options: {
    type: Array,
    default: () => [],
  },
  placeholder: {
    type: String,
    default: '',
  },
});

const emit = defineEmits(['update:modelValue']);

const { t } = useI18n();
const pickerShow = ref(false);

const pickerColumns = computed(() => [props.options.map(item => item.label)]);

const selectedIndex = computed(() => {
  const idx = props.options.findIndex(item => String(item.value) === String(props.modelValue));
  return idx >= 0 ? idx : 0;
});

const defaultIndex = computed(() => [selectedIndex.value]);

const displayText = computed(() => {
  const hit = props.options.find(item => String(item.value) === String(props.modelValue));
  if (hit) return hit.label;
  return props.placeholder || t('common.pleaseSelect');
});

const openPicker = () => {
  if (!props.options.length) return;
  pickerShow.value = true;
};

const closePicker = () => {
  pickerShow.value = false;
};

const onConfirm = event => {
  // console.log('确定',event)
  const index = Number(event?.indexs?.[0] ?? selectedIndex.value);
  const option = props.options[index];
  if (option) {
    emit('update:modelValue', option.value);
  }
  closePicker();
};
</script>

<style lang="scss" scoped>
.report-filter-select {
  height: 84rpx;
  padding: 0 28rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #ffffff;
  border-bottom: 1rpx solid #edf1f7;
  box-sizing: border-box;
}

.report-filter-select-label {
  color: #333333;
  font-size: 28rpx;
  flex-shrink: 0;
  margin-right: 24rpx;
}

.report-filter-select-value {
  display: flex;
  align-items: center;
  gap: 8rpx;
  min-width: 0;
  flex: 1;
  justify-content: flex-end;
}

.report-filter-select-text {
  color: #52627a;
  font-size: 28rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
