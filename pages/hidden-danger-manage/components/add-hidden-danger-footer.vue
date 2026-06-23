<template>
  <view class="hda-footer">
    <view
      v-if="showSaveBtn"
      class="hda-footer-btn hda-footer-btn--primary hda-footer-btn--full"
      :class="{
        'hda-footer-btn--disabled': !hasEquipmentSelected || isSubmitting,
      }"
      :hover-class="
        hasEquipmentSelected && !isSubmitting ? 'hda-footer-btn--active' : ''
      "
      :hover-stay-time="100"
      @click="$emit('save')"
    >
      <text class="hda-footer-btn-txt">{{ $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.7cc0da') }}</text>
    </view>
    <template v-else-if="showSubmitDelete">
      <view
        class="hda-footer-btn hda-footer-btn--ghost"
        hover-class="hda-footer-btn--active"
        :hover-stay-time="100"
        @click="$emit('delete')"
      >
        <text class="hda-footer-btn-txt hda-footer-btn-txt--ghost">{{
          $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.9a39d0')
        }}</text>
      </view>
      <view
        class="hda-footer-btn hda-footer-btn--primary"
        :class="{ 'hda-footer-btn--disabled': isSubmitting }"
        :hover-class="!isSubmitting ? 'hda-footer-btn--active' : ''"
        :hover-stay-time="100"
        @click="$emit('submit')"
      >
        <text class="hda-footer-btn-txt">{{
          submitButtonLabel || $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.c00948')
        }}</text>
      </view>
    </template>
  </view>
</template>

<script setup>
defineProps({
  showSaveBtn: { type: Boolean, default: false },
  showSubmitDelete: { type: Boolean, default: false },
  hasEquipmentSelected: { type: Boolean, default: false },
  isSubmitting: { type: Boolean, default: false },
  submitButtonLabel: { type: String, default: '' },
});

defineEmits(['save', 'delete', 'submit']);
</script>

<style lang="scss" scoped>
@import '../utils/add-hidden-danger-shared.scss';
</style>
