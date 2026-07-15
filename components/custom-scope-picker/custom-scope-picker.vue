<template>
  <custom-bottom-popup
    :show="show"
    :title="title"
    :round="24"
    max-height="80vh"
    body-padding="0"
    header-border
    :scroll="false"
    @close="handleClose"
  >
    <view v-if="shouldShowSearch" class="scope-picker__search">
      <u-icon name="search" size="30rpx" />
      <input
        :value="keyword"
        class="scope-picker__search-input"
        :placeholder="searchPlaceholder || $t('common.searchProductionScope')"
        placeholder-class="scope-picker__search-placeholder"
        confirm-type="search"
        @input="handleKeywordInput"
      />
      <view
        v-if="keyword"
        class="scope-picker__search-clear"
        :aria-label="$t('common.cancel')"
        @tap="clearSearch"
      >
        <u-icon name="close-circle-fill" size="30rpx" />
      </view>
    </view>

    <scroll-view
      v-if="isTree && !debouncedKeyword"
      class="scope-picker__breadcrumb"
      scroll-x
      :show-scrollbar="false"
    >
      <view class="scope-picker__breadcrumb-inner">
        <text
          class="scope-picker__crumb"
          :class="{ 'scope-picker__crumb--active': !currentPath.length }"
          @tap="resetPath"
        >
          {{ $t('common.all') }}
        </text>
        <template v-for="(node, index) in currentPath" :key="node.id">
          <text class="scope-picker__crumb-separator">/</text>
          <text
            class="scope-picker__crumb"
            :class="{
              'scope-picker__crumb--active': index === currentPath.length - 1,
            }"
            @tap="backToLevel(index)"
          >
            {{ node.name }}
          </text>
        </template>
      </view>
    </scroll-view>

    <scroll-view scroll-y class="scope-picker__list">
      <view v-if="loading" class="scope-picker__state">
        <u-loading-icon mode="circle" />
        <text>{{ $t('common.loading') }}</text>
      </view>

      <view v-else-if="errorText" class="scope-picker__state">
        <text>{{ errorText }}</text>
        <button class="scope-picker__retry" @tap="emit('retry')">
          {{ $t('common.retry') }}
        </button>
      </view>

      <view v-else-if="!displayRows.length" class="scope-picker__state">
        <u-empty mode="list" :text="emptyText || $t('common.noData')" />
      </view>

      <template v-else>
        <view
          v-for="row in displayRows"
          :key="row.node.id"
          class="scope-picker__row"
          :class="{
            'scope-picker__row--active': isPending(row.node),
            'scope-picker__row--disabled': row.node.disabled,
          }"
        >
          <view class="scope-picker__row-main" @tap="handleRowMain(row)">
            <text class="scope-picker__row-name">{{ row.node.name }}</text>
            <text
              v-if="rowDescription(row)"
              class="scope-picker__row-description"
            >
              {{ rowDescription(row) }}
            </text>
          </view>

          <view class="scope-picker__row-actions">
            <view
              v-if="row.node.selectable !== false"
              class="scope-picker__radio"
              :class="{ 'scope-picker__radio--active': isPending(row.node) }"
              :aria-label="row.node.name"
              @tap.stop="selectRow(row)"
            >
              <u-icon
                v-if="isPending(row.node)"
                name="checkmark"
                size="24rpx"
              />
            </view>
            <view
              v-if="hasChildren(row.node)"
              class="scope-picker__enter"
              :aria-label="row.node.name"
              @tap.stop="enterRow(row)"
            >
              <u-icon name="arrow-right" size="30rpx" />
            </view>
          </view>
        </view>
      </template>
    </scroll-view>

    <template #footer>
      <view class="scope-picker__footer">
        <button
          class="scope-picker__button scope-picker__button--cancel"
          @tap="handleClose"
        >
          {{ $t('common.cancel') }}
        </button>
        <button
          class="scope-picker__button scope-picker__button--confirm"
          :class="{ 'scope-picker__button--disabled': !canConfirm }"
          :disabled="!canConfirm"
          @tap="handleConfirm"
        >
          {{ $t('common.confirm') }}
        </button>
      </view>
    </template>
  </custom-bottom-popup>
</template>

<script setup>
import { computed, onUnmounted, ref, watch } from 'vue';

const props = defineProps({
  show: {
    type: Boolean,
    default: false,
  },
  title: {
    type: String,
    default: '',
  },
  options: {
    type: Array,
    default: () => [],
  },
  selectedId: {
    type: [String, Number],
    default: '',
  },
  loading: {
    type: Boolean,
    default: false,
  },
  errorText: {
    type: String,
    default: '',
  },
  emptyText: {
    type: String,
    default: '',
  },
  searchMode: {
    type: String,
    default: 'auto',
  },
  searchPlaceholder: {
    type: String,
    default: '',
  },
});

const emit = defineEmits(['update:show', 'confirm', 'retry', 'close']);

const keyword = ref('');
const debouncedKeyword = ref('');
const currentPath = ref([]);
const pendingId = ref('');
let searchTimer = null;

function normalizeId(value) {
  return value === undefined || value === null ? '' : String(value);
}

function hasChildren(node) {
  return Array.isArray(node?.children) && node.children.length > 0;
}

/** 递归查找节点完整路径，用于打开弹层时回显所在层级。 */
function findNodePath(nodes, targetId, path = []) {
  const normalizedTargetId = normalizeId(targetId);
  if (!normalizedTargetId) return [];
  for (const node of nodes || []) {
    const nextPath = [...path, node];
    if (normalizeId(node.id) === normalizedTargetId) return nextPath;
    const childPath = findNodePath(node.children, normalizedTargetId, nextPath);
    if (childPath.length) return childPath;
  }
  return [];
}

function flattenRows(nodes, parentPath = []) {
  return (nodes || []).flatMap(node => {
    const path = [...parentPath, node];
    return [{ node, path }, ...flattenRows(node.children, path)];
  });
}

const allRows = computed(() => flattenRows(props.options));
const isTree = computed(() => allRows.value.some(row => hasChildren(row.node)));
const selectableCount = computed(
  () => allRows.value.filter(row => row.node.selectable !== false).length
);
const shouldShowSearch = computed(() => {
  if (props.searchMode === 'always') return true;
  if (props.searchMode === 'never') return false;
  return isTree.value || selectableCount.value >= 8;
});

const currentNodes = computed(() => {
  if (!currentPath.value.length) return props.options || [];
  return currentPath.value[currentPath.value.length - 1]?.children || [];
});

const displayRows = computed(() => {
  const searchText = debouncedKeyword.value.trim().toLowerCase();
  if (searchText) {
    return allRows.value.filter(({ node, path }) => {
      const content = [
        node.name,
        node.description,
        node.type,
        ...path.map(item => item.name),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return content.includes(searchText);
    });
  }
  return currentNodes.value.map(node => ({
    node,
    path: [...currentPath.value, node],
  }));
});

const pendingPath = computed(() =>
  findNodePath(props.options, pendingId.value)
);
const canConfirm = computed(() => {
  if (props.loading || props.errorText) return false;
  const node = pendingPath.value[pendingPath.value.length - 1];
  return Boolean(node && node.selectable !== false && !node.disabled);
});

function syncOpenState() {
  pendingId.value = normalizeId(props.selectedId);
  keyword.value = '';
  debouncedKeyword.value = '';
  const selectedPath = findNodePath(props.options, props.selectedId);
  currentPath.value = selectedPath.slice(0, -1);
}

watch(
  () => props.show,
  show => {
    if (show) syncOpenState();
  }
);

watch(
  () => props.options,
  () => {
    if (props.show) syncOpenState();
  },
  { deep: true }
);

onUnmounted(() => {
  if (searchTimer) clearTimeout(searchTimer);
});

function handleKeywordInput(event) {
  keyword.value = event.detail?.value || '';
  if (searchTimer) clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    debouncedKeyword.value = keyword.value;
  }, 300);
}

function clearSearch() {
  if (searchTimer) clearTimeout(searchTimer);
  keyword.value = '';
  debouncedKeyword.value = '';
}

function resetPath() {
  currentPath.value = [];
}

function backToLevel(index) {
  currentPath.value = currentPath.value.slice(0, index + 1);
}

function isPending(node) {
  return normalizeId(node?.id) === pendingId.value;
}

function selectRow(row) {
  const node = row.node;
  if (node.disabled || node.selectable === false) return;
  pendingId.value = normalizeId(node.id);
}

function enterRow(row) {
  if (!hasChildren(row.node) || row.node.disabled) return;
  currentPath.value = row.path;
  clearSearch();
}

function handleRowMain(row) {
  if (hasChildren(row.node)) {
    enterRow(row);
    return;
  }
  selectRow(row);
}

function rowDescription(row) {
  if (debouncedKeyword.value) {
    return row.path
      .map(item => item.name)
      .filter(Boolean)
      .join(' / ');
  }
  return row.node.description || '';
}

function handleClose() {
  if (searchTimer) clearTimeout(searchTimer);
  keyword.value = '';
  debouncedKeyword.value = '';
  emit('update:show', false);
  emit('close');
}

function handleConfirm() {
  if (!canConfirm.value) return;
  const path = pendingPath.value;
  const node = path[path.length - 1];
  emit('update:show', false);
  if (normalizeId(node.id) === normalizeId(props.selectedId)) return;
  emit('confirm', { node, path });
}
</script>

<style lang="scss" scoped>
.scope-picker__search {
  display: flex;
  align-items: center;
  min-height: $scopeSelectorControlHeight;
  margin: $scopeSelectorContentGap $scopeSelectorPageGap 0;
  padding: 0 $scopeSelectorPageGap;
  gap: $scopeSelectorContentGap;
  border-radius: $scopeSelectorControlRadius;
  background: $scopeSelectorMutedBg;
  color: $scopeSelectorPlaceholderColor;
  box-sizing: border-box;
}

.scope-picker__search-input {
  flex: 1;
  min-width: 0;
  height: $scopeSelectorControlHeight;
  color: $scopeSelectorTextColor;
  font-size: $scopeSelectorFontBase;
  line-height: $scopeSelectorControlHeight;
}

:deep(.scope-picker__search-placeholder) {
  color: $scopeSelectorPlaceholderColor;
}

.scope-picker__search-clear,
.scope-picker__enter {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  width: $scopeSelectorControlHeight;
  height: $scopeSelectorControlHeight;
  color: $scopeSelectorSecondaryTextColor;
}

.scope-picker__breadcrumb {
  width: 100%;
  margin-top: $scopeSelectorContentGap;
  white-space: nowrap;
  box-sizing: border-box;
}

.scope-picker__breadcrumb-inner {
  display: inline-flex;
  align-items: center;
  min-width: 100%;
  min-height: 64rpx;
  padding: 0 $scopeSelectorPageGap;
  gap: $scopeSelectorContentGap;
  color: $scopeSelectorSecondaryTextColor;
  box-sizing: border-box;
}

.scope-picker__crumb {
  flex: none;
  max-width: 240rpx;
  color: $scopeSelectorSecondaryTextColor;
  font-size: $scopeSelectorFontSm;
  overflow: hidden;
  text-overflow: ellipsis;
}

.scope-picker__crumb--active {
  color: $scopeSelectorActiveColor;
}

.scope-picker__crumb-separator {
  color: $scopeSelectorPlaceholderColor;
}

.scope-picker__list {
  height: 40vh;
  max-height: 40vh;
  margin-top: $scopeSelectorContentGap;
  padding: 0 $scopeSelectorPageGap;
  box-sizing: border-box;
}

.scope-picker__row {
  display: flex;
  align-items: center;
  min-height: $scopeSelectorRowMinHeight;
  border-bottom: 1rpx solid $scopeSelectorBorderColor;
  box-sizing: border-box;
}

.scope-picker__row--active .scope-picker__row-name {
  color: $scopeSelectorActiveColor;
}

.scope-picker__row--disabled {
  color: $scopeSelectorDisabledColor;
  opacity: $uni-opacity-disabled;
}

.scope-picker__row-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-height: $scopeSelectorRowMinHeight;
  padding: $scopeSelectorContentGap 0;
  box-sizing: border-box;
}

.scope-picker__row-name {
  color: $scopeSelectorTextColor;
  font-size: $scopeSelectorFontLg;
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.scope-picker__row-description {
  margin-top: 6rpx;
  color: $scopeSelectorSecondaryTextColor;
  font-size: $scopeSelectorFontSm;
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.scope-picker__row-actions {
  flex: none;
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.scope-picker__radio {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40rpx;
  height: 40rpx;
  border: 2rpx solid $scopeSelectorDisabledColor;
  border-radius: $uni-border-radius-circle;
  color: $scopeSelectorInverseColor;
  box-sizing: border-box;
}

.scope-picker__radio--active {
  border-color: $scopeSelectorActiveColor;
  background: $scopeSelectorActiveColor;
}

.scope-picker__state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 320rpx;
  gap: $scopeSelectorContentGap;
  color: $scopeSelectorSecondaryTextColor;
  font-size: $scopeSelectorFontBase;
}

.scope-picker__retry {
  min-width: 144rpx;
  height: 64rpx;
  margin: 0;
  padding: 0 $scopeSelectorPageGap;
  border: 1rpx solid $scopeSelectorActiveColor;
  border-radius: $scopeSelectorControlRadius;
  background: $scopeSelectorPanelBg;
  color: $scopeSelectorActiveColor;
  font-size: $scopeSelectorFontBase;
  line-height: 64rpx;
}

.scope-picker__retry::after,
.scope-picker__button::after {
  border: none;
}

.scope-picker__footer {
  display: flex;
  align-items: center;
  gap: $scopeSelectorPageGap;
  padding-bottom: 8rpx;
}

.scope-picker__button {
  flex: 1;
  height: $scopeSelectorButtonHeight;
  margin: 0;
  padding: 0;
  border-radius: $scopeSelectorControlRadius;
  font-size: $scopeSelectorFontLg;
  line-height: $scopeSelectorButtonHeight;
}

.scope-picker__button--cancel {
  border: 1rpx solid $scopeSelectorBorderColor;
  background: $scopeSelectorPanelBg;
  color: $scopeSelectorTextColor;
}

.scope-picker__button--confirm {
  border: none;
  background: $scopeSelectorActiveColor;
  color: $scopeSelectorInverseColor;
}

.scope-picker__button--disabled {
  background: $scopeSelectorDisabledColor;
}
</style>
