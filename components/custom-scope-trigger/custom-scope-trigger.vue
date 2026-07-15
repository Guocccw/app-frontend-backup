<template>
  <view
    class="scope-trigger"
    :class="[
      `scope-trigger--${variant}`,
      `scope-trigger--${tone}`,
      { 'scope-trigger--disabled': disabled },
    ]"
    :aria-label="displayText"
    @tap="handleClick"
  >
    <text
      class="scope-trigger__text"
      :class="{ 'scope-trigger__text--placeholder': !text }"
    >
      {{ displayText }}
    </text>
    <u-icon class="scope-trigger__arrow" name="arrow-down" size="28rpx" />
  </view>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  text: {
    type: String,
    default: '',
  },
  placeholder: {
    type: String,
    default: '',
  },
  variant: {
    type: String,
    default: 'nav',
  },
  tone: {
    type: String,
    default: 'default',
  },
  disabled: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['click']);

const displayText = computed(() => props.text || props.placeholder);

function handleClick() {
  if (props.disabled) return;
  emit('click');
}
</script>

<style lang="scss" scoped>
.scope-trigger {
  display: inline-flex;
  align-items: center;
  justify-content: flex-end;
  min-width: 0;
  min-height: $scopeSelectorControlHeight;
  gap: $scopeSelectorContentGap;
  color: $scopeSelectorTextColor;
  box-sizing: border-box;
}

.scope-trigger--field {
  width: 100%;
  justify-content: space-between;
  padding: 0 $scopeSelectorPageGap;
  border: 1rpx solid $scopeSelectorBorderColor;
  border-radius: $scopeSelectorControlRadius;
  background: $scopeSelectorPanelBg;
}

.scope-trigger--inverse {
  color: $scopeSelectorInverseColor;
}

.scope-trigger--disabled {
  color: $scopeSelectorDisabledColor;
}

.scope-trigger__text {
  min-width: 0;
  max-width: 260rpx;
  color: inherit;
  font-size: $scopeSelectorFontLg;
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.scope-trigger__text--placeholder {
  color: $scopeSelectorPlaceholderColor;
}

.scope-trigger--field .scope-trigger__text {
  flex: 1;
  max-width: none;
}

.scope-trigger__arrow {
  flex: none;
  color: inherit;
}
</style>
