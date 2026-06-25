<template>
  <view class="equipment-select-list">
    <view class="equipment-select-list__search-wrap">
      <view class="equipment-select-list__search">
        <u-icon name="search" size="32rpx" color="#98a2b3" />
        <input v-model="keywordModel" class="equipment-select-list__search-input" type="text"
          :placeholder="searchPlaceholderText" placeholder-class="equipment-select-list__search-ph"
          confirm-type="search" @confirm="reload" @input="onSearchInput" />
      </view>
    </view>

    <z-paging ref="pagingRef" v-model="list" class="equipment-select-list__paging" :class="pagingClass" :fixed="false"
      :auto="auto" :default-page-size="pageSize" :empty-view-text="emptyTextResolved" @query="onQuery">
      <view v-for="item in list" :key="item.id" class="equipment-select-list__item"
        hover-class="equipment-select-list__item--hover" :hover-stay-time="100" @click="onSelectItem(item)">
        <view class="equipment-select-list__row equipment-select-list__row--main">
          <text class="equipment-select-list__main"
            :class="{ 'equipment-select-list__main--active': isSelected(item) }">
            {{ item.code || '—' }}
          </text>
          <text class="equipment-select-list__main equipment-select-list__main--right"
            :class="{ 'equipment-select-list__main--active': isSelected(item) }">
            {{ item.name || '—' }}
          </text>
        </view>
        <view class="equipment-select-list__row equipment-select-list__row--sub">
          <text class="equipment-select-list__sub">{{ areaLabelText }}</text>
          <text class="equipment-select-list__sub equipment-select-list__sub--right">
            {{ resolveAreaName(item) }}
          </text>
        </view>
      </view>
      <view class="equipment-select-list__safe-bottom" />
    </z-paging>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import zPaging from '@/uni_modules/z-paging/components/z-paging/z-paging.vue';

const props = defineProps({
  /** 当前选中设备 id，用于高亮编码与名称 */
  selectedId: {
    type: String,
    default: '',
  },
  /** 搜索关键字，支持 v-model:keyword */
  keyword: {
    type: String,
    default: '',
  },
  /** 搜索框占位符；未传时使用 device.equipmentSelectSearchPlaceholder */
  searchPlaceholder: {
    type: String,
    default: '',
  },
  /** 区域字段左侧标签；未传时使用 device.equipmentAreaLabel */
  areaLabel: {
    type: String,
    default: '',
  },
  /** 空列表文案 */
  emptyText: {
    type: String,
    default: '',
  },
  /** 每页条数 */
  pageSize: {
    type: Number,
    default: 10,
  },
  /** 是否自动触发首屏 @query */
  auto: {
    type: Boolean,
    default: false,
  },
  /** 追加到 z-paging 根节点的 class */
  pagingClass: {
    type: String,
    default: '',
  },
});

const emit = defineEmits(['update:keyword', 'query', 'select']);

const { t } = useI18n();

const pagingRef = ref(null);
const list = ref([]);
let searchTimer = null;

const keywordModel = computed({
  get: () => props.keyword,
  set: value => emit('update:keyword', value),
});

const searchPlaceholderText = computed(
  () => props.searchPlaceholder || t('device.equipmentSelectSearchPlaceholder')
);
const areaLabelText = computed(() => props.areaLabel || t('device.equipmentAreaLabel'));
const emptyTextResolved = computed(() => props.emptyText || t('device.equipmentSelectEmpty'));

/** 区域名兼容接口扁平字段与嵌套 area.name */
const resolveAreaName = item => item?.areaName || item?.area?.name || '—';

const isSelected = item => item?.id && String(item.id) === String(props.selectedId);

const onQuery = (pageNo, pageSize) => {
  emit('query', pageNo, pageSize);
};

const onSearchInput = () => {
  if (searchTimer) {
    clearTimeout(searchTimer);
  }
  // 搜索防抖，避免高频无效请求（见 02-uniapp-page-ui-i18n）
  searchTimer = setTimeout(() => {
    reload();
  }, 300);
};

const onSelectItem = item => {
  emit('select', item);
};

const reload = () => {
  pagingRef.value?.reload();
};

const complete = data => {
  pagingRef.value?.complete(data);
};

defineExpose({
  reload,
  complete,
});
</script>

<style lang="scss" scoped>
.equipment-select-list {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  background-color: #ffffff;
  box-sizing: border-box;
}

.equipment-select-list__search-wrap {
  flex-shrink: 0;
  padding: 16rpx 32rpx 24rpx;
  box-sizing: border-box;
}

.equipment-select-list__search {
  display: flex;
  align-items: center;
  gap: 16rpx;
  height: 72rpx;
  padding: 0 24rpx;
  border-radius: 12rpx;
  background-color: #f5f5f5;
  box-sizing: border-box;
}

.equipment-select-list__search-input {
  flex: 1;
  min-width: 0;
  height: 72rpx;
  color: #333333;
  font-size: 28rpx;
}

.equipment-select-list__search-ph {
  color: #98a2b3;
  font-size: 28rpx;
}

.equipment-select-list__paging {
  flex: 1;
  height: 0;
  min-height: 0;
}

.equipment-select-list__item {
  padding: 28rpx 32rpx;
  border-bottom: 1rpx solid #f0f0f0;
  box-sizing: border-box;
}

.equipment-select-list__item--hover {
  background-color: #fafafa;
}

.equipment-select-list__row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24rpx;
}

.equipment-select-list__row--sub {
  margin-top: 12rpx;
}

.equipment-select-list__main {
  flex: 1;
  min-width: 0;
  color: #2F2F2F;
  font-size: 28rpx;
  font-weight: 400;
  line-height: 44rpx;
  word-break: break-all;
}

.equipment-select-list__main--right {
  flex: 1;
  text-align: right;
}

.equipment-select-list__main--active {
  color: #006fff;
}

.equipment-select-list__sub {
  flex: 1;
  min-width: 0;
  color: #666666;
  font-size: 28rpx;
  line-height: 44rpx;
}

.equipment-select-list__sub--right {
  text-align: right;
}

.equipment-select-list__safe-bottom {
  height: calc(24rpx + env(safe-area-inset-bottom));
}
</style>
