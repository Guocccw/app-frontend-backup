<template>
  <u-popup
    :show="show"
    mode="center"
    round="16"
    :close-on-click-overlay="true"
    @close="onClose"
  >
    <view class="hgd">
      <view class="hgd-head">
        <text class="hgd-title">{{ $t('ehs.hgGradeDescTitle') }}</text>
        <view
          class="hgd-close"
          hover-class="hgd-close--hover"
          :hover-stay-time="100"
          @click="onClose"
        >
          <u-icon name="close" size="28rpx" color="#c0c4cc" />
        </view>
      </view>

      <view class="hgd-body">
        <view
          v-for="item in gradeItems"
          :key="item.key"
          class="hgd-item"
        >
          <text class="hgd-item-name" :style="{ color: item.color }">{{
            item.name
          }}</text>
          <text class="hgd-item-desc">：{{ item.desc }}</text>
        </view>
      </view>
    </view>
  </u-popup>
</template>

<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

defineProps({
  show: { type: Boolean, default: false },
});

const emit = defineEmits(['close']);
const { t } = useI18n();

// 颜色对齐 UI：一级红 / 二级橙 / 三级黄
const gradeItems = computed(() => [
  {
    key: 'l1',
    name: t('ehs.hgGradeDescL1Name'),
    desc: t('ehs.hgGradeDescL1Text'),
    color: '#ec5b56',
  },
  {
    key: 'l2',
    name: t('ehs.hgGradeDescL2Name'),
    desc: t('ehs.hgGradeDescL2Text'),
    color: '#f5a623',
  },
  {
    key: 'l3',
    name: t('ehs.hgGradeDescL3Name'),
    desc: t('ehs.hgGradeDescL3Text'),
    color: '#f7c948',
  },
]);

const onClose = () => emit('close');
</script>

<style lang="scss" scoped>
.hgd {
  width: 620rpx;
  background-color: #ffffff;
  border-radius: 16rpx;
  box-sizing: border-box;
  padding: 36rpx 32rpx 40rpx;
}

.hgd-head {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 28rpx;
  min-height: 48rpx;
}

.hgd-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #2f2f2f;
  line-height: 44rpx;
}

.hgd-close {
  position: absolute;
  right: -8rpx;
  top: 50%;
  transform: translateY(-50%);
  width: 56rpx;
  height: 56rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.hgd-close--hover {
  opacity: 0.7;
}

.hgd-body {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.hgd-item {
  font-size: 26rpx;
  line-height: 40rpx;
}

.hgd-item-name {
  font-size: 26rpx;
  line-height: 40rpx;
  font-weight: 500;
}

.hgd-item-desc {
  font-size: 26rpx;
  line-height: 40rpx;
  color: #333333;
}
</style>
