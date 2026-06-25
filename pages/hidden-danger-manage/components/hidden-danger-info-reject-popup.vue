<template>
  <u-popup
    :show="show"
    mode="center"
    round="16"
    :close-on-click-overlay="false"
    @close="$emit('close')"
  >
    <view class="hdi-reject-popup">
      <text class="hdi-reject-title">{{ title }}</text>
      <textarea
        :value="comment"
        class="hdi-reject-input"
        :placeholder="placeholder"
        placeholder-class="hdi-reject-ph"
        maxlength="500"
        :show-confirm-bar="false"
        @input="onInput"
      />
      <view class="hdi-reject-actions">
        <view
          class="hdi-reject-btn hdi-reject-btn--ghost"
          hover-class="hdi-reject-btn--active"
          :hover-stay-time="100"
          @click="$emit('close')"
        >
          <text class="hdi-reject-btn-txt hdi-reject-btn-txt--ghost">{{
            $t('common.cancel')
          }}</text>
        </view>
        <view
          class="hdi-reject-btn hdi-reject-btn--primary"
          hover-class="hdi-reject-btn--active"
          :hover-stay-time="100"
          @click="$emit('confirm')"
        >
          <text class="hdi-reject-btn-txt">{{ $t('common.confirm') }}</text>
        </view>
      </view>
    </view>
  </u-popup>
</template>

<script setup>
defineProps({
  show: { type: Boolean, default: false },
  title: { type: String, default: '' },
  placeholder: { type: String, default: '' },
  comment: { type: String, default: '' },
});

const emit = defineEmits(['close', 'confirm', 'update:comment']);

const onInput = e => {
  emit('update:comment', e.detail.value);
};
</script>

<style lang="scss" scoped>
@import '../utils/hidden-danger-info-shared.scss';
</style>
