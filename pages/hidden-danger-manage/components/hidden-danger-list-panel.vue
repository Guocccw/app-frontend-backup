<template>
  <view class="hd-list-pad">
    <view
      v-for="item in recordList"
      :key="item.id"
      class="hd-card"
      hover-class="hd-card--hover"
      :hover-stay-time="100"
      @click="$emit('card-click', item)"
    >
      <view class="hd-card-head">
        <text class="hd-card-title">{{ item.equipmentTitle }}</text>
        <view class="hd-tag" :class="item.tagClass">
          <text class="hd-tag-txt">{{ getStatusLabel(item.status) }}</text>
        </view>
      </view>
      <view class="hd-card-meta">
        <!-- App 端 vue-i18n 命名插值 {name} 不生效，标签与值分开拼接（与待办/首页任务列表一致） -->
        <text class="hd-meta-item"
          >{{ $t('ehs.addFieldSymptom') }} {{ item.symptomText }}</text
        >
        <text class="hd-meta-item"
          >{{ $t('ehs.initiator') }} {{ item.initiatorName }}</text
        >
      </view>
      <view class="hd-card-divider" />
      <view class="hd-card-foot">
        <view class="hd-time-wrap">
          <u-icon name="clock" size="24rpx" :color="HIDDEN_DANGER_THEME.iconSub" />
          <text class="hd-time-txt">{{ formatFindDate(item.findDate) }}</text>
        </view>
        <u-icon
          v-if="item.showArrow"
          name="arrow-right"
          size="28rpx"
          :color="HIDDEN_DANGER_THEME.iconMuted"
        />
      </view>
    </view>

    <view v-if="recordList.length > 0" class="hd-list-footer-space" />
  </view>
</template>

<script setup>
import { HIDDEN_DANGER_THEME } from '../utils/hidden-danger-theme.js';
import { formatFindDate } from '../utils/hidden-danger-list-format.js';

defineProps({
  recordList: { type: Array, default: () => [] },
  getStatusLabel: { type: Function, required: true },
});

defineEmits(['card-click']);
</script>

<style lang="scss" scoped>
@import '../utils/hidden-danger-list-shared.scss';
</style>
