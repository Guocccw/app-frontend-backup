<!--
  筛选弹窗内：标签 + 输入（业务字段由页面传入 label / modelValue）
-->
<template>
  <view class="report-filter-input">
    <text class="report-filter-input-label">{{ label }}</text>
    <input
      class="report-filter-input-field"
      type="text"
      :value="modelValue"
      :placeholder="placeholder"
      :maxlength="maxlength"
      @input="onInput"
    />
  </view>
</template>

<script setup>
const props = defineProps({
  label: {
    type: String,
    default: '',
  },
  modelValue: {
    type: [String, Number],
    default: '',
  },
  placeholder: {
    type: String,
    default: '',
  },
  maxlength: {
    type: Number,
    default: 50,
  },
});

const emit = defineEmits(['update:modelValue']);

const onInput = event => {
  emit('update:modelValue', event?.detail?.value ?? '');
};
</script>

<style lang="scss" scoped>
.report-filter-input {
  height: 84rpx;
  padding: 0 28rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #ffffff;
  border-bottom: 1rpx solid #edf1f7;
  box-sizing: border-box;
}

.report-filter-input-label {
  color: #333333;
  font-size: 28rpx;
  flex-shrink: 0;
  margin-right: 24rpx;
}

.report-filter-input-field {
  flex: 1;
  min-width: 0;
  text-align: right;
  color: #52627a;
  font-size: 28rpx;
}
</style>
