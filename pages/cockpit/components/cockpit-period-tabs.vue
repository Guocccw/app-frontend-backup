<template>
  <view class="ck-period-tabs" :class="rootClass">
    <view
      v-for="tab in tabList"
      :key="tab.key"
      class="ck-period-tabs__item"
      :class="{ 'ck-period-tabs__item--active': resolvedActiveKey === tab.key }"
      hover-class="ck-period-tabs__item--hover"
      :hover-stay-time="100"
      @click="onTabClick(tab.key)"
    >
      <text class="ck-period-tabs__txt">{{ getTabLabel(tab) }}</text>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { COCKPIT_PERIOD_TABS } from '../utils/cockpit-dashboard-mock.js';

const emit = defineEmits(['update:activeKey', 'update:activePeriod', 'change']);

const props = defineProps({
  /** 当前选中项 key（通用） */
  activeKey: {
    type: String,
    default: '',
  },
  /** 时间筛选选中项，与 activeKey 二选一，便于 v-model:active-period */
  activePeriod: {
    type: String,
    default: '',
  },
  /** Tab 配置：{ key, labelKey } 或 { key, label }；不传则默认今日/昨日/本月 */
  tabs: {
    type: Array,
    default: null,
  },
  /** default 标准尺寸 | compact 紧凑尺寸 */
  size: {
    type: String,
    default: 'default',
  },
  /** capsule 胶囊分段（今日/昨日/本月）| process 工序独立按钮 | segment 卡片内图表维度左右切换 | solid 实心蓝选中（质量驾驶舱） */
  variant: {
    type: String,
    default: 'capsule',
  },
  /** 是否均分铺满容器宽度（capsule 模式） */
  block: {
    type: Boolean,
    default: false,
  },
});

const { t } = useI18n();

const tabList = computed(() => {
  if (Array.isArray(props.tabs) && props.tabs.length) return props.tabs;
  return COCKPIT_PERIOD_TABS;
});

const resolvedActiveKey = computed(() => {
  const explicit = String(props.activeKey || props.activePeriod || '').trim();
  if (explicit) return explicit;
  return tabList.value[0]?.key || '';
});

const rootClass = computed(() => ({
  'ck-period-tabs--compact':
    props.size === 'compact' && props.variant === 'capsule',
  'ck-period-tabs--block':
    props.block && (props.variant === 'capsule' || props.variant === 'solid'),
  'ck-period-tabs--process': props.variant === 'process',
  'ck-period-tabs--segment': props.variant === 'segment',
  'ck-period-tabs--solid': props.variant === 'solid',
}));

const getTabLabel = tab => {
  if (tab?.label) return tab.label;
  const key = String(tab?.labelKey || '').trim();
  return key ? t(key) : '';
};

const onTabClick = key => {
  if (key === resolvedActiveKey.value) return;
  emit('update:activeKey', key);
  emit('update:activePeriod', key);
  emit('change', key);
};
</script>

<style lang="scss" scoped>
@import '../utils/cockpit-period-tabs-shared.scss';
</style>
